"use client";

import { useRef, useState } from "react";

import { launchDesktop } from "@/components/claudeLaunch";
import { useClaudeConnection, type ConnectionState } from "@/components/useClaudeConnection";

type Panel = "none" | "copied" | "manual" | "connect" | "nowConnected";

/**
 * "Chat with Claude" (a finished result) and "Learn with Claude" (a concept to review), spec 014 FR-022 and spec 015
 * FR-007 to FR-010, contracts/chat-buttons.md section 5.
 *
 * Connected: an ordinary link to the desktop address (`claude://…`, documented to open a new chat in Claude Desktop with
 * the prompt filled in), so it works without JavaScript and opens at once. Pressing it also copies the prompt; the note
 * below then tells the student to send it and press Claude's voice button (no link can start voice mode), and always
 * offers "Open Claude in your browser", because a custom link fails silently when no app handles it. If the browser
 * refuses the clipboard the prompt is shown to select and copy by hand.
 *
 * Not connected: a BUTTON that never opens Claude while the connection is missing. Pressing it checks the connection
 * again first, and so does coming back to the page, so a student who connected in another tab carries on without a
 * reload. The prompt names a result or a concept only: no answer, marks or feedback.
 */
export function ChatWithClaudeButton({
  label,
  accessibleName,
  prompt,
  desktopHref,
  webHref,
  connected,
}: {
  label: string;
  /** e.g. "Learn with Claude: Banked tracks", so a list of buttons can be told apart (FR-006). */
  accessibleName?: string;
  prompt: string;
  desktopHref: string;
  webHref: string;
  /** What the server said when the page was built. */
  connected: boolean;
}) {
  const [panel, setPanel] = useState<Panel>("none");
  const panelRef = useRef<Panel>("none");
  const show = (next: Panel) => {
    panelRef.current = next;
    setPanel(next);
  };
  const { state, recheck } = useClaudeConnection(connected, (next: ConnectionState) => {
    // the student came back after connecting elsewhere: tell them to press again
    if (next === "connected" && panelRef.current === "connect") show("nowConnected");
  });

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(prompt);
      show("copied");
    } catch {
      show("manual");
    }
  }

  async function pressNotConnected() {
    const next = await recheck();
    if (next === "connected") {
      await copy();
      launchDesktop(desktopHref); // may be refused after the request; the panel below is already showing
      return;
    }
    if (next === "hidden") return; // the declaration was withdrawn: the button goes
    show("connect");
  }

  if (state === "hidden") return null;

  const common = {
    className: "rd-btn primary",
    style: { minHeight: 44, display: "inline-flex", alignItems: "center" } as const,
    "aria-label": accessibleName,
  };

  return (
    <div className="chat-claude">
      {state === "connected" ? (
        <a {...common} href={desktopHref} onClick={() => void copy()}>
          {label}
        </a>
      ) : (
        <button type="button" {...common} onClick={() => void pressNotConnected()}>
          {label}
        </button>
      )}
      <div role="status" aria-live="polite">
        {(panel === "copied" || panel === "manual") && (
          <>
            {panel === "copied" && <p className="account-note">Prompt copied.</p>}
            <p className="account-note">In Claude, send the prompt, then press the voice button to talk.</p>
            <p className="account-note">
              Claude did not open?{" "}
              <a href={webHref} target="_blank" rel="noopener noreferrer">
                Open Claude in your browser
              </a>
              , then paste the prompt.
            </p>
            {panel === "manual" && (
              <>
                <p className="account-note">Copy this prompt and paste it into Claude:</p>
                <textarea
                  readOnly
                  aria-label="Prompt to paste into Claude"
                  value={prompt}
                  rows={4}
                  style={{ width: "100%" }}
                  onFocus={(e) => e.currentTarget.select()}
                />
              </>
            )}
          </>
        )}
        {panel === "connect" && (
          <p className="account-note">
            Connect Claude first: add the connector in Claude (the steps are on your Account page), then come back here and press this again.{" "}
            <a href="/account" target="_blank" rel="noopener noreferrer">
              Go to Account
            </a>
          </p>
        )}
        {panel === "nowConnected" && <p className="account-note">Claude is connected. Press the button again to open it.</p>}
      </div>
    </div>
  );
}
