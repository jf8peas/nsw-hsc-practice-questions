"use client";

import { useEffect, useState } from "react";

import { ChatWithClaudeButton } from "@/components/ChatWithClaudeButton";

type Shown = { connected: boolean; prompt: string; desktopHref: string; webHref: string };

/** Pause before asking again while the attempt has not saved as finished (ms): then it gives up and shows nothing. */
export const PENDING_RETRY_MS = [1500, 3000, 6000, 12000] as const;

/**
 * "Chat with Claude" on a finish screen (spec 015 FR-001, FR-004, FR-005, FR-009; research R3, contracts/chat-buttons.md
 * sections 2 and 6). A finish screen is a client component, so it cannot know whether the student is declared, whether
 * Claude is connected, or whether the attempt has SAVED as finished: those are database facts. So it asks the server, once
 * when it appears:
 *   - `hidden` (undeclared, cannot check, not this student's attempt), a failed request: it shows nothing;
 *   - `pending` (not saved as finished yet): it asks again after 1.5, 3, 6 and 12 seconds, then gives up quietly;
 *   - `not_connected` / `ready`: it shows the button (the connect-first one, or the link). From then on the button's own
 *     connection check keeps it fresh, and a later failure never removes it or loses the screen.
 * `settled={false}` holds the first ask back (the quiz sets it while results are still queued to save).
 * The server decides what to show; this never shows a button it has not been told is allowed.
 */
export function FinishChatButton({ attemptId, settled = true }: { attemptId: string; settled?: boolean }) {
  const [shown, setShown] = useState<Shown | null>(null);

  useEffect(() => {
    if (!settled || shown) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function ask(attempt: number): Promise<void> {
      let body: { state?: string; prompt?: string; desktopHref?: string; webHref?: string } | null = null;
      try {
        const res = await fetch("/api/account/claude-chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ attemptId }),
        });
        if (res.ok) body = await res.json();
      } catch {
        body = null;
      }
      if (cancelled || !body) return; // a failed request shows nothing and stops
      if (body.state === "pending") {
        const wait = PENDING_RETRY_MS[attempt];
        if (wait !== undefined) timer = setTimeout(() => void ask(attempt + 1), wait);
        return;
      }
      if ((body.state === "ready" || body.state === "not_connected") && body.prompt && body.desktopHref && body.webHref) {
        // not_connected carries the prompt and links too, so the button can turn into the link when the student connects
        setShown({ connected: body.state === "ready", prompt: body.prompt, desktopHref: body.desktopHref, webHref: body.webHref });
      }
    }

    void ask(0);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [attemptId, settled, shown]);

  if (!shown) return null;
  return <ChatWithClaudeButton label="Chat with Claude" {...shown} />;
}
