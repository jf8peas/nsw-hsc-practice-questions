import "server-only";

import { getQuestion, getUnit } from "@/content";
import type { RecentAttempt } from "@/lib/db/queries/connector.server";
import type { ConceptState } from "@/lib/concepts/progress";
import type { UnseenAttemptTry } from "@/lib/db/queries/history.server";
import { formatWhen } from "@/lib/format";
import { skillById } from "@/lib/unseen/skills";
import type { StudentAttemptView, StudentQuestionView } from "@/lib/student-view/types";
import type { EssayScaffold } from "@/lib/essay/scaffold";
import type { EnglishEssayScaffold } from "@/lib/english-essay/types";
import type { ConceptItem } from "@/lib/student-view/concepts";
import type { Concept } from "@/lib/types";

import { MAX_REPLY_CHARS } from "./instructions";

// Plain text for Claude (spec 014, contracts/mcp-tools.md). Sections the student has not been shown are ABSENT, not
// blank. Input is only the student-view types, so nothing from the answer key or marking side can appear here.

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const section = (label: string, body: string | null | undefined): string => (body && body.trim() ? `${label}:\n${body.trim()}` : "");
const lines = (items: Array<string | null | undefined | false>): string => items.filter(Boolean).join("\n");
const bullets = (items: readonly string[] | null | undefined): string => (items && items.length ? items.map((i) => `- ${i}`).join("\n") : "");
const join = (parts: string[]): string => parts.filter((p) => p !== "").join("\n\n");
const mark = (m: number | null, max: number | null): string | null => (m === null || max === null ? null : `${m}/${max}`);

// ---- the recent-results list ---------------------------------------------------------------------

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export function renderAttemptList(
  rows: RecentAttempt[],
  opts: { firstName: string | null; next: string | null; unitId?: string; unitKnown: boolean },
): string {
  const who = opts.firstName ? ` for ${opts.firstName}` : "";
  if (opts.unitId && !opts.unitKnown) {
    return `No unit with that unit_id was found. Call list_recent_results without unit_id to see the student's results.`;
  }
  if (rows.length === 0) return "No results yet.";
  const out: string[] = [`Recent results${who} (newest first), ${rows.length} shown.`, ""];
  rows.forEach((r, i) => {
    const unit = getUnit(r.unitId);
    const finished = r.completedAt !== null;
    const status = finished
      ? "finished"
      : r.total === 1 && r.answered === 0
        ? "in progress (not marked yet)"
        : "in progress";
    const score = r.answered > 0 ? `${r.marks}/${r.max}${finished ? "" : " so far"}` : null;
    const head = [unit?.title ?? r.unitId, formatWhen(r.startedAt), score, status, r.total > 1 ? `${r.answered} of ${r.total} answered` : null]
      .filter(Boolean)
      .join(" · ");
    out.push(`${i + 1}. ${head}`);
    if (r.total === 1 && r.firstQuestionId) {
      const q = getQuestion(r.firstQuestionId)?.question;
      if (q) {
        const tag = q.type === "essay" ? ` (${cap(q.economy)})` : "";
        out.push(`   Question: "${clip(q.prompt, 110)}"${tag}`);
      }
    }
    out.push(`   result_id: ${r.id}`);
  });
  if (opts.next) out.push("", `More results are available: next_cursor: ${opts.next}`);
  return out.join("\n");
}

// ---- one result ----------------------------------------------------------------------------------

const ECON_PLAN_LABELS: Record<string, string> = { point: "Point", theory: "Theory or model", data: "Data and indicators", evaluation: "Evaluation", link: "Link back" };

function econPlan(plan: EssayScaffold): string {
  const body = plan.body.map((b, i) => section(`Body paragraph ${i + 1}`, lines(Object.entries(ECON_PLAN_LABELS).map(([k, label]) => (b[k as keyof typeof b] ? `${label}: ${b[k as keyof typeof b]}` : null)))));
  return join([
    section("Introduction", lines([plan.intro.judgement && `Judgement: ${plan.intro.judgement}`, plan.intro.terms && `Key terms: ${plan.intro.terms}`, plan.intro.economies && `Economies: ${plan.intro.economies}`])),
    ...body,
    section("Conclusion", lines([plan.conclusion.judgement && `Restated judgement: ${plan.conclusion.judgement}`, plan.conclusion.weighs && `What weighs most: ${plan.conclusion.weighs}`])),
  ]);
}

