import { conceptsOf } from "@/content";
import { ChatWithClaudeButton } from "@/components/ChatWithClaudeButton";
import { ConceptLive } from "@/components/ConceptLive";
import { SectionHead } from "@/components/SectionHead";
import type { ApprovedContent, ConceptContentView } from "@/lib/db/queries/concepts.server";
import type { Loaded } from "@/lib/db/queries/history.server";
import type { ConceptState } from "@/lib/concepts/progress";
import { buildConceptPrompt, chatLinks } from "@/lib/connector/prompt";
import { conceptItems, type ConceptItem } from "@/lib/student-view/concepts";
import type { Unit } from "@/lib/types";

/** What the student sees when the weak-concept list cannot be loaded (never an error). */
export const CONCEPTS_UNAVAILABLE = "We could not load your weak concepts right now.";

const countLabel = (count: number) => `${count} more correct ${count === 1 ? "answer" : "answers"} needed`;

/** Correct answers in a row that clear a concept (a miss sets the count back to this). */
const TO_CLEAR = 3;

/**
 * How close a concept is to being cleared: one pip per correct answer needed, filled as they
 * are earned, with "n to go" beside them. Screen readers get the full sentence instead.
 */
function ConceptProgress({ count, clearAfter = TO_CLEAR }: { count: number; clearAfter?: number }) {
  const earned = clearAfter - count;
  return (
    <span className="concept-progress">
      <span className="concept-pips" aria-hidden="true">
        {Array.from({ length: clearAfter }, (_, i) => (
          <span key={i} className={i < earned ? "pip on" : "pip"} />
        ))}
      </span>
      <span className="concept-togo" aria-hidden="true">
        {count} to go
      </span>
      <span className="visually-hidden">{countLabel(count)}</span>
    </span>
  );
}

/** A concept's line: its description, led by the term in bold when it has one (spec 005). */
function ConceptText({ term, description }: { term?: string; description: string }) {
  if (!term) return <>{description}</>;
  return (
    <>
      <strong className="concept-term">{term}</strong>: {description}
    </>
  );
}

/**
 * "Concepts to review": the student's uncleared concepts in a unit, highest count first,
 * each with its one-line description and how many correct answers are still needed. A concept
 * whose summary has been reviewed and approved opens to show it (and its picture, if any); one
 * that has not is just its description, with no error and no empty space (spec 002 FR-031).
 * Pictures are `<img>` elements only, never inline markup (constitution Principle VII).
 * A server component; the only client code is the invisible ConceptLive refresher and, for a declared student, the
 * "Learn with Claude" buttons (spec 015). Every row is built by `conceptItems` (lib/student-view/concepts.ts), the same
 * function the Claude connector's concept lookup returns from, so what Claude receives matches this list (SC-005).
 */
