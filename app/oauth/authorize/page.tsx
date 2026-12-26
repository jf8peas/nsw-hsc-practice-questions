import { headers } from "next/headers";

import { ConnectorConsent } from "@/components/ConnectorConsent";
import { ConnectorNotAdult } from "@/components/ConnectorNotAdult";
import { Shell } from "@/components/Shell";
import { adultDeclarationState } from "@/lib/adult-declaration.server";
import { originFrom, validateAuthorize } from "@/lib/connector/oauth.server";
import { requirePageUser } from "@/lib/auth.server";

export const metadata = { title: "Connect Claude", robots: { index: false, follow: false } };

type Search = Record<string, string | string[] | undefined>;

/**
 * Where a student approves Claude's access (spec 014). Behind the Google session. The request is validated first: a
 * forged or unregistered client, an address that is not Claude's, or a missing S256 challenge shows an error and
 * NEVER redirects. Then the 18+ declaration: an undeclared student (or one we cannot check) sees a notice and no
 * form, so no code can be issued. Only a declared student sees the consent screen.
 */
export default async function AuthorizePage({ searchParams }: { searchParams: Promise<Search> }) {
  const { user, degraded } = await requirePageUser();
  const raw = await searchParams;
  const get = (name: string) => {
    const v = raw[name];
    return typeof v === "string" ? v : Array.isArray(v) ? (v[0] ?? null) : null;
  };
  const origin = originFrom(await headers());
  const params = validateAuthorize(get, origin);

  if (!params.ok) {
    return (
      <Shell backHref="/account">
        <section className="rd-card account-card" role="alert">
          <h1 className="page-h1" style={{ fontSize: 24 }}>
            This connection request is not valid
          </h1>
          <p>Go back to Claude and add the connector again from its address on your Account page.</p>
        </section>
      </Shell>
    );
  }

  const state = degraded ? "unavailable" : await adultDeclarationState(user.id);
  if (state !== "declared") {
    return (
      <Shell backHref="/account">
        <ConnectorNotAdult unavailable={state === "unavailable"} />
      </Shell>
    );
  }

  const first = (user.name || "").trim().split(/\s+/)[0] || null;
  return (
    <Shell backHref="/account">
      <ConnectorConsent
        firstName={first}
        fields={{
          response_type: "code",
          client_id: params.value.clientId,
          redirect_uri: params.value.redirectUri,
          code_challenge: params.value.codeChallenge,
          code_challenge_method: "S256",
          state: params.value.state,
          scope: params.value.scope ?? "",
          resource: get("resource") ?? "",
        }}
      />
    </Shell>
  );
}