function englishPlan(plan: EnglishEssayScaffold): string {
  return join([
    plan.thesis ? `Thesis: ${plan.thesis}` : "",
    ...plan.body.map((b, i) => (b.claim || b.evidence ? section(`Claim ${i + 1}`, lines([b.claim, b.evidence && `Evidence: ${b.evidence}`])) : "")),
  ]);
}

function criteriaText(c: Record<string, { verdict: string; reason: string }>): string {
  return Object.entries(c).map(([id, v]) => `- ${cap(id)}: ${v.verdict}${v.reason ? ` — ${v.reason}` : ""}`).join("\n");
}

function head(q: StudentQuestionView, kindLabel: string): string {
  return lines([
    `QUESTION ${q.number}${kindLabel ? ` (${kindLabel})` : ""}${q.retired ? " [this question has since been removed from the unit]" : ""}`,
    q.prompt ? `Question: ${q.prompt}` : null,
    q.formula ? `Formula shown: ${q.formula}` : null,
    q.diagramAlt ? `Diagram shown: ${q.diagramAlt}` : null,
    q.source ? `Source: ${q.source}` : null,
  ]);
}

function unseenTry(title: string, t: UnseenAttemptTry, maxMarks: number): string {
  const met = t.skills.map((s) => `- ${s.met ? "Met" : "Missed"}: ${skillById(s.id).name}${s.reason ? ` — ${s.reason}` : ""}`).join("\n");
  const full = t.mark >= maxMarks && t.goFurther;
  return join([
    `${title} (${t.mark}/${maxMarks}):`,
    t.text,
    section("Skills", met),
    full ? section("To go further", t.goFurther) : "",
    section("Feedback", t.feedback),
    !full ? section("Biggest gap", t.biggestGap) : "",
  ]);
}