export function ConceptPanel({
  unit,
  progress,
  view,
  details,
  chat,
}: {
  unit: Unit;
  /** spec 015: show "Learn with Claude" beside each concept. Absent for an undeclared student or when nothing can be checked. */
  chat?: "connected" | "not_connected";
  progress: Loaded<ConceptState[]>;
  /** Approved content for the listed concepts. Absent or unavailable means descriptions only. */
  view?: Loaded<ConceptContentView>;
  /** spec 010: the one-line "what was missing" for a concept, from the student's latest essay that listed it. */
  details?: Record<string, string>;
}) {
  if (!unit.conceptsReady) return null;
  const content: Map<string, ApprovedContent> = view?.status === "ok" ? view.data.content : new Map();

  const states = progress.status === "ok" ? progress.data : [];
  const items = conceptItems({ concepts: conceptsOf(unit) }, states, content, details);
  // spec 007: the paragraph unit calls these "Things I need to know" (writing tips); a part tip clears
  // after 2 correct first tries, an all-parts tip after 3 (`clearAfter`)
  // spec 008: the unseen-text unit lists its seven skills the same way (clear after 2 first tries)
  const skills = Boolean(unit.draw);
  const essayUnit = unit.flow === "essay" || unit.flow === "englishEssay";
  const tips = Boolean(unit.sequence) || skills || essayUnit;
  // spec 015: one "Learn with Claude" button per concept, its prompt built here on the server (names and ids only)
  const learnButton = (item: ConceptItem) => {
    if (!chat) return null;
    const name = item.term ?? item.description;
    const prompt = buildConceptPrompt({ conceptName: name, unitTitle: unit.title, unitId: unit.id, conceptId: item.conceptId });
    const accessible = name.length > 100 ? `${name.slice(0, 99).trimEnd()}…` : name;
    return (
      <ChatWithClaudeButton
        label="Learn with Claude"
        compact
        accessibleName={`Learn with Claude: ${accessible}`}
        prompt={prompt}
        {...chatLinks(prompt)}
        connected={chat === "connected"}
      />
    );
  };
  const needsContent = states.some((s) => !content.get(s.conceptId)?.summary);

  return (
    <section className="unit-section concept-panel" aria-labelledby="concepts-title">
      <SectionHead
        id="concepts-title"
        title={tips ? "Things I need to know" : "Concepts to review"}
        aside={states.length > 0 ? <span className="rd-pill review">{states.length} to review</span> : undefined}
        sub={
          states.length > 0 && essayUnit
            ? "Ideas an essay got wrong, missed or only named. An idea clears after 2 later essays use it correctly; redoing the same essay does not clear it."
            : states.length > 0 && skills
            ? "Skills you missed on a first try. A skill clears after 2 first tries that show it."
            : states.length > 0 && tips
            ? "Writing tips you missed on a first try. A part tip clears after 2 correct first tries at that part; an all-parts tip after 3."
            : states.length > 0
            ? `Ideas you have missed in this quiz. Answer each one correctly ${TO_CLEAR} times in a row to clear it; your next attempts include extra questions on them.`
            : undefined
        }
      />

      {progress.status === "unavailable" ? (
        <div className="notice" role="status">
          {CONCEPTS_UNAVAILABLE}
        </div>
      ) : states.length === 0 ? (
        <div className="section-empty">
          {skills
            ? "All clear — nothing to review right now. Any skill you miss on a first try will show up here."
            : essayUnit
            ? "All clear — nothing to review right now. Ideas a marked essay misses will show up here."
            : tips
            ? "All clear — nothing to review right now. Any writing tip you miss on a first try will show up here."
            : "All clear — nothing to review right now. Any concept you miss in a quiz will show up here."}
        </div>
      ) : (
        <ul className="concept-list">
          {items.map((item) => {
            const description = item.term ? <ConceptText term={item.term} description={item.description} /> : item.description;
            const illustration = content.get(item.conceptId)?.illustration;
            if (!item.bullets) {
              return (
                <li key={item.conceptId} className="concept-item">
                  <span className="concept-desc">{description}</span>
                  {item.detail && <span className="concept-detail">{item.detail}</span>}
                  <ConceptProgress count={item.count} clearAfter={item.clearAfter} />
                  {learnButton(item)}
                </li>
              );
            }
            return (
              <li key={item.conceptId} className="concept-item concept-has-detail">
                <details className="concept-details">
                  <summary>
                    <span className="concept-desc">{description}</span>
                    {item.detail && <span className="concept-detail">{item.detail}</span>}
                    <span className="concept-end">
                      <ConceptProgress count={item.count} clearAfter={item.clearAfter} />
                      <span className="concept-chev" aria-hidden="true" />
                    </span>
                  </summary>
                  <ul className="concept-bullets">
                    {item.bullets.map((bullet, i) => (
                      <li key={i}>{bullet}</li>
                    ))}
                  </ul>
                  {illustration && (
                    // eslint-disable-next-line @next/next/no-img-element -- a same-origin SVG route, never inline markup
                    <img
                      className="concept-illustration"
                      src={`/api/concepts/${item.conceptId}/illustration?v=${illustration.versionId}`}
                      alt={illustration.alt}
                      loading="lazy"
                    />
                  )}
                </details>
                {learnButton(item)}
              </li>
            );
          })}
        </ul>
      )}

      {/* spec 005 research R9: the sentence-writing unit lists terms by definition only —
          no concept summary/illustration pipeline, so no background generation */}
      {unit.type !== "Writing Practice" && progress.status === "ok" && states.length > 0 && view?.status === "ok" && (
        <ConceptLive
          unitId={unit.id}
          needsContent={needsContent}
          initialPending={view.data.pending}
          initialVersion={view.data.version}
        />
      )}
    </section>
  );
}
