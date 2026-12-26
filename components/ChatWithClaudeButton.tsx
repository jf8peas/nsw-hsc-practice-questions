"use client";

import { useState } from "react";

/**
 * "Chat with Claude" on a finished result (spec 014 FR-022). An ordinary link, so it works without JavaScript; the copy
 * is an enhancement: on tap the prompt is copied first (the prefill link may not carry it on every phone), then Claude
 * opens in a new tab. If the browser refuses the clipboard the prompt is shown to select and copy by hand. The prompt
 * names the result only; it holds no answer, marks or feedback.
 */
export function ChatWithClaudeButton({ prompt, href }: { prompt: string; href: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");

  async function onClick() {
    try {
      await navigator.clipboard.writeText(prompt);
      setState("copied");
    } catch {
      setState("manual");
    }
  }

  return (
    <div className="chat-claude">
      <a
        className="rd-btn primary"
        style={{ minHeight: 44, display: "inline-flex", alignItems: "center" }}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
      >
        Chat with Claude
      </a>
      <div role="status" aria-live="polite">
        {state !== "idle" && <p className="account-note">Prompt copied. If it does not appear in Claude, paste it.</p>}
        {state === "manual" && (
          <textarea
            readOnly
            aria-label="Prompt to paste into Claude"
            value={prompt}
            rows={4}
            style={{ width: "100%" }}
            onFocus={(e) => e.currentTarget.select()}
          />
        )}
      </div>
    </div>
  );
}
