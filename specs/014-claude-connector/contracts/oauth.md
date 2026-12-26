# Contract: OAuth endpoints

All paths relative to the app origin (`<origin>`). Student sign-in is the existing Google session. Public = reachable without a session (checked in the route itself). Standards: OAuth 2.1 draft, RFC 8414, RFC 9728, RFC 7591, RFC 7636 (S256 only), RFC 7009. Claude's client requirements are in research R3.

## Metadata (public, GET, no auth, `Cache-Control: public, max-age=300`)

`/.well-known/oauth-protected-resource` and `/.well-known/oauth-protected-resource/api/mcp` (same body):
```json
{
  "resource": "<origin>/api/mcp",
  "authorization_servers": ["<origin>"],
  "scopes_supported": ["results:read"],
  "bearer_methods_supported": ["header"]
}
```
`/.well-known/oauth-authorization-server`:
```json
{
  "issuer": "<origin>",
  "authorization_endpoint": "<origin>/oauth/authorize",
  "token_endpoint": "<origin>/api/oauth/token",
  "registration_endpoint": "<origin>/api/oauth/register",
  "revocation_endpoint": "<origin>/api/oauth/revoke",
  "response_types_supported": ["code"],
  "grant_types_supported": ["authorization_code", "refresh_token"],
  "code_challenge_methods_supported": ["S256"],
  "token_endpoint_auth_methods_supported": ["none"],
  "scopes_supported": ["results:read", "offline_access"]
}
```
`client_id_metadata_document_supported` is **not** advertised (research R6), so Claude falls back to DCR.

## `POST /api/oauth/register` (public, JSON)

Request: `{ "redirect_uris": [...], "token_endpoint_auth_method": "none", "grant_types": [...], "response_types": ["code"], "client_name"?: string }`.
Rules: 1 or 2 redirect URIs, each exactly `https://claude.ai/api/mcp/auth_callback` or `https://claude.com/api/mcp/auth_callback`; auth method `none`; body ≤ 4 KB; per-IP limit.
`201`: `{ "client_id": "c1.…", "redirect_uris": [...], "token_endpoint_auth_method": "none", "grant_types": [...], "response_types": ["code"], "client_id_issued_at": <unix> }`. `client_name` is accepted and ignored. No secret.
Errors (RFC 7591): `400 { "error": "invalid_redirect_uri" | "invalid_client_metadata" }`, `429` with `Retry-After`.

## `GET /oauth/authorize` (page; **behind the Google session**)

Query: `response_type=code`, `client_id`, `redirect_uri`, `code_challenge`, `code_challenge_method=S256`, `state`, optional `scope`, optional `resource`.
Behaviour, in order:
1. Validate. A bad `client_id` signature, a `redirect_uri` that is not in the client id's list **and** on the pinned allowlist, or a missing/non-S256 challenge renders an error page and **never redirects** (no open redirect). `resource`, if given, must equal `<origin>/api/mcp`.
2. Not signed in → middleware redirects to `/signin?callbackUrl=/oauth/authorize?…` (existing behaviour).
3. `hasDeclaredAdult(user.id)` false (or database down) → page "This connector is for students who are 18 or over", links to `/account`, **no code issued**. Database down says "try again shortly" and issues nothing.
4. Otherwise the consent page (below) with the parameters as hidden fields.

**Consent text** (FR-006), fixed wording: *Claude wants to read your NSW HSC Practice results.* It will be able to read: your recent results (unit, question, date, mark); one result in full (your answers, your marks and the feedback you were shown, and the model answer only if the app already shows it to you); your "Things I need to know" list and concept progress. It cannot change anything, and it cannot read anyone else's results. *What you ask Claude about is sent to your Claude account and stays in your Claude chat history. The app cannot delete it, and it is kept outside the app's 2-year deletion.* *You can disconnect at any time from Account.* Buttons: **Allow** / **Cancel**.

## `POST /api/oauth/consent` (**behind the Google session**, form post from the consent page)

Fields: the same parameters plus `decision=allow|deny`. The route **re-validates everything from scratch** (client id signature, redirect URI, S256 challenge present, state ≤ 512 chars), requires `authenticate()`, checks `Origin` equals the app origin, checks `hasDeclaredAdult` again, rate-limits per IP, and rate-limits per student.
- `deny` → `303` to `redirect_uri?error=access_denied&state=…`.
- `allow` → creates a `connector_codes` row, prunes expired rows, `303` to `redirect_uri?code=…&state=…`.
- Any validation or declaration failure → the same error page as above, never a redirect to an unvalidated address.

## `POST /api/oauth/token` (public, `application/x-www-form-urlencoded`)

Per-IP rate limit. `Cache-Control: no-store`.
- `grant_type=authorization_code`: `code`, `redirect_uri` (exact), `client_id`, `code_verifier` (43 to 128 chars; SHA-256 base64url must equal the stored challenge). The code is consumed atomically before anything else is checked, so a failed attempt burns it. Creates a connection and replaces all of the student's earlier ones (spec 015 R13; it used to keep up to 5).
- `grant_type=refresh_token`: `refresh_token`, `client_id`. Rotates as in data-model; reuse deletes the connection.
`200`: `{ "access_token", "token_type": "Bearer", "expires_in": 3600, "refresh_token", "scope": "results:read" }`.
Errors (RFC 6749 JSON): `400 invalid_request | invalid_grant | unsupported_grant_type | invalid_client`, `429`. A refresh failure is always `invalid_grant`. A database outage is `503` (Claude retries), never a 400 that would make it discard the token.
The declaration is **not** checked here (research R11): a token for an undeclared student is a key that opens nothing.

## `POST /api/oauth/revoke` (public, form)

`token` = a refresh token (deletes its connection) or an access token (deletes the connection named in it). Always `200`, whether or not the token was valid (RFC 7009).

## `GET|POST /api/mcp` (public at the edge; token-checked in the route)

- No/invalid/expired/wrong-audience bearer → `401`, `WWW-Authenticate: Bearer resource_metadata="<origin>/.well-known/oauth-protected-resource", error="invalid_token"`, body has no detail.
- Valid bearer → per-student rate limit (`429 Retry-After`), then the MCP handler. GET and DELETE return 405 (stateless).
- Tool results as in [mcp-tools.md](mcp-tools.md).

## Cross-cutting

- Every response from these routes carries `Cache-Control: no-store` except the two metadata documents.
- No route logs a token, code, verifier or redirect address. The connector log line is in research R15.
- Not public: `/oauth/authorize`, `/api/oauth/consent`, `/api/account/claude-connection`.
