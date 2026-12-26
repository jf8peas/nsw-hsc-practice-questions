"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Keeps a chat button's idea of "is Claude connected?" fresh (spec 015 FR-009a, research R14). A not-connected button
// re-checks when it is pressed and when the student comes back to the page (visibilitychange to visible, or the window
// regaining focus), so a student who connected in another tab carries on without a reload. A connected button never
// subscribes: its press stays an instant link, and a connector removed only in Claude is covered by the prompt's own
// fallback instruction. The check is POST /api/account/claude-chat with no attempt id, which returns only the state.

export type ConnectionState = "connected" | "not_connected" | "hidden";

// ONE request in flight for the whole page: a long concept list has many buttons and a return to the page fires several
// events, but they all wait for the same answer. (lib/singleFlight.ts is server-only, so this is a module-level promise.)
let inFlight: Promise<ConnectionState | null> | null = null;

/** Asks the server; null when the answer could not be had (offline, a 503, a 401): the caller keeps what it shows. */
export function checkConnection(): Promise<ConnectionState | null> {
  if (inFlight) return inFlight;
  inFlight = (async () => {
    try {
      const res = await fetch("/api/account/claude-chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
      });
      if (!res.ok) return null;
      const body = (await res.json()) as { state?: unknown };
      return body.state === "connected" || body.state === "not_connected" || body.state === "hidden" ? body.state : null;
    } catch {
      return null;
    } finally {
      inFlight = null;
    }
  })();
  return inFlight;
}

/**
 * The button's connection state. `initial` is what the server said when it rendered the page. While not connected it
 * re-checks on return to the page, and calls `onChange` (once per change) with the new state.
 */
export function useClaudeConnection(initial: boolean, onChange?: (next: ConnectionState) => void) {
  const [state, setState] = useState<ConnectionState>(initial ? "connected" : "not_connected");
  const stateRef = useRef(state);
  stateRef.current = state;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const apply = useCallback((next: ConnectionState | null): ConnectionState | null => {
    if (next && next !== stateRef.current) {
      stateRef.current = next;
      setState(next);
      onChangeRef.current?.(next);
    }
    return next;
  }, []);

  /** Re-check now (a press). Returns the answer, or null when it could not be had. */
  const recheck = useCallback(async () => apply(await checkConnection()), [apply]);

  useEffect(() => {
    if (state !== "not_connected") return;
    const back = () => {
      if (document.visibilityState === "hidden") return;
      void recheck();
    };
    document.addEventListener("visibilitychange", back);
    window.addEventListener("focus", back);
    return () => {
      document.removeEventListener("visibilitychange", back);
      window.removeEventListener("focus", back);
    };
  }, [state, recheck]);

  return { state, recheck };
}
