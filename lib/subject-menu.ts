// Pure grouping for the subject menu and the subject page (spec 016). No React, no database:
// the pages and their tests share exactly the same logic. It takes the units as an argument and
// never reads UNITS itself, so tests can pass their own.

import { YEARS, unitCanArchive } from "@/content";
import { SUBJECTS, type Subject, type SubjectSlug } from "@/lib/subjects";
import type { Unit, Year } from "@/lib/types";

/** One year's units, newest first. */
export interface YearUnits {
  year: Year;
  units: Unit[];
}

/** Years in `YEARS` order (Year 12, then Year 11), each list newest first; years with no units are left out. */
export function groupByYear(units: readonly Unit[]): YearUnits[] {
  return YEARS.map((year) => ({
    year,
    units: units.filter((u) => u.year === year).sort((a, b) => b.created.localeCompare(a.created)),
  })).filter((g) => g.units.length > 0);
}

export interface SubjectUnitRow {
  unit: Unit;
  /** The signed-in student has archived this unit (shown muted, with "Unarchive"). */
  archived: boolean;
  /** Old enough to archive (14+ Sydney days) and not already archived. */
  canArchive: boolean;
  /** Shown now: not archived, or "Show all" is on. */
  visible: boolean;
}

export interface SubjectYearRow {
  year: Year;
  /** Every unit in the year is archived and "Show all" is off: the year and its heading are left out. */
  hidden: boolean;
  units: SubjectUnitRow[];
  /** The rows to render with the current "Show all" setting. */
  visibleUnits: SubjectUnitRow[];
}

export interface SubjectUnitsView {
  years: SubjectYearRow[];
  /** Every year is hidden and "Show all" is off: the page shows one line instead. */
  allArchived: boolean;
  /** Anything is archived or old enough to archive, so the "Show all" switch is worth showing. */
  showSwitch: boolean;
}

/** What one subject page shows, given that subject's units. */
export function subjectUnitsView(
  subjectUnits: readonly Unit[],
  archivedIds: ReadonlySet<string>,
  showAll: boolean,
  now: Date = new Date(),
): SubjectUnitsView {
  const years = groupByYear(subjectUnits).map((group) => {
    const rows = group.units.map((unit) => {
      const archived = archivedIds.has(unit.id);
      return {
        unit,
        archived,
        canArchive: !archived && unitCanArchive(unit, now),
        visible: showAll || !archived,
      };
    });
    return {
      year: group.year,
      hidden: !showAll && rows.every((r) => r.archived),
      units: rows,
      visibleUnits: rows.filter((r) => r.visible),
    };
  });

  const allArchived = !showAll && years.length > 0 && years.every((y) => y.hidden);
  const showSwitch = years.some((y) => y.units.some((u) => u.archived || u.canArchive));
  return { years, allArchived, showSwitch };
}

export interface SubjectCardSummary {
  subject: Subject;
  /** Units the student has not archived. */
  unitCount: number;
  /** "Year 11 & 12", "Year 12" or "Year 11", from the unarchived units; empty when none are left. */
  yearLevels: string;
  /** The subject has units and every one is archived. */
  allArchived: boolean;
  /** Distinct uncleared concepts across the unarchived units (a shared skill counts once); 0 when allArchived. */
  toReview: number;
}

function yearLevelsLabel(units: readonly Unit[]): string {
  const numbers = [...new Set(units.map((u) => u.year.replace("Year ", "")))].sort((a, b) => Number(a) - Number(b));
  if (numbers.length === 0) return "";
  return `Year ${numbers.join(" & ")}`;
}

/**
 * One card per subject that has at least one unit, in list order. `archivedIds` is empty when
 * the archive list is unknown (every unit counts); `reviewIds` is empty when the review data is
 * unknown (no pills).
 */
export function subjectCards(
  units: readonly Unit[],
  archivedIds: ReadonlySet<string>,
  reviewIds: ReadonlyMap<string, readonly string[]>,
): SubjectCardSummary[] {
  const cards: SubjectCardSummary[] = [];
  for (const subject of SUBJECTS) {
    const all = units.filter((u) => u.subject === (subject.slug as SubjectSlug));
    if (all.length === 0) continue;
    const open = all.filter((u) => !archivedIds.has(u.id));
    const distinct = new Set<string>();
    for (const u of open) for (const id of reviewIds.get(u.id) ?? []) distinct.add(id);
    cards.push({
      subject,
      unitCount: open.length,
      yearLevels: yearLevelsLabel(open),
      allArchived: open.length === 0,
      toReview: distinct.size,
    });
  }
  return cards;
}
