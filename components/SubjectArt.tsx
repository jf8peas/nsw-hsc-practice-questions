// The decorative drawing on each subject card (spec 016), copied from design/v002/subject-art/.
// One drawing per subject slug: the record is typed by the subject list, so adding a subject in
// lib/subjects.ts without a drawing here fails type checking.
//
// Colours come from the design tokens (as inline styles, so var() is certain to resolve), which work here because the SVG is inline. The one
// exception is the economics yellow (#FDE047, the same yellow as the NEW pill, which has no
// token): styles/tokens.css is not edited, so it stays a literal.

import type { ReactElement } from "react";

import type { SubjectSlug } from "@/lib/subjects";

const MUTE = "var(--rd-forest-mute)";
const BLUE = "var(--rd-blue-300)";
const WHITE = "var(--rd-white)";
const HIGHLIGHT = "var(--rd-highlight-bg)";
const DARK = "var(--rd-forest-900)";

const svgProps = {
  viewBox: "0 0 260 132",
  preserveAspectRatio: "xMidYMid slice",
  width: "100%",
  height: "100%",
  "aria-hidden": true,
  focusable: false,
} as const;

function Economics() {
  return (
    <svg {...svgProps} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M84 22V110H184" style={{ stroke: MUTE }} strokeWidth="2" />
      <path d="M84 66H132V110" style={{ stroke: MUTE }} strokeWidth="1.5" strokeDasharray="3 5" />
      <path d="M98 32Q118 62 172 96" style={{ stroke: BLUE }} strokeWidth="3" />
      <path d="M98 98Q142 72 168 30" style={{ stroke: WHITE }} strokeWidth="3" />
      {/* #FDE047: the yellow of .rd-pill.new-pill; it has no token (styles/tokens.css is not edited) */}
      <circle cx="132" cy="68" r="6.5" fill="#FDE047" />
    </svg>
  );
}

function English() {
  return (
    <svg {...svgProps}>
      <g style={{ fill: MUTE }}>
        <rect x="82" y="26" width="92" height="5" rx="2.5" />
        <rect x="82" y="43" width="100" height="5" rx="2.5" />
        <rect x="82" y="60" width="28" height="5" rx="2.5" />
        <rect x="82" y="94" width="96" height="5" rx="2.5" />
        <rect x="82" y="111" width="54" height="5" rx="2.5" />
        <rect x="148" y="77" width="34" height="5" rx="2.5" />
      </g>
      <rect x="115" y="54" width="68" height="17" rx="3" style={{ fill: HIGHLIGHT }} />
      <rect x="78" y="71" width="64" height="17" rx="3" style={{ fill: HIGHLIGHT }} />
      <g style={{ fill: DARK }}>
        <rect x="121" y="60" width="56" height="5" rx="2.5" />
        <rect x="84" y="77" width="52" height="5" rx="2.5" />
      </g>
    </svg>
  );
}

function Physics() {
  return (
    <svg {...svgProps} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="130" cy="66" r="50" style={{ stroke: MUTE }} strokeWidth="1.5" />
      <circle cx="130" cy="66" r="34" style={{ stroke: BLUE }} strokeWidth="2" />
      <circle cx="130" cy="66" r="21" style={{ stroke: BLUE }} strokeWidth="3" />
      <path d="M175 71l5-6 5 6M75 61l5 6 5-6" style={{ stroke: MUTE }} strokeWidth="2" />
      <path d="M159 71l5-6 5 6M91 61l5 6 5-6" style={{ stroke: BLUE }} strokeWidth="2.4" />
      <circle cx="130" cy="66" r="10" style={{ fill: WHITE }} />
      <circle cx="130" cy="66" r="3.5" style={{ fill: DARK }} />
    </svg>
  );
}

export const SUBJECT_ART: Record<SubjectSlug, () => ReactElement> = {
  economics: Economics,
  english: English,
  physics: Physics,
};
