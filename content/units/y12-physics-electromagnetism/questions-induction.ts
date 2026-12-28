import type { Question } from "@/lib/types";
import { mc, sa } from "./build";
import * as d from "./diagram-induction";

// PUBLIC — electromagnetic induction: MC m057–m118, SA s057–s104, in syllabus order (flux,
// induced emf, Lenz's law and solenoids, transformers, transformer losses, transmission). Sources
// are shown with each question; see resources/topic012/06-transcription-log.md for every change
// made in transcription.
export const inductionQuestions: Question[] = [
  // --- Magnetic flux ---
  mc(57, "Ascham 2024 Trial, Q12",
    "A metal wire loop has an area of 4.0 × 10⁻⁴ m².\nThe plane of the coil is positioned at 55° to the direction of a magnetic field of 0.50 T.\nWhat is the value of the magnetic flux through the wire loop?",
    ["5.75 × 10⁻⁵ Wb", "1.64 × 10⁻⁴ Wb", "2.00 × 10⁻⁴ Wb", "4.00 × 10⁻⁴ Wb"],
    { svg: d.loopAt55(), alt: "Side view: horizontal magnetic field lines point right, B = 0.50 T. A single loop of wire, seen edge-on, is at 55° to the field lines." }),

  mc(58, "Caringbah 2024 Trial, Q19",
    "A ring is hung by a fishing line so that it sits within a magnetic field as shown below.\nDetermine the change in flux when the ring spins from its position by 120°.",
    ["−3/2 BA", "−1/2 BA", "1/2 BA", "2/3 BA"],
    { svg: d.ringInField(), alt: "A ring hangs from a vertical line, face-on in a magnetic field directed into the page." }),

  mc(59, "Knox 2022 Trial, Q13",
    "The four images below show a magnetic field passing through a loop of wire which is free to rotate about the vertical axis within the magnetic field. The loops of wire in L and N are the same size. The loops of wire in M and O are the same size.\nThe change in flux that occurs when each loop of wire rotates at the same speed is:",
    ["equal in L and N.", "greatest in M and least in O.", "greater in M than in L.", "greatest in L and least in M."],
    { svg: d.fourLoops(), alt: "Four loops, each with field lines passing through to the right. L: a large loop with five closely spaced field lines. N: a large loop with three widely spaced field lines. M: a small loop with three widely spaced field lines. O: a small loop with five closely spaced field lines." }),

  mc(60, "Sydney Grammar 2022 Trial, Q3",
    "A square loop of wire of side length 0.15 m is placed in a magnetic field of 5.2 T as shown below.\nCalculate the magnetic flux, Φ, through the loop.",
    ["0.059 Wb", "0.101 Wb", "0.117 Wb", "0.78 Wb"],
    { svg: d.squareLoopTilted(), alt: "Top view: a square loop of side 0.15 m in a magnetic field into the page. Side view: the field lines point right, B = 5.2 T, and the loop, seen edge-on and 0.15 m long, is at 60° to the field lines." }),

  mc(61, "Sydney Grammar 2024 Trial, Q4",
    "A rectangular coil with sides of length 0.04 m and 0.06 m is placed in a uniform magnetic field B of strength 0.03 T so that the plane of the coil is perpendicular to the field direction, as shown.\nThe magnetic flux through the coil is",
    ["3.6 × 10⁻⁵ Wb", "7.2 × 10⁻⁵ Wb", "3.6 × 10⁻¹ Wb", "7.2 × 10⁻¹ Wb"],
    { svg: d.rectCoilField(), alt: "A rectangular coil lies in the plane of the page in a magnetic field of 0.03 T directed into the page." }),

  // --- Induced emf: Faraday's and Lenz's laws ---
  mc(62, "Baulkham Hills 2021 Trial, Q2",
    "A conductor moves through a magnetic field,\nIn which direction does the current flow in the external circuit?",
    ["There is no induced current", "Anti-clockwise", "Clockwise", "Vertically"],
    { svg: d.barOnRailsOut(), alt: "A bar moves left at speed v along two horizontal rails a distance w apart, in a magnetic field out of the page. The rails are joined together at their right-hand ends." }),

  mc(63, "Baulkham Hills 2022 Trial, Q17",
    "A conductor, which is connected to an ammeter, is moved by a force F through a magnetic field, as shown below.\nThe direction of the conventional current in the conductor and the reason why it must be in this direction is:",
    ["Direction: up the page; reason: the motor effect", "Direction: up the page; reason: the law of conservation of energy", "Direction: down the page; reason: the law of conservation of energy", "Direction: no current; reason: there is not a complete circuit"],
    { svg: d.conductorAmmeter(), alt: "A vertical conductor in a magnetic field into the page is joined at both ends to an ammeter on its left. A force F moves the conductor to the right through the field." }),

  mc(64, "Caringbah 2020 Trial, Q20",
    "A conducting rod is placed on a U shaped metal conductor containing a 9 Ohm resistor. The rod is moved to the right at a constant speed of 6.2 m s⁻¹ through a 0.33 T magnetic field as shown.\nWhat is the magnitude of the current induced in the rod?",
    ["62 mA.", "68 mA.", "91 mA.", "186 mA."],
    { svg: d.rodUResistor(), alt: "A U-shaped conductor with a 9.0 Ω resistor at its closed left end and rails 30 cm apart. A vertical rod 40 cm long lies across the rails and moves right at 6.2 m/s in a 0.33 T field directed into the page." }),

  mc(65, "Girraween 2020 Trial, Q10",
    "The diagram below shows a circular loop of conducting wire in a uniform magnetic field directed into the page.\nThe loop is moved from point A to point B in the plane perpendicular to the field lines. Which statement is true when the coil is moving?",
    ["The flux through the coil remains unchanged.", "A clockwise current is induced.", "An anticlockwise current is induced.", "The coil experiences a change in flux."],
    { svg: d.loopAtoB(), alt: "A uniform magnetic field into the page fills the whole diagram. A circular loop is centred on point A on the left; point B is further right, also inside the field." }),

  mc(66, "Girraween 2020 Trial, Q14",
    "A bar magnet is lowered at constant speed through a wire ring, as shown in the diagram.\nWhich of the following graphs best represents the variation of the current induced in the ring, I, with time, t?",
    ["Graph A", "Graph B", "Graph C", "Graph D"],
    { svg: d.magnetRingGraphs(), alt: "A bar magnet, north pole down, is lowered through a horizontal wire ring. Four graphs of I against t. Graph A: two humps, both positive. Graph B: one positive hump. Graph C: a positive hump, then a negative hump. Graph D: a constant positive value that switches to a constant negative value." }),

  mc(67, "Girraween 2024 Trial, Q3",
    "An 18.5 cm diameter wire loop is initially oriented perpendicular to a 1.5 T magnetic field. In 0.20 s, the loop is rotated so its plane is parallel to the field direction.\nWhat is the average induced emf in the loop?",
    ["0.10 V", "0.02 V", "0.20 V", "1.50 V"]),

  mc(68, "James Ruse 2019 Trial, Q20",
    "The graph below shows how the magnetic flux through a loop of wire varies with time. Five particular times are marked with symbols: P, Q, R, S, T.\nWhich of the following correctly compares the magnitude of the induced emf at these times?",
    ["Largest emf: P; smallest non-zero emf: R; emf = 0: Q, S", "Largest emf: P; smallest non-zero emf: T; emf = 0: Q, S", "Largest emf: S; smallest non-zero emf: Q; emf = 0: P, R, T", "Largest emf: Q; smallest non-zero emf: S; emf = 0: P, R, T"],
    { svg: d.fluxFiveTimes(), alt: "Graph of flux Φ against time. The flux is constant and positive at P, falls steeply through zero at Q, is constant and negative at R, rises less steeply through zero at S, and is constant and slightly positive at T." }),

  mc(69, "James Ruse 2020 Trial, Q17",
    "A magnetic field of strength B links a coil. The direction of the field is normal to the plane of the coil.\nWhich of the following graphs shows how the induced emf, ε in the coil varies with t?",
    ["Graph A", "Graph B", "Graph C", "Graph D"],
    { svg: d.triangularBGraphs(), alt: "Graph of B against t: a triangular wave that starts at its lowest value and rises first. Four graphs of ε against t. Graph A: a triangular wave starting at its lowest value. Graph B: a triangular wave starting at its highest value. Graph C: a smooth wave starting at its lowest value. Graph D: a square wave that starts negative, then switches between constant positive and constant negative values." }),

  mc(70, "James Ruse 2021 Trial, Q18",
    "In a famous magic trick, a magician stands inside a metal ring attached to a lightweight curtain. The magician throws the ring into the air (1), and is momentarily hidden by the curtain (2). When the curtain falls down again, the magician has been replaced by a rabbit (3).\nWhich of the following graphs is consistent with the predicted emf induced by the movement of the ring in the Earth’s magnetic field?",
    ["Graph A", "Graph B", "Graph C", "Graph D"],
    { svg: d.ringThrownGraphs(), alt: "A horizontal metal ring lies on the ground (1), is thrown up with a curtain hanging from it (2), and is back on the ground (3). Four graphs of EMF against time. Graph A: a constant positive value. Graph B: a straight line falling from positive to negative. Graph C: zero throughout. Graph D: a single positive hump." }),

  mc(71, "James Ruse 2022 Trial, Q15",
    "A very long straight wire carries a DC current I. A rectangular metallic wire loop moves with velocity v in the same plane of the wire, as shown in the diagram below.\nIn which cases will the coil experience an induced current?",
    ["I and II", "I and III", "II and III", "I, II and III"],
    { svg: d.loopsNearWire(), alt: "Top view of three cases. In each, a long wire carries a current I up the page and a rectangular loop is to its right. (I): the loop moves directly away from the wire. (II): the loop moves diagonally, away from the wire and up the page. (III): the loop moves up the page, parallel to the wire." }),

  mc(72, "James Ruse 2024 Trial, Q15",
    "A coil of wire is rotating about a vertical axis in a magnetic field that is directed 45° below the horizontal:\nWhich set of changes will result in the largest reading on the voltmeter?",
    ["Double r and halve l.", "Increase both l and r by 50 %.", "Rotate the magnetic field to vertical and double r.", "Rotate the magnetic field to horizontal and double l."],
    { svg: d.tiltedFieldCoil(), alt: "A rectangular coil joined to a voltmeter rotates about a vertical axis. Its vertical sides have length l and its horizontal sides are marked r. The magnetic field points down at 45° to the horizontal. A side view shows the field 45° below the horizontal." }),

  mc(73, "Kincoppal 2023 Trial, Q16",
    "In the diagrams below the loops are initially all the same size and the magnetic field B is the same.\nIn which situation would the average induced EMF around the loop be the greatest?",
    ["S", "T", "U", "V"],
    { svg: d.fourLoopChanges(), alt: "Four identical loops, each face-on in a magnetic field into the page. (S): the loop is rotated 90° in 2.0 s. (T): the magnetic field is reduced to zero in 4.0 s. (U): the loop’s radius doubles in 2.0 s. (V): the direction of the magnetic field is reversed in 2.0 s." }),

  mc(74, "Knox 2025 Trial, Q15",
    "The following graph shows how flux changes in a coil over time.\nWhat is the approximate emf generated in this coil between 0.02 and 0.04 s?",
    ["+0.03 V", "−0.03 V", "+3 V", "−3 V"],
    { svg: d.cosineFlux(), alt: "Graph of flux in webers against time in seconds: a cosine curve that starts at 0.03 Wb, is −0.03 Wb at 0.02 s, and is back to 0.03 Wb at 0.04 s." }),

  mc(75, "Kotara 2020 Trial, Q16",
    "A conductive bar travels through magnetic field B at constant velocity v. Whilst this movement occurs, a measurement device travels along the bar in the directions given below. In which direction does the measured electron density in the bar increase?",
    ["Moving up the page", "Moving down the page", "Moving into the page", "Moving out of the page"],
    { svg: d.barAcrossFieldUp(), alt: "Magnetic field lines point up the page. A vertical bar moves to the right across them at velocity v." }),

  mc(76, "North Sydney Girls 2021 Trial, Q15",
    "When a magnet is dropped through a coil, a voltage sensor will detect an induced voltage as shown below.\nWhich of the following is correct?",
    ["A = B, because the strength of the magnet is the same.", "A = B, because the area of the coil is the same.", "A < B, because the magnet speeds up as it falls through the coil.", "A > B, because the coil heats up as the magnet falls."],
    { svg: d.peakTrough(), alt: "Graph of induced voltage against time: a positive peak of height A, followed by a negative trough of depth B. Not to scale." }),

  mc(77, "North Sydney Girls 2021 Trial, Q9",
    "A rectangular coil of area 40.0 cm² and resistance 2.0 Ω is located in a uniform magnetic field B = 8.0 × 10⁻⁴ T which is directed out of the page. The plane of the coil is perpendicular to the field as shown in the diagram below.\nWhat is the magnitude of the emf induced in the coil when the strength of the magnetic field is doubled in a time of 1.0 ms?",
    ["3.2 × 10⁻² V", "3.2 × 10⁻³ V", "1.6 × 10⁻³ V", "1.6 × 10⁻² V"],
    { svg: d.coilOutOfPage(), alt: "A rectangular coil lies in the plane of the page in a magnetic field directed out of the page." }),

  mc(78, "North Sydney Girls 2022 Trial, Q5",
    "A current-carrying straight wire is placed next to a loop of wire as shown in the diagram below.\nWhat is the direction of the induced current in the loop if the current in the straight wire decreases with time?",
    ["alternating", "clockwise", "anticlockwise", "zero"],
    { svg: d.wireAboveLoop(), alt: "A straight horizontal wire carries a current I to the right. A circular loop of wire lies in the same plane, below the wire." }),

  mc(79, "North Sydney Girls 2023 Trial, Q10",
    "The magnetic flux through a coil over time is recorded by the graph below.\nWhich of the following graphs best represents how the magnitude of the induced emf varies over the same period?",
    ["Graph A", "Graph B", "Graph C", "Graph D"],
    { svg: d.fluxEmfGraphs(), alt: "Graph of flux against time: it rises steadily to a peak at t₁, falls at the same rate to zero at t₂, stays at zero until t₃, then rises slowly until t₄. Four graphs of ε. Graph A: one constant high value from 0 to t₂, zero from t₂ to t₃, then a constant low value. Graph B: a high value to t₁, a low value to t₂, zero to t₃, then a medium value. Graph C: falls to zero at t₁, rises to t₂, constant to t₃, then falls slightly. Graph D: the same shape as the flux graph." }),

  mc(80, "North Sydney Girls 2023 Trial, Q15",
    "An aeroplane with a wingspan of 37.8 m is flying at a speed of 230 m s⁻¹ parallel to the Earth’s surface as shown in the diagram below. It travels through an area with a magnetic field strength of 4.59 × 10⁻⁵ T. The magnetic field makes an angle of 25° to the vertical.\nWhich of the following is the induced emf between the ends of the aeroplane’s wings?",
    ["0.17 V", "0.36 V", "0.40 V", "0.44 V"],
    { svg: d.aeroplane(), alt: "An aeroplane seen from the front, with a wingspan of 37.8 m. Magnetic field lines slope down and to the left at 25° to the vertical, B = 4.59 × 10⁻⁵ T." }),

  mc(81, "Penrith 2024 Trial, Q5",
    "A ring-shaped conductor is pulled through an external magnetic field from Position A to Position B. Identify the direction of the induced current as it moves through Position A and Position B.\nIn what direction will a current flow in the ring at each position?",
    ["Position A: anticlockwise; Position B: anticlockwise", "Position A: anticlockwise; Position B: clockwise", "Position A: clockwise; Position B: clockwise", "Position A: clockwise; Position B: anticlockwise"],
    { svg: d.ringPulled(), alt: "A rectangular region of magnetic field into the page. Position A is a ring half inside the right-hand edge of the field. Position B is a ring half inside the left-hand edge." }),

  mc(82, "Shore 2020 Trial, Q6",
    "A circular loop of wire stands vertically within a horizontal magnetic field as shown.\nWhich of the following will produce the largest current in the loop of wire.",
    ["Doubling the magnetic field in 10 seconds", "Halving the magnetic field in 10 seconds", "Reducing the magnetic field to zero in 10 seconds", "Rotating the loop on its vertical axis 1 time in 10 seconds"],
    { svg: d.loopVertical(), alt: "A circular loop, face-on, in a uniform magnetic field directed into the page." }),

  mc(83, "Sydney Boys 2019 Trial, Q12",
    "A wire conductor is moving to the right as shown below.\nWhich of the following magnetic fields would the conductor need to pass through (in the direction shown) in order to induce a net positive charge at position Y on the conductor?",
    ["Diagram A", "Diagram B", "Diagram C", "Diagram D"],
    { svg: d.conductorFields(), alt: "A vertical conductor, with Y at the top and X at the bottom, moves to the right. Diagram A: a field into the page. Diagram B: a field out of the page. Diagram C: a field to the right. Diagram D: a field to the left." }),

  mc(84, "Sydney Boys 2025 Trial, Q8",
    "A circular coil of wire with a radius of 0.04 m and 500 circular loops is placed in an electromagnet with the magnetic field decreasing at a rate of 0.200 T s⁻¹. The angle between the plane of the coil and the magnetic field is 30 degrees.\nWhat is the magnitude of the induced emf?",
    ["0.251 V", "0.435 V", "0.870 V", "1.53 V"]),

  mc(85, "Sydney Girls 2020 Trial, Q12",
    "A length of wire is pulled with constant velocity through a magnetic field, as shown in the diagram below.\nWhat is the strength of the magnetic field if the wire develops an EMF of 40 V?",
    ["0.89 T", "1.13 T", "45 T", "1800 T"],
    { svg: d.wireAB(), alt: "A vertical wire AB, 3.00 m long, moves to the right at 15.0 m s⁻¹ through a magnetic field directed into the page." }),

  mc(86, "Sydney Girls 2020 Trial, Q17",
    "Consider an aeroplane flying over the north pole in Earth’s magnetic field as shown the diagram below.\nWhat would be the polarity of the EMF induced in the plane?",
    ["Front of the plane would have a higher potential", "Back of the plane would have a higher potential", "Wing tip pointing into the page would have a higher potential", "Wing tip pointing out of the page would have a higher potential"],
    { svg: d.polarPlane(), alt: "An aeroplane seen from the side flies to the right above the top of the Earth. The Earth is drawn with a bar magnet inside it, its S pole at the top and its N pole at the bottom, with field lines looping round between them." }),

  mc(87, "Sydney Girls 2020 Trial, Q7",
    "A bar magnet is moved relative to a coil which results in an induced current in the coil as shown in the diagram below.\nWhat conclusion can be drawn about the polarity of the X end of the bar magnet and direction of its relative motion?",
    ["X is the north pole, the coil is stationary and the bar magnet is moved to the right.", "X is the north pole, the coil is stationary and the bar magnet is moved to the left.", "X is the south pole, the coil is moved to the left and the bar magnet is stationary.", "X is the south pole and the bar magnet and the coil are moved away from each other."],
    { svg: d.coilMagnetX(), alt: "A horizontal coil with arrows showing the current going up the front of each turn. A bar magnet is to the right of the coil, with its end X nearest the coil." }),

  mc(88, "Sydney Grammar 2022 Trial, Q10",
    "A square coil of conducting wire with sides of length W is moved at constant speed v left to right, through a uniform magnetic field which is directed into the page and has width W, as shown below.\nFrom the point where the coil enters the magnetic field until the point where it leaves it, which description best describes the direction of the current induced in the coil?",
    ["Clockwise.", "Anti-clockwise.", "Clockwise then anti-clockwise.", "Anti-clockwise then clockwise."],
    { svg: d.coilThroughField(), alt: "A square coil of side W starts to the left of a strip of magnetic field, also of width W and directed into the page. It moves right at speed v through the strip to a final position on the other side." }),

  mc(89, "Sydney Grammar 2022 Trial, Q9",
    "In the diagram below, a coil of wire is placed in a magnetic field so that the plane of the coil is perpendicular to the direction of the magnetic field.\nThe strength of the magnetic field is then varied, as shown in the following graph.\nWhich of the following graphs correctly shows the EMF induced across the coil?",
    ["Graph A", "Graph B", "Graph C", "Graph D"],
    { svg: d.varyingBGraphs(), alt: "A coil in a field into the page, and a graph of B against t: constant to 2 s, falling steadily to zero at 4 s, rising to half its first value at 6 s, then constant to 8 s. Four graphs of EMF. Graph A: positive to 2 s, negative to 4 s, positive to 8 s. Graph B: zero to 2 s, small positive to 4 s, large negative to 6 s, then zero. Graph C: positive to 2 s, large negative to 4 s, small positive to 6 s, larger positive to 8 s. Graph D: zero to 2 s, large positive to 4 s, small negative to 6 s, then zero." }),

  // --- Magnets, coils and solenoids ---
  mc(90, "Girraween 2020 Trial, Q8",
    "A permanent bar magnet is dropped from rest through a number of hollow solenoids, as shown in the diagrams below. All solenoids have the same length. Two of the solenoids have a connecting wire between the ends of the solenoid.\nIn which case would the magnet experience the greatest resistive force as it passes into the solenoid?",
    ["Diagram A", "Diagram B", "Diagram C", "Diagram D"],
    { svg: d.magnetSolenoids(), alt: "Four panels, each with a bar magnet above a vertical hollow solenoid. Diagram A: 200 coils, with a wire joining the ends. Diagram B: 500 coils, with a wire joining the ends. Diagram C: 200 coils, ends not joined. Diagram D: 500 coils, ends not joined." }),

  mc(91, "Newington 2019 Trial, Q11",
    "Using the circuit shown, and with the switch closed, a small current was passed through the coil X. The current was slowly increased through coil X using the variable resistor.\nThe current through X then reached a maximum value and was then switched off.\nThe maximum reading on the microammeter occurred when",
    ["a steady current was passing through X", "the current was being increased.", "the current was being switched off.", "the current in X was zero."],
    { svg: d.softIronCircuit(), alt: "Coil X is wound on the left of a square soft iron core and connected to a cell, a switch and a variable resistor. A second coil on the right of the core is connected to a microammeter." }),

  mc(92, "North Sydney Girls 2022 Trial, Q17",
    "Two loops of wire are placed next to each other. An alternating current is supplied to loop 1 and an ammeter is connected to loop 2 as shown below.\nThe variation of the current with time in loop 1 is shown by the solid line in each graph. Which of the following best represents the variation of the current in loop 2 (dotted line)?",
    ["Graph A", "Graph B", "Graph C", "Graph D"],
    { svg: d.twoLoopsGraphs(), alt: "Two loops face each other; loop 1 has an AC supply and loop 2 has an ammeter. In every graph the current in loop 1 is a sine curve starting from zero and rising. Loop 2, dotted: Graph A: in step with loop 1. Graph B: no current. Graph C: starts at its lowest value, is zero when loop 1 peaks, and is highest when loop 1 crosses zero. Graph D: the exact opposite of loop 1." }),

  mc(93, "Knox 2025 Trial, Q13",
    "A solenoid is lowered onto a magnet that is fixed to a table.\nWhat is the direction of current through the coil, and the direction of the magnetic force on the solenoid as it moves downwards?",
    ["Current direction through coil: X to Y; magnetic force on solenoid: upwards", "Current direction through coil: X to Y; magnetic force on solenoid: downwards", "Current direction through coil: Y to X; magnetic force on solenoid: upwards", "Current direction through coil: Y to X; magnetic force on solenoid: downwards"],
    { svg: d.solenoidOntoMagnet(), alt: "A vertical solenoid moves down towards the north pole of a magnet below it. An ammeter on its left joins the two ends of the coil: X at the top and Y at the bottom. The lead from Y passes across the front of the solenoid from left to right and winds upwards; the lead at X comes from behind the solenoid." }),

  // --- Transformers ---
  mc(94, "Abbotsleigh 2023 Trial, Q14",
    "The primary coil of a transformer has 450 turns and the secondary has 1800 turns. Which choice listed below is most appropriate for this transformer?",
    ["Input: 5.00 A, 23.0 V; output: 2.00 A, 92.0 V", "Input: 5.00 A, 23.0 V; output: 1.25 A, 92.0 V", "Input: 10.0 A, 46.0 V; output: 5.00 A, 184 V", "Input: 10.0 A, 46.0 V; output: 2.50 A, 69.0 V"]),

  mc(95, "Caringbah 2020 Trial, Q7",
    "An ideal transformer with 120 V AC on the primary coil supplies power to the resistor R. If this resistor dissipates 35 W of power, what is the current in the primary and secondary coil?",
    ["Current in primary: 0.29 A; current in secondary: 0.29 A", "Current in primary: 0.29 A; current in secondary: 8.8 A", "Current in primary: 8.8 A; current in secondary: 0.29 A", "Current in primary: 8.8 A; current in secondary: 8.8 A"],
    { svg: d.transformer1500(), alt: "A transformer with 1500 turns on the primary, connected to 120 V AC, and 50 turns on the secondary, connected to a resistor R." }),

  mc(96, "Baulkham Hills 2021 Trial, Q8",
    "The wires connecting to Mary’s household are 240 V AC with 3.6 A of current running in them. Her iPhone 12 charger (which didn’t come in the box) has a non-ideal step-down transformer inside. If her iPhone requires 30 V to charge, what is the most likely current output of the charger?",
    ["29 A", "28 A", "30 A", "31 A"]),

  mc(97, "James Ruse 2020 Trial, Q16",
    "A transformer has an efficiency of 80%. It has 7000 turns on its primary coil and 175 turns on its secondary coil. When the primary of the transformer is connected to a 240 V AC supply, the secondary current is 8.0 A.\nWhat are the primary current and secondary voltage?",
    ["Primary current: 250 mA; secondary voltage: 6.0 V", "Primary current: 160 mA; secondary voltage: 6.0 V", "Primary current: 250 mA; secondary voltage: 9600 V", "Primary current: 160 mA; secondary voltage: 9600 V"]),

  mc(98, "James Ruse 2022 Trial, Q14",
    "An ideal transformer is used to convert 240 V AC to 12 V AC. A small electric motor draws a current of 2.0 A from the secondary coil of the transformer.\nWhich option shows the correct number of turns and current in the primary coil if the secondary coil has 50 turns?",
    ["Number of turns: 500; current: 0.1 A", "Number of turns: 1000; current: 0.1 A", "Number of turns: 500; current: 0.2 A", "Number of turns: 1000; current: 0.2 A"]),

  mc(99, "Knox 2020 Trial, Q2",
    "The diagram below shows a simple transformer.\nAssuming it is an ideal transformer what is the number of turns on the secondary coil?",
    ["1", "20", "200", "400"],
    { svg: d.transformer20(), alt: "A transformer with 20 turns on the primary coil, where a voltmeter reads 12 V. A voltmeter across the secondary coil reads 240 V." }),

  mc(100, "Knox 2023 Trial, Q18",
    "Two transformers, X and Y, are shown below.\nWhich of the following shows a change made to both transformers, and the resulting correct change to the output voltage?",
    ["Change made to both transformers: increase frequency of input AC; result: increased voltage output in both transformers", "Change made to both transformers: input voltage decreased; result: output voltage on X will increase, but decrease on Y", "Change made to both transformers: input voltage increased; result: output voltage on both transformers will increase", "Change made to both transformers: input voltage increased; result: output voltage on X will increase, but decrease on Y"],
    { svg: d.transformersXY(), alt: "Transformer X has few turns on its input coil and many on its output coil. Transformer Y has many turns on its input coil and few on its output coil." }),

  mc(101, "Newington 2024 Trial, Q2",
    "How can the current in the secondary coil of a transformer exceed the current in the primary coil while still obeying the law of conservation of energy?",
    ["By having lower resistance in the secondary coil.", "By having thicker wires in the secondary coil.", "By having lower voltage in the secondary coil.", "By having no heat loss from the coils in the transformer."]),

  mc(102, "Normanhurst Boys 2020 Trial, Q17",
    "The ratio of primary turns to secondary turns for a transformer is 5:2.\nThe primary coil of the transformer draws a current of 0.25 A from a 200 V alternating current supply. The current in the secondary coil is 0.50 A.\nWhat is the efficiency of the transformer?",
    ["20%", "50%", "80%", "100%"]),

  mc(103, "Normanhurst Boys 2021 Trial, Q17",
    "The primary coil of a transformer is connected to a 240 V AC power supply. Four identical lamps are connected to the secondary coil as shown below.\nThe lamps are rated 12 V and 24 W and are operating at normal brightness.\nIf the transformer is not 100% efficient, what could be the possible value of the current that can be drawn from the power supply?",
    ["0.10 A", "0.20 A", "0.40 A", "0.45 A"],
    { svg: d.fourLamps(), alt: "A 240 V AC power supply is connected to the primary coil of a transformer. Four lamps are connected in parallel to the secondary coil." }),

  mc(104, "Sydney Boys 2022 Trial, Q17",
    "Which of the following ideal transformers could be used to convert an input voltage of 40 volts AC to an output voltage of 8 volts AC?",
    ["Diagram A", "Diagram B", "Diagram C", "Diagram D"],
    { svg: d.fourTransformers(), alt: "Four transformers. Diagram A: coils of 16 turns and 20 turns. Diagram B: 50 turns and 12 turns. Diagram C: 6 turns and 30 turns. Diagram D: 80 turns and 8 turns." }),

  mc(105, "Kincoppal 2023 Trial, Q3",
    "Why do transformers only use AC voltage?",
    ["DC voltage is too dangerous to use with transformers.", "AC voltage is easier to generate than DC voltage.", "The magnetic field in the transformer needs to be constantly changing to induce a current in the secondary coil.", "AC voltage is more efficient than DC voltage for transferring energy between coils."]),

  mc(106, "North Sydney Boys 2022 Trial, Q2",
    "A transformer has a primary coil with N_p turns and a secondary coil with N_s turns. An alternating voltage supply of frequency f and voltage V_p is connected to the primary coil.\nWhich of the following correctly gives the frequency and voltage in the secondary coil?",
    ["Frequency: (N_s/N_p)f; voltage: (N_p/N_s)V_p", "Frequency: f; voltage: (N_p/N_s)V_p", "Frequency: (N_p/N_s)f; voltage: (N_s/N_p)V_p", "Frequency: f; voltage: (N_s/N_p)V_p"]),

  // --- Energy losses in transformers ---
  mc(107, "James Ruse 2024 Half-yearly, Q14",
    "Which choice correctly describes the Input power (P) and output power of REAL transformers?",
    ["Step-up transformer: input P, output < P; step-down transformer: input P, output < P", "Step-up transformer: input P, output > P; step-down transformer: input P, output > P", "Step-up transformer: input P, output P; step-down transformer: input P, output P", "Step-up transformer: input P, output < P; step-down transformer: input P, output P"]),

  mc(108, "Knox 2023 Trial, Q7",
    "The diagram below shows the laminated iron core of a transformer.\nWhat is the purpose of the laminations in the iron core?",
    ["To make the iron core lighter.", "To reduce power loss in the transformer.", "To transfer the flux from the primary to the secondary coil.", "To prevent the formation of any eddy currents in the iron core."],
    { svg: d.laminatedCore(), alt: "A transformer whose soft iron core is made of thin layers (laminations). A dashed line shows the flux going round the core through the primary and secondary coils." }),

  mc(109, "Newington 2022 Trial, Q2",
    "The laminated iron core in a transformer",
    ["increases the size of eddy currents to generate more electricity.", "reduces the size of eddy currents to improve the efficiency of the transformer.", "reduces the size of eddy currents to increase heat energy to better control the efficiency of the transformer.", "increases the size of eddy currents to provide a constant supply of electricity."]),

  mc(110, "North Sydney Girls 2023 Trial, Q4",
    "The diagram below shows an ideal step-down transformer.\nWhich of the following statements is correct?",
    ["The dotted line indicates the path of the eddy current.", "The soft iron core provides an electrical connection between the primary and the secondary coil.", "The current in the primary coil is lower than that in the secondary coil.", "The transformer will function the same if the AC supply is replaced by a constant DC supply."],
    { svg: d.stepDownCore(), alt: "A transformer with an AC supply on the primary coil and a load on the secondary coil. Both coils are on a square soft iron core, and a dotted line runs round inside the core." }),

  mc(111, "Sydney Boys 2023 Trial, Q12",
    "Why is an iron core used in a transformer?",
    ["To reduce the heat generated", "To separate the magnetic fields", "To increase the linkage of the flux", "To limit eddy currents"]),

  mc(112, "Sydney Boys 2025 Trial, Q19",
    "Incomplete flux linkage in a transformer will cause:",
    ["greater resistance in the secondary coil.", "a lower primary voltage.", "a lower secondary voltage.", "more eddy currents in the core."]),

  // --- Transformers in the distribution of energy ---
  mc(113, "Girraween 2020 Trial, Q13",
    "What is the main advantage that follows from the use of transformers in power systems?",
    ["Transformers allow the high voltages at which power is generated to be stepped down to usable levels.", "Transformers allow voltages to be stepped up so that larger currents can be generated and transmission efficiency can be improved.", "Transformers allow the low voltages at which power is generated to be stepped up to usable levels.", "Transformers allow voltages to be stepped up for transmission with lower currents so that transmission efficiency can be improved."]),

  mc(114, "James Ruse 2021 Trial, Q11",
    "The electrical substation at Carlingford contains a number of transformers as part of the electricity supply to local households, schools and businesses.\nWhich of the following diagrams provides a model for these transformers?",
    ["Diagram A", "Diagram B", "Diagram C", "Diagram D"],
    { svg: d.laminationModels(), alt: "Four transformers, each with few turns on the left limb and many turns on the right limb. Diagram A: horizontal laminations, primary coil on the left with few turns. Diagram B: horizontal laminations, primary coil on the right with many turns. Diagram C: vertical laminations, primary coil on the left with few turns. Diagram D: vertical laminations, primary coil on the right with many turns." }),

  mc(115, "Knox 2022 Trial, Q1",
    "The diagram below shows part of the electricity distribution system from a power station. Points X and Y are transformers.\nIdentify whether X and Y are step up or step down transformers.",
    ["Transformer X: step up; transformer Y: step up", "Transformer X: step down; transformer Y: step down", "Transformer X: step up; transformer Y: step down", "Transformer X: step down; transformer Y: step up"],
    { svg: d.gridXY(), alt: "A power station is connected to transformer X, then to long transmission lines, then to transformer Y, then to a substation." }),

  mc(116, "Knox 2025 Trial, Q12",
    "The diagrams below show part of the electricity distribution network and a transformer that is found in at least one location within the network.\nWhere in the distribution network would this transformer be located, and what is its purpose in this location?",
    ["2 – used to step down voltage to the Australian household standard of 240 V.", "1 – used to step up voltage so energy is not lost in long distance transmission wires.", "2 and 3 – used to step down voltage to allow high voltage appliances to be used in households.", "3 and 4 – used to step down voltage so it can be used safely in a range of household appliances."],
    { svg: d.networkAndTransformer(), alt: "Top: a power plant, then location 1, then transmission lines carrying electricity long distances, then location 2, then distribution lines to a house. Location 3 is where the supply enters the house and location 4 is 12 V appliances. Bottom: a transformer with more turns on its primary winding than on its secondary winding." }),

  mc(117, "North Sydney Boys 2023 Trial, Q6",
    "High voltages are used for the transmission of electric power over long distances because",
    ["high voltages can be stepped down to any required value.", "larger currents can be used.", "power losses during transmission are minimized.", "transformers have a high efficiency."]),

  mc(118, "Shore 2021 Trial, Q9",
    "One application of step-up transformers is in the transmission of electrical energy over long distances.\nA doubling of voltage in a long distance transmission line while maintaining the same power being transmitted results in:",
    ["half the amount of power being lost as heat.", "a doubling in the current being transmitted.", "more heat generated in the transmission lines.", "a 75% reduction in energy wasted as heat."]),

  // --- Short answer: flux, emf, Faraday's and Lenz's laws ---
  sa(57, 3, "Baulkham Hills 2022 Trial, Q27",
    "Tharsiha uses a handle to rotate a cylinder containing multiple copper windings between two permanent magnets, as shown below. When the cylinder is rotated, an emf is generated across the copper windings.\nDescribe and explain quantitatively how doubling the handle length (L) will change the emf generated in the copper windings in the cylinder if she continues to turn it at the same angular velocity.",
    { svg: d.handleCylinder(), alt: "A horizontal metal cylinder with an internal copper winding lies between a north pole above and a south pole below. A handle of length L on its left end turns it." }),

  sa(58, 4, "Hornsby Girls 2019 Trial, Q25",
    "A rectangular loop of wire is moved at a constant velocity across a magnetic field as shown in the diagram. The plane of the coil is perpendicular to the field lines at all times.\nA current flows in the direction shown in Fig 1. and the coil experiences a force in the opposite direction to the motion. However, when the coil is entirely inside the field, Fig. 2, there is no current and no opposing force.\nUse your understanding of Faraday’s law and Lenz’s law to explain this scenario.",
    { svg: d.loopFigs(), alt: "Fig. 1: a rectangular loop moves right and is just entering a magnetic field into the page; arrows show an anticlockwise current. Fig. 2: the same loop, still moving right, is entirely inside the field." }),

  sa(59, 7, "James Ruse 2024 Half-yearly, Q25",
    "The diagram below shows seven positions of a metal coil moving at constant speed from left to right through a uniform magnetic field directed firstly into the page, and then out of the page.\n(a) Explain the position(s) of the coil when there will be current induced in the coil. (3 marks)\n(b) Explain the direction of all of the induced current(s) in the locations identified above, using principle(s) of Physics. (4 marks)",
    { svg: d.sevenPositions(), alt: "A circular coil moves left to right through a rectangular region. The left half of the region has a field into the page and the right half has a field out of the page. Position A is outside on the left; B crosses the left edge; C is inside the into-the-page half; D crosses the middle, where the field changes direction; E is inside the out-of-the-page half; F crosses the right edge; G is outside on the right." }),

  sa(60, 5, "Knox 2025 Trial, Q28",
    "A single square loop of conducting wire was moved through a uniform magnetic field, at constant speed, as shown below.\nAnalyse how the magnitude and direction of the current will change as the loop passes from outside the magnetic field on the left side (A), within the field (B), and passing out of the field on the right side (C).",
    { svg: d.loopABC(), alt: "Three views of a square loop moving right through a magnetic field out of the page. A: entering the field at its left edge. B: entirely within the field. C: leaving the field at its right edge." }),

  sa(61, 4, "North Sydney Boys 2019 Trial, Q25",
    "The diagram below is of an aluminium ring (R = 2 Ω) rotating in a uniform magnetic field. The maximum B the ring experiences is 0.04 T. If its angular velocity is a constant 15 rad/s, what maximum current flows through the ring?",
    { svg: d.spinningRing(), alt: "A ring of diameter 15 cm rotates at angular velocity ω about a vertical axis through its centre. A uniform magnetic field B points right." }),

  sa(62, 5, "North Sydney Girls 2023 Trial, Q23",
    "A circular coil of diameter 125 mm has 450.0 turns. It is placed in a uniform magnetic field of 85 mT such that its plane is perpendicular to the magnetic field as shown in the diagram below.\n(a) Calculate the magnetic flux passing through the coil when it is in the position shown. (2 marks)\nThe coil is then rotated through 90° about the axis XX′ in a time of 135 ms.\n(b) Calculate the average emf induced in the coil during this time. (3 marks)",
    { svg: d.coilXX(), alt: "A circular coil of diameter 125 mm, face-on in a magnetic field of 85 mT out of the page. A vertical axis XX′ passes through its centre." }),

  sa(63, 5, "North Sydney Girls 2024 Trial, Q27",
    "A square coil of wire has sides of length of 12.0 cm and consists of 8 insulated turns. The coil is stationary in a uniform magnetic field. The plane of the coil is perpendicular to the magnetic field as shown in the diagram below.\nThe strength of the magnetic field B is changed with time as shown in the graph below.\n(a) Calculate the emf induced across the ends of the terminals between t = 0 s and t = 0.6 s. (2 marks)\n(b) The procedure in (a) is repeated, but this time the terminals of the coil are connected together. Analyse the resulting effect on the coil of connecting the terminals together during the change in magnetic field strength. (3 marks)",
    { svg: d.squareCoilGraph(), alt: "Top: a square coil of side 12 cm and 8 turns in a magnetic field into the page, with two open terminals. Bottom: a graph of B in mT against t in s, a straight line from 0 at 0 s to 400 mT at 0.6 s." }),

  sa(64, 8, "North Sydney Girls 2024 Trial, Q33",
    "It is often difficult for satellites to generate their own power using solar panels when they are facing away from the Sun. To overcome this problem, there is a proposal to power a space satellite as it orbits the Earth. In this model, X is connected by a conducting cable to another smaller satellite Y and the total system’s position is shown relative to the Earth’s magnetic field.\nSome information about the Earth-satellite system is given below.\n• Orbital radius of the satellite from the centre of the Earth: 6600 km\n• Mass of the Earth: 6.0 × 10²⁴ kg\n• Magnetic field strength due to the Earth where X is orbiting: 31 µT\n• Length of the cable between X and Y: 15 km\n• Voltage required by the satellite: 1590 V\n• Voltage required by the propulsion system on Y (the propulsion system can be changed to speed up or slow down Y): 2000 V\n• Induced emf equation: ε = Blv\nAnalyse the viability of this model to supply a voltage to the satellite when it is facing away from the Sun.",
    { svg: d.tether(), alt: "The Earth with its magnetic field lines, which point up the page beside the equator. Satellite X orbits above the equator. A cable joins it to a smaller satellite Y, which is closer to the Earth." }),

  sa(65, 5, "Penrith 2019 Trial, Q27",
    "(a) State Lenz’s Law. (1 mark)\n(b) A stationary copper ring is inside a magnetic field when the field is suddenly turned off:\nApply Lenz’s Law to explain why a large clockwise current is momentarily induced in the ring. (4 marks)",
    { svg: d.ringFieldOff(), alt: "Left: a copper ring, face-on in a magnetic field into the page. An arrow leads to the right-hand picture: the same ring with no magnetic field." }),

  sa(66, 7, "Pymble 2022 Trial, Q29",
    "The diagram below shows a coil connected to a 12-volt battery. The switch is initially open, then at 2.0 s it is closed, and it stays closed until t = 5.0 s when it is opened again. A graph of V against t is shown below.\n(a) According to the graph, at what time(s) does the magnetic field inside the coil have maximum strength? Justify your answer. (2 marks)\n(b) The above graph does not accurately represent the production of back emf induced in the coil here. Explain when you would expect the induced back emf in the coil to be greatest and why this occurs. (3 marks)\n(c) Calculate the emf induced across the coil if there are 220 turns, the magnetic field changes from 0.004 T to 0.032 T in a time of 26 ms and the coil radius is 3.1 cm. (2 marks)",
    { svg: d.coilBatteryGraph(), alt: "Left: a coil connected to a battery, a resistor and a switch. Right: a graph of potential difference against time: 0 V until 2 s, 12 V from 2 s to 5 s, then 0 V until 8 s." }),

  sa(67, 3, "Sydney Boys 2019 Trial, Q27",
    "Justify Lenz’s Law."),

  sa(68, 4, "Sydney Boys 2023 Trial, Q23",
    "A square coil of conducting wire, 44.0 cm long, is placed in a 2.75 T magnetic field, as shown below in Figure 1. The shape of the coil is uniformly changed to a circular shape in 1.25 ms, as shown in Figure 2.\n(a) Calculate the magnitude of the average induced EMF. (3 marks)\n(b) Identify the direction of the current that passes through the conducting wire as a result of the induced EMF. (1 mark)",
    { svg: d.squareToCircle(), alt: "Figure 1: a square coil, face-on in a magnetic field into the page. Figure 2: the same wire reshaped into a circle in the same field." }),

  sa(69, 5, "Sydney Boys 2025 Trial, Q22",
    "A rectangular coil with 20 turns is placed in a uniform magnetic field of 0.30 T, as shown below. The coil is rotated at a constant angular velocity of 150 rpm about an axis perpendicular to the magnetic field.\n(a) The diagram above shows the coil at a particular instant in its rotation. Using this diagram, explain why the induced emf is at a minimum as the coil is in the position shown above. (2 marks)\n(b) Determine the maximum induced emf generated in the coil after it has rotated through 90 degrees from its shown position. (3 marks)",
    { svg: d.rotatingCoil(), alt: "A rectangular coil 100 cm wide and 200 cm high, face-on in a magnetic field into the page. A vertical dashed line through its centre is its axis of rotation." }),

  sa(70, 3, "Sydney Grammar 2020 Trial, Q28",
    "A circular loop of wire with a radius of 0.030 m is in a uniform magnetic field of magnitude 0.060 T. The plane of the loop is perpendicular to the direction of the magnetic field. In a time interval of 0.35 s, the magnetic field changes at a constant rate to the opposite direction with a magnitude of 0.040 T.\nDetermine the magnitude of the average EMF induced in the loop."),

  sa(71, 3, "Sydney Grammar 2020 Trial, Q30",
    "A piece of wire with an insulated coating is shaped into a figure eight which we can model as two circles, where the radius of the smaller top circle is half that of the larger circle as shown below.\nA uniform magnetic field is applied perpendicular to the plane of the two circles, in the direction shown. The magnetic field is increasing at a constant rate.\nIf the emf induced in the top circle is 1 volt, then:\n(a) determine the magnitude of the total emf induced in the entire loop. (2 marks)\n(b) determine the direction of the force on the current induced in the wire at point A due to the external magnetic field. (1 mark)",
    { svg: d.figureEight(), alt: "A wire shaped into a figure eight in a magnetic field into the page. The wires cross where the two circles meet. The top circle has radius r and the bottom circle has radius 2r. Point A is at the very bottom of the bottom circle." }),

  sa(72, 6, "Sydney Grammar 2021 Trial, Q31",
    "A rectangular coil is freely rotating anticlockwise at constant angular speed with its axle at right angles to a uniform magnetic field. The diagram below shows a side on view of the coil at a particular instant.\nAt the instant shown the angle between the normal to the plane of the coil and the direction of the magnetic field is 30°. The coil contains 20 turns of wire and has an area of 1.96 × 10⁻³ m². The magnetic field strength is 2.7 T.\n(a) Determine the flux through the coil. (2 marks)\n(b) As the coil rotates, at what angle will the emf induced in the coil first reach a maximum? (1 mark)\n(c) The coil is connected to an external circuit containing a light bulb. When the light bulb is connected, the coil’s angular speed is observed to change. Account for this observation. (3 marks)",
    { svg: d.coilSideView(), alt: "Side view of a coil, seen edge-on, on an axle. The uniform magnetic field points right. A dashed line shows the normal to the coil at 30° to the field. The coil rotates anticlockwise." }),

  sa(73, 7, "Abbotsleigh 2023 Trial, Q23",
    "The discovery of the interaction between magnetic and electric fields brought about many laws and applications.\nAnalyse at least 3 laws or principles and at least 2 applications that arose from this discovery."),

  // --- Short answer: magnets and solenoids ---
  sa(74, 4, "Caringbah 2024 Trial, Q31",
    "A physics student, who is also a model train enthusiast, is combining their two interests to undertake a study in electromagnetic induction. They rig up one of their trains with a strong bar magnet on its load carriage and have its track pass through a solenoid. The solenoid is attached to a galvanometer to measure the induced current.\nThey notice that the train exits the solenoid tunnel with a lower speed than when it entered and does not begin to accelerate to a normal operating speed for a small distance after exiting.\nExplain their observations.",
    { svg: d.trainSolenoid(), alt: "A model train on a track moves left towards a solenoid that surrounds the track. Its carriage carries a bar magnet with the north pole at the front. The solenoid is connected to a galvanometer." }),

  sa(75, 4, "Normanhurst Boys 2020 Trial, Q30",
    "Two identical bar magnets are suspended from identical springs, with the south pole of each magnet inside a solenoid as shown in the diagram below. The two coils are connected together with conducting wires.\nMagnet A is displaced so that it oscillates vertically with the south pole of magnet A moving into and out of the coil of wire. As this motion continues, magnet B starts to oscillate vertically. The amplitude of oscillation of magnet B increases over time.\nUsing physics principles, account for the increase in amplitude of oscillation of magnet B over time.",
    { svg: d.springMagnets(), alt: "Two stands side by side. On each, a bar magnet hangs from a spring with its south pole at the top of a solenoid. Two conducting wires join the solenoids. Magnet A, on the left, moves up and down." }),

  sa(76, 6, "North Sydney Boys 2020 Trial, Q27",
    "A wireless charger can be used to provide energy to recharge the battery in a mobile phone. A diagram of this arrangement is shown in the figure.\nExplain the operation of the mobile phone charger when charging the phone.",
    { svg: d.wirelessCharger(), alt: "Exploded view. From the top: the phone’s screen assembly, circuit board, battery and a flat coil. Below the phone: the wireless charger, with another flat coil inside it." }),

  sa(77, 4, "Sydney Grammar 2020 Trial, Q27",
    "Two coils are placed near each other as shown below. The coil on the left is connected to a battery and a switch, and the coil on the right is connected to a resistor R.\nIdentify and explain the direction (left, right or zero) of the current in the resistor:\n(a) just after switch S is closed. (2 marks)\n(b) after the switch has been closed for several seconds. (2 marks)",
    { svg: d.twoCoils(), alt: "Two rods lie end to end, each with a coil. The left coil’s left lead goes to switch S and then to the negative terminal of a battery; its right lead goes to the positive terminal. On the left coil, the left lead joins the front of the coil and the right lead passes behind the rod. The right coil’s two leads are joined by a resistor R; its right lead joins the front of the coil and its left lead passes behind the rod. Both coils are wound in the same sense." }),

  sa(78, 5, "Sydney Grammar 2022 Trial, Q33",
    "A pupil performs the experiments shown below. He puts a solenoid (a coil of wire) on the back of a motion trolley connected to an ammeter and a switch and pushes it towards a powerful fixed magnet at an initial speed v.\nIn Experiment 1 the switch is open. In Experiment 2 the conditions are exactly the same as Experiment 1 but now the switch is closed.\nDescribe and explain, in terms of the relevant Laws of Physics, the observations that he makes of the two experiments. (Ignore the effect of friction on the trolleys).",
    { svg: d.trolleyMagnet(), alt: "Experiment 1: a trolley carrying a solenoid, an ammeter and an open switch moves right at speed v towards the north pole of a fixed bar magnet. Experiment 2: the same, but with the switch closed." }),

  // --- Short answer: transformers ---
  sa(79, 4, "Cherrybrook Tech 2025 Trial, Q38",
    "The diagram shows an ideal transformer.\nThe primary coil is connected to an AC supply. The current in the secondary coil is 5 A.\n(a) Calculate the current in the primary coil. (2 marks)\n(b) Explain why it is important to use AC rather than DC when operating transformers. (2 marks)",
    { svg: d.transformer6to12(), alt: "A transformer with 6 turns on the primary coil, connected to an AC supply, and 12 turns on the secondary coil, connected to a resistor." }),

  sa(80, 3, "Girraween 2020 Trial, Q27",
    "Assuming a transformer is close to 100 per cent energy efficient, explain how energy is conserved if the transformer is used to step voltage down."),

  sa(81, 5, "Girraween 2024 Trial, Q30",
    "A physicist conducted an experiment using a transformer. The results of the experiment are recorded below.\nPrimary coil: voltage 120 V; current 3.0 mA; number of turns ?\nSecondary coil: voltage ?; current 30 mA; number of turns 5\n(a) If the transformer is 100% efficient, determine the secondary voltage and the number of turns in the primary coil. (2 marks)\n(b) A 95 W transformer is installed and has an output voltage of 12 V and an input current of 25 A. Determine if the transformer is a step-up or step-down transformer and by what factor the voltage multiplied. (3 marks)"),

  sa(82, 3, "Hornsby Girls 2021 Trial, Q31",
    "A transformer in a laptop charger converts 240 V AC into 6.0 V AC. When the charger is plugged into the laptop there is an output current of 500 mA. The charger has an energy efficiency of 90%. Calculate the input current to the transformer in the charger."),

  sa(83, 4, "James Ruse 2022 Trial, Q30",
    "The ideal transformer is a device capable of changing the voltage and current characteristics of an AC power supply without dissipating any energy according to the following model.\nV_p/V_s = N_p/N_s\nV_p I_p = V_s I_s\n(a) Identify two limitations of the ideal transformer model when applied to real transformers. (2 marks)\n(b) Outline qualitatively two strategies used to improve transformer efficiency. (2 marks)"),

  sa(84, 5, "James Ruse 2024 Trial, Q22",
    "Consider the model of an ideal transformer shown below:\n(a) When the switch S is closed, the ammeter reads 0.23 A. Calculate the power dissipated in the light bulb. (3 marks)\n(b) Explain ONE way in which the model could be improved to more closely approximate an ideal transformer. (2 marks)",
    { svg: d.transformerBulb(), alt: "A transformer with a soft iron core. The primary coil has 300 turns and is connected to a 12 V AC supply. The secondary coil has 50 turns and is connected to a light bulb, a switch S and an ammeter in series." }),

  sa(85, 6, "Newington 2023 Trial, Q25",
    "The diagram below shows a transformer with an iron core.\n(a) Identify whether this is a step-up or step-down transformer. (1 mark)\n(b) Explain a feature of the iron core that would significantly improve the efficiency of the transformer. (2 marks)\n(c) Explain why transformers only work continuously when supplied with an alternating current. (1 mark)\n(d) The primary coil of the transformer is connected to a 230 V AC supply. The secondary coil has 300 turns and provides an output of 20 V and a power of 65 W. Calculate the number of turns on the primary coil. (1 mark)\n(e) If the primary current is 0.30 A, determine the primary power. (1 mark)",
    { svg: d.transformerCoreFixed(), alt: "A transformer with a square iron core. The primary coil on the left has many turns and the secondary coil on the right has few turns." }),

  sa(86, 8, "Shore 2021 Trial, Q27",
    "(a) Describe how a transformer works and explain how the iron core increases efficiency. (4 marks)\n(b) A transformer is supplied with 20 000 V and 100 A. The voltage output of the transformer is 12 400 V. If the transformer has an efficiency of 90%, determine the output current. (4 marks)"),

  sa(87, 4, "Sydney Grammar 2020 Trial, Q29",
    "A step-down ideal transformer is used inside a DVD player connected to a 240 V household power supply. The ratio of turns in the transformer is 1:13 and when in use the current in the primary coil of the transformer is 0.020 A.\n(a) Determine the current in the secondary. (1 mark)\n(b) Determine the power delivered to the DVD player from the transformer. (1 mark)\n(c) Describe one effect in a real transformer that would reduce its efficiency. (2 marks)"),

  sa(88, 5, "Sydney Grammar 2021 Trial, Q33",
    "A transformer has a primary coil with 1200 loops and secondary coil with 900 loops. The current in the primary coil is 4.0 A.\n(a) Assuming this transformer is ideal, determine the current in the secondary coil. (2 marks)\n(b) Not all transformers are ideal. Describe how and where energy is lost in a transformer and state how its efficiency can be improved. (3 marks)"),

  sa(89, 4, "Sydney Grammar 2022 Trial, Q32",
    "The diagram below shows a transformer. The transformer operates from an A.C. primary voltage of 200 V. The primary coil of the transformer has 400 turns, and the secondary coil has 1200 turns.\n(a) Calculate the voltage across the secondary coil of the transformer. (1 mark)\n(b) Identify if this is a step-up or step-down transformer. (1 mark)\n(c) Explain one method of increasing the efficiency of this transformer. (2 marks)",
    { svg: d.ironCore400(), alt: "A transformer with an iron core. The primary coil has 400 turns and V_p = 200 V. The secondary coil has 1200 turns and voltage V_s." }),

  sa(90, 3, "Baulkham Hills 2021 Trial, Q25",
    "Briefly explain two strategies used to increase the efficiency of transformers."),

  sa(91, 4, "Penrith 2019 Trial, Q26",
    "The following diagram shows a transformer:\nJustify two modifications to this apparatus to significantly improve transformer efficiency.",
    { svg: d.transformerCoreFlux(), alt: "A transformer with a solid core. The primary winding of N_P turns, with current I_P and voltage V_P, is on the left. The secondary winding of N_S turns, with current I_S and voltage V_S, is on the right. A dashed line shows the magnetic flux Φ going round the core." }),

  // --- Short answer: transmission of energy ---
  sa(92, 3, "Baulkham Hills 2022 Trial, Q29",
    "For electricity to be transmitted over large distances between generators and households, transformers are used. Two transmissions take place over the same transmission lines at different times:\nTransmission A: 28 kV AC\nTransmission B: 280 kV AC\nCompare the power losses that occur in transmissions A and B. Include relevant equations and calculations in your response."),

  sa(93, 3, "Caringbah 2024 Trial, Q26",
    "The diagram below shows a simplified power distribution network.\nExplain why transformers are used in the distribution of energy.",
    { svg: d.powerNetwork(), alt: "A power station is connected to a step-up transformer, then to long transmission lines on towers, then to a step-down transformer, then to a building." }),

  sa(94, 4, "Hornsby Girls 2021 Trial, Q26",
    "Explain why electrical energy is transmitted over large distances at very high AC voltages and low currents."),

  sa(95, 3, "Kinross Wolaroi 2022 Trial, Q21",
    "A.C. transformers are utilised at electrical power stations to increase the voltage prior to long-distance transmission.\n(a) State ONE advantage of transmitting electrical energy at high voltage. (1 mark)\n(b) A particular transformer ‘steps up’ the voltage to 400 kV for transmission. Given the transformer electricity input is 25 kV with a current of 40 kA, calculate the current in the transmission lines. (2 marks)"),

  sa(96, 5, "Knox 2021 Trial, Q31",
    "The diagram below shows a simplified diagram of the transmission of electricity from a power station to a substation. The current in the transmission lines is 200 A.\nAnalyse the diagram quantitatively and qualitatively to describe the method of transmission of electricity from a generator (power station) to a substation (suburban area a substantial distance away) with minimal energy loss.",
    { svg: d.gridData(), alt: "A generator, 100 MW at 10 kV, is connected to transformer T₁, which gives 500 kV. Transmission wires with total resistance R_T = 3.0 Ω lead to transformer T₂, which gives 50 kV to a substation." }),

  sa(97, 9, "Kotara 2020 Trial, Q30",
    "The electricity grid involves production, conversion, and transmission of electricity. Explain the operation of THREE components of this system."),

  sa(98, 8, "Newington 2019 Trial, Q24",
    "A transformer at a power plant has a primary coil with 1000 turns.\nThe voltage input into the primary is 23 kV and is stepped up to 330 kV.\nAssume the transformer has 100% efficiency.\n(a) Determine the number of turns of the secondary coil. (2 marks)\n(b) If the power input of the primary coil is 230 MW, calculate the current in the secondary coil. (2 marks)\n(c) Explain why it is desirable for the power station to step up the voltage for electricity transmission over long distances. (2 marks)\n(d) This question assumed that the transformer was 100% efficient. However, there are energy losses when the input power is transformed. Explain the cause of most of this energy loss, and how transformer design attempts to overcome this loss. (2 marks)"),

  sa(99, 5, "Newington 2024 Trial, Q21",
    "High voltage power lines are responsible for distributing electricity over large distances from the point of generation.\nTransformers are used to step-up the electricity to a very high voltage (220 kV) for distribution. Local streets contain power transmission lines of high voltage (11 kV), or low voltage (415 V).\n(a) What ratio of primary to secondary turns is required to step down from a very-high voltage to a low voltage, for transmission in Australia? (2 marks)\n(b) Explain why transformers have limitations compared to the ideal model AND justify one way to improve the efficiency of a transformer. (3 marks)"),

  sa(100, 8, "North Sydney Girls 2021 Trial, Q32",
    "A wind turbine runs a 150 kW generator with an output voltage of 1000 V. The voltage is increased by a transformer T₁, with a ratio of primary turns to secondary turns of 1:10, and transmitted to a town 5 km away through power lines with a total resistance of 2 Ω. Another transformer T₂, with a ratio of primary turns to secondary turns of 40:1, reduces the voltage before it is delivered for commercial use.\nAnalyse the electrical data of the transformers and power lines and explain how the efficiency of this transmission process can be increased. Your analysis should include both qualitative and quantitative information.",
    { svg: d.windTurbine(), alt: "A wind turbine is connected to transformer T₁, then to 5 km of power lines with a total resistance of 2 Ω, then to transformer T₂, then to a building." }),

  sa(101, 9, "North Sydney Girls 2023 Trial, Q34",
    "The diagram below shows two proposals for a new power station to supply electricity to a rural town. The resistance of the transmission lines in both proposals is 3.21 × 10⁻⁴ Ω m⁻¹.\nAssess the efficiency of the two power station proposals for the town and suggest a way to improve the efficiency of each proposal.\nYour analysis should include power delivered, conservation of energy and the efficiency of the transformer. Include both qualitative and quantitative information.",
    { svg: d.twoProposals(), alt: "Proposal 1: a DC power station, 100.0 MW at 25.0 kV, is connected directly to a factory by 15 km of transmission lines. Proposal 2: an AC power station, 100.0 MW at 25.0 kV, is connected to Transformer 1, then to 15 km of transmission lines at 500.0 kV, then to Transformer 2, then to a factory at 240 V." }),

  sa(102, 8, "Penrith 2024 Trial, Q21",
    "A small town is supplied with electrical energy from a power plant located 50 kilometres away. The power plant generates electricity at 11 kV, which is then stepped up to 220 kV for transmission through high-voltage power lines. At a substation near the town, the voltage is stepped down to 33 kV before being further reduced to 240 V for use in homes.\n(a) The primary coil of the step-up transformer at the power plant has 500 turns, calculate the number of turns in the secondary coil to achieve the 220 kV transmission voltage. (2 marks)\n(b) If the step-down transformer at the substation reduces the voltage from 33 kV to 240 V and the primary coil has 3300 turns, calculate the number of turns in the secondary coil. (2 marks)\n(c) Explain the importance of using high-voltage transmission lines for long-distance electrical energy distribution. (2 marks)\n(d) Describe how a factor that can affect the efficiency of transformers is mitigated in practical applications. (2 marks)"),

  sa(103, 4, "Shore 2019 Trial, Q21",
    "A generator is capable of producing 3.00 × 10² kW of electricity at 415 V AC. Its output is stepped up to 11.0 kV for transmission.\n(a) Determine the primary to secondary turns ratio of the step-up transformer used at the power station. (2 marks)\n(b) Determine the current available at the output of the step-up transformer. (2 marks)"),

  sa(104, 4, "Sydney Boys 2019 Trial, Q29",
    "A power plant generates 150 MW of electricity for a town 20 km away. The transmission wires have a resistance of 0.01 ohms per km. The voltage drop between the plant and the town is 50 V.\n(a) Calculate the power loss between the plant and the town. (2 marks)\n(b) Calculate the voltage transmitted to the town. (2 marks)"),
];
