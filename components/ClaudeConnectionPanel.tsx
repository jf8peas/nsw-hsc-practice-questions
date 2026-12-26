"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

import { CONNECTOR_NAME, connectorInstallLink } from "@/lib/connector/prompt";

const DISCONNECT_FAILED = "Sorry, that did not work. Please try again.";

export type ClaudePanelState =
  | { kind: "unavailable" }
  | { kind: "not_declared" }
  | { kind: "ready"; address: string }
  /** `address` is the connector's address, for "Add to Claude" when the app believes Claude is connected (spec 015 FR-009b). */
  | { kind: "connected"; since: string; declared: boolean; address: string };

/**
 * The Claude section of /account (spec 014 FR-007): not declared, ready to connect (the address and the steps), or
 * connected with "Disconnect Claude" (no extra confirmation; it takes effect at once). When the database cannot be read
 * it claims no state. After ANY failure the page refreshes so the true state shows.
 */
export function ClaudeConnectionPanel({ state }: { state: ClaudePanelState }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const busy = useRef(false);

  if (state.kind === "unavailable") {
    return (
      <div className="notice" role="status">
        This setting cannot be shown right now. Please try again in a few minutes.
      </div>
    );
  }
  if (state.kind === "not_declared") {
    return <p className="account-state">Claude chat is for students who are 18 or over. Confirm above to use it.</p>;
  }

  function disconnect() {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch("/api/account/claude-connection", { method: "DELETE" });
        if (!res.ok) setError(DISCONNECT_FAILED);
      } catch {
        setError(DISCONNECT_FAILED);
      } finally {
        busy.current = false;
        router.refresh();
      }
    });
  }

  async function copy(address: string) {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (state.kind === "connected") {
    return (
      <div>
        <div role="status" className="account-state">
          <p>Claude is connected (since {state.since}).</p>
          {!state.declared && (
            <p>Claude cannot read anything while your 18+ confirmation is off. Confirm again to let it read your results.</p>
          )}
        </div>
        {state.declared && (
          <p className="account-note">
            If you removed it in Claude, or it stopped working, add it again here. You do not need to disconnect first. If Claude still
            lists {CONNECTOR_NAME}, remove that one in Claude first, so there is only one.
          </p>
        )}
        <div role="alert">{error !== null && <p className="notice warn">{error}</p>}</div>
        <div className="row-actions">
          {state.declared && (
            <a className="rd-btn primary account-btn" href={connectorInstallLink(state.address)} target="_blank" rel="noopener noreferrer">
              Add to Claude
            </a>
          )}
          <button type="button" className="rd-btn account-btn" onClick={disconnect} aria-disabled={pending} aria-busy={pending}>
            {pending ? "Disconnecting…" : "Disconnect Claude"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="account-state">
        <p>
          Talk through your results with Claude, including by voice. Claude can read your results and the feedback you were shown. It
          cannot change anything.
        </p>
        <ol>
          <li>Press &ldquo;Add to Claude&rdquo;. Claude opens with the connector&rsquo;s name and address filled in.</li>
          <li>
            Check the name is exactly <strong>{CONNECTOR_NAME}</strong>, then add it. If the address is missing, paste this one:{" "}
            <code>{state.address}</code>
          </li>
          <li>Sign in with the same Google account you use here, then read and allow.</li>
        </ol>
        <p>
          What you ask Claude about is sent to your Claude account and stays in your Claude chat history, outside this app&rsquo;s 2-year
          deletion. You can disconnect at any time here.
        </p>
      </div>
      <div className="row-actions">
        <a
          className="rd-btn primary account-btn"
          href={connectorInstallLink(state.address)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Add to Claude
        </a>
        <button type="button" className="rd-btn account-btn" onClick={() => copy(state.address)}>
          Copy address
        </button>
      </div>
      <div role="status" aria-live="polite">
        {copied && <p className="account-note">Address copied.</p>}
      </div>
    </div>
  );
}
