import Link from "next/link";

/** What the approval page shows instead of the consent screen (spec 014 FR-001, FR-003). No code is issued. */
export function ConnectorNotAdult({ unavailable }: { unavailable?: boolean }) {
  return (
    <section className="rd-card account-card" aria-labelledby="not-adult-title">
      {unavailable ? (
        <>
          <h1 id="not-adult-title" className="page-h1" style={{ fontSize: 24 }}>
            Please try again shortly
          </h1>
          <p>We cannot check your account right now, so Claude cannot be connected yet. Nothing was shared.</p>
        </>
      ) : (
        <>
          <h1 id="not-adult-title" className="page-h1" style={{ fontSize: 24 }}>
            This connector is for students who are 18 or over
          </h1>
          <p>
            Claude accounts are for adults. If you are 18 or over, you can confirm that on your Account page and then try
            again. Nothing was shared.
          </p>
          <Link href="/account" className="rd-btn primary account-btn">
            Go to Account
          </Link>
        </>
      )}
    </section>
  );
}
