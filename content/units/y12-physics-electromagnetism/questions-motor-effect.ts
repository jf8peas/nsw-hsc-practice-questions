import type { Question } from "@/lib/types";
import { mc, sa } from "./build";
import * as d from "./diagram";

// PUBLIC — the motor effect: MC m001–m020, SA s001–s020 (force on a conductor in a field first,
// then parallel wires). Sources are shown with each question; see
// resources/topic012/06-transcription-log.md for every change made in transcription.
export const motorEffectQuestions: Question[] = [
  // --- A conductor in a uniform magnetic field ---
  mc(1, "Abbotsleigh 2023 Trial, Q18",
    "A 10.0 cm conductor rod levitates in an external magnetic field of 4.20 T, that is acting at right angles to the rod. A current of 2.50 A flows through this rod. What is the mass of this rod?",
    ["0.011 kg", "0.11 kg", "1.1 kg", "11 kg"]),

  mc(2, "Barker 2020 Trial, Q13",
    "A current carrying conductor of length l is placed in a 0.12 T magnetic field as shown below.\nThe magnitude of the force on the wire can be determined by:",
    ["F = (0.12)(5)(l)", "F = (0.12)(5)(l) sin 25°", "F = (0.12)(5)(l) cos 25°", "F = (0.12)(5)(l) cos 45°"],
    { svg: d.wireInFieldAngle(), alt: "A magnetic field into the page, shown by crosses. A straight wire lies in the plane of the page, sloping up to the right at 25° to a horizontal dashed line, and carries a current of 5 A up and to the right." }),

  mc(3, "North Sydney Girls 2024 Trial, Q2",
    "A wire lies perpendicularly across a horizontal uniform magnetic field with a field strength of 20 × 10⁻³ T. The length of the wire inside the magnetic field is 0.30 m.\nThe wire experiences a force of 30 × 10⁻³ N downwards.\nWhat is the size and direction of the current in the wire?",
    ["0.45 A from P to Q", "0.45 A from Q to P", "5.0 A from P to Q", "5.0 A from Q to P"],
    { svg: d.wireBetweenPoles(), alt: "A wire PQ lies in the horizontal gap between two magnet poles, north on the left and south on the right. End Q is nearest the viewer and end P is furthest away." }),

  mc(4, "James Ruse 2022 Trial, Q16",
    "A simple model of a current balance is assembled as shown in the diagram below:\nWhen current I, flows through the setup, the wire frame is balanced.\nIf the strength of the magnetic field B is halved, which of the following changes to the setup could ensure that the wire frame remains balanced?",
    ["doubling the mass of the weights", "reversing the direction of the current", "shifting the pivot in the direction of the weights", "reducing the magnitude of the current I, by half"],
    { svg: d.currentBalanceViews(), alt: "Side view: a horizontal frame rests on a pivot, with weights hanging from its left end; the magnetic field points to the right at its right end. Top view: a rectangular wire frame crossed by the pivot line, with the weights at the left side and its right side in a magnetic field pointing right. The current flows right along the front edge, along the right side, and back left along the rear edge." }),

  mc(5, "Normanhurst Boys 2021 Trial, Q16",
    "A horseshoe magnet rests on an electronic balance with a wire situated between the poles of the magnet.\nWith no current in the wire, the reading on the balance is 142.0 g.\nWith a current of 2.0 A in the wire in the direction XY, the reading on the balance changes to 144.6 g.\nWhat is the reading on the balance, when there is a current of 3.0 A in the wire in the direction YX?",
    ["138.1 g", "140.7 g", "145.9 g", "148.5 g"],
    { svg: d.horseshoeBalance(), alt: "A U-shaped magnet stands on an electronic balance. A straight wire passes between its poles, from end X at the front to end Y at the back." }),

  mc(6, "Knox 2021 Trial, Q20",
    "A wire 2.0 cm long is placed perpendicular to the magnetic field of a magnet that is placed on an electric balance as seen in the diagram below. The electronic balance is zeroed with the magnet on the balance as shown, and no current flowing through the wire.\nThe graph below shows how the mass readings on the electronic balance changed as the current in the wire was increased.\nWhat is the magnetic field of the magnet?",
    ["2.94 × 10⁻⁴ T", "0.0294 T", "0.294 T", "29.4 T"],
    { svg: d.magnetBalanceAndGraph(), alt: "Top: a U-shaped magnet with north and south poles stands on an electronic balance reading 0.00 gram, with a wire passing between the poles. Bottom: a graph of balance reading in grams against current in amps, a straight line from the origin through 0.30 gram at 5 A." }),

  mc(7, "Sydney Grammar 2020 Trial, Q9",
    "A current carrying wire of I = 2.5 A is in a uniform magnetic field of strength B = 1.2 T for a horizontal distance of X = 0.3 m and a vertical distance of Y = 0.4 m as depicted below.\nWhat is the magnitude of the force on the wire?",
    ["0.75 N", "0.90 N", "1.2 N", "1.5 N"],
    { svg: d.wireAcrossFieldLines(), alt: "Horizontal magnetic field lines point right, B = 1.2 T. A straight wire carrying 2.5 A slopes up to the right across them. Inside the field it covers 0.3 m horizontally (X) and 0.4 m vertically (Y)." }),

  mc(8, "Sydney Grammar 2022 Trial, Q6",
    "In the diagram below, a wire of length 0.300 m sits in a 2.50 T magnetic field in Position X, as shown. The wire carries a current of 1.80 A. The wire is then rotated 45.0° to Position Y.\nCalculate the change in the magnitude of the force acting on the wire after it rotates from X to Y.",
    ["0 N", "0.395 N", "0.955 N", "1.35 N"],
    { svg: d.rotatedWire(), alt: "A magnetic field into the page, shown by crosses, B = 2.5 T. In Position X the wire is vertical with the current down the page; in Position Y it has been turned 45° within the plane of the page." }),

  mc(9, "Sydney Grammar 2024 Trial, Q11",
    "A current-carrying wire passes through a square region of magnetic field, magnitude 2.0 T, as shown in the diagram below. The magnetic field is directed into the page.\nWhat is the magnitude of the magnetic force on the conductor?",
    ["0.68 N", "1.7 N", "2.4 N", "3.4 N"],
    { svg: d.diagonalWireSquareField(), alt: "A square region of side 0.4 m contains a magnetic field into the page. A straight wire carrying 3 A runs along the diagonal of the square, from top left to bottom right, at 45° to the bottom edge." }),

  mc(10, "Newington 2024 Trial, Q1",
    "Under which set of conditions will no force be exerted on the conducting wire?",
    ["Diagram A", "Diagram B", "Diagram C", "Diagram D"],
    { svg: d.noForcePanels(), alt: "Four panels. Diagram A: field to the right, current in the page sloping up and to the right. Diagram B: field to the right, current out of the page. Diagram C: field into the page, current in the plane of the page sloping up and to the right. Diagram D: field into the page, current out of the page." }),

  // --- Parallel current-carrying wires ---
  mc(11, "Abbotsleigh 2023 Trial, Q16",
    "The following diagram shows three current carrying conductors of length 0.500 m carrying 2.5 A in the directions shown.\nWhat is the force acting on conductor 2?",
    ["3.0 × 10⁻⁶ N up", "3.0 × 10⁻⁶ N down", "5.3 × 10⁻⁶ N up", "5.3 × 10⁻⁶ N down"],
    { svg: d.threeConductors(), alt: "Three horizontal parallel conductors. Conductor 1 is at the top with current to the right; conductor 2 is 0.55 m below it with current to the right; conductor 3 is 0.15 m below conductor 2 with current to the left." }),

  mc(12, "James Ruse 2021 Trial, Q7",
    "A student is investigating the force between two parallel current carrying wires of equal length. With a particular experimental setup, the student measures a force of F Newtons.\nWhich of the following changes to the experiment would produce the force described?",
    [
      "Change to experimental design: reverse the direction of one of the currents; force produced: F/2",
      "Change to experimental design: double the length of one wire; force produced: F",
      "Change to experimental design: double each current; force produced: 2F",
      "Change to experimental design: halve the distance between the wires; force produced: 4F",
    ]),

  mc(13, "James Ruse 2022 Trial, Q19",
    "The arrangement shown consists of 3 parallel current-carrying wires, A, B and C, placed perpendicular to the plane of the paper and equidistant apart.\nThe conductors are a meters apart and carry equal currents, I.\nWhich option shows the correct magnitude and direction of the net force per unit length acting on wire A?",
    ["(μ₀/2πa) I², upwards", "(μ₀/2πa) √3 I², upwards", "(μ₀/2πa) I², downwards", "(μ₀/2πa) √3 I², downwards"],
    { svg: d.triangleWires(), alt: "Three wires seen end-on at the corners of an equilateral triangle of side a. Wire A, at the top, carries current into the page. Wires B (bottom left) and C (bottom right) carry current out of the page." }),

  mc(14, "Knox 2023 Trial, Q9",
    "Two parallel wires of length 3.5 m carry the same magnitude of current. The two wires are fixed in place, 5.3 cm apart and have a repulsive force of 3.78 × 10⁻⁶ N between them.\nCalculate the magnitude and direction of the current in the wires.",
    ["0.286 A in the same direction", "0.286 A in the opposite direction", "0.535 A in the same direction.", "0.535 A in the opposite direction."]),

  mc(15, "Newington 2022 Trial, Q14",
    "Two parallel wires, each of length l, are placed so that wire 2 is being suspended above wire 1, due to the force caused by the currents flowing in each wire I₁ and I₂, balancing the weight of wire 2.\nWire 2 is suspended 15 mm above wire 1.\nIf both the currents are doubled to what distance above wire 1 will wire 2 move?",
    ["22.5 mm", "30 mm", "45 mm", "60 mm"],
    { svg: d.suspendedWire(), alt: "Wire 2 is held 15 mm above wire 1. Each wire is joined to its own battery by loose leads. The current in wire 1 flows to the right and the current in wire 2 flows to the left." }),

  mc(16, "Normanhurst Boys 2021 Trial, Q19",
    "Two wires, A and B are arranged as shown in the diagram below. Wire A is free to move vertically while the wire B is fixed.\nBoth wires carry equal currents of 100 A and both have a mass per unit length of 20.0 g m⁻¹.\nDetermine the height which the wire A is above wire B and the relative directions of the currents.",
    ["0.0102 m; same direction", "0.102 m; same direction", "0.0102 m; opposite directions", "0.102 m; opposite directions"],
    { svg: d.wiresOnStand(), alt: "Two horizontal parallel wires on a stand, with wire A directly above wire B." }),

  mc(17, "Ascham 2024 Trial, Q10",
    "Wire Y carries a current of 2.5 A. A portion of Wire Y lies parallel to another 16.0 cm long straight wire, Wire X, that carries a current of 10 A.\nWhat is the magnitude of the force and the direction of the force acting on Wire X?",
    ["1.25 × 10⁻⁶ N towards Wire Y", "1.25 × 10⁻⁶ N away from Wire Y", "2.00 × 10⁻⁵ N towards Wire Y", "2.00 × 10⁻⁵ N away from Wire Y"],
    { svg: d.wireAndBentWire(), alt: "Wire X is horizontal, 16.0 cm long, with 10 A flowing left. Wire Y is bent into three sides of a rectangle below it: 2.5 A flows up the right side, left along a 4.0 cm top section that is parallel to Wire X and 1.0 cm below it, then down the left side." }),

  mc(18, "North Sydney Girls 2021 Trial, Q13",
    "Two parallel wires, both 4.00 m long, are placed vertically on two identical frictionless trolleys on a horizontal surface.\nWhen the power supply is switched on, both wires have a current of 18.0 A and the trolleys move away in opposite directions from each other with initial accelerations of 0.100 m s⁻².\nWhat is the mass of each trolley?",
    ["1.30 kg", "2.60 kg", "5.20 kg", "10.4 kg"],
    { svg: d.trolleys(), alt: "Two trolleys, each carrying a vertical wire joined to its own battery. The wires are 2.00 mm apart. The current is 18.0 A up in the left wire and 18.0 A down in the right wire. Each trolley accelerates away from the other at 0.100 m s⁻². Not to scale." }),

  mc(19, "Caringbah 2024 Trial, Q15",
    "The apparatus shown below was setup to measure the force between two current carrying conductors. Before the current was turned on, the scale was zeroed.\nDetermine the length of the two current carrying conductors shown in the image above.",
    ["2.1 × 10² m", "2.1 m", "2.1 × 10⁻¹ m", "2.1 × 10⁻² m"],
    { svg: d.conductorsOnScale(), alt: "Two horizontal conductors of length L, 1.5 cm apart. The upper one is clamped to a stand and the lower one rests on a scale reading 0.042 g. They are joined at the right by a lead, so the same 12 A current flows one way in the upper conductor and the other way in the lower one." }),

  mc(20, "Sydney Boys 2022 Trial, Q11",
    "Three identical wires W₁, W₂ and W₃ are positioned as shown. Each carries a current of the same magnitude in the direction indicated.\nIf the wire W₁, exerts a force on wire W₂ of F, then what is the magnitude and direction of the total, resultant force on W₂?",
    ["Magnitude zero; direction none", "Magnitude ½F; direction left", "Magnitude F; direction right", "Magnitude ½F; direction right"],
    { svg: d.threeVerticalWires(), alt: "Three vertical parallel wires. W₁ on the left carries current down the page; W₂ is a distance d to its right and carries current up the page; W₃ is a distance 2d to the right of W₂ and carries current down the page." }),

  // --- A conductor in a uniform magnetic field ---
  sa(1, 5, "Cherrybrook Tech 2025 Trial, Q40",
    "An investigation was conducted to explore the relationship between the force on a current carrying conductor and the angle the conductor makes with a magnetic field.\nThe results are shown by the graph.\n(a) Identify TWO variables which should be controlled to make this a valid investigation. (2 marks)\n(b) The student used the points on the graph to conclude that the force is directly proportional to the angle. Assess the validity of the student's conclusion. (3 marks)",
    { svg: d.forceAngleGraph(), alt: "Graph titled Force vs angle: force in newtons against angle in degrees, points only. The points are (0, 0), (5, 0.0052), (10, 0.0104), (15, 0.0155), (20, 0.0205), (25, 0.0254), (30, 0.030), (35, 0.0344) and (40, 0.0386). They look almost straight but flatten slightly at larger angles." }),

  sa(2, 3, "James Ruse 2022 Trial, Q26",
    "A conducting bar with mass m, length L, is at rest on two horizontal conducting rails. A uniform magnetic field B perpendicular to the rails fills the region between it.\nWhen the rails are connected to a DC power source which maintains the current at a constant I, the bar experiences a force F due to the motor effect.\nIgnore the friction between the rails and the bar.\nShow that the speed attained by the bar is v = √(2BLId/m), where d is the horizontal distance travelled by the bar.",
    { svg: d.barOnRails(), alt: "View from above of two horizontal rails joined to a DC power source at the left, with a bar lying across them. The rails are a distance L apart and a magnetic field B points into the page between them. The current I flows along the top rail to the bar." }),

  sa(3, 6, "James Ruse 2019 Trial, Q34",
    "A wire was placed between two strong neodymium magnets and connected to an external circuit consisting of a resistor, a variable power supply and an ammeter. The wire is supported by a plastic box, which is placed on scales, as shown in the photo below.\nThe length of wire that is horizontal and perpendicular to the magnetic field is 0.8 cm.\nThe current flowing through the wire was varied and the mass reading on the scales was recorded. The results have been plotted in the graph below.\n(a) Explain why the y-intercept of the graph is not zero, even though the current is zero. (1 mark)\n(b) Using a diagram and a relevant equation, explain why the reading on the scales increases as the current flowing through the wire increases. (2 marks)\n(c) By what factor should the vertical axis be multiplied so that it measures the force exerted upwards by the scale, in Newtons? (1 mark)\n(d) Use the gradient of the line of best fit to determine the magnetic field strength in the region between the Neodymium magnets. (2 marks)",
    { svg: d.wireOnScalesAndGraph(), alt: "Top: a drawing of the apparatus. An upside-down U of wire stands on a plastic box on scales; its 0.8 cm horizontal top section sits between two neodymium magnets hung from a separate support. The wire is in series with a resistor, a variable power supply and an ammeter. Bottom: a graph of mass in grams against current in amps, a straight line rising from 55.77 g at 0 A to about 56.40 g at 4 A, with slope 0.1566 g/A." }),

  sa(4, 5, "North Sydney Girls 2021 Trial, Q26",
    "A straight metal rod sits on two parallel metal rails spaced d m apart. The rails sit perpendicular to the table and the spacing between the rails (d) can be adjusted. The rails can be fixed into place once it is adjusted. The apparatus sits within a magnetic field directed into the page with adjustable strength (B). The power source supplies an adjustable voltage (V) and a current of magnitude I runs through the metal rod as shown below.\n(a) The metal rod was observed to be stationary. What force(s) are acting on the metal rod? (2 marks)\n(b) A group of students wanted to find the mass of the metal rod. Explain how the variable(s) could be changed and measured to allow them to calculate the mass. Friction can be ignored. (3 marks)",
    { svg: d.rodOnVerticalRails(), alt: "Two vertical rails a distance d apart stand on a table and are joined to a power source V. A horizontal metal rod spans the rails above the table and carries a current I to the right. A magnetic field B points into the page." }),

  sa(5, 8, "Sydney Boys 2022 Trial, Q33",
    "A 500 g metal rod is allowed to slide along a pair of parallel metal rails, 30 cm apart and tilted at 60° to the horizontal. The rods are connected to a DC power supply and switch, which results in a current of 2.8 A passing through the rod.\nThe apparatus is in a uniform magnetic field of 2.5 T which is outward, perpendicular to the strong magnet.\n(a) What is the force, including its direction, acting on the rod solely due to the magnetic field? (2 marks)\n(b) Calculate the initial acceleration of the rod along the rails. (3 marks)\n(c) The experiment is repeated with the switch open. Explain why the acceleration of the rod is different with the switch open. (3 marks)",
    { svg: d.rodOnInclinedRails(), alt: "A pair of rails leans at 60° to a horizontal table in front of a strong upright magnet, whose field B points horizontally outward from its face towards the viewer. A horizontal rod lies across the rails. The tops of the rails are joined through a DC supply and a closed switch, with the positive terminal on the switch side, so the current flows down the right-hand rail and through the rod from right to left." }),

  sa(6, 3, "Sydney Grammar 2021 Trial, Q32",
    "A rod of length 0.50 m has a 1.3 A current flowing through it and sits in a uniform external magnetic field of 2.3 T that points into the page. The two wires holding the rod each exert a tension force on the rod of 4.5 N at each end.\n(a) In which direction is the force on the rod due to the magnetic field? (1 mark)\n(b) Determine the mass of the rod? (2 marks)",
    { svg: d.hangingRod(), alt: "A 50 cm horizontal rod hangs from a ceiling by two vertical wires, each pulling up on it with 4.5 N. A variable battery joins the two wires above the rod, with its positive terminal on the left, so the current flows down the left wire, through the rod to the right and up the right wire. The magnetic field B points into the page." }),

  sa(7, 2, "Sydney Grammar 2022 Trial, Q31",
    "The diagram below shows a current carrying wire in a uniform magnetic field.\nCalculate the magnitude and direction of the magnetic force acting on the wire in the position shown.",
    { svg: d.wireAt48Degrees(), alt: "Horizontal magnetic field lines point right, B = 3.6 T. A straight wire crosses them at 48° to the field, from top right to bottom left, and carries 2.5 A down and to the left. Inside the field it covers 0.82 m vertically and 0.75 m horizontally." }),

  sa(8, 3, "North Sydney Boys 2021 Trial, Q13",
    "A current-carrying loop of wire VWXYZ is placed in a magnetic field which is directed to the left, as indicated in the figure below.\nWhat is the direction of the magnetic force acting on section:\n(a) WX? (1 mark)\n(b) XY? (1 mark)\n(c) YZ? (1 mark)",
    { svg: d.loopVWXYZ(), alt: "A loop of wire in the plane of the page with a battery in its left side, positive terminal at the top. From V at the top left the wire runs right to W, down to X, diagonally down and left to Y, left to Z at the bottom left, and up through the battery to V. The magnetic field points left." }),

  sa(9, 8, "Newington 2024 Trial, Q26",
    "A student observes the movement of a current carrying conductor in a magnetic field. A diagram of their set-up is outlined below.\nA current carrying conductor of length 1.5 m is placed in a uniform magnetic field of strength 0.5 T the current through the conductor is 0.6 A.\n(a) Determine the magnitude of the force experienced by the current carrying conductor by the magnetic field. (2 marks)\n(b) The student makes the claim – “This must be how DC electric motors work.” Assess the validity of the statement made by the student and explain their observation as it applies to DC electric motors. (3 marks)\nThe student decides to investigate a simple DC electric motor. After running for a length of time the student notices that heat is radiating from the motor.\n(c) The student observes the current in the motor against the time and makes the following sketch in their logbook. Explain the nature of the curve after t₁. (3 marks)",
    { svg: d.conductorAndMotorCurrent(), alt: "Top: a horizontal conductor joined to a battery, in a magnetic field into the page. Bottom, for part (c): a sketch graph of motor current against time. The current rises quickly to a peak, then falls away and is steady at a small value above zero after time t₁." }),

  sa(10, 4, "Normanhurst Boys 2020 Trial, Q29",
    "A student was to use the following apparatus to measure the magnetic flux density, B, of a magnet.\nThe student made the following notes:\n• The left-hand and right-hand sides of the balance are equidistant from the fulcrum.\n• The rectangular coil of wire consisted of N turns has a width w and length L and has a mass M.\n• The coil is attached to one arm of a balance and is suspended between the poles of a magnet. The magnetic field is uniform and perpendicular to the plane of the coil.\n• The system is first balanced when the current in the coil is zero.\n• When the switch is closed and the coil carries a current I, a mass m must be added to the right side to balance the system. Once the system is balanced, the magnetic flux density of a magnet can be determined.\n(a) Derive an expression for the magnitude of the magnetic flux density, B. (3 marks)\n(b) Why is the result in part (a) independent of the length of the coil? (1 mark)",
    { svg: d.coilOnBeamBalance(), alt: "A beam balance. A rectangular coil of width w and length L hangs from the left arm, with only its lower end in a magnetic field out of the page. The coil is joined to a switch, a battery V and a resistor R. A pan holding a mass m hangs from the right arm." }),

  sa(11, 4, "Pymble 2022 Trial, Q23",
    "Outline a procedure to investigate how the external magnetic field and the current impact the direction of the force on a straight current-carrying wire."),

  // --- Parallel current-carrying wires ---
  sa(12, 3, "Barker 2020 Trial, Q26",
    "A current carrying wire near a rectangular wire loop.\nConsider the situation shown in the diagram above where a wire carrying a current of 3 A is placed near a rigid rectangular loop carrying a current of 2 A (clockwise). Calculate the net force acting on the wire loop. (You may consider the wire to be parallel to the long side of the rectangle.)",
    { svg: d.wireNearLoop(), alt: "A long straight horizontal wire carries 3 A to the right. A rectangular loop 4 cm wide and 2 cm high lies below it, with its top side 2 cm from the wire. The loop carries 2 A clockwise, so its top side's current is to the right and its bottom side's is to the left." }),

  sa(13, 3, "Cherrybrook Tech 2025 Trial, Q37",
    "Three identical wires are arranged on a horizontal surface with currents flowing as shown below. Wire X and Wire Y are fixed to the table so they cannot move.\nWhat distance, d, between Wire Z and Wire Y is required so that Wire Z does not experience a net force from the other two wires?",
    { svg: d.threeWiresDistance(), alt: "Three parallel horizontal wires. Wire Z at the top carries 2.0 A to the left; Wire Y, a distance d below it, carries 5.0 A to the left; Wire X, 2.0 cm below Wire Y, carries 10.0 A to the right." }),

  sa(14, 3, "Shore 2020 Half-yearly, Q11",
    "The nett force on wire B is zero (you can assume the weight of the wire is negligible).\nCalculate the size of the current in wire A.",
    { svg: d.wiresABC(), alt: "Three parallel horizontal wires, all with current to the right. Wire A at the top carries an unknown current; Wire B is 8 cm below it and carries 2 A; Wire C is 5 cm below Wire B and carries 1 A." }),

  sa(15, 4, "Sydney Grammar 2020 Trial, Q25",
    "Two current-carrying wires I₁ = 3.0 A and I₂ = 5.0 A are a distance 0.17 m apart and are parallel to each other for a length of 4.6 m.\n(a) Determine the magnitude and direction of the force on wire Y caused by wire X. (2 marks)\n(b) Determine the magnitude of the magnetic field strength on wire Y caused by wire X. (2 marks)",
    { svg: d.twoVerticalWires(), alt: "Two vertical parallel wires 0.17 m apart and 4.6 m long, both with current up the page. Wire X, on the left, carries 3.0 A; wire Y, on the right, carries 5.0 A." }),

  sa(16, 5, "Shore 2021 Trial, Q30",
    "Three conductors are set up so that their cross sections are shown below. Conductor A and B are fixed, and conductor C is fixed to the surface of a tarred scales. All three conductors run parallel to each other for 10 cm.\nA current of 120 A is run through conductor A into the page whilst a current of 80 A is run through conductor B and C out of the page.\nDetermine the reading on the scale.",
    { svg: d.conductorOnScales(), alt: "Three conductors seen end-on. C (current out of the page) sits on a set of scales reading 0.000 kg. A (current into the page) is 2.0 mm to the left of C and 2.0 mm above it; B (current out of the page) is 2.0 mm to the right of C and 2.0 mm above it." }),

  sa(17, 3, "Sydney Grammar 2021 Trial, Q30",
    "Consider two parallel current-carrying conductors shown below. Each conductor is 80 cm long.\n(a) Determine the direction of the force on the wire carrying 3 A of current. (1 mark)\n(b) Calculate the force per unit length between the wires. (2 marks)",
    { svg: d.antiparallelPair(), alt: "Two horizontal parallel conductors, 80 cm long and 12 cm apart. The upper one carries 3 A to the right and the lower one carries 5 A to the left." }),

  sa(18, 2, "Sydney Grammar 2020 Trial, Q26",
    "A rod of mass 0.72 kg rests on two parallel rails that are d = 12.0 cm apart and L = 7.4 m long. The rod carries a current of I = 48 A in the direction shown and slides along the frictionless rails. A uniform magnetic field of magnitude B = 0.24 T is directed perpendicular to the rod and the rails.\nWhat is the initial acceleration of the rod when the power is turned on",
    { svg: d.railGun(), alt: "A rod lies across two horizontal rails a distance d apart and L long. A battery joins the left-hand ends of the rails. The current I flows along the rod from the rear rail to the front rail. A magnetic field B points vertically down." }),

  sa(19, 3, "North Sydney Boys 2021 Trial, Q16",
    "In an experiment, two 50 cm long sections of wire are mounted parallel to each other. They exert a repulsive force of 4 × 10⁻⁶ N on each other when they each carry a current of 5 A.\n(a) How far apart are the wires spaced? (2 marks)\n(b) Are the currents in the wires in the same or opposite directions? (1 mark)"),

  sa(20, 6, "Penrith 2019 Trial, Q25",
    "Two thin straight parallel wires are separated by a distance “d”. The wires are 20 cm long and each carry 1 A of current in the same direction. The force between the wires is 25 mN.\n(a) Calculate the distance “d” separating in the wires: (3 marks)\n(b) Ignoring any effects due to Special Relativity, explain why there is a force between the wires when the currents are operating. Use an appropriate sketch as part of your answer: (3 marks)"),
];
