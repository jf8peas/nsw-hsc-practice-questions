import { headers } from "next/headers";

import { AdultDeclarationButton } from "@/components/AdultDeclarationButton";
import { ClaudeConnectionPanel, type ClaudePanelState } from "@/components/ClaudeConnectionPanel";
import { Shell } from "@/components/Shell";
import { requirePageUser } from "@/lib/auth.server";
import { originFrom } from "@/lib/connector/oauth.server";
import { loadConnectionSummary } from "@/lib/db/queries/connector.server";
import { loadAdultDeclaration } from "@/lib/db/queries/adultDeclaration.server";
import { ADULT_SETTING_UNAVAILABLE, formatDate } from "@/lib/format";

export const metadata = { title: "Account" };

/**
 * The student's account page (spec 013). Name and email come from the session, so they show even
 * when the database is down; the 18+ setting needs the database, and while it cannot be read the
 * page says so instead of showing either state.
 */
export default async function AccountPage() {
  const { user, degraded } = await requirePageUser();
  const loaded = degraded ? ({ status: "unavailable" } as const) : await loadAdultDeclaration(user.id);
  const connection = degraded ? ({ status: "unavailable" } as const) : await loadConnectionSummary(user.id);
  const claude: ClaudePanelState =
    loaded.status === "unavailable" || connection.status === "unavailable"
      ? { kind: "unavailable" }
      : connection.data !== null
        ? { kind: "connected", since: formatDate(connection.data.since), declared: loaded.data !== null, address: `${originFrom(await headers())}/api/mcp` }
        : loaded.data === null
          ? { kind: "not_declared" }
          : { kind: "ready", address: `${originFrom(await headers())}/api/mcp` };

  return (
    <Shell backHref="/">
      <h1 className="page-h1">Account</h1>

      <section className="rd-card account-card" aria-labelledby="account-details-title">
        <h2 id="account-details-title" className="account-h2">
          Your details
        </h2>
        <dl className="account-details">
          <dt>Name</dt>
          <dd>{user.name || user.email}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
        </dl>
        <p className="account-note">These come from your Google account.</p>
      </section>

      <section className="rd-card account-card" aria-labelledby="account-adult-title">
        <h2 id="account-adult-title" className="account-h2">
          Features for students 18 and over
        </h2>
        {loaded.status === "unavailable" ? (
          <div className="notice" role="status">
            {ADULT_SETTING_UNAVAILABLE}
          </div>
        ) : (
          <AdultDeclarationButton
            declaredOn={loaded.data === null ? null : formatDate(loaded.data)}
          />
        )}
      </section>

      <section className="rd-card account-card" aria-labelledby="account-claude-title">
        <h2 id="account-claude-title" className="account-h2">
          Claude (voice chat about your results)
        </h2>
        <ClaudeConnectionPanel state={claude} />
      </section>
    </Shell>
  );
}
