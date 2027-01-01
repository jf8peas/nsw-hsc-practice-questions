import { notFound } from "next/navigation";

import { Shell } from "@/components/Shell";
import { UnitCard } from "@/components/UnitCard";
import { UNITS } from "@/content";
import { requirePageUser } from "@/lib/auth.server";
import { loadReviewConceptIds } from "@/lib/db/queries/concepts.server";
import { loadArchivedUnitIds } from "@/lib/db/queries/unitArchives.server";
import { subjectUnitsView } from "@/lib/subject-menu";
import { getSubject } from "@/lib/subjects";

export default async function SubjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ subject: string }>;
  searchParams: Promise<{ all?: string }>;
}) {
  const { user, degraded } = await requirePageUser();
  const { subject: slug } = await params;
  // Exact match over the subject list: "Physics", "constructor" and "__proto__" find nothing.
  const subject = getSubject(slug);
  const units = subject ? UNITS.filter((u) => u.subject === subject.slug) : [];
  // A page exists when a card would: a listed subject with no units is not found either.
  if (!subject || units.length === 0) notFound();

  const query = (await searchParams) ?? {};
  const showAll = query.all === "1";

  // The database being down must never break the page: no "to review" pills, no archive
  // actions, no switch, no error. The two reads fail separately (research R4).
  let reviewCounts: ReadonlyMap<string, number> = new Map();
  let archivedIds: ReadonlySet<string> = new Set();
  let archivesOk = false;
  if (!degraded) {
    const [reviews, archived] = await Promise.all([
      loadReviewConceptIds(user.id, units),
      loadArchivedUnitIds(user.id),
    ]);
    if (reviews.status === "ok") {
      reviewCounts = new Map([...reviews.data].map(([unitId, ids]) => [unitId, ids.length]));
    }
    if (archived.status === "ok") {
      archivedIds = new Set(archived.data);
      archivesOk = true;
    }
  }

  const view = subjectUnitsView(units, archivedIds, showAll);
  const showSwitch = archivesOk && view.showSwitch;
  const here = `/subject/${subject.slug}`;

  return (
    <Shell backHref="/">
      <div className="units-head">
        <div style={{ minWidth: 0 }}>
          <h1 className="page-h1">{subject.name}</h1>
          <p className="page-sub">Pick a unit to practise.</p>
        </div>
        {showSwitch && (
          <a
            className={`show-all-switch${showAll ? " on" : ""}`}
            href={showAll ? here : `${here}?all=1`}
            role="switch"
            aria-checked={showAll}
          >
            <span className="show-all-knob" aria-hidden="true" />
            <span className="show-all-label">{showAll ? "Show all on" : "Show all"}</span>
          </a>
        )}
      </div>

      {view.allArchived && (
        <div className="units-archived-note">
          All {subject.name} units archived. Turn on Show all to see them.
        </div>
      )}

      {view.years.map((group) => {
        if (group.hidden) return null;
        return (
          <div key={group.year} style={{ marginBottom: 28 }}>
            <h2 className="eyebrow subject-year">{group.year}</h2>
            {group.visibleUnits.map(({ unit, archived, canArchive }) => (
              <UnitCard
                key={unit.id}
                unit={unit}
                toReview={reviewCounts.get(unit.id)}
                archived={archived}
                canArchive={canArchive}
                archivesOk={archivesOk}
              />
            ))}
          </div>
        );
      })}
    </Shell>
  );
}
