import { defineConcepts } from "../../concept-helpers";

// PUBLIC — the concepts a student can be asked to relearn in this unit (spec 002).
// Ids are `<unit-id>.c-<slug>`, are never renamed or reused, and descriptions are one line.
// Which questions carry which concept is in ./concept-tags.ts.

export const concepts = defineConcepts("y12-physics-electromagnetism", [
  // --- The motor effect ---
  ["motor-effect-force", "Force on a current-carrying conductor: F = BIL sin θ, with θ between the current and the field"],
  ["motor-effect-direction", "Direction of the motor-effect force: perpendicular to both the current and the field (right-hand rule)"],
  ["motor-effect-angle", "When the motor-effect force is a maximum (conductor perpendicular to the field) or zero (parallel to it)"],
  ["conductor-forces", "Combining the motor-effect force with weight, tension or friction: balanced and accelerating conductors"],
  ["motor-effect-investigation", "Investigating the motor effect: variables, balance readings, and finding B from data"],
  ["parallel-wires-force", "Force between parallel wires: F/l = μ₀I₁I₂/2πr, and how it changes with current, length and separation"],
  ["parallel-wires-direction", "Parallel wires attract when their currents are in the same direction and repel when opposite"],
  ["parallel-wires-net-force", "Net force on a wire near several other wires: add the separate forces as vectors"],

  // --- Charged particles in electric and magnetic fields ---
  ["uniform-electric-field", "Uniform electric field between parallel plates: E = V/d, directed from higher to lower potential"],
  ["electric-work-energy", "Work done on a charge by an electric field: W = qV = qEd, equal to the change in kinetic energy"],
  ["electric-force-acceleration", "Force and acceleration of a charge in an electric field: F = qE and a = qE/m, along the field for positive charges"],
  ["oil-drop", "Balancing the electric force and weight of an oil drop, and Millikan’s evidence that charge is quantised"],
  ["electric-field-trajectories", "Parabolic paths of charges in a uniform electric field, solved like projectile motion"],
  ["magnetic-force-charge", "Size of the magnetic force on a moving charge: F = qvB sin θ, zero when the charge is at rest or moves along the field"],
  ["magnetic-force-charge-direction", "Direction of the magnetic force on positive and negative charges (right-hand rule)"],
  ["magnetic-circular-motion", "Circular motion in a magnetic field: qvB = mv²/r, radius, period and mass spectrometers"],
  ["magnetic-helix", "Helical paths when a charge moves at an angle to a magnetic field: treat each velocity component separately"],
  ["crossed-fields", "Combined electric and magnetic fields: adding the forces, and the velocity selector v = E/B"],
  ["compare-fields", "Comparing the motion of particles in electric, magnetic and gravitational fields"],

  // --- Electromagnetic induction ---
  ["magnetic-flux", "Magnetic flux: Φ = BA cos θ, with θ between the field and the normal to the area"],
  ["faraday-law", "Faraday’s law: the induced emf equals the rate of change of flux, ε = −NΔΦ/Δt"],
  ["emf-from-flux-graphs", "Reading induced emf from the gradient of a flux–time or field–time graph"],
  ["motional-emf", "Emf in a conductor moving through a field: ε = Blv, and which end becomes positive"],
  ["rotating-coil-emf", "Emf in a rotating coil: zero when the flux is greatest, and a maximum of NBAω when the flux is zero"],
  ["lenz-law-direction", "Lenz’s law: an induced current opposes the change in flux that caused it"],
  ["lenz-law-energy", "Why Lenz’s law follows from conservation of energy, and how induced currents slow motion"],
  ["coil-induction", "Induction between magnets, coils and solenoids: poles of a coil, switching, and changing currents"],
  ["transformer-ratios", "Ideal transformers: V_p/V_s = N_p/N_s and V_pI_p = V_sI_s"],
  ["transformer-changing-flux", "How a transformer works, and why it needs AC: a changing flux links the two coils"],
  ["transformer-efficiency", "Energy losses in real transformers (eddy currents, coil resistance, flux leakage) and how they are reduced"],
  ["power-transmission", "Transmission at high voltage and low current: line losses P = I²R, and step-up and step-down transformers"],

  // --- Applications of the motor effect ---
  ["motor-torque", "Torque on a coil: τ = nIAB sin θ, with θ between the field and the normal to the coil, and ways to increase it"],
  ["force-vs-torque", "In a turning motor coil the force on each side is constant but the torque varies with angle, unless the field is radial"],
  ["dc-motor-commutator", "Parts of a DC motor, and how the split-ring commutator keeps the torque in one direction"],
  ["back-emf", "Back emf: why it is induced in a motor, how it depends on speed, and how it sets the current, torque and top speed"],
  ["generator-output", "The emf of a rotating coil: its graph, frequency and peak, and how speed, turns and field change them"],
  ["ac-dc-generators", "AC and DC generators: slip rings give an alternating output and a split ring gives a one-way output"],
  ["compare-motors-generators", "Comparing motors and generators: the same parts with opposite energy changes, and why generators are hard to turn"],
  ["ac-induction-motor", "AC induction motors: the stator’s rotating field induces currents in the squirrel-cage rotor, which follows it"],
  ["magnetic-braking", "Eddy currents and magnetic braking: Faraday’s and Lenz’s laws, conservation of energy, and the effect of slots"],
]);

/** Questions removed from this unit, with the concept each carried. None so far. */
export const retired: Record<string, string | null> = {};
