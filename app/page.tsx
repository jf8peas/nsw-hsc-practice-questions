import { Shell } from "@/components/Shell";
import { SubjectCard } from "@/components/SubjectCard";
import { UNITS } from "@/content";
import { requirePageUser } from "@/lib/auth.server";
import { loadReviewConceptIds } from "@/lib/db/queries/concepts.server";
import { loadArchivedUnitIds } from "@/lib/db/queries/unitArchives.server";
import { subjectCards } from "@/lib/subject-menu";

// Home is the subject menu (spec 016). It takes no query parameters: an old /?all=1 shows the
// normal menu, and "Show all" lives on each subject page.
export default async function HomePage() {
  const { user, degraded } = await requirePageUser();

  // The database being down must never break home: every card counts all units, with no "to
  // review" pills and no error. The two reads fail separately (research R4): an unreadable
  // archive list counts every unit, unreadable review data gives no pills.
  let reviewIds: ReadonlyMap<string, readonly string[]> = new Map();
  let archivedIds: ReadonlySet<string> = new Set();
  if (!degraded) {
    const [reviews, archived] = await Promise.all([loadReviewConceptIds(user.id, UNITS), loadArchivedUnitIds(user.id)]);
    if (reviews.status === "ok") reviewIds = reviews.data;
    if (archived.status === "ok") archivedIds = new Set(archived.data);
  }

  const cards = subjectCards(UNITS, archivedIds, reviewIds);

  return (
    <Shell>
      <h1 className="page-h1">Subjects</h1>
      <p className="page-sub">Choose a subject to see its units.</p>
      <ul className="subject-grid">
        {cards.map((card) => (
          <li key={card.subject.slug}>
            <SubjectCard card={card} />
          </li>
        ))}
      </ul>
    </Shell>
  );
}
