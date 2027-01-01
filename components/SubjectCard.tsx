import Link from "next/link";

import { SUBJECT_ART } from "@/components/SubjectArt";
import type { SubjectCardSummary } from "@/lib/subject-menu";

/**
 * One subject on the home page (spec 016). The whole card is a single link to the subject's page.
 * The drawing is decorative and hidden from screen readers; the link's name is its visible text
 * (the subject, its count and year levels, and the review pill), so there is no aria-label.
 * `toReview` is the number of distinct uncleared concepts over the unarchived units; the pill is
 * left out at zero and when every unit is archived.
 */
export function SubjectCard({ card }: { card: SubjectCardSummary }) {
  const Art = SUBJECT_ART[card.subject.slug];
  const units = `${card.unitCount} ${card.unitCount === 1 ? "unit" : "units"}`;
  const meta = card.allArchived ? "All units archived" : `${units} · ${card.yearLevels}`;

  return (
    <Link href={`/subject/${card.subject.slug}`} className="subject-card">
      <span className="subject-card-art" aria-hidden="true">
        <Art />
      </span>
      <span className="subject-card-body">
        <span className="subject-card-head">
          <span className="subject-card-name">{card.subject.name}</span>
          <svg className="subject-card-chev" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
            <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="subject-card-meta">{meta}</span>
        {!card.allArchived && card.toReview > 0 && (
          <span className="subject-card-pills">
            <span className="rd-pill review">{card.toReview} to review</span>
          </span>
        )}
      </span>
    </Link>
  );
}
