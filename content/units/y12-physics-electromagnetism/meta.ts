import type { UnitMeta } from "@/lib/types";

export const meta: UnitMeta = {
  id: "y12-physics-electromagnetism",
  year: "Year 12",
  subject: "physics",
  topic: "Module 6: Electromagnetism",
  type: "Topic Quiz",
  title: "Electromagnetism",
  description:
    "Module 6 of the HSC Physics course (2017 syllabus, examined in the 2027 HSC). It covers charged particles in electric and magnetic fields, the motor effect (the forces on current-carrying conductors and between parallel wires), electromagnetic induction (magnetic flux, Faraday’s and Lenz’s laws, transformers and power transmission), and applications of the motor effect (DC motors, back emf, generators, AC induction motors and magnetic braking). Every question comes word for word from a school trial or half-yearly paper, with its source shown; no HSC questions are used, so past HSC papers stay unseen for full practice. Each attempt draws 5 multiple-choice and 4 short-answer questions.",
  created: "2026-12-28",
  order: 1,
  conceptsReady: true,
  explanationsComplete: true,
  quiz: {
    short: 4,
    mc: 5,
    passMark: 55,
    groups: [
      { group: "mc", n: 5 },
      { group: "sa", n: 4 },
    ],
  },
  guide: {
    title: "Data sheet values",
    items: [
      { label: "Acceleration due to gravity at Earth's surface", text: "g = 9.8 m s⁻²" },
      { label: "Magnetic permeability constant", text: "μ₀ = 4π × 10⁻⁷ N A⁻²" },
      { label: "Charge on electron", text: "qₑ = −1.602 × 10⁻¹⁹ C" },
      { label: "Mass of electron", text: "mₑ = 9.109 × 10⁻³¹ kg" },
      { label: "Mass of proton", text: "mₚ = 1.673 × 10⁻²⁷ kg" },
      { label: "Mass of neutron", text: "mₙ = 1.675 × 10⁻²⁷ kg" },
      { label: "Atomic mass unit", text: "u = 1.661 × 10⁻²⁷ kg" },
    ],
  },
};
