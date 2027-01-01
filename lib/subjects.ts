// The subjects a unit can belong to (spec 016). PUBLIC: safe for the browser and for content
// files. No React here; the drawings live in components/SubjectArt.tsx, keyed by these slugs.
//
// To add a subject: one entry here (alphabetical), one drawing in components/SubjectArt.tsx
// (the compiler fails without it), and at least one unit whose meta.ts names it.

export const SUBJECTS = [
  { slug: "economics", name: "Economics" },
  { slug: "english", name: "English" },
  { slug: "physics", name: "Physics" },
] as const;

export type Subject = (typeof SUBJECTS)[number];
export type SubjectSlug = Subject["slug"];

/**
 * Exact-match lookup over the list. Never indexes an object by the address, so
 * "Physics", "constructor", "__proto__" and "toString" all find nothing.
 */
export function getSubject(slug: string): Subject | undefined {
  return SUBJECTS.find((s) => s.slug === slug);
}
