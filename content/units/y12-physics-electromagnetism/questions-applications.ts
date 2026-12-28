import type { Question } from "@/lib/types";
import { mc, sa } from "./build";
import * as d from "./diagram-applications";

// PUBLIC — applications of the motor effect: MC m119–m180, SA s105–s159, in syllabus order (DC
// motors and torque, back emf, generators and AC induction motors, eddy currents and magnetic
// braking). Sources are shown with each question; see resources/topic012/06-transcription-log.md
// for every change made in transcription.
export const applicationQuestions: Question[] = [
  // --- DC motors and torque ---
  mc(119, "Baulkham Hills 2022 Trial, Q11",
    "The diagram below shows a DC electric motor, but when a current flows through the coil, it does not turn.\nWhich of the following is required so that the coil turns?",
    ["The starting point of the coil must be changed.", "The magnetic field must be reduced.", "The magnitude of the current must be increased.", "The direction of the current must be reversed."],
    { svg: d.stuckCoil(), alt: "A coil on a vertical axis between a north pole on the left and a south pole on the right. The plane of the coil is at right angles to the field lines, which pass straight through it. Arrows show current entering and leaving at the bottom." }),

  mc(120, "Sydney Boys 2025 Trial, Q2",
    "Which one of the following is required for the function of a DC electric motor?",
    ["A rotating magnetic field", "An alternating electric current", "A slip-ring commutator", "A split ring commutator"]),

  mc(121, "Abbotsleigh 2023 Trial, Q12",
    "The diagram below is of a DC motor. The arrows show the direction of force acting on the sides of the coil.\nWhat happens to the magnitude of the forces as the coil rotates?",
    ["The forces remain the same at all orientations of the coil to the vertical.", "The forces vary as a sine component of the angle to the vertical.", "The forces vary as a cos component of the angle to the vertical.", "The forces initially increase and then stay constant."],
    { svg: d.motorForces(), alt: "A DC motor. A flat coil lies between a north pole on the left and a south pole on the right, with the magnetic field to the right. The force on the left side of the coil is up and the force on the right side is down. The coil is joined to a battery through a split-ring commutator." }),

  mc(122, "Caringbah 2024 Trial, Q10",
    "The role of a commutator in a DC motor is to:",
    ["provide the axis of rotation.", "close the circuit.", "change the direction of current relative to the coil.", "keep the current flowing in the same direction relative to the coil."]),

  mc(123, "Caringbah 2024 Trial, Q12",
    "Which of the following scenarios shown will produce the greatest torque on the coil?",
    ["Diagram A", "Diagram B", "Diagram C", "Diagram D"],
    { svg: d.torqueScenarios(), alt: "Four identical flat coils, each joined to a supply by a split-ring commutator. Diagram A: one turn, with three field lines running across the coil in its plane. Diagram B: two turns, with three field lines across the coil in its plane. Diagram C: one turn, with three field lines at right angles to the plane of the coil. Diagram D: one turn, with four field lines, closer together, across the coil in its plane." }),

  mc(124, "Hornsby Girls 2021 Trial, Q16",
    "A coil in a simple DC motor rotates through 360° within a uniform magnetic field. Initially the normal to the plane of the coil is perpendicular to the field lines.\nWhich graph best shows how the magnetic flux through the coil varies over time through one rotation?",
    ["Graph A", "Graph B", "Graph C", "Graph D"],
    { svg: d.fluxRotationGraphs(), alt: "Four graphs of flux against time for one rotation. Graph A: starts at zero, rises to a positive peak, falls through zero to a negative trough and returns to zero. Graph B: always positive; starts at a peak and touches zero twice. Graph C: starts at a negative trough, rises to a positive peak and returns to the trough. Graph D: always positive; starts at zero and has two humps." }),

  mc(125, "James Ruse 2021 Trial, Q4",
    "A square coil carrying a current of 1 A with sides of 10 cm and 50 turns is free to pivot about point P in a magnetic field of 1.2 T.\nWhen the coil is at the angle shown, what is the torque on the coil?",
    ["0.3 N m", "0.5 N m", "30 N m", "50 N m"],
    { svg: d.coilAtAngle60(), alt: "End-on view: the coil, seen edge-on between two magnets, pivots about P. It is at 60° to the horizontal line that runs from one magnet to the other. Top view: the coil ABCD between the two magnets, with P at its centre." }),

  mc(126, "North Sydney Boys 2019 Trial, Q5",
    "Which of the following would increase the torque on the coil in a simple DC motor?",
    ["reversing the direction of current", "decreasing the area of the coil", "decreasing the resistance of the coil", "decreasing the strength of the magnetic field"]),

  mc(127, "North Sydney Girls 2021 Trial, Q10",
    "Five square wire loops of side length 15 cm are free to rotate within a magnetic field strength of 2.50 × 10⁻⁴ T. A current of 3.00 A is flowing through the coil. What is the torque on the coil when the plane of the coil is at an angle of 30° to the magnetic field?",
    ["7.3 × 10⁻⁵ N m", "4.2 × 10⁻⁵ N m", "1.4 × 10⁻⁵ N m", "4.2 × 10⁻⁴ N m"]),

  mc(128, "North Sydney Girls 2023 Trial, Q7",
    "The diagram below shows a simple DC motor.\nWhich of the following is the reason why the magnitude of the torque acting on a DC motor varies with time?",
    ["The magnitude of the force acting on AB varies with time.", "The perpendicular distance between the force acting on AB and the axle varies with time.", "The voltage supply to the DC motor varies with time.", "The strength of the magnetic field provided by the magnets varies with time."],
    { svg: d.motorAB(), alt: "A simple DC motor. A flat coil lies between a south pole on the left and a north pole on the right. AB is the side of the coil next to the north pole. The coil turns about an axle and is joined to a voltage supply through a split-ring commutator." }),

  mc(129, "North Sydney Girls 2024 Trial, Q9",
    "The following information refers to the two diagrams shown below.\nDiagram 1 is a square coil of 50 turns, carrying a current of 3.0 A. The length of each side of the coil is 4.0 cm.\nDiagram 2 shows a view of this coil from above when it is placed within a horizontal magnetic field of 0.20 T.\nWhat is the size of the force on side QS when it is in this position?",
    ["120.0 N", "60.0 N", "1.2 N", "0.6 N"],
    { svg: d.coilPQRS(), alt: "Diagram 1: a square coil with corners P and Q at the top and R and S below them, with a current of 3.0 A from Q to P. Sides PR and QS are vertical and 4.0 cm long. Diagram 2: the coil seen from above, with PQ at 30° to a horizontal field of 0.20 T." }),

  mc(130, "Pymble 2022 Trial, Q6",
    "Consider the current-carrying loop.\nHow is torque created in the current-carrying loop?",
    ["There is a force on WZ out of the page and a force on XY into the page.", "There is a force on WZ into the page and a force on XY out of the page.", "There is a force on WZ out of the page and a force on XY out of the page.", "There is a force on WZ into the page and a force on XY into the page."],
    { svg: d.loopWXYZ(), alt: "A rectangular loop in the plane of the page, in a magnetic field B that points up the page. W is top left, Z is top right, X is bottom left and Y is bottom right. The current flows from X to Y, up to Z, then to W." }),

  mc(131, "Shore 2020 Half-yearly, Q5",
    "A small simple DC motor is shown in the diagram below. When current flows the armature rotates completely within the uniform magnetic field.\nWhich set of graphs best shows the change in force and torque on wire AB as it rotates?",
    ["Graphs A", "Graphs B", "Graphs C", "Graphs D"],
    { svg: d.forceTorqueGraphs(), alt: "A DC motor with coil ABCD between a north and a south pole; AB is the side next to the north pole. Four pairs of graphs against time. Graphs A: constant force, constant torque. Graphs B: the force has a constant size but switches between positive and negative; the torque is a row of positive humps that touch zero. Graphs C: the force is a sine wave; the torque is constant. Graphs D: the force has a constant size but switches between positive and negative; the torque is a sine wave." }),

  mc(132, "Shore 2020 Trial, Q14",
    "In a DC motor, the coil experiences a torque because of the current flowing through it.\nWhat can ensure that this torque is directly proportional to the current flowing through the coil?",
    ["A split ring commutator", "A load to provide resistance", "A radial magnetic field", "A constant cross-sectional area of the coil"]),

  mc(133, "Shore 2020 Trial, Q4",
    "Two DC electric motors of similar design have the following characteristics:\nMotor 1: total number of loops in the armature 200; diameter of the armature 0.10 m; current through the armature at operating speed 3.0 A; field strength of stator magnets 0.50 T.\nMotor 2: total number of loops in the armature 300; diameter of the armature 0.20 m; current through the armature at operating speed 2.0 A; field strength of stator magnets 0.30 T.\nIgnoring friction, how will the operating torque of Motor 2 compare to Motor 1?",
    ["It will be less than Motor 1", "It will be equal to Motor 1", "It will be 1.2 times that of Motor 1", "It will be 2.4 times that of Motor 1"]),

  mc(134, "Sydney Grammar 2020 Trial, Q11",
    "The diagram below shows the coil of a DC motor at one part of its rotation.\nThe square coil consists of 8 turns of wire, and has dimensions 0.23 × 0.23 m. A current of I = 2.75 A flows through it. The external magnetic field is B = 1.50 T.\nCalculate the magnitude of the torque, τ, on the coil at the angle shown.",
    ["0.11 N m", "0.87 N m", "1.5 N m", "1.7 N m"],
    { svg: d.coil30(), alt: "End view of a square coil, 0.23 m wide, on an axis in a horizontal magnetic field B that points right. The coil is at 30° to the field. Current goes into the page at its upper right end and comes out at its lower left end." }),

  mc(135, "Sydney Grammar 2021 Trial, Q10",
    "Consider the diagram below of a DC motor.\nWhat happens to the magnitude of the force F_m which acts on the wire as the coil rotates clockwise 60° from its current position to a vertical position?",
    ["It initially increases and then stays constant.", "It decreases to zero.", "It increases from zero to its maximum.", "It stays the same"],
    { svg: d.motorFm(), alt: "A DC motor with a south pole on the left and a north pole on the right; field lines run from right to left across a flat coil. A force F_m acts up on the left side of the coil and an equal force F_m acts down on the right side. The coil is joined to a power source through a commutator and brushes." }),

  mc(136, "Sydney Grammar 2021 Trial, Q12",
    "Four rectangular single loops of wire A, B, C and D are each placed in a uniform magnetic field of the same flux density B. The direction of the magnetic field is parallel to the plane of the loops as shown. When a current of 1.0 A is passed through each of the loops, magnetic forces act on them. The lengths of the sides of the loops are as shown.\nWhich loop experiences the largest torque?",
    ["A", "B", "C", "D"],
    { svg: d.fourTorqueLoops(), alt: "Four loops, each with the field B pointing right in its plane. Loop A: 0.2L wide and L high. Loop B: 0.5L wide and 0.5L high. Loop C: 0.3L wide and 0.5L high. Loop D: 0.2L wide and 0.8L high." }),

  mc(137, "Sydney Grammar 2021 Trial, Q18",
    "A mass of 2.5 kg is attached to one side of a coil in a magnetic field. In its current position, the coil is stationary. This is shown in the cross-sectional diagram below. The width of the coil is 0.30 m.\nDetermine the magnitude of the torque on the coil due to the magnetic field.",
    ["2.4 N m", "2.8 N m", "3.7 N m", "4.7 N m"],
    { svg: d.coilWithMass(), alt: "End view of a coil 0.30 m wide on a central pivot in a horizontal magnetic field B that points right. The coil is at 50° to the horizontal. Current goes in at its upper right end and out at its lower left end. A 2.5 kg mass hangs from the lower left end." }),

  mc(138, "Sydney Grammar 2022 Trial, Q7",
    "The diagram below shows a square coil rotating in a magnetic field at one instant in its rotation.\nThe square coil consists of 15 turns of wire, and has dimensions 0.25 × 0.25 m. A current of I = 3.25 A flows through it. The external magnetic field is B = 1.20 T.\nCalculate the magnitude of the torque, τ, on the coil at the angle shown.",
    ["0.20 N m", "2.01 N m", "3.00 N m", "4.73 N m"],
    { svg: d.coil35(), alt: "End view of a square coil, 0.25 m wide, on an axis in a horizontal magnetic field B that points right. The coil is at 35° to the field. Current comes out of the page at its upper left end and goes in at its lower right end." }),

  // --- Back emf ---
  mc(139, "Caringbah 2024 Trial, Q8",
    "How does back EMF affect the operation of an electric motor?",
    ["It prevents the motor from starting.", "It increases the power output of the motor.", "It increases the current drawn from the power source.", "It reduces the current drawn from the power source when the motor speeds up."]),

  mc(140, "James Ruse 2019 Trial, Q17",
    "After a DC motor is switched on, its speed gradually increases.\nWhich quantity also increases as the speed increases?",
    ["Torque", "Current", "Back emf", "Resistance"]),

  mc(141, "Knox 2020 Trial, Q12",
    "A student determined the supply voltage to be 250 V and measured the back EMF in an ideal motor at different rotational speeds. The back emf values were then plotted on the graph below:\nWhich of the following statements is correct?",
    ["The motor produces the most torque at 2000 rpm.", "The motor will rotate at greater than 2000 rpm when operating normally.", "The motor only produces torque when rotating at more than 2000 rpm.", "The motor produces zero torque at 2000 rpm."],
    { svg: d.backEmfRpm(), alt: "Graph of EMF in volts against revolutions per minute: a straight line from the origin to 250 V at 2000 rpm." }),

  mc(142, "Knox 2021 Trial, Q10",
    "The graph below shows current and back emf against time in a DC motor that is starting up from stationary.\nWhy does the current decrease as the back emf increases?",
    ["Net voltage across the motor decreases as the motor speeds up.", "Resistance in the circuit becomes greater as more current flows.", "Overall voltage across the motor increases as the motor speeds up.", "Back emf causes a decrease in the supply emf as the motor speeds up."],
    { svg: d.currentBackEmf(), alt: "Graph against time. The back emf rises quickly from zero and levels off. The current starts at its highest value, falls quickly and levels off near zero." }),

  mc(143, "Knox 2023 Trial, Q17",
    "All motors have a constant top speed that will be reached some time after beginning to rotate.\nWhat is the reason for the maximum top speed?",
    ["The back emf eventually equals the supply emf, resulting in a constant net voltage.", "The supply emf gradually decreases as the back emf increases, resulting in a constant voltage in the motor.", "As the motor increases in speed, the back emf increases to a maximum, resulting in a constant net voltage.", "The starting resistance gradually decreases, resulting in a constant resistance that determines the maximum speed of the motor."]),

  mc(144, "Kotara 2020 Trial, Q15",
    "A DC motor initially has no load and rotates at constant speed. It is then placed under a gradually increasing load until eventually it is held still. Which graph best represents the current usage of this motor with respect to time?",
    ["Graph A", "Graph B", "Graph C", "Graph D"],
    { svg: d.loadCurrentGraphs(), alt: "Four graphs of current I against time t. Graph A: a sharp spike from zero, a steady low value, then a rise to a steady high value. Graph B: a wave that is first negative and then positive. Graph C: a steady low value, a rise, then a steady high value, always positive. Graph D: a steady negative value, a rise through zero, then a steady positive value." }),

  mc(145, "Normanhurst Boys 2020 Trial, Q4",
    "The speed of an electric motor which has no load is limited by the:",
    ["current that can flow through the motor’s coils.", "area of the motor’s coils.", "resistance in the motor’s coils.", "back EMF produced in the motor."]),

  mc(146, "North Sydney Girls 2021 Trial, Q17",
    "A famous chef is using an electrical beater to make cake batter. As the batter thickens it creates friction causing the beaters to slow down. Which choice below best describes what happens to the current and the back emf in the beaters’ coils as the beaters slow down?",
    ["Current in coils: increases; back emf: increases", "Current in coils: increases; back emf: decreases", "Current in coils: decreases; back emf: increases", "Current in coils: decreases; back emf: decreases"]),

  mc(147, "Penrith 2019 Trial, Q14",
    "Electrical motors are sometimes equipped with a small resistor in series with the motor coils. This is done mainly to:",
    ["Ensure the brushes maintain a reliable electrical connection", "Decrease the electrical load on the motor when it is running", "Protect the coils from burn-out due to no back-emf protection at start up", "Smooth the torque produced"]),

  mc(148, "Sydney Boys 2025 Trial, Q17",
    "The supplied EMF and back EMF generated by a rotating motor are graphed below:\nThe motor is made to rotate at a speed X, with no load, as shown on the graph.\nAt this rotational speed, when the motor is left to rotate freely, with no mechanical load, it will:",
    ["slow down until it is stopped.", "begin to speed up.", "remain spinning at the same speed.", "begin to slow down."],
    { svg: d.suppliedBackEmf(), alt: "Graph of EMF against rotational speed. The supplied EMF is a horizontal line. The back EMF is a straight line rising from the origin that crosses the supplied EMF. The speed X is to the right of the crossing point, where the back EMF is greater than the supplied EMF." }),

  mc(149, "Sydney Girls 2020 Trial, Q5",
    "A motor is connected in series with an ammeter. 2.0 A current was recorded in the ammeter when no load was attached to it. The current reading in the ammeter increased to 3.2 A when a load was attached to the motor whilst the supply EMF remains the same.\nWhat conclusion can be drawn about the number of rotations per minute (RPM) and the back EMF in the coil after the load is attached to the motor?",
    ["Speed of rotation (RPM): increased; back EMF: increased", "Speed of rotation (RPM): decreased; back EMF: decreased", "Speed of rotation (RPM): decreased; back EMF: increased", "Speed of rotation (RPM): increased; back EMF: decreased"]),

  // --- Generators and AC induction motors ---
  mc(150, "Barker 2021 Trial, Q12",
    "Alex and Sophie are investigating the phenomenon of electromagnetic induction.\nThey set up an experiment, as per the diagram, where a generator (with a single ‘coil’) is rotated in a strong, uniform magnetic field. The loop is connected to an oscilloscope via a split-ring commutator.\nThe coil is rotated at 50 revolutions per minute (rpm), then at 100 rpm, and finally at 150 rpm. In each case, the output on the oscilloscope shows the maximum voltage (emf) for each rotation speed.\nWhich of the following could be the display on the oscilloscope for the 50 rpm and the 100 rpm, respectively?",
    ["Display A", "Display B", "Display C", "Display D"],
    { svg: d.oscilloscopeOptions(), alt: "A coil between a north and a south pole, joined to an oscilloscope through a split-ring commutator. Four pairs of voltage–time displays, for 50 rpm and then 100 rpm. Display A: three low positive humps; then six humps, twice as high. Display B: three low positive humps; then three humps, twice as high. Display C: a low sine wave; then a sine wave of the same frequency, twice as high. Display D: a sine wave; then a sine wave of twice the frequency and half the height." }),

  mc(151, "Girraween 2023 Trial, Q5",
    "Which of the following statements about AC induction motors is correct?",
    ["There is no current produced in induction motors.", "Induction motors need slip rings to operate.", "The magnetic field rotates faster than the rotor.", "The rotor rotates faster than the magnetic field."]),

  mc(152, "James Ruse 2019 Trial, Q18",
    "The diagram below shows a type of generator.\nWhich of the following correctly identifies the type of generator shown, and the relative magnitude of the induced emf at the position shown?",
    ["Type of generator: AC; induced emf at position shown: maximum", "Type of generator: AC; induced emf at position shown: minimum", "Type of generator: DC; induced emf at position shown: maximum", "Type of generator: DC; induced emf at position shown: minimum"],
    { svg: d.slipRingGenerator(), alt: "A generator with a flat coil whose plane is parallel to the field between a north pole on the left and a south pole on the right. The coil is turned by an input of rotational energy. Its ends go to two separate slip rings, and brushes connect them to a load." }),

  mc(153, "James Ruse 2024 Trial, Q1",
    "What is the name of the following device?",
    ["DC motor", "DC generator", "AC generator", "AC induction motor"],
    { svg: d.handleDevice(), alt: "A coil between a north and a south pole is turned by a handle. Each end of the coil goes to its own slip ring, and carbon brushes connect the rings to a meter. There is no battery." }),

  mc(154, "Knox 2020 Trial, Q5",
    "Which of the following actions would increase the voltage output of a simple DC generator?",
    ["Increasing the rotation speed of the rotor.", "Reducing the number of windings in the coil.", "Using slip rings instead of a split ring commutator.", "Wrapping the windings around a laminated, aluminium core."]),

  mc(155, "Knox 2021 Trial, Q11",
    "The diagram below shows components of an AC induction motor.\nA student was trying to explain the operation of an AC motor and wrote out the correct steps, but did not get the order right.\nOrder the steps below so they correctly explain the operation of an AC induction motor.\n1. Causes a change in flux to be experienced by the squirrel cage bars.\n2. Alternating current is supplied to the electromagnets in the stator.\n3. A rotating magnetic field forms.\n4. The squirrel cage generates a magnetic field that interacts with the rotating magnetic field to create a force, and thus a torque.\n5. An emf is induced and thus a current in the bars",
    ["2, 3, 1, 4, 5", "3, 2, 5, 4, 1", "2, 3, 1, 5, 4", "2, 3, 5, 1, 4"],
    { svg: d.motorComponents(), alt: "The stator of an AC induction motor, a hollow cylinder with electromagnets inside it, and its squirrel-cage rotor, a cylinder of conducting bars joined by a ring at each end." }),

  mc(156, "Knox 2025 Trial, Q7",
    "An AC generator is operated so that the coil has a constant rotational speed. The output voltage is represented on the graph below.\nThe rotation speed of the coil is halved. Which of the following graphs represents the new output voltage?",
    ["Graph A", "Graph B", "Graph C", "Graph D"],
    { svg: d.halvedSpeedGraphs(), alt: "An AC generator and its output: a sine wave that peaks at 2 V and completes two cycles in 0.1 s. Four graphs over 0.1 s. Graph A: peak 2 V, two cycles. Graph B: peak 2 V, one cycle. Graph C: peak 1 V, two cycles. Graph D: peak 1 V, one cycle." }),

  mc(157, "North Sydney Boys 2019 Trial, Q15",
    "The coil in the generator below is rotated through 2 revolutions from the position shown.\nWhich of the following graphs best represents the current flowing through the external resistance?",
    ["Graph A", "Graph B", "Graph C", "Graph D"],
    { svg: d.generatorResistance(), alt: "A generator with slip rings connected to an external resistance. The plane of its coil starts at right angles to the field. Four graphs of current against time, marked at 1 s and 2 s. Graph A: one full cycle in the first second, then zero. Graph B: zero in the first second, then one full cycle. Graph C: two identical full cycles. Graph D: one full cycle, then a second cycle with a much smaller height." }),

  mc(158, "North Sydney Boys 2019 Trial, Q18",
    "A simple DC motor is run as a generator by manually rotating the coil as shown in the diagram below.\nWhich of the following is true?",
    ["Current flows in the direction B to A", "The commutators ensure a direct current is generated in the coils", "Current constantly reverses direction in the coil as it rotates", "The voltage of the brushes constantly reverses"],
    { svg: d.motorAsGenerator(), alt: "A coil ABCD between a north pole on the left and a south pole on the right is turned clockwise, as seen from the front. AB is the side next to the north pole, with A at the front. The coil is joined to two terminals through a split-ring commutator and brushes." }),

  mc(159, "North Sydney Girls 2021 Trial, Q16",
    "If the frequency of the electrical supply to an AC induction motor is increased, what happens to the speed of the rotor?",
    ["It is decreased.", "It remains constant.", "It is increased.", "It is increased in the opposite direction."]),

  mc(160, "North Sydney Girls 2021 Trial, Q19",
    "A simple generator consists of a coil with N = 100 turns and an area of 100 cm² in a uniform magnetic field of B = 0.5 T. Originally it has a frequency of 50.0 Hz and produces the following voltage output as a function of time.\nAnother experiment was carried out by changing some of the variables and the result is shown in diagram A below.\nGiven that the scale of both diagrams are the same, which of the specifications below could produce the voltage output described by diagram A?",
    ["f = 50 Hz; B = 0.50 T; N = 200 turns; A = 100 cm²", "f = 100 Hz; B = 0.50 T; N = 200 turns; A = 100 cm²", "f = 100 Hz; B = 1.00 T; N = 50 turns; A = 100 cm²", "f = 50 Hz; B = 0.50 T; N = 400 turns; A = 100 cm²"],
    { svg: d.doubledOutput(), alt: "Two graphs on the same scale. The original output is a sine wave one square high that completes two cycles. Diagram A is a sine wave two squares high that also completes two cycles in the same time." }),

  mc(161, "North Sydney Girls 2022 Trial, Q8",
    "A simple generator is connected to an external circuit with a light globe as shown in the diagram below.\nWhich of the following best describes the function of the split-ring commutator?",
    ["It ensures the force on the section AB is always up.", "It ensures the force on the section AB is always down.", "It ensures that alternating current is delivered to the light globe.", "It ensures that direct current is delivered to the light globe."],
    { svg: d.generatorGlobe(), alt: "A coil between a north pole on the left and a south pole on the right is turned clockwise. AB is the side next to the north pole. The coil is joined to a light globe through a split-ring commutator." }),

  mc(162, "Penrith 2019 Trial, Q12",
    "The diagram below shows a simple generator with slip-rings:\nThe coil inside the magnetic field is turned and the oscilloscope is set to display emf versus time. While the loop is rotating the oscilloscope will most likely display:",
    ["A straight-line output at a constant emf value", "A full-wave-rectified output where emf varies between 0V and a positive maximum", "A square-wave output where emf is never positive", "A sine-wave output where emf varies between negative and positive values"],
    { svg: d.slipRingScope(), alt: "A coil between a north and a south pole. Each end of the coil goes to its own slip ring, and the rings are connected to an oscilloscope." }),

  mc(163, "Penrith 2024 Trial, Q6",
    "An AC induction motor operates using alternating current to produce mechanical rotation. Which of the following statements correctly describes a key component and its function in an AC induction motor?",
    ["The stator is the rotating part that converts electrical energy into mechanical energy.", "The rotor is a stationary part that creates a magnetic field to induce current in the stator.", "The stator is a stationary part that creates a rotating magnetic field to induce current in the rotor.", "The commutator is used to switch the direction of current in the rotor to maintain continuous rotation."]),

  mc(164, "Sydney Boys 2019 Trial, Q8",
    "The graph below shows the variation of flux of a generator coil as it completes a single revolution.\nWhich of the following graphs shows the corresponding EMF in the generator?",
    ["Graph A", "Graph B", "Graph C", "Graph D"],
    { svg: d.fluxOneRev(), alt: "Graph of flux Φ over one revolution: it starts at its negative minimum, crosses zero at a quarter turn, peaks at half a turn, crosses zero at three-quarters and returns to its minimum. Four graphs of ε. Graph A: starts at zero and goes negative first, then positive. Graph B: the same shape as the flux graph. Graph C: starts at zero and goes positive first, then negative. Graph D: the flux graph upside down." }),

  mc(165, "Sydney Boys 2019 Trial, Q9",
    "The graph below shows the variation of flux of a generator coil as it completes a single revolution.\nThe following diagrams represent a cross section of the generator coil. Which position was the coil in at the beginning of the graph?",
    ["Diagram A", "Diagram B", "Diagram C", "Diagram D"],
    { svg: d.fluxStartPosition(), alt: "Graph of flux Φ over one revolution: it starts at its negative minimum and peaks at half a turn. Four end views of the coil in a field that points right. Diagram A: the coil slopes down to the right. Diagram B: the coil is vertical, at right angles to the field. Diagram C: the coil is horizontal, along the field. Diagram D: the coil slopes up to the right." }),

  mc(166, "Sydney Girls 2020 Trial, Q14",
    "Following signal was obtained from an AC generator.\nWhat is the frequency of rotation of the coil in the generator?",
    ["0.025 Hz", "0.04 Hz", "25 Hz", "40 Hz"],
    { svg: d.generatorSignal(), alt: "Graph of voltage against time in milliseconds: a sine wave that peaks at 300 V. It completes one cycle in 40 ms and two cycles in 80 ms." }),

  mc(167, "Sydney Grammar 2020 Trial, Q12",
    "Identify the device shown in the diagram below:",
    ["AC Motor", "DC Motor", "AC Generator", "DC Generator"],
    { svg: d.identifyMotor(), alt: "A coil between a north pole on the left and a south pole on the right. A battery is connected to the coil through carbon brushes and a split-ring (commutator). An arrow shows the coil rotating." }),

  mc(168, "Sydney Grammar 2020 Trial, Q13",
    "The diagram below shows the magnetic flux through the coil of an AC generator as it rotates:\nAt which point(s) in the rotation is the magnitude of the induced voltage greatest?",
    ["W only", "X only", "W and Z", "X and Z"],
    { svg: d.fluxWXYZ(), alt: "Graph of flux Φ against time: a sine wave. W is at the first positive peak, X is where the flux next crosses zero, Y is at the negative trough and Z is at the next zero crossing." }),

  mc(169, "Sydney Grammar 2021 Trial, Q5",
    "In what sort of device would you see the following component?",
    ["DC Motor", "DC generator", "AC generator", "Induction motor"],
    { svg: d.squirrelCage(), alt: "A cylinder made of parallel conductor bars joined at each end by an end ring (shorting ring), on a shaft." }),

  mc(170, "Sydney Grammar 2024 Trial, Q6",
    "Which of the following diagrams depicts a dc generator?",
    ["Diagram A", "Diagram B", "Diagram C", "Diagram D"],
    { svg: d.whichDcGenerator(), alt: "Diagram A: a bar magnet moves away from a coil wound on a cylinder. Diagram B: a coil between two poles with a split ring; its two terminals are labelled input. Diagram C: a coil turned between two poles with two slip rings; its terminals are labelled output. Diagram D: a coil turned between two poles with a split ring; its terminals are labelled output." }),

  // --- Eddy currents and magnetic braking ---
  mc(171, "Abbotsleigh 2023 Trial, Q15",
    "The diagram below shows the top view of a magnet rotating above a copper disc in an anticlockwise direction.\nWhich statement below correctly represents the motion of the copper disc?",
    ["The disc follows the magnet’s rotation but at a higher speed than the magnet.", "The disc follows the magnet’s rotation but at a lower speed than the magnet.", "The disc spins in the opposite direction to the magnet’s rotation but at a higher speed than the magnet.", "The disc spins in the opposite direction to the magnet’s rotation but at a lower speed than the magnet."],
    { svg: d.magnetOverDisc(), alt: "Top view of a circular copper disc with a bar magnet over its rim. An arrow shows the magnet moving anticlockwise around the disc." }),

  mc(172, "James Ruse 2021 Trial, Q15",
    "An electromagnetic brake is shown below, with the disc rotating in a clockwise direction.\nWhich of the following correctly describes the eddy current at X and the vector quantity Y, as shown on the diagram?",
    ["Direction of eddy current at X: clockwise; vector quantity Y: force", "Direction of eddy current at X: clockwise; vector quantity Y: torque", "Direction of eddy current at X: anticlockwise; vector quantity Y: force", "Direction of eddy current at X: anticlockwise; vector quantity Y: torque"],
    { svg: d.discBrake(), alt: "A metal disc, seen face on, rotates clockwise on a shaft. The north pole of an electromagnet is in front of the top of the disc and its south pole is behind the disc. X marks a region of the disc just past the poles, which it has just left. Arrow Y, near X, points left, against the motion of that part of the disc." }),

  mc(173, "James Ruse 2024 Trial, Q8",
    "Two students are discussing the advantages of magnetic brakes.\nStudent A says that because the magnetic force is proportional to velocity they provide a smoother braking action.\nStudent B says that because magnetic fields do no work, the brakes produce no heat.\nWhich of the students, if any, is/are correct?",
    ["Student A only", "Student B only", "Both student A and student B", "Neither student A nor student B"]),

  mc(174, "Knox 2022 Trial, Q6",
    "Three identical strong magnets were dropped at the same time so they passed through three copper tubes as shown below.\nTube L does not have any slits.\nTube M was slotted (contained slits in the metal).\nTube N was not a complete tube.\nWhat is the correct order that the magnets would appear from the bottom of the tubes?",
    ["N, M, L", "L, M, N", "M, N, L", "N, L, M"],
    { svg: d.threeTubes(), alt: "Three vertical copper tubes of the same length, each with a magnet above it. Tube L is solid all the way round. Tube M has narrow slits along most of its length, but is complete at the top and bottom. Tube N has one wide gap along its whole length." }),

  mc(175, "Knox 2023 Trial, Q11",
    "The following diagram shows a metal disc that is free to rotate about the central pole and is not in contact with the magnet.\nWhen the metal disc is spun and the magnet is not present, the disc spins and takes approximately 45 seconds to come to a stop.\nWhen the metal disc is spun at the same initial rate, and the magnet is present, it slows quickly and comes to a stop in approximately 10 seconds.\nWhat is the reason for the difference in stopping times?",
    ["Friction between the magnet and disc creates a resistive force that opposes the spinning motion.", "Eddy currents form in the disc due to Lenz’s law, resulting in magnetic fields that oppose the spinning motion.", "Eddy currents form in the magnet due to Faraday’s law, resulting in magnetic fields that oppose the spinning motion.", "Eddy currents form in the disc due to Faraday’s Law, resulting in magnetic fields that oppose the spinning motion."],
    { svg: d.discAndMagnet(), alt: "A horizontal metal disc on a vertical pole. A C-shaped magnet has its poles above and below the edge of the disc, without touching it. An arrow shows the disc rotating." }),

  mc(176, "Newington 2024 Trial, Q3",
    "The inclusion of magnetic braking on high-speed trains has the advantage of:",
    ["not generating heat.", "working effectively at high speed.", "working even if the train is stationary.", "working better when the train is moving slowly."]),

  mc(177, "North Sydney Boys 2019 Trial, Q16",
    "The following diagram shows conductive plates, swinging freely between two opposite magnetic poles. Plate A, the plate has segments cut out of it as shown:\nWhat best describes what occurs?",
    ["Plate A comes to rest more quickly due to the repulsive interaction between eddy currents and the external magnetic field.", "Plate B oscillates more quickly due to Lenz’s Law", "Plate A is laminated, which restricts the size of the eddy currents that can form, causing it to slow down more quickly", "Plate B has eddy currents induced in it due to Faraday’s law, and because they are larger than Plate A, it comes to rest more quickly."],
    { svg: d.twoPlates(), alt: "Two metal plates on rods swing from pivots between the poles of a magnet. Plate A has several long slots cut into it. Plate B is solid." }),

  mc(178, "North Sydney Boys 2020 Trial, Q20",
    "A magnet is dropped down a copper pipe with the North end of the magnet facing down, the acceleration of the magnet is recorded as it travels through the pipe.\nThe magnet is then dropped down the same pipe, but with the South end of the magnet facing down and the acceleration of the magnet is again recorded.\nWhich of the following best describes the acceleration of the magnet in each orientation?",
    ["North pole down: g; South pole down: g", "North pole down: > g; South pole down: > g", "North pole down: < g; South pole down: < g", "North pole down: < g; South pole down: > g"]),

  mc(179, "North Sydney Boys 2025 Trial, Q9",
    "A circular saw consists of a DC electric motor connected to a circular saw blade, which continues to spin for a while after the switch is opened. To make the blade slow more quickly (and reduce the chance of accidental injury) a manufacturer proposes using electromagnetic braking when the switch is in the “off” position.\nWhich circuit would operate the saw in the “on” position and slow the saw more quickly using electromagnetic braking in the “off” position?\nIn all options below, the switch is drawn in the “on” position.",
    ["Circuit A", "Circuit B", "Circuit C", "Circuit D"],
    { svg: d.sawCircuits(), alt: "Four circuits, each with a battery, a two-way switch and a motor, drawn in the on position. Circuit A: on joins the battery to the motor; off leaves the motor in an open circuit. Circuit B: the switch arm is on the battery side; on joins the battery to the motor, off joins the battery’s two ends together and leaves the motor open. Circuit C: the switch arm is on the battery side; on joins the battery’s two ends together, off joins the battery to the motor. Circuit D: the switch arm is on the motor side; on joins the motor to the battery, off joins the motor’s two ends together." }),

  mc(180, "Penrith 2019 Trial, Q15",
    "The following shows a copper disc mounted on an axle with one edge of the disc inside the strong magnetic field supplied by a permanent magnet:\nThe disc was made to spin at a fast rate by connecting the axle to a motor. The motor was then disconnected while the disc was still spinning. Which of the following most accurately describes what happens next?",
    ["The disc would slow to a stop within a few seconds", "The disc would spin for over 10 minutes until eventually slowed by friction", "The disc would stop the instant the motor was disconnected", "The disc would keep spinning indefinitely due to the strong magnetic field"],
    { svg: d.discPermanentMagnet(), alt: "A horizontal conductive disc on a vertical axle. A permanent C-shaped magnet has its poles above and below one edge of the disc." }),

  // --- Short answer: DC motors and torque ---
  sa(105, 3, "Ascham 2024 Trial, Q29",
    "A coil consisting of 5 turns is placed in a uniform 0.2 T magnetic field between two magnets. A current of 10.0 A flows in the direction shown.\nCalculate the magnitude and direction of the torque produced by the side BC of the coil.",
    { svg: d.coilBetweenPoles(), alt: "A coil ABCD in the plane of the page, between a south pole on the left and a north pole on the right. A is top left, B is top right, C is bottom right and D is bottom left. Sides AD and BC are 0.08 m long and sides AB and DC are 0.06 m long. The current I flows from D up to A, then to B and down to C. The leads leave from the middle of the top side." }),

  sa(106, 12, "Baulkham Hills 2021 Trial, Q22",
    "Below is a DC motor with a 5-turn square coil of side length 4cm, external magnetic field strength of 2 × 10⁻³ T and constant current of 25A.\n(a) Calculate the torque experienced by the coil and which direction it will rotate. (2 marks)\n(b) Identify the purpose of a DC motor, and explain how it functions (no need to explain split-ring commutator) (3 marks)\n(c) Compare a split-ring commutator to a slip ring. (4 marks)\n(d) A student was about to start the motor, but the teacher suggested they use a variable resistor before starting it, why did the teacher suggest this? (3 marks)",
    { svg: d.motorBattery5(), alt: "A DC motor with a flat coil between a north pole on the left and a south pole on the right. AB is the side next to the north pole, with A at the front. The positive (long) plate of the battery is joined to the left-hand brush, which feeds side AB." }),

  sa(107, 4, "Cherrybrook Tech 2025 Trial, Q39",
    "The diagram shows a simple DC motor with a single loop of wire, ABCD.\n(a) Compare the forces acting on sides AB and CD in the position shown. (2 marks)\n(b) Outline one way the torque produced by the motor could be doubled. Support your answer with a relevant equation. (2 marks)",
    { svg: d.flatMotorABCD(), alt: "A loop ABCD in the plane of the page, between a south pole on the left and a north pole on the right. AB is the side next to the south pole, with B at the top; CD is the side next to the north pole. The positive (long) plate of the battery is joined to the right-hand brush, which feeds side CD." }),

  sa(108, 6, "Girraween 2020 Trial, Q26",
    "The diagram below shows the end-on view of a simple DC motor, consisting of a square coil of 20 turns, within a uniform magnetic field of 2.5 × 10⁻² T provided by permanent magnets.\nThe square coil of side length 5 cm and it is situated at an angle of 25° to the field. The current in the coil is 0.45 A and is directed away from the observer on side A.\n(a) Determine the force acting on side B, including its direction. (2 marks)\n(b) Calculate the torque acting on the coil in the position shown. (2 marks)\n(c) What will be the effect of adding extra coils at regular angles on the operation of the motor? (2 marks)",
    { svg: d.endOnMotor(), alt: "End-on view of a coil between a north pole on the left and a south pole on the right. The coil is at 25° to the horizontal field lines. Side A is at the lower left, with current into the page. Side B is at the upper right, with current out of the page." }),

  sa(109, 6, "Hornsby Girls 2019 Trial, Q24",
    "A motor uses a coil with 80 turns that has dimensions of 0.092 m by 0.077 m, as shown in the diagram. A current of 1.5 A flows through the coil in the direction shown. The coil is vertical and is in a magnetic field of 5.1 × 10⁻² T directed upwards.\n(a) What is the magnitude and direction of the magnetic force exerted on side AB? (3 marks)\n(b) What is the magnitude and direction of the torque experienced by the coil in this position? (2 marks)\n(c) The coil rotates as a result of the applied torque. What would happen to the magnitude of the torque as the coil rotates through 90°? (1 mark)",
    { svg: d.verticalCoilField(), alt: "A rectangular coil in the plane of the page, in a magnetic field that points up the page. The top side AB is 0.092 m long and carries current to the right; the right-hand side BD is 0.077 m long; the bottom side carries current from D to C. The coil turns about a horizontal axis through its centre." }),

  sa(110, 4, "James Ruse 2020 Trial, Q31",
    "An electric motor consists of a 100-turn coil of wire on a frame that is free to rotate in a radial field as shown in the figure. The field strength is 25.0 mT and the coil dimensions are 0.32 m in length and 0.1 m wide. The effective voltage driving the motor is 120 V DC.\nIf each of the turns on the coil has an effective resistance of 0.018 ohms, determine:\n(a) The current flow from the power supply. (2 marks)\n(b) The effective torque supplied by the motor. (2 marks)",
    { svg: d.radialMotor(), alt: "A flat rectangular coil, 0.32 m long and 0.1 m wide, on a frame between a north and a south pole. Its leads go to the supply." }),

  sa(111, 7, "Kincoppal 2023 Trial, Q27",
    "Slot cars are a fun and simple application of electric motors.\nThe diagram below shows a simple setup of the slot car on a circuit with an electric controller.\n(a) Describe the four main components of a DC motor. (3 marks)\n(b) Briefly analyse the functions of a DC motor as it applies to this system. Include relevant energy transformations and transfers. (2 marks)\n(c) After running a slot car for a length of time, the slot cars heat up immensely. Explain, using physics principles, why this is the case. (2 marks)",
    { svg: d.slotCar(), alt: "A slot car with a motor inside runs on a track. Electrical contacts under the car touch two powered strips in the track. The strips are connected to a low-voltage DC power pack through a hand-held speed controller, which contains a resistor." }),

  sa(112, 5, "Knox 2021 Trial, Q21",
    "The diagram below shows a simple DC motor connected to an input power source. The coil is square with all sides 6.0 cm in length, and there are 60 loops in the coil.\n(a) The coil is supplied with a current of 1.5 A and is placed in a magnetic field of strength 0.50 T. Calculate the maximum torque in the coil. (2 marks)\n(b) Justify TWO adjustments that could be made to the motor to increase the torque in the coil. (3 marks)",
    { svg: d.motorPower(), alt: "A simple DC motor: a flat coil between a north pole on the left and a south pole on the right, joined to an input power source through a split-ring commutator." }),

  sa(113, 4, "Knox 2023 Trial, Q21",
    "The diagram shows a simple DC motor with a single rectangular coil of wire in a uniform magnetic field of strength 4.52 T. The length of side AB is 0.13 m and the length of side BC is 0.057 m.\n(a) If the current flowing in the coil is 0.48 A, calculate the magnitude of the maximum torque produced by the motor. (2 marks)\n(b) Justify one change to the motor that would increase the maximum torque. (2 marks)",
    { svg: d.motorArrows(), alt: "A simple DC motor with coil ABCD between a south pole on the left and a north pole on the right. The current flows from A to B along the side next to the south pole, then to C and along the other side to D." }),

  sa(114, 2, "Knox 2025 Trial, Q21",
    "A single coil rotating in a magnetic field is shown below.\nIdentify TWO ways that the maximum torque on the coil in the diagram could be increased.",
    { svg: d.motorSNbattery(), alt: "A single coil ABCD between a south pole on the left and a north pole on the right, joined to a battery through a split-ring commutator." }),

  sa(115, 4, "Newington 2022 Trial, Q26",
    "A model representing a motor is shown below.\n(a) What type of motor is it? (1 mark)\n(b) While in the position shown in the diagram, a current of 0.50 A is flowing in the rotating coil. The coil has 10 turns and the magnetic field across the coil has a strength of 1T. The side WX of the rectangular coils has a length of 5.0 cm and the side XY is 3 cm. Calculate the magnitude of the maximum torque on the coil and the direction of its rotation. (3 marks)",
    { svg: d.modelMotor(), alt: "A coil WXYZ between a north pole on the left and a south pole on the right. WX, 5.0 cm long, is the side next to the north pole, with W at the front. A current of 0.50 A enters at the left-hand brush, flows from W to X, and leaves at the right-hand brush. The brushes press on a split-ring commutator." }),

  sa(116, 8, "Normanhurst Boys 2021 Trial, Q24",
    "A simple DC motor is connected to a 6.00 V battery. The armature of the motor has a resistance of 4.00 Ω and consists of 40 turns. It rotates within an external magnetic field produced by radial magnets of strength 150 × 10⁻³ T.\nIt was noted that the current initially was 1.50 A but decreased to constant value of 0.35 A when no load was attached to the motor.\n(a) Identify the direction of rotation of the motor as viewed from the eye and outline how this rotation is maintained during the operation of the motor. (2 marks)\n(b) The sides perpendicular to the magnetic field each experience a force of magnitude 2.10 N when the current became constant.\nDetermine the length of sides AB and CD. (2 marks)\n(c) In addition to the changes in current noted previously, the students also noted that the potential difference across the armature of the motor was less than 6.00 V.\nWith the aid of calculations, account for the changes in the current and voltage across the armature and its significance to the law of conservation of energy. (4 marks)",
    { svg: d.topBottomPoles(), alt: "A coil ABCD in the plane of the page, between a north pole above and a south pole below. The axis of rotation is horizontal. The current flows from the power supply to the upper commutator segment, along the top side from A to B, down to C, and back along the bottom side to D. An eye looks at the motor along the axis from the right." }),

  sa(117, 5, "Shore 2019 Trial, Q25",
    "Figure below shows a DC motor consisting of a square loop of 100 turns and side length 5 cm, and a commutator. The DC motor has a uniform magnetic field of 3.0 × 10⁻² T and a current of 2.0 A.\n(a) Find the torque on the DC motor when the rotor is in the position shown above. (2 marks)\n(b) Explain the role and operation of the commutator in the DC motor shown. (3 marks)",
    { svg: d.motorAmmeter6V(), alt: "A DC motor with a flat coil EFGH, whose plane is parallel to the field between a north pole on the left and a south pole on the right. It is connected through a split-ring commutator to an ammeter and a 6.0 V battery." }),

  sa(118, 10, "Sydney Boys 2025 Trial, Q25",
    "Students, in class, constructed a simple electric motor with an insulated copper coil, paperclips, magnet, and a battery as shown below.\nThe teacher instructed the students to only sand one side of the copper wire, as shown below, where it contacted the paperclips.\n(a) Identify which part of a DC motor works in the same way as the half-sanded wire section? (1 mark)\n(b) Explain and justify the sanding instruction. (4 marks)\n(c) One student did not follow the instruction properly and sanded both sides of the wire.\nDescribe what will happen to this student’s coil when the power is turned on. (2 marks)\n(d) When the students measured the currents through their motors, the student who did not sand their wire correctly noticed their current was significantly higher than the other students.\nExplain this observation. (3 marks)",
    { svg: d.paperclipMotor(), alt: "A coil of insulated copper wire rests in two paperclips that stand on the ends of a battery. A magnet sits on the battery under the coil. An enlarged view of the end of the wire shows the insulation sanded off one half of the wire only." }),

  sa(119, 4, "Sydney Girls 2020 Trial, Q23",
    "The schematic diagram given below shows how a DC motor works. The coil ABCD in the diagram is connected to the split rings (R₁ and R₂) of the commutator.\nUse the diagram to explain the role of split ring commutator in a DC motor.",
    { svg: d.flatCoilRings(), alt: "A coil ABCD between a north pole on the left and a south pole on the right. The current flows from D to C, along to B, and down to A. A and D are joined to the split rings R₁ and R₂, which are fed by brushes from a battery. An arrow shows the direction of rotation of the coil." }),

  sa(120, 3, "Sydney Grammar 2024 Trial, Q28",
    "A square coil of side 0.10 m with 40 turns that has a current of 0.30 A flowing through it is inside a magnetic field of uniform magnitude 2.0 T, as shown below. A mass m is hung from the right-hand side of the coil.\n(a) Determine the magnitude of the torque on the coil before the mass m is added. (1 mark)\n(b) When the mass m is hung from the right-hand side of the coil, determine the value of m necessary to stop the coil from turning. (2 marks)",
    { svg: d.motorMass(), alt: "A flat coil, whose plane is parallel to the field between a north pole on the left and a south pole on the right, is connected to a battery through a split-ring commutator. A mass m hangs from its right-hand side." }),

  // --- Short answer: back emf ---
  sa(121, 3, "Abbotsleigh 2023 Trial, Q30",
    "The following graph shows the torque generated in a DC motor as a function of the motor speed. Explain the trend.",
    { svg: d.torqueSpeed(), alt: "Graph of torque against motor speed: a straight line that falls steadily from a high torque at zero speed." }),

  sa(122, 5, "Hornsby Girls 2019 Trial, Q26",
    "A battery operated electric drill was connected to an ammeter to measure the current in the rotor.\nWhen the drill was switched on, the current rapidly increased to 5.5 A and then reduced quickly to a steady value of 0.9 A.\nThe drill was then used to drill a hole, placing a load on the motor. The current went up to 2.1 A while it was drilling.\nExplain why the current changed like this.",
    { svg: d.drillCurrent(), alt: "Graph of current against time: a tall narrow peak, then a steady low value, then a rise to a slightly higher steady value." }),

  sa(123, 4, "James Ruse 2021 Trial, Q26",
    "A toy car with a DC motor is connected to a 9 V battery. A child switches on the car while it is held in the air and the motor starts to spin freely. The car is then placed on some grass and the car starts to move. As the grass gets caught in the axle of the wheels, the motor stops spinning. The child picks up the car and switches off the motor.\nDescribe the changes to back EMF that occur to the motor during this time, when the:\n• Car is switched off\n• Car is switched on and held in the air\n• Car is moving on grass\n• Car is stationary on grass\n• Car is switched off"),

  sa(124, 9, "James Ruse 2022 Trial, Q36",
    "A 90 g mass is attached via a light string to the shaft of a DC motor. An investigation is performed consisting of three stages:\nStage 1: The power supply is switched on and the mass moves up.\nStage 2: The string is fully wound up and the shaft is stationary.\nStage 3: The power supply is switched off and the mass moves down.\nThe vertical velocity of the mass during each stage is measured using video analysis and is shown below. The current through the motor and the potential difference (voltage) across the motor were also measured during each stage and are shown below.\nAnalyse the physics involved, and as well as how the law of conservation of energy applies to the system consisting of the 90 g mass and the motor during each of the three stages of the investigation.\nYour analysis should include both qualitative and quantitative information.",
    { svg: d.threeStages(), alt: "Circuits for the three stages, each with a voltmeter across the motor and an ammeter in series; in stage 3 the power supply becomes a short circuit. Figure 1, velocity: rises from about 0.2 to 1 m/s in stage 1 (0 to 0.7 s), is zero in stage 2 (0.7 to 1.4 s), then falls steadily to about −2.6 m/s at 1.8 s in stage 3. Figure 2, current: jumps to 2.7 A and falls to 2.0 A in stage 1, is about 2.75 A in stage 2, then drops to about 0 and rises to about 0.7 A in stage 3. Figure 3, voltage: about 2.0 V in stage 1, about 1.95 V in stage 2, then drops to 0 and becomes about −0.5 V in stage 3." }),

  sa(125, 6, "Kincoppal 2023 Trial, Q33",
    "A device was constructed in a physics’ laboratory and the design is shown in the diagram.\n(a) Identify this device justifying your answer. (2 marks)\n(b) Calculate the emf created in this device if the coil was spun ¼ of revolution in 18 ms. (2 marks)\n(c) Explain how back emf causes this device to obey the law of conservation of energy. (2 marks)",
    { svg: d.crankDevice(), alt: "A coil of 200 turns, 10 cm by 5 cm, lies in the plane of the page between a north pole on the left and a south pole on the right, where B = 0.8 T. A crank at the top turns the coil. The ends of the coil go to two separate rings on the shaft, which are connected to a voltmeter." }),

  sa(126, 5, "Knox 2025 Trial, Q36",
    "A DC motor was turned on. After some time it reached its maximum rotational speed of 100 RPM (revolutions per minute). During this time, the RPM and torque were measured at various points and plotted on a graph.\nExplain, with reference to data in the graph, why the torque decreases as the rotational speed of the DC motor increases.",
    { svg: d.torqueRpm(), alt: "Points on a graph of torque in N m against rotational speed in RPM. They lie on a straight line from 1.6 N m at 0 RPM, through 0.8 N m at 50 RPM, to 0 at 100 RPM." }),

  sa(127, 8, "North Sydney Girls 2020 Trial, Q36",
    "A simple DC motor is used to drive a benchtop drill. The motor is connected in series with a variable resistor to protect the windings in the coil as shown in the diagram below.\nThe variable resistor is adjusted to have a large resistance when the motor is starting up and the resistance is slowly lowered as the motor reaches its operating speed.\nExplain improvements that can be made to motors to minimise the issues with torque and back emf.",
    { svg: d.drillResistor(), alt: "A flat single coil between two magnets with flat faces drives a benchtop drill. The coil is connected through a split-ring commutator to a battery and a variable resistor in series." }),

  sa(128, 5, "Penrith 2024 Trial, Q24",
    "The following motor contains a coil 100 turns enclosed by a 0.5 T radial magnetic field. Dimension “L” is equal to 0.1 m and “r” is equal to 0.05 m. The motor is attached to a power source that has a variable resistor connected in series.\n(a) If the current flowing through the circuit was 10 A. Calculate the expected torque output of the motor. (2 marks)\n(b) Explain the purpose of variable resistor in controlling the speed of the motor and the back emf it produces (3 marks)",
    { svg: d.motorLr(), alt: "A flat coil between a south and a north pole. L is the length of the side of the coil next to a pole, and r is the distance from that side to the axis of rotation. The coil is connected through a split-ring commutator to a battery and a variable resistor in series." }),

  sa(129, 4, "Shore 2020 Half-yearly, Q14",
    "A DC electric motor has a resistance of 10 Ω and is powered by a 120 V battery. It has a square armature of sides 30 cm containing 300 turns of wire that rotates in a radial magnetic field of strength 0.5 T.\n(a) Calculate the maximum torque produced by the motor on start. (2 marks)\n(b) When at operating speed, the current through the armature is 2.0 A. Calculate the back emf at operating speed. (2 marks)"),

  sa(130, 4, "Shore 2021 Trial, Q28",
    "Compare Back emf to the current produced in a generator."),

  sa(131, 4, "Sydney Girls 2020 Trial, Q32",
    "Operational specifications for a small DC motor have been provided below.\n• Rated operating voltage: 3 V\n• Rated load (maximum continuous torque): 0.05 mN m\n• Rated load speed (at rated voltage under fixed torque at rated load): 14 000 rpm\n• N/L speed (measured at rated voltage): 23 000 rpm [+/− 2500]\n• Max. start voltage (measured at no load): 0.5 V\n• Max. N/L current (measured at rated voltage): 20 mA\n• Max. operating voltage: 3.6 V\n• Max. start current (at rated voltage): 180 mA\n• Min. insulation resistance (at 50 V DC between motor terminal and case): 1 MΩ\n• Max. rated load current (at rated voltage under fixed torque at rated load): 70 mA\n(N/L means no load.)\nUse relevant data provided to explain how back EMF affects functioning of DC motors."),

  sa(132, 5, "Sydney Grammar 2020 Trial, Q35",
    "“The Physics that explains the operation of the induction motor is the same Physics that explains back emf in DC Motors.”\nWith reference to the operation of both DC motors and induction motors, justify this statement."),

  // --- Short answer: generators and AC induction motors ---
  sa(133, 4, "Abbotsleigh 2023 Trial, Q22",
    "Compare the structure and function of an AC generator with that of a DC motor."),

  sa(134, 4, "Caringbah 2020 Trial, Q35",
    "The movie “The Current War” released in 2017 outlines the rivalry between Edison and Westinghouse who engage in a battle of technology and ideas that will determine whose electrical system will power the new century. Edison had established his supply of electricity with DC generators but ultimately Westinghouse won the day with the superior method of using AC generators.\nExplain why AC generators are much more efficient when it comes to widespread distribution of electrical energy."),

  sa(135, 6, "Girraween 2020 Trial, Q36",
    "The diagram below shows the main components of a brushed DC motor.\n(a) Outline the role of the commutator and the brushes. (3 marks)\n(b) The diagram below shows the parts that make up an AC induction motor, including its rotor.\nUnlike the brushed DC motor there is no electrical contact between the conductors in the rotor and an external power supply.\nExplain how electric currents are produced in the bars of the rotor when the AC motor is operating. (3 marks)",
    { svg: d.brushedAndCage(), alt: "Top: a brushed DC motor, seen end on, with an armature, a commutator and a brush between curved magnets. Bottom: an AC induction motor, with a hollow cylindrical stator, and a rotor made of parallel rotor bars joined by an end ring at each end." }),

  sa(136, 5, "Girraween 2024 Trial, Q29",
    "AC induction motors and electromagnetic braking have features in common.\nWith reference to relevant physics concepts, explain these by outlining the operation of both."),

  sa(137, 4, "James Ruse 2022 Trial, Q23",
    "Two devices that convert energy to other forms of energy are the DC generator and the AC generator.\n(a) Describe the energy transformations that occur in the AC generator. (1 mark)\n(b) By identifying the component labelled A, describe how the DC generator is able to perform its function. (3 marks)",
    { svg: d.dcAndAc(), alt: "Left: a DC generator, a coil rotating between a north and a south pole, connected to two terminals through a split ring labelled A. Right: an AC generator, a coil rotating between a north and a south pole, connected to two terminals through two slip rings." }),

  sa(138, 5, "Knox 2022 Trial, Q28",
    "The diagrams below show a simple AC generator and DC generator.\nDescribe ONE similarity and ONE difference for each of the structure, mechanism of electricity generation, and output of each type of generator.",
    { svg: d.acDcScopes(), alt: "Top: an AC generator, a coil turned by an external torque between a north and a south pole, connected through two slip rings to a light globe and an oscilloscope. Bottom: a DC generator, a coil turned by an external torque between a north and a south pole, connected through a split-ring commutator to an oscilloscope." }),

  sa(139, 6, "Knox 2023 Trial, Q28",
    "The three graphs below are all produced by AC or DC generators and show the changes in emf generated over time.\n(a) Graph 1 and Graph 3 are produced by the same type of generator.\nJustify which structural feature of the generators results in the different shapes of Graph 1 and Graph 3. (2 marks)\n(b) Graph 1 and Graph 2 are produced by generators with different commutators.\nExplain how the different commutators result in the shapes of Graph 1 and Graph 2. (4 marks)",
    { svg: d.threeEmfGraphs(), alt: "Three graphs of emf in volts against time from 0 to 45 ms. Graph 1: positive humps, each 15 ms wide, from 0 to 3 V. Graph 2: a sine wave between +3 V and −3 V with a period of 30 ms. Graph 3: an almost steady emf, with small ripples just above 4 V every 5 ms." }),

  sa(140, 4, "Normanhurst Boys 2020 Trial, Q26",
    "A hand generator is shown below. Often these hand generators can be set to generate either AC or DC current as they contain a slip-ring commutator and a split-ring commutator.\nTwo students turned the hand generator whilst it was connected to a cathode ray oscilloscope. The following displays were recorded for each student.\n(a) Determine whether the split-ring commutator or the slip-ring commutator was used by each student. Justify your answer. (2 marks)\n(b) Account for the differences in the two displays shown for Student A and Student B. (2 marks)",
    { svg: d.handGenerator(), alt: "A hand generator: a coil of insulated copper wire between two bar magnets, turned by a pulley, with a small light globe. Two oscilloscope displays with the same settings, 0.2 V and 5 ms per division. Student A: positive pulses about 1.7 divisions high, about 3.5 divisions apart. Student B: negative pulses about 2 divisions deep, about 2.3 divisions apart." }),

  sa(141, 4, "North Sydney Girls 2020 Trial, Q28",
    "Most modern electric vehicles contain a switch that converts a DC motor to a DC generator in order to change their forward motion to braking.\nWith reference to the Law of Conservation of Energy, explain the difference between a DC Motor and a DC generator.",
    { svg: d.driveBrake(), alt: "A coil between a north and a south pole is connected through a split-ring commutator to a circuit. A switch chooses between two paths: Drive, which includes the battery, and Brake." }),

  sa(142, 4, "North Sydney Girls 2022 Trial, Q30",
    "Describe the key components of an AC induction motor and how they allow the motor to function.",
    { svg: d.inductionParts(), alt: "Three pictures of an AC induction motor: the hollow stator with electromagnets around its inside; the cylindrical rotor with conducting bars; and an end view of the rotor inside the ring of electromagnets." }),

  sa(143, 7, "North Sydney Girls 2023 Trial, Q28",
    "The diagram below shows the key components of two devices, a dynamo torch and an AC induction motor. A dynamo torch operates by squeezing the handle continuously which then causes a permanent magnet to rotate near a fixed coil inside the torch.\nCompare the physics principles that allows the two devices to operate.\nIn your answer, make reference to the conservation of energy and the components of the devices.",
    { svg: d.torchAndMotor(), alt: "Top: a dynamo torch, with a handle, a rotating magnet, a fixed coil next to the magnet, and a bulb connected to the coil. Bottom: an end view of an AC induction motor, with a stator that has six electromagnets around a cylindrical rotor containing conducting bars." }),

  sa(144, 3, "Shore 2019 Trial, Q31",
    "The figure below shows the components of an AC induction motor.\nDiscuss how the stator and rotor interact to convert electrical energy into the desired form.",
    { svg: d.motorComponents(), alt: "The main parts of an AC induction motor: a hollow frame with stator electromagnets inside it, and a cylindrical rotor with conducting bars that fits inside the stator." }),

  sa(145, 3, "Shore 2020 Trial, Q34",
    "In your course you completed a first hand investigation modelling the principles involved in the working of an AC induction motor.\nOutline the experimental procedure and the results you observed."),

  sa(146, 7, "Sydney Boys 2022 Trial, Q31",
    "The g-lite was designed to provide light to remote locations that do not have access to electricity. It uses a lowering mass to drive a generator to illuminate a light globe.\nExplain the factors that affect the maximum brightness of the light globe. Use mathematical models to support your answer.",
    { svg: d.gLite(), alt: "A generator with a light globe connected to it. A pulley on the generator’s shaft has a cord wound round it, and a mass hangs from the cord." }),

  sa(147, 5, "Sydney Boys 2025 Trial, Q31",
    "An AC induction motor operates by using a rotating magnetic field produced by a three-phase AC power supply.\n(a) Explain how an AC induction motor produces torque in the rotor without direct electrical contact. (3 marks)\n(b) Describe one advantage and one limitation of using an AC induction motor compared to a DC motor (2 marks)"),

  sa(148, 5, "Sydney Girls 2020 Trial, Q27",
    "Consider the diagram of a generator provided below.\n(a) Deduce the polarity of terminals A and B at the point in time shown in the diagram. Use Lenz’s law to justify your answer. (3 marks)\n(b) The loop in the diagram has a dimension of 0.50 m × 0.25 m and the strength of the magnetic field is 0.4 T. Calculate maximum magnetic flux through the coil. (2 marks)",
    { svg: d.generatorAB(), alt: "A flat coil between a north pole on the left and a south pole on the right is turned clockwise, as seen from the front, so its left side is moving up. The left side of the coil is joined to the front slip ring and terminal A. The right side is joined to the back slip ring and terminal B." }),

  sa(149, 5, "Sydney Grammar 2022 Trial, Q28",
    "Explain how the stator in an AC induction motor generates torque in the rotor."),

  sa(150, 4, "Sydney Grammar 2024 Trial, Q30",
    "The flux through a single coil of an AC generator is shown below.\n(a) Identify one time when the induced EMF will be zero according to the above graph. (1 mark)\n(b) If the generator consists of 60 coils, estimate from the above graph the magnitude of the average EMF generated over the first 0.2 s. (2 marks)\n(c) At t = 0.1 s, which of P and Q would be the positive terminal? (1 mark)",
    { svg: d.fluxGenerator(), alt: "An AC generator at the starting position, with a north pole on the left and a south pole on the right. The coil stands upright, at right angles to the field. The side of the coil that is at the top is joined to the front slip ring and terminal P; the side at the bottom is joined to the back slip ring and terminal Q. Below, a graph of flux in Wb against time in s: a cosine curve that is 4 Wb at 0 s, zero at 0.1 s, −4 Wb at 0.2 s and 4 Wb again at 0.4 s." }),

  // --- Short answer: eddy currents and magnetic braking ---
  sa(151, 4, "Barker 2021 Trial, Q22",
    "Consider the diagrams below, representing part of Sally’s research into electromagnetism.\nThere are three square plates, each connected to a thin, rigid rod. Each plate can be attached to a frictionless pivot, allowing it to swing between the poles of a very strong, permanent magnet.\nA simple experiment was conducted to observe the motion when each plate was released from the same position and allowed to swing into the magnetic field. The observations were recorded.\nPlate X: made from aluminium; solid plate; no laminations or other materials. Observation: plate is quickly brought to rest; did not continue swinging out the other side.\nPlate Y: made from copper; parallel ‘slits’ cut out of plate, leaving a grid-like appearance. Observation: plate continued swinging through the magnetic field and out the other side.\nPlate Z: material unknown. Observation: plate continued swinging through the magnetic field and out the other side.\n(a) Based upon the observed motion of plate Z, propose a property of this plate. (1 mark)\n(b) Explain why the solid plate X (made from aluminium, a non-magnetic material) is brought to rest so suddenly between the poles of the magnetic field. (3 marks)",
    { svg: d.threePlates(), alt: "Three square plates, X, Y and Z, each on a rod that swings from a pivot between the poles of a magnet. X is solid, Y has parallel slits cut in it, and Z is a solid plate of unknown material." }),

  sa(152, 5, "Cherrybrook Tech 2025 Trial, Q41",
    "A thick, frictionless copper sheet was set up to make a smooth ramp. A strong magnet was placed at the top of the ramp and is allowed to slide from rest. As it slides down, its velocity over time is recorded and shown in the graph below.\nUsing appropriate laws and physics concepts, explain the shape of the graph.",
    { svg: d.copperRamp(), alt: "Left: a strong magnet at the top of a sloping copper sheet. Right: a graph of velocity against time. The velocity rises steeply from zero, the slope gets smaller, and after about 0.3 s the velocity is constant at about 0.47 m/s." }),

  sa(153, 5, "Kincoppal 2023 Trial, Q26",
    "A popular theme park ride is the ‘giant drop’. This ride often uses large, permanent magnets under the seats on the ride as a brake. The seats are attached to cables that are used to raise the seats to the top of a tower. The seats are released and as they fall, the magnets pass the bottom section of the tower, which has copper fins that cause the seats to slow down.\nA teacher demonstrates this concept to their Physics class using a bar magnet and two pipes made of different materials. They drop the magnet through a PVC pipe and record the time it takes for the magnet to hit the floor, then repeat the action with a copper pipe of the same length and diameter.\nThe teacher makes the following comment about the giant drop.\n‘The ride is moving quite fast, so the occupants in the seats stop quickly but smoothly. They do not feel a rough jolt. This is much better than if the ride used conventional brakes applied by an operator.’\n(a) Using Lenz’s law, explain the expected results of the experiment and how they relate to the giant drop. (3 marks)\n(b) Is the teacher’s comment correct? Explain your answer. (2 marks)"),

  sa(154, 4, "Knox 2020 Trial, Q32",
    "A student drops a bar magnet of mass 25.3 g through a solid, but hollow, copper tube of length 1.35 m and records the time taken to pass through the length of the tube as 0.843 s.\nSlots are then made in the tube, similar to that pictured on the right below. The time taken for the same magnet to pass through the same length slotted tube was recorded. The student then calculated acceleration of the magnet in the slotted tube to be 9.8 m s⁻², the same as gravitational acceleration.\nJustify the formation of an upwards force acting on the magnet when passing through the solid, hollow, copper tube (left of diagram) and determine the magnitude of this upwards force.",
    { svg: d.twoTubes(), alt: "Two copper tubes of the same length, each with a bar magnet above it, south pole down. The left tube is solid all the way round. The right tube has long vertical slots cut in it." }),

  sa(155, 7, "Knox 2021 Trial, Q26",
    "The following shows a simplified diagram of magnetic braking used in cars. The metal brake disc is surrounded by an electromagnet that can be switched on and off.\n(a) Electromagnetic induction can be used to explain why magnetic braking slows the car. Use this theory to explain how magnetic braking works. (4 marks)\n(b) Under magnetic braking the car decreases in velocity and the metal brake disc increases in temperature.\nUse the law of conservation of energy to explain these observations. (3 marks)",
    { svg: d.carBrake(), alt: "A metal brake disc with the poles of an electromagnet on either side of its upper edge, held in a casing." }),

  sa(156, 10, "Kotara 2020 Trial, Q25",
    "Identically sized counterfeit coins made of different metals can be detected using the apparatus below. Coins are rolled, from rest, on a track between the poles of a magnet. The time taken for each coin to move from rest at point A to point B is measured with a stopwatch.\nThe resistance of various coin materials is given below. Assume that the metals have equal density.\nCopper: 0.20; aluminium: 0.40; gold: 0.10; silver: 0.15 (resistance in Ω m)\n(a) Identify what differences would be observed between a copper coin and an aluminium coin, and explain why they occur. (5 marks)\n(b) A 2 A current is run through the downward sloping track from point A to point B, parallel to the sides of the magnet. The magnetic field strength is 0.5 T, and the length of the track between the poles is 2 cm.\nIf the electronic balance initially read 200 g, what will its new reading be? (3 marks)\n(c) A plastic coin starts from rest at point A and is travelling at 23 cm s⁻¹ at point B. Calculate the difference in height between points A and B. (2 marks)",
    { svg: d.coinTrack(), alt: "A horseshoe magnet stands on an electronic balance, with its north pole nearer the viewer on the left and its south pole further away on the right. A track slopes down between the poles from A, at the back left, to B, at the front right. A coin is at the top of the track." }),

  sa(157, 8, "North Sydney Girls 2022 Trial, Q33",
    "“The Hair Raiser” ride at Luna Park uses a platform to carry riders. The platform is lifted into the air and then dropped. It falls freely for some distance and before it reaches the ground, strong permanent magnets underneath the platform pass close to copper fins on the tower to act as a braking system.\nThe velocity-time graph of the platform is shown below.\nAnalyse the motion of the platform by applying the law of conservation of energy.\nYour analysis should refer to gravity, the copper fins and include both qualitative and quantitative information.",
    { svg: d.hairRaiser(), alt: "Top: a tower with a platform around it and copper fins on its lower part. An enlarged view shows magnets under the platform moving down on each side of a copper fin. Not to scale. Bottom: a velocity–time graph. The velocity goes from 0 to −20 m/s in a straight line over about 2.2 s, then changes quickly to −5 m/s by 2.5 s, and levels off at −3 m/s from 3 s." }),

  sa(158, 6, "North Sydney Girls 2023 Trial, Q32",
    "The diagrams below show the front view and top view of a moving coil galvanometer. A galvanometer measures the size and direction of the current when its terminals are connected to a circuit.\nThe fixed soft iron cylinder and magnets produce a uniform magnetic field between the magnets. The coil is able to rotate within this magnetic field. A current I flows in the coil in the direction shown on the diagram.\n(a) Explain which direction the pointer will move. (2 marks)\n(b) The coil can be damaged when the galvanometer is transported due to the free rotation of the coil. A student suggests that the terminals of the galvanometer could be connected to reduce the movement of the coil which would make it less likely to be damaged. Evaluate the student’s suggestion. (4 marks)",
    { svg: d.galvanometer(), alt: "Front view: a coil around a soft iron cylinder between a north pole on the left and a south pole on the right. A pointer fixed to the coil points up to 0 on a scale with − on the left and + on the right. The current I at the front of the coil flows from right to left. Top view: the coil ABCD, with C and D on the side next to the north pole, and D and A at the front. The current flows from A to D along the front." }),

  sa(159, 4, "Sydney Grammar 2024 Trial, Q27",
    "Electromagnetic braking can be demonstrated by swinging two metal plates inside a strong magnetic field, as shown below.\nIn which of Plates A and B would the electromagnetic braking effect be stronger? Justify your answer.",
    { svg: d.platesAB(), alt: "Two round metal plates on rods swing into a region of magnetic field directed into the page. Plate A is solid. Plate B has many parallel slits cut through it." }),
];