function renderQuestion(q: StudentQuestionView): string {
  switch (q.kind) {
    case "mc":
      return join([
        head(q, "multiple choice"),
        q.state === "not_started" ? "Not answered." : lines([`Your answer: ${q.answer}`, `Mark: ${mark(q.marks, q.max)}`]),
        section("Why this answer is wrong", q.whyWrong),
      ]);
    case "short":
      return join([
        head(q, "short answer"),
        q.state === "not_started"
          ? "Not answered."
          : lines([`Your answer: ${q.answer}`, `Mark: ${mark(q.marks, q.max)}${q.gradedBy === "llm" ? " (AI-marked)" : q.gradedBy === "self" ? " (self-marked)" : ""}`]),
        section("Feedback", q.feedback),
        section("What earned marks", bullets(q.hits)),
        section("What was missed", bullets(q.misses)),
      ]);
    case "rewrite":
      return join([
        head(q, "sentence rewrite"),
        q.phase1Answer
          ? lines([
              `Phase 1 sentence${q.phase1Marks !== null ? ` (${q.phase1Marks}/3)` : ""}: ${q.phase1Answer}`,
              q.phase2Answer ? `Phase 2 sentence${q.phase2Marks !== null ? ` (${q.phase2Marks}/2)` : ""}: ${q.phase2Answer}` : null,
              q.state === "finished" && q.marks !== null ? `Recorded mark: ${mark(q.marks, q.max)}` : null,
            ])
          : q.state === "finished"
            ? lines([`Your answer: ${q.answer}`, `Mark: ${mark(q.marks, q.max)}`])
            : "Not answered.",
        section("Feedback", q.feedback),
        section("What earned marks", bullets(q.hits)),
        section("What was missed", bullets(q.misses)),
      ]);
    case "paragraph": {
      const d = q.detail;
      if (!d) return join([head(q, q.label), "Not answered."]);
      const phase = (title: string, p: NonNullable<typeof d.phase2>, max: number) =>
        join([
          `${title} (${p.mark}/${max}):`,
          p.text,
          section("Criteria", p.criteria.map((c) => `- ${c.met ? "Met" : "Not met"}: (${c.key}) ${q.criterionNames[c.key]}${c.reason ? ` — ${c.reason}` : ""}`).join("\n")),
          section("Feedback", p.feedback),
        ]);
      return join([
        head(q, q.label),
        phase(d.selfMarked ? "Your text (self-marked)" : "First try", d.phase1, 4),
        d.phase2 ? phase("Correction", d.phase2, 3) : "",
        d.ending === "no_correction" ? "The correction could not be marked, so the first-try mark stands." : "",
        d.recordedMark !== null ? `Recorded mark: ${d.recordedMark}/4` : "",
      ]);
    }
    case "unseen":
    case "comparative": {
      const d = q.detail;
      const name = (id: string) => q.headings[id] ?? id;
      const max = q.maxMarks ?? q.max ?? 0;
      return join([
        head(q, q.label),
        ...q.texts.map((t) => section(`Text: ${t.heading}`, t.body)),
        !d
          ? "Not answered."
          : join([
              d.pick && d.pick.length > 0 ? `You wrote about: ${d.pick.map(name).join(" and ")}.` : "",
              unseenTry("First try", d.try1, max),
              d.try2 ? unseenTry("Retry", d.try2, max - 1) : "",
              d.ending === "declined" ? "The student skipped the retry, so the first try is recorded." : "",
              d.recordedMark !== null ? `Recorded mark: ${d.recordedMark}/${max}` : "",
              d.modelAnswer
                ? section(
                    "Model answer (already shown to the student)",
                    lines([d.pairing && d.pairing.length > 0 ? `This model answer shows one possible pairing (${d.pairing.map(name).join(" and ")}). Any allowed pairing can earn full marks.` : null, d.modelAnswer]),
                  )
                : "",
            ]),
      ]);
    }
    case "essay": {
      if (!q.essay || q.state === "not_started") return join([head(q, "essay"), "Nothing has been submitted for this question."]);
      const r = q.result;
      return join([
        head(q, `Economics essay, out of 20`),
        q.essay.verb ? `Command word: ${q.essay.verb}${q.essay.verbDefinition ? ` — ${q.essay.verbDefinition}` : ""}` : "",
        q.plan ? section("The student's plan", econPlan(q.plan)) : "",
        !r ? section("Draft so far (not marked yet)", q.draft) : "",
        r
          ? join([
              `Mark: ${r.finalMark}/20 (band ${r.band})${r.capped ? " — capped at the one-economy limit" : ""}`,
              section("Criteria", criteriaText(r.criteria)),
              section("Why this band", r.bandReason),
              section("Lift points", bullets(r.lift)),
              section("Flagged figures", bullets(r.flags.map((f) => `"${f.quote}" — ${f.why}`))),
              section("Gaps", bullets(r.gaps.map((g) => `${g.term}: ${g.detail}`))),
              section(`The student's essay (${r.words} words)`, r.essayText),
              r.modelEssay ? section("Band 1 model essay (already shown to the student)", r.modelEssay) : "",
            ])
          : "",
      ]);
    }
    case "englishEssay": {
      if (!q.essay || q.state === "not_started") return join([head(q, "essay"), "Nothing has been submitted for this question."]);
      const r = q.result;
      return join([
        head(q, "English essay, out of 20"),
        q.essay.directive ? `Directive: ${q.essay.directive}${q.essay.directiveDefinition ? ` — ${q.essay.directiveDefinition}` : ""}` : "",
        q.plan ? section("The student's plan", englishPlan(q.plan)) : "",
        !r ? section("Draft so far (not marked yet)", q.draft) : "",
        r
          ? join([
              `Mark: ${r.finalMark}/20 (band ${r.finalBand})${r.knowledgeCapApplied ? " — capped for knowledge errors" : ""}${r.focusCap ? ` — capped at ${r.focusCap} for how well it answered the question` : ""}`,
              section("Criteria", criteriaText(r.criteria)),
              section("Why this band", r.bandReason),
              `Answered the question: ${r.questionFocus}${r.questionFocusReason ? ` — ${r.questionFocusReason}` : ""}`,
              section("Lift points", bullets(r.lift)),
              section("Knowledge errors", bullets(r.knowledgeErrors.map((e) => `"${e.quote}" — ${e.why}`))),
              section(
                "Quote checks",
                bullets(r.quoteFlags.map((f) => (f.status === "near" ? `"${f.quote}" is close but not exact${f.correct ? `; the play reads "${f.correct}"` : ""}` : `"${f.quote}" was not found in the play`))),
              ),
              section("Gaps", bullets(r.gaps.map((g) => `${g.term}: ${g.detail}`))),
              section(`The student's essay (${r.words} words)`, r.essayText),
              r.modelEssay ? section("Band 1 model essay (already shown to the student)", r.modelEssay) : "",
            ])
          : "",
      ]);
    }
  }
}

