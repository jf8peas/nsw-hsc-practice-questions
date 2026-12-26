import { authenticate } from "@/lib/api-auth.server";
import { adultDeclarationState } from "@/lib/adult-declaration.server";
import { DbUnavailableError, dbCall } from "@/lib/db/index.server";
import { insertCode, pruneExpiredCodes } from "@/lib/db/queries/connector.server";
import { hashSecret, newSecret, publicOrigin, validateAuthorize } from "@/lib/connector/oauth.server";
import { clientIp } from "@/lib/grade-common.server";
import { checkConnectorRateLimit, checkOauthIpRateLimit } from "@/lib/ratelimit.server";

export const runtime = "nodejs";

const CODE_TTL_MS = 60_000;
const NO_STORE = { "Cache-Control": "no-store" };

/**
 * The consent form's target (spec 014, contracts/oauth.md). Behind the Google session. It re-validates EVERYTHING
 * from scratch (the form could have been edited), requires the app's own Origin, rate-limits per address and per
 * student, and checks the 18+ declaration again before issuing any code. It only ever redirects to a validated
 * Claude callback address (code or access_denied) or back to this app's own approval page, which shows the error:
 * it never redirects to anything unvalidated.
 */
export async function POST(req: Request) {
  const auth = await authenticate();
  if (auth.response) return auth.response;

  const origin = publicOrigin(req);
  if (req.headers.get("origin") !== origin) {
    return new Response("Bad request", { status: 403, headers: NO_STORE });
  }
  const ip = await checkOauthIpRateLimit(clientIp(req));
  const student = await checkConnectorRateLimit(auth.user.id);
  if (!ip.ok || !student.ok) {
    return new Response("Too many requests. Please wait a moment and try again.", {
      status: 429,
      headers: { ...NO_STORE, "Retry-After": String((!ip.ok ? ip.retryAfter : student.retryAfter) ?? 60) },
    });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return new Response("Bad request", { status: 400, headers: NO_STORE });
  }
  const field = (name: string) => {
    const v = form.get(name);
    return typeof v === "string" ? v : null;
  };
  const decision = field("decision");

  // back to our own page with the same fields: it validates again and shows the error or the right notice
  const backToPage = () => {
    const q = new URLSearchParams();
    for (const name of ["response_type", "client_id", "redirect_uri", "code_challenge", "code_challenge_method", "state", "scope", "resource"]) {
      const v = field(name);
      if (v !== null && v.length <= 2048) q.set(name, v);
    }
    return new Response(null, { status: 303, headers: { Location: `/oauth/authorize?${q.toString()}`, ...NO_STORE } });
  };

  const params = validateAuthorize(field, origin);
  if (!params.ok || (decision !== "allow" && decision !== "deny")) return backToPage();
  const { redirectUri, state, clientId, codeChallenge } = params.value;

  const redirectTo = (extra: Record<string, string>) => {
    const url = new URL(redirectUri); // a pinned, validated address
    for (const [k, v] of Object.entries(extra)) url.searchParams.set(k, v);
    if (state) url.searchParams.set("state", state);
    return new Response(null, { status: 303, headers: { Location: url.toString(), ...NO_STORE } });
  };

  if (decision === "deny") return redirectTo({ error: "access_denied" });

  // the declaration is read again, now, before any code exists
  if ((await adultDeclarationState(auth.user.id)) !== "declared") return backToPage();

  const code = newSecret();
  try {
    await dbCall(async (db) => {
      await pruneExpiredCodes(db);
      await insertCode(db, {
        codeHash: hashSecret(code),
        userId: auth.user.id,
        clientId,
        redirectUri,
        codeChallenge,
        expiresAt: new Date(Date.now() + CODE_TTL_MS),
      });
    });
  } catch (error) {
    if (error instanceof DbUnavailableError) return backToPage();
    throw error;
  }
  return redirectTo({ code });
}
