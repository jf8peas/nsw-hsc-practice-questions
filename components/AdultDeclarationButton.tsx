"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

const SAVE_FAILED = "Sorry, that did not save. Please try again.";

/**
 * The 18+ setting on /account (spec 013): the text for the saved state and the one button that
 * changes it. `declaredOn` is the date the server formatted (Sydney time), or null when the
 * student has not declared. The request carries nothing: the server knows the student and the
 * time. After ANY failure the page is refreshed so the true saved state shows, because a timed
 * out save may still have landed; the error stays in this component's state through the refresh.
 */
export function AdultDeclarationButton({ declaredOn }: { declaredOn: string | null }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);

  const declared = declaredOn !== null;

  function onClick() {
    if (busy.current) return; // a second tap while a request runs does nothing
    busy.current = true;
    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch("/api/account/adult-declaration", {
          method: declared ? "DELETE" : "POST",
        });
        if (!res.ok) setError(SAVE_FAILED);
      } catch {
        setError(SAVE_FAILED);
      } finally {
        busy.current = false;
        router.refresh();
      }
    });
  }

  return (
    <div>
      <div role="status" className="account-state">
        {declared ? (
          <p>You confirmed you are 18 or over on {declaredOn}.</p>
        ) : (
          <>
            <p>
              Some optional features are only for students who are 18 or over, such as chatting with
              Claude about your results. Quizzes, marking and your progress work the same either way.
            </p>
            <p>
              Only confirm this if you have already turned 18. We save the date you confirm, not
              your age or date of birth. You can remove it at any time.
            </p>
          </>
        )}
      </div>
      <div role="alert">
        {error !== null && <p className="notice warn">{error}</p>}
      </div>
      <button
        type="button"
        className="rd-btn primary account-btn"
        onClick={onClick}
        aria-disabled={pending}
        aria-busy={pending}
      >
        {pending
          ? declared
            ? "Removing…"
            : "Saving…"
          : declared
            ? "Remove my confirmation"
            : "I confirm I am 18 or over"}
      </button>
    </div>
  );
}
