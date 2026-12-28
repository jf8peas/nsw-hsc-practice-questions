import type { Answer } from "@/lib/types";
import { U } from "./build";

// ANSWER KEY — the motor effect. NO "server-only" import here (the validator reads it); only
// re-exported via content/answers/index.ts, which is server-only. Every answer was worked
// independently and checked against the school's key where one could be found
// (see resources/topic012/06-transcription-log.md).

const m = (n: number, correctText: string, why: string): [string, Answer] => [
  `${U}.m${String(n).padStart(3, "0")}`,
  { correctText, rubric: [why] },
];

const s = (n: number, modelAnswer: string, rubric: string[]): [string, Answer] => [
  `${U}.s${String(n).padStart(3, "0")}`,
  { modelAnswer, rubric },
];

export const motorEffectAnswers: Array<[string, Answer]> = [
  m(1, "0.11 kg", "Levitating means the magnetic force balances the weight: BIL = mg, so m = 4.20 × 2.50 × 0.100/9.8 ≈ 0.11 kg."),
  m(2, "F = (0.12)(5)(l)", "The field is into the page and the wire lies in the plane of the page, so the angle between them is 90° whichever way the wire points. F = BIl sin 90° = (0.12)(5)(l); the 25° does not matter."),
  m(3, "5.0 A from Q to P", "I = F/(BL) = 30 × 10⁻³/(20 × 10⁻³ × 0.30) = 5.0 A. The field points from N (left) to S (right); by the right-hand rule a current flowing away from the viewer, Q to P, gives a downward force."),
  m(4, "shifting the pivot in the direction of the weights", "Halving B halves the force F = BIL, and so its torque. Moving the pivot towards the weights shortens the weights' lever arm and lengthens the magnetic force's lever arm, so the torques can balance again."),
  m(5, "138.1 g", "2.0 A changes the reading by +2.6 g, which is 1.3 g per ampere (F = BIL, so the change is proportional to I). Reversing the current reverses the force: 142.0 − 3.0 × 1.3 = 138.1 g."),
  m(6, "0.0294 T", "The gradient is 0.30 g ÷ 5 A = 6.0 × 10⁻⁵ kg A⁻¹. BIL = Δm g, so B = gradient × g/L = 6.0 × 10⁻⁵ × 9.8/0.020 = 0.0294 T."),
  m(7, "1.2 N", "Only the part of the wire perpendicular to the field counts. L sin θ = Y = 0.4 m, so F = BI(L sin θ) = 1.2 × 2.5 × 0.4 = 1.2 N."),
  m(8, "0 N", "The field is into the page and the wire stays in the plane of the page, so it is perpendicular to the field in both positions. F = BIL = 2.50 × 1.80 × 0.300 = 1.35 N both times: no change in magnitude."),
  m(9, "3.4 N", "The wire crosses the square along its diagonal, so the length in the field is 0.4√2 ≈ 0.566 m, and it is perpendicular to the field. F = BIL = 2.0 × 3 × 0.566 ≈ 3.4 N."),
  m(10, "Diagram D", "The force is zero when the current is parallel (or antiparallel) to the field, since sin θ = 0. In Diagram D the current is out of the page and the field is into the page (θ = 180°)."),
  m(11, "5.3 × 10⁻⁶ N up", "F = μ₀I²L/(2πr). From 1 (same direction, attracts): 1.1 × 10⁻⁶ N up. From 3 (opposite direction, repels from below): 4.2 × 10⁻⁶ N up. Total ≈ 5.3 × 10⁻⁶ N up."),
  m(12, "Change to experimental design: double the length of one wire; force produced: F", "F = μ₀I₁I₂l/(2πr), where l is the length over which the wires run side by side. Lengthening only one wire leaves that common length, and so (to a good approximation) the force, unchanged."),
  m(13, "(μ₀/2πa) √3 I², upwards", "B and C each repel A (opposite currents) with F/l = μ₀I²/(2πa), along the lines from B to A and from C to A. The sideways parts cancel; the upward parts add to 2 × cos 30° = √3 times one force."),
  m(14, "0.535 A in the opposite direction.", "I² = F × 2πr/(μ₀l) = 3.78 × 10⁻⁶ × 0.053/(2 × 10⁻⁷ × 3.5) ≈ 0.286, so I ≈ 0.535 A. Repulsion means the currents are in opposite directions."),
  m(15, "60 mm", "In equilibrium μ₀I₁I₂l/(2πr) = mg, so r ∝ I₁I₂. Doubling both currents makes r four times larger: 4 × 15 = 60 mm."),
  m(16, "0.0102 m; opposite directions", "A must be repelled upwards, so the currents are opposite. Per metre: μ₀I²/(2πr) = 0.0200 × 9.8, so r = 2 × 10⁻⁷ × 100²/0.196 ≈ 0.0102 m."),
  m(17, "2.00 × 10⁻⁵ N towards Wire Y", "Only the 4.0 cm section of Y is parallel to X: F = 2 × 10⁻⁷ × 10 × 2.5 × 0.040/0.010 = 2.00 × 10⁻⁵ N. Both currents flow left, so the wires attract. (The two vertical sides give no net vertical force on X.)"),
  m(18, "1.30 kg", "F = μ₀I₁I₂l/(2πr) = 2 × 10⁻⁷ × 18.0² × 4.00/(2.00 × 10⁻³) ≈ 0.130 N. m = F/a = 0.130/0.100 ≈ 1.30 kg."),
  m(19, "2.1 × 10⁻¹ m", "F = mg = 0.042 × 10⁻³ × 9.8 ≈ 4.12 × 10⁻⁴ N. L = F × 2πr/(μ₀I²) = 4.12 × 10⁻⁴ × 0.015/(2 × 10⁻⁷ × 12²) ≈ 0.21 m."),
  m(20, "Magnitude ½F; direction right", "W₁'s current is opposite to W₂'s, so it repels W₂ to the right with F. W₃'s is also opposite, so it repels W₂ to the left; at twice the distance that force is ½F. Resultant: F − ½F = ½F to the right."),

  s(1, "(a) Any two of: the magnetic field strength, the current in the conductor, the length of conductor in the field.\n(b) The conclusion is not valid. The force on a current-carrying conductor is F = BIL sin θ, so it is proportional to sin θ, not to θ. The points look almost straight because sin θ is nearly proportional to θ at small angles, but only 0° to 40° was tested, and the points already flatten: doubling the angle from 20° to 40° raises the force from about 0.0205 N to only 0.0386 N, less than double. Testing up to 90° would show a curve that levels off at a maximum.", [
    "(a) Identifies one variable to control (magnetic field strength, current, or length of conductor in the field).",
    "(a) Identifies a second such variable.",
    "(b) Judges that the conclusion is not valid.",
    "(b) Uses F = BIL sin θ: the force is proportional to sin θ, not θ.",
    "(b) Relates this to the graph: it is only approximately linear at small angles, it flattens at larger angles, or the range tested is too small.",
  ]),
  s(2, "The bar is perpendicular to the field, so F = BIL. By Newton's second law, a = F/m = BIL/m, which is constant because B, I and L are constant and there is no friction.\nThe bar starts from rest (u = 0), so v² = u² + 2ad = 2(BIL/m)d.\nTherefore v = √(2BLId/m). (Equivalently, the work done equals the kinetic energy gained: BILd = ½mv².)", [
    "States the motor-effect force F = BIL.",
    "Uses Newton's second law for the constant acceleration a = BIL/m (or sets the work done Fd equal to the kinetic energy gained).",
    "Uses v² = u² + 2ad with u = 0 (or rearranges ½mv² = BILd) to reach the given expression.",
  ]),
  s(3, "(a) With no current the scales still read the mass of the plastic box and wire (55.77 g), because they were not zeroed (tared) first.\n(b) Diagram: the horizontal section of wire, the field across it from one magnet to the other, and the magnetic force on the wire pointing down. The force is F = BIL sin θ with θ = 90°, so F = BIL and it increases in proportion to I. The force on the wire is downwards, so the scales must push up with weight + BIL, and the reading rises as I increases.\n(c) 9.8 × 10⁻³ (÷ 1000 to change g to kg, then × 9.8).\n(d) N = mg + BIL, so the gradient of force against current is BL. Gradient = 0.1566 g A⁻¹ × 9.8 × 10⁻³ = 1.535 × 10⁻³ N A⁻¹. B = 1.535 × 10⁻³/0.008 ≈ 0.19 T.", [
    "(a) The intercept is the mass of the box and wire, or the scales were not zeroed first.",
    "(b) Uses F = BIL (sin θ = 1) to show that the magnetic force increases with the current.",
    "(b) The force on the wire acts downwards, adding to the weight, so the scales read more (with a diagram or a description of one).",
    "(c) Factor of 9.8 × 10⁻³ (9.8/1000).",
    "(d) Links the gradient to BL, for example B = gradient × 9.8 × 10⁻³/L.",
    "(d) B ≈ 0.19 T.",
  ]),
  s(4, "(a) The force of gravity (weight, mg) acts downwards, and the magnetic force from the motor effect (BId) acts upwards. The rod is stationary, so they are equal in size.\n(b) Fix the rail spacing d and measure it with a ruler. Adjust the voltage V (and so the current I), or the field strength B, until the rod stays at rest without being held. Measure the current with an ammeter in series and the field strength with a magnetic field sensor. At that point the magnetic force balances the weight, BId = mg, so the mass is m = BId/g.", [
    "(a) Weight (gravity) acting downwards.",
    "(a) Magnetic (motor effect) force acting upwards.",
    "(b) Adjusts the current (voltage) or the field strength until the rod is stationary.",
    "(b) Measures the current I, the field strength B and the rail spacing d.",
    "(b) Equates BId = mg to calculate m = BId/g.",
  ]),
  s(5, "(a) F = BIL = 2.5 × 2.8 × 0.30 = 2.1 N. The field is horizontal (outward from the magnet) and the current flows through the rod from right to left, so by the right-hand rule the force is vertically upwards (not along the rails).\n(b) Weight = mg = 0.500 × 9.8 = 4.9 N down. The net vertical force from the weight and the magnetic force is 4.9 − 2.1 = 2.8 N down. Its component along the rails is 2.8 sin 60° ≈ 2.42 N, so a = 2.42/0.500 ≈ 4.8 m s⁻² down the rails.\n(c) With the switch open no current flows through the rod, so there is no motor-effect force opposing the weight. The only force component along the rails is that of the weight, so a = g sin 60° ≈ 8.5 m s⁻² down the rails, which is greater than before.", [
    "(a) F = BIL = 2.1 N.",
    "(a) Direction vertically upwards.",
    "(b) Finds the weight, 4.9 N.",
    "(b) Finds the net force along the rails, (4.9 − 2.1) sin 60° ≈ 2.4 N.",
    "(b) a ≈ 4.8 m s⁻² down the rails.",
    "(c) With the switch open there is no current in the rod.",
    "(c) So there is no magnetic force on the rod opposing its weight.",
    "(c) The acceleration down the rails is greater (g sin 60° ≈ 8.5 m s⁻²).",
  ]),
  s(6, "(a) Upwards (up the page): the current flows to the right through the rod and the field is into the page.\n(b) The rod is in equilibrium, so the upward forces balance its weight: 2T + BIL = mg.\nm = (2 × 4.5 + 2.3 × 1.3 × 0.50)/9.8 = (9.0 + 1.495)/9.8 ≈ 1.07 kg.", [
    "(a) Upwards (up the page).",
    "(b) Balances the forces: mg = 2T + BIL.",
    "(b) m ≈ 1.07 kg (1.1 kg).",
  ]),
  s(7, "The component of the wire's length perpendicular to the field is L sin 48° = 0.82 m, so F = BIL sin θ = 3.6 × 2.5 × 0.82 ≈ 7.4 N.\nBy the right-hand rule, with the current down and to the left and the field to the right, the force is out of the page.", [
    "F ≈ 7.4 N.",
    "Direction: out of the page.",
  ]),
  s(8, "The positive terminal of the battery is at the top, so the current flows clockwise: V → W → X → Y → Z.\n(a) In WX the current is down the page and the field is to the left, so the force is into the page.\n(b) In XY the current is down and to the left. Only its downward component is perpendicular to the field, so the force is again into the page.\n(c) In YZ the current is to the left, parallel to the field, so there is no force (zero).", [
    "(a) Into the page.",
    "(b) Into the page.",
    "(c) No force (zero), because YZ is parallel to the field.",
  ]),
  s(9, "(a) F = BIL = 0.5 × 0.6 × 1.5 = 0.45 N.\n(b) The claim is valid in principle, though incomplete. The conductor moves because of the motor effect: a current-carrying conductor in a magnetic field experiences a force. A DC motor uses the same effect on the opposite sides of a coil, where the currents are in opposite directions, so the forces are opposite and produce a torque that turns the coil. A motor also needs a split-ring commutator, which reverses the current every half turn, to keep turning in one direction; a single straight conductor would only be pushed one way.\n(c) As the motor speeds up, the changing flux through its coil induces a back emf that opposes the supply (Lenz's law), so the net voltage and the current fall. After t₁ the motor turns at a constant speed, so the back emf, and therefore the current, is constant and the curve is flat. The current does not reach zero because the motor still needs some energy: heat is produced in the resistance of its coils (and work is done against friction), so the back emf stays slightly less than the supply voltage.", [
    "(a) Uses F = BIL with correct substitution.",
    "(a) F = 0.45 N.",
    "(b) Assesses the claim as valid (or partly valid).",
    "(b) Explains the observation as the motor effect: a force on a current-carrying conductor in a magnetic field.",
    "(b) Applies it to a DC motor: opposite forces on the two sides of the coil produce a torque that turns it.",
    "(c) A back emf is induced in the turning coil, opposing the supply and reducing the current.",
    "(c) After t₁ the speed, and so the back emf and the current, is constant.",
    "(c) The current stays above zero because energy is still lost as heat in the resistance (or to friction).",
  ]),
  s(10, "(a) With the current on, only the bottom side of the coil (length w) gives a vertical force. For N turns this force is F = NBIw. The arms of the balance are equal, so for the beam to balance again this force must equal the weight of the added mass: NBIw = mg. Therefore B = mg/(NIw).\n(The coil's own mass M cancels, because the system was already balanced before the current was switched on.)\n(b) The parts of the two long sides that are in the field carry currents in opposite directions, so the forces on them are equal, opposite and horizontal. They cancel and have no effect on the vertical balance, so L does not appear.", [
    "(a) Force on the bottom side of the coil is F = NBIw (includes N).",
    "(a) Equates this force (or its torque) to the weight mg of the added mass, with equal arms.",
    "(a) B = mg/(NIw).",
    "(b) The forces on the two long sides are equal, opposite and horizontal, so they cancel.",
  ]),
  s(11, "1. Hang a light, straight copper wire so that it is free to swing between the poles of a horseshoe magnet, perpendicular to the field. Connect it through a switch to a DC power supply, with a resistor to limit the current.\n2. Note the direction of the field (N to S) and of the current. Close the switch briefly and record the direction in which the wire moves; this is the direction of the force.\n3. Keep the magnet as it is and reverse the current by swapping the connections at the power supply. Close the switch and record the direction of movement.\n4. Return the current to its first direction, then reverse the field by turning the magnet over so its poles are swapped. Close the switch and record the direction again.\n5. Change only one variable at a time, keep the size of the current, the magnet and the wire the same, and repeat each trial. The force should reverse each time either the current or the field is reversed.", [
    "Describes a set-up in which the direction of the force on a wire in a magnetic field can be observed.",
    "Describes reversing the direction of the magnetic field and observing the force.",
    "Describes reversing the direction of the current and observing the force.",
    "Changes only one variable at a time (keeps the other unchanged).",
  ]),
  s(12, "Top side of the loop (2 cm from the wire, current in the same direction, so attracted): F = 2 × 10⁻⁷ × 3 × 2 × 0.04/0.02 = 2.4 × 10⁻⁶ N upwards.\nBottom side (4 cm from the wire, current in the opposite direction, so repelled): F = 2 × 10⁻⁷ × 3 × 2 × 0.04/0.04 = 1.2 × 10⁻⁶ N downwards.\nThe forces on the two short sides are equal and opposite, so they cancel.\nNet force = 2.4 × 10⁻⁶ − 1.2 × 10⁻⁶ = 1.2 × 10⁻⁶ N upwards, towards the wire.", [
    "Force on the near side = 2.4 × 10⁻⁶ N towards the wire (attraction).",
    "Force on the far side = 1.2 × 10⁻⁶ N away from the wire (repulsion).",
    "Net force = 1.2 × 10⁻⁶ N upwards (towards the wire), with the direction stated.",
  ]),
  s(13, "Y's current is in the same direction as Z's, so Y attracts Z; X's current is in the opposite direction, so X repels Z. For no net force these must be equal in size.\nμ₀I_YI_Z/(2πd) = μ₀I_XI_Z/(2π(d + 2.0)), with distances in cm, so 5.0/d = 10.0/(d + 2.0).\n5.0(d + 2.0) = 10.0d, so 5.0d = 10.0 and d = 2.0 cm (0.020 m).", [
    "Uses F/l = μ₀I₁I₂/(2πr) for the forces on Z from Y and from X.",
    "Equates the two forces, with X a distance (d + 2.0 cm) from Z.",
    "d = 2.0 cm (0.020 m).",
  ]),
  s(14, "All three currents are in the same direction, so A attracts B upwards and C attracts B downwards. The net force on B is zero, so these are equal in size:\nμ₀I_A(2)/(2π × 0.08) = μ₀(1)(2)/(2π × 0.05).\nI_A/0.08 = 1/0.05, so I_A = 1.6 A.", [
    "Uses the force between parallel wires, F/l = μ₀I₁I₂/(2πr).",
    "Equates the force on B from A with the force on B from C.",
    "I_A = 1.6 A.",
  ]),
  s(15, "(a) F = μ₀I₁I₂l/(2πr) = 2 × 10⁻⁷ × 3.0 × 5.0 × 4.6/0.17 ≈ 8.1 × 10⁻⁵ N. The currents are in the same direction, so the wires attract: the force on Y is to the left, towards X.\n(b) B = μ₀I₁/(2πr) = 2 × 10⁻⁷ × 3.0/0.17 ≈ 3.5 × 10⁻⁶ T. (Or B = F/(I₂l) = 8.1 × 10⁻⁵/(5.0 × 4.6).)", [
    "(a) F ≈ 8.1 × 10⁻⁵ N.",
    "(a) Direction: to the left, towards wire X.",
    "(b) Uses B = μ₀I/(2πr) with the current in X (or B = F/(Il) with the current in Y).",
    "(b) B ≈ 3.5 × 10⁻⁶ T.",
  ]),
  s(16, "Distance from C to A, and from C to B: r = √(2.0² + 2.0²) mm ≈ 2.83 × 10⁻³ m, at 45° to the vertical.\nA on C (opposite currents, repels C down and to the right): F_A = 2 × 10⁻⁷ × 120 × 80 × 0.10/(2.83 × 10⁻³) ≈ 0.068 N.\nB on C (same direction, attracts C up and to the right): F_B = 2 × 10⁻⁷ × 80 × 80 × 0.10/(2.83 × 10⁻³) ≈ 0.045 N.\nVertical components: 0.068 sin 45° ≈ 0.048 N down and 0.045 sin 45° ≈ 0.032 N up, so the net vertical force on C is 0.016 N down.\nReading = 0.016/9.8 ≈ 1.6 × 10⁻³ kg, which the scales show as 0.002 kg.", [
    "Finds the distance from C to each of the other conductors, 2.83 mm.",
    "Finds the sizes of the two forces on C (about 0.068 N from A and 0.045 N from B).",
    "Identifies that A repels C (downwards) and B attracts C (upwards).",
    "Finds the net vertical force using components at 45°: about 0.016 N down.",
    "Reading ≈ 0.0016 kg (0.002 kg on the display).",
  ]),
  s(17, "(a) Up the page, away from the other wire: the currents are in opposite directions, so the wires repel.\n(b) F/l = μ₀I₁I₂/(2πr) = 2 × 10⁻⁷ × 3 × 5/0.12 = 2.5 × 10⁻⁵ N m⁻¹. (The 80 cm length is not needed for the force per unit length.)", [
    "(a) Up the page (away from the 5 A wire).",
    "(b) Uses F/l = μ₀I₁I₂/(2πr) with r = 0.12 m.",
    "(b) 2.5 × 10⁻⁵ N m⁻¹.",
  ]),
  s(18, "F = BId = 0.24 × 48 × 0.120 ≈ 1.38 N.\na = F/m = 1.38/0.72 ≈ 1.9 m s⁻², along the rails to the right, away from the battery (right-hand rule: current towards the viewer, field down).", [
    "Finds the force, F = BIL ≈ 1.4 N.",
    "a = F/m ≈ 1.9 m s⁻² (to the right, away from the battery).",
  ]),
  s(19, "(a) F = μ₀I₁I₂l/(2πr), so r = μ₀I₁I₂l/(2πF) = 2 × 10⁻⁷ × 5 × 5 × 0.50/(4 × 10⁻⁶) = 0.625 m ≈ 0.63 m.\n(b) Opposite directions, because the wires repel each other.", [
    "(a) Rearranges F = μ₀I₁I₂l/(2πr) for the separation, with correct substitution.",
    "(a) 0.625 m (0.63 m).",
    "(b) Opposite directions.",
  ]),
  s(20, "(a) F = μ₀I₁I₂l/(2πd), so d = μ₀I₁I₂l/(2πF) = 2 × 10⁻⁷ × 1 × 1 × 0.20/(25 × 10⁻³) = 1.6 × 10⁻⁶ m.\n(b) Sketch: two parallel wires with currents in the same direction, circular field lines around each, and an arrow on each wire pointing towards the other.\nEach current-carrying wire produces a circular magnetic field around itself, with its direction given by the right-hand grip rule. Each wire therefore sits in the magnetic field of the other, perpendicular to that field, so it experiences a force by the motor effect. By the right-hand rule, when the currents are in the same direction each force points towards the other wire, so the wires attract with equal and opposite forces (Newton's third law).", [
    "(a) Rearranges F = μ₀I₁I₂l/(2πd) for d.",
    "(a) Substitutes in SI units (l = 0.20 m, F = 25 × 10⁻³ N).",
    "(a) d = 1.6 × 10⁻⁶ m.",
    "(b) Each current produces a magnetic field around its wire.",
    "(b) Each wire is in the other's field, so it experiences a motor-effect force, which is attractive for currents in the same direction.",
    "(b) Gives a correct sketch (or describes one) showing the fields, or the forces towards each other.",
  ]),
];