export interface RenderedAttempt {
  text: string;
}

/**
 * One result as text. Drops WHOLE questions from the end when the reply would pass 40,000 characters and says
 * which were left out and how to ask for them; one question is never cut mid-text. `only` returns a single question.
 */
export function renderAttempt(view: StudentAttemptView, only?: number): string {
  const total = view.questions.length;
  const finished = view.state === "finished";
  const headerLines = [
    `${view.unitTitle} · started ${formatWhen(view.startedAt)}`,
    finished
      ? `Status: finished${view.max > 0 ? ` · mark ${view.marks}/${view.max}` : ""}`
      : `Status: in progress${view.answered > 0 ? ` · ${view.answered} of ${view.total} answered, ${view.marks}/${view.max} so far` : ""}`,
    `result_id: ${view.attemptId}`,
  ];
  const picked = only !== undefined ? view.questions.filter((q) => q.number === only) : view.questions;
  if (only !== undefined && picked.length === 0) {
    return `${headerLines.join("\n")}\n\nThis result has ${total} question${total === 1 ? "" : "s"}; there is no question ${only}.`;
  }
  const blocks = picked.map(renderQuestion);
  const header = headerLines.join("\n");
  const kept: string[] = [];
  let used = header.length;
  for (const b of blocks) {
    if (kept.length > 0 && used + b.length + 8 > MAX_REPLY_CHARS) break;
    kept.push(b);
    used += b.length + 8;
  }
  const body = kept.join("\n\n---\n\n");
  const note =
    kept.length < blocks.length
      ? `\n\nShortened: showing questions ${picked[0].number} to ${picked[kept.length - 1].number} of ${total}. Ask again with question_number for the others.`
      : "";
  return `${header}\n\n${body}${note}`;
}

// ---- things I need to know ---------------------------------------------------------------------------

export function renderThingsToKnow(
  groups: Array<{ unitId: string; unitTitle: string; states: ConceptState[]; concepts: Concept[] }>,
  tz: (d: Date) => string,
): string {
  const parts: string[] = [];
  for (const g of groups) {
    if (g.states.length === 0) continue;
    const rows = g.states.map((s) => {
      const c = g.concepts.find((x) => x.id === s.conceptId);
      const label = c ? (c.term ? `${c.term}: ${c.description}` : c.description) : s.conceptId;
      // the concept_id (with the unit_id on the heading) is what get_concept takes (spec 015 FR-015)
      return `- ${label}\n  concept_id: ${s.conceptId}\n  needs ${s.count} more correct answer${s.count === 1 ? "" : "s"} · last missed ${tz(s.lastMissedAt)}`;
    });
    parts.push(`${g.unitTitle} (unit_id: ${g.unitId})\n${rows.join("\n")}`);
  }
  return parts.length === 0 ? "Nothing to review: every concept is cleared." : parts.join("\n\n");
}

// ---- one concept (spec 015, contracts/mcp-tools.md section 2) ----------------------------------------------------------

/** Exactly what the unit page shows this student for the concept; nothing about questions, answers, marks or feedback. */
export function renderConcept(c: ConceptItem & { unitId: string; unitTitle: string }, tz: (d: Date) => string): string {
  const label = c.term ? `${c.term}: ${c.description}` : c.description;
  const head = lines([
    `Concept: ${label}`,
    `Unit: ${c.unitTitle} (unit_id: ${c.unitId})`,
    `Progress: needs ${c.count} more correct answer${c.count === 1 ? "" : "s"} to clear · last missed ${tz(c.lastMissedAt)}`,
    c.detail ? `What was missing (from the student's latest essay that listed it): ${c.detail}` : null,
  ]);
  const summary = c.bullets && c.bullets.length > 0 ? `Reviewed summary:\n${bullets(c.bullets)}` : "Reviewed summary: none yet. Teach from the description above and the syllabus.";
  return join([head, summary]);
}
