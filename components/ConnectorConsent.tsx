// The consent screen for connecting Claude (spec 014 FR-006). Plain server markup: a form that posts the
// authorisation parameters back to /api/oauth/consent. The wording is fixed by contracts/oauth.md.

export interface ConsentFields {
  response_type: string;
  client_id: string;
  redirect_uri: string;
  code_challenge: string;
  code_challenge_method: string;
  state: string;
  scope: string;
  resource: string;
}

export function ConnectorConsent({ fields, firstName }: { fields: ConsentFields; firstName: string | null }) {
  return (
    <section className="rd-card account-card" aria-labelledby="consent-title">
      <h1 id="consent-title" className="page-h1" style={{ fontSize: 24 }}>
        Connect Claude{firstName ? `, ${firstName}` : ""}?
      </h1>
      <p>
        <strong>Claude wants to read your NSW HSC Practice results.</strong>
      </p>
      <p className="account-note">It will be able to read:</p>
      <ul>
        <li>your recent results (unit, question, date, mark);</li>
        <li>one result in full: your answers, your marks and the feedback you were shown, and the model answer only if the app already shows it to you;</li>
        <li>your &ldquo;Things I need to know&rdquo; list and concept progress.</li>
      </ul>
      <p>It cannot change anything, and it cannot read anyone else&rsquo;s results.</p>
      <p className="notice warn">
        The results and concept progress you ask Claude about are sent to your Claude account and stay in your Claude chat history. The app cannot
        delete them, and they are kept outside the app&rsquo;s 2-year deletion.
      </p>
      <p className="account-note">You can disconnect at any time from Account.</p>
      <form method="post" action="/api/oauth/consent" className="row-actions">
        {Object.entries(fields).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <button type="submit" name="decision" value="allow" className="rd-btn primary account-btn">
          Allow
        </button>
        <button type="submit" name="decision" value="deny" className="rd-btn account-btn">
          Cancel
        </button>
      </form>
    </section>
  );
}
