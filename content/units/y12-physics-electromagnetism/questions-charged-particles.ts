import type { Question } from "@/lib/types";
import { mc, sa } from "./build";
import * as d from "./diagram-charged-particles";

// PUBLIC — charged particles in electric and magnetic fields: MC m021–m056, SA s021–s056, in
// syllabus order (electric fields, trajectories, magnetic force, circular motion and crossed
// fields). Sources are shown with each question; see
// resources/topic012/06-transcription-log.md for every change made in transcription.
export const chargedParticleQuestions: Question[] = [
  // --- Uniform electric fields: force, work and energy ---
  mc(21, "Ascham 2024 Trial, Q19",
    "A point particle of positive charge q and mass m is held at rest midway between the two parallel plates. A voltage V exists between the plates.\nThe particle is then released. You may assume that gravitational effects are negligible.\nWhich plate will the particle move toward and what kinetic energy does it have when it reaches the plate?",
    ["Plate: bottom; kinetic energy: qV", "Plate: bottom; kinetic energy: qV/2", "Plate: top; kinetic energy: qV", "Plate: top; kinetic energy: qV/2"],
    { svg: d.restMidwayPlates(), alt: "Two horizontal plates a distance d apart are connected to a battery of voltage V. The top plate is positive and the bottom plate is negative. A positive particle q sits midway between them. Not to scale." }),

  mc(22, "Barker 2020 Trial, Q11",
    "Use the graph provided to determine the distance between two charged plates in a uniform electric field.",
    ["0.3 m", "0.5 m", "2.5 cm", "5.0 cm"],
    { svg: d.voltageFieldGraph(), alt: "Graph of voltage in volts against electric field in newtons per coulomb. The points (1, 0.05), (2, 0.10), (3, 0.15) and (4, 0.20) lie on a straight line." }),

  mc(23, "Barker 2021 Trial, Q14",
    "The diagram shows two metal plates connected to a constant high voltage.\nWhich graph shows the variation of the electric field strength, E, midway between the two plates as the distance between the two plates is increased?",
    ["Graph A", "Graph B", "Graph C", "Graph D"],
    { svg: d.fieldSeparationGraphs(), alt: "Two vertical metal plates a distance d apart are joined to a battery. Below are four graphs of E against d. Graph A: a curve that falls steeply at first and then levels off towards zero. Graph B: a horizontal line. Graph C: a curve that rises more and more steeply. Graph D: a straight line sloping down." }),

  mc(24, "Girraween 2023 Trial, Q9",
    "Two parallel plates separated by a distance d have a potential difference V across them. A particle with charge Q is placed midway between the plates.\nWhat is the magnitude of the electrostatic force acting on the particle?",
    ["zero", "QV/(2d)", "QV/d", "2QV/d"],
    { svg: d.chargeMidwayPlates(), alt: "Two vertical parallel plates with a charge Q midway between them, a distance d/2 from each plate." }),

  mc(25, "North Sydney Boys 2022 Trial, Q10",
    "The diagram below shows two lines of equipotential in a region of a uniform electric field. Line X has a potential of +50 V and line Y has a potential of +100 V. The distance between X and Y is 2.0 cm.\nWhich one of the following correctly gives the direction of the electric field and its strength?",
    ["Direction: X → Y; strength: 25 V cm⁻¹", "Direction: X → Y; strength: 100 V cm⁻¹", "Direction: Y → X; strength: 25 V cm⁻¹", "Direction: Y → X; strength: 100 V cm⁻¹"],
    { svg: d.equipotentialLines(), alt: "Two vertical parallel lines 2.0 cm apart. Line X, on the left, is at +50 V. Line Y, on the right, is at +100 V." }),

  mc(26, "North Sydney Boys 2022 Trial, Q5",
    "A proton of mass m and charge e is accelerated from rest through a potential difference V. The final speed of the proton is",
    ["√(2Ve/m)", "2Ve/m", "√(Ve/m)", "Ve/m"]),

  mc(27, "North Sydney Boys 2023 Trial, Q12",
    "A charged particle P is accelerated between two charged metal plates X and Y separated by a distance d. The particle starts from rest at plate X.\nThe kinetic energy of P, when it reaches plate Y, is K. The magnitude of the charge on P is e.\nThe magnitude of the electric field strength between the plates is",
    ["de/K", "d/(Ke)", "K/(ed)", "Ke/d"],
    { svg: d.platesXY(), alt: "Two vertical plates a distance d apart, plate X on the left and plate Y on the right. Particle P near plate X moves right towards plate Y." }),

  mc(28, "North Sydney Girls 2020 Trial, Q17",
    "A particle has a charge of magnitude 2.0 × 10⁻⁴ C. It travels horizontally into an electric field as shown in the diagram below.\nUsing the motion of the charged particle, what can be concluded about the charge of the particle and the work done by the electric field?",
    ["Charge: positive; work done by the electric field: 7.0 × 10⁻³ J", "Charge: positive; work done by the electric field: 1.4 × 10⁻² J", "Charge: negative; work done by the electric field: 7.0 × 10⁻³ J", "Charge: negative; work done by the electric field: 1.4 × 10⁻² J"],
    { svg: d.chargeFallsToPlate(), alt: "Two horizontal plates: the top plate is at 120 V and the bottom plate is at 50 V. A particle enters from the left, 30 cm from each plate, and curves down to hit the bottom plate 40 cm along." }),

  mc(29, "North Sydney Girls 2023 Trial, Q19",
    "A proton enters a region of uniform electric field formed by two parallel charged plates with a potential difference of 25 V separated by 2.3 × 10⁻² m as shown in the diagram below. The proton enters the electric field at 6.5 × 10⁻³ m below the positive plate and exits the field at 4.1 × 10⁻³ m above the negative plate.\nWhat is the work done on the proton by the electric field?",
    ["4.2 × 10⁻¹⁹ J", "7.1 × 10⁻¹⁹ J", "1.1 × 10⁻¹⁸ J", "2.2 × 10⁻¹⁸ J"],
    { svg: d.protonThroughPlates(), alt: "Two horizontal plates 2.3 × 10⁻² m apart, the top at +25 V and the bottom at 0 V. A proton enters from the left 6.5 × 10⁻³ m below the top plate, curves down, and leaves 4.1 × 10⁻³ m above the bottom plate. Not to scale." }),

  mc(30, "Sydney Grammar 2020 Trial, Q6",
    "An electron is accelerated from rest to a speed of 3.2 × 10⁶ m s⁻¹ between two parallel plates with a uniform electric field as shown.\nWhat voltage is required between the two plates for this to occur?",
    ["9.1 × 10⁻⁶ V", "29 V", "58 V", "320 V"],
    { svg: d.electronAccelerator(), alt: "Two vertical plates, negative on the left and positive on the right, with field lines pointing left. An electron starts at the negative plate and moves right, leaving through a gap in the positive plate." }),

  mc(31, "Abbotsleigh 2023 Trial, Q9",
    "An oil drop is suspended between horizontal charged plates separated by 3.2 mm and 4.7 kV with the positive plate on the bottom as shown below.\nThe oil drop was estimated to have a volume of 2.1 × 10⁻¹⁶ m³. Given that the density of oil is 8.0 × 10² kg m⁻³, how many excess or missing electrons are on the drop of oil?",
    ["5 excess electrons", "5 missing electrons", "7 excess electrons", "7 missing electrons"],
    { svg: d.oilDropPlates(), alt: "Two horizontal plates 3.2 mm apart with a voltage of 4.7 kV between them. The top plate is negative and the bottom plate is positive." }),

  mc(32, "Knox 2023 Trial, Q15",
    "The diagram below shows Millikan’s oil drop experiment where negatively charged oil droplets fall into a uniform electric field directed downwards, as shown below.\nThe oil droplets in the electric field are accelerating downwards.\nWhich of the following is the correct equation to find the charge on an oil drop that is accelerating downwards?",
    ["q < dmg/V", "q < mg/v", "q = dmg/V", "q = qvB/E"],
    { svg: d.millikanFalling(), alt: "Millikan’s apparatus. Oil spray falls through a hole in a positively charged plate into a uniform electric field directed down towards a negatively charged plate a distance d below. A microscope views a drop between the plates." }),

  // --- Trajectories in electric fields ---
  mc(33, "Girraween 2024 Trial, Q20",
    "An electron enters a uniform electric field created by a pair of parallel plates.\nThe plates are 40.0 cm apart and have a potential difference of 6.00 V between them, as shown in the diagram below.\nThe electron enters the electric field at 5.00 × 10⁵ m s⁻¹ in a direction parallel to the plates.\nAssuming the electron enters the field exactly halfway between the plates, what is its speed when it collides with one of the plates?",
    ["1.52 × 10⁶ m s⁻¹", "1.03 × 10⁶ m s⁻¹", "5.00 × 10⁵ m s⁻¹", "1.14 × 10⁶ m s⁻¹"],
    { svg: d.electronBetweenPlates(), alt: "Two horizontal plates 40.0 cm apart, positive on top and negative below, joined to a 6.00 V battery. An electron enters from the left, halfway between the plates, at 5.00 × 10⁵ m s⁻¹." }),

  mc(34, "Hornsby Girls 2021 Trial, Q1",
    "Consider the electric field between two parallel plates.\nWhich particle, fired horizontally from the left and moving into the field, would experience the greatest electric force upwards?",
    ["An alpha particle", "An electron", "A proton", "An oxygen ion, O⁻²"],
    { svg: d.particleIntoField(), alt: "Two horizontal plates, positive on top and negative below, with field lines pointing down. A particle moves right towards the space between the plates." }),

  mc(35, "Knox 2022 Trial, Q11",
    "Particle A is fired perpendicularly into a uniform electric field as shown below.\nA second particle with double the charge and four times the mass of particle A is fired perpendicularly into the same field, and at the same speed as particle A.\nHow does the potential difference between the plates need to change so that the second particle follows the same path as particle A?",
    ["Doubled", "Halved", "No change", "Tripled"],
    { svg: d.particleAPath(), alt: "Two horizontal plates 11.0 cm long, positive on top and negative below, connected to a potential difference. Particle A enters from the left at 2.19 × 10⁵ m s⁻¹ and curves down to the right-hand end of the negative plate." }),

  mc(36, "Pymble 2022 Trial, Q19",
    "A charged particle +Q enters a region of uniform electric field E between two parallel plates, as shown.\nThe particle’s speed before entering is v.\nThe apparatus is in a vacuum and the experiment is being performed in weightless conditions.\nThe charged particle travels a horizontal distance D before striking the charged plate.\nWhat change would result in the charged particle having twice the range, i.e. 2D?",
    ["doubling the initial velocity to 2v", "halving the vertical distance, d", "halving the electric field strength", "halving the mass of the particle"],
    { svg: d.rangeDAnd2D(), alt: "Two horizontal plates, positive on top and negative below, with the field E pointing down. A particle +Q enters from the left at speed v, a height d above the bottom plate. Distances D and 2D are marked along the bottom plate." }),

  mc(37, "Newington 2022 Trial, Q1",
    "An investigation was performed to measure the charge on small oil droplets.\nThe small oil droplets had an electric charge q applied to them before being fired with a known speed u into a region between two parallel charged plates, as shown.\nThe two plates have a known potential difference V between them and are separated by a known distance d.\nThe distance the droplets travelled before striking one of the charged plates, X, allowed for the calculation of the charge on the droplets.\nWhich other variables would need to have a known value for the calculation of the charge to be found?",
    ["The mass of the droplets and exactly where the droplets entered between the plates.", "The diameter of the oil droplets.", "The mass of the oil droplets and the size of the droplets.", "The strength of the electric field between the plates."],
    { svg: d.dropletTrajectory(), alt: "Two horizontal plates a distance d apart, positive on top and negative below, joined to a battery V. A droplet of charge q enters near the top plate moving right at speed u and curves down to strike the bottom plate a horizontal distance X along." }),

  // --- The force on a charge moving in a magnetic field ---
  mc(38, "Girraween 2024 Trial, Q13",
    "The diagram shows a proton being fired with a velocity of 1200 m/s into a uniform magnetic field of 3.00 T.\nWhat is the acceleration of the proton as it enters the field?",
    ["5.78 × 10⁻¹⁶ m/s² to the right", "5.78 × 10⁻¹⁶ m/s² to the left", "3.45 × 10¹¹ m/s² to the right", "3.45 × 10¹¹ m/s² to the left"],
    { svg: d.protonIntoFieldOut(), alt: "A magnetic field of 3.00 T out of the page, shown by dots. A proton below the field moves up the page into it." }),

  mc(39, "James Ruse 2020 Trial, Q15",
    "A bubble chamber is an instrument containing liquid hydrogen which permits the paths of charged particles to be observed. Bubbles are formed along the path followed by a charged particle as it collides with molecules of hydrogen.\nThe figure represents a bubble chamber photograph of a moving electron which is spiralling in a plane towards the centre under the influence of a force due to a constant magnetic field.\nAs the electron spirals in, what must be the effect of the force and its speed due to magnetic field?",
    ["The speed is increasing and the size of the force on it is increasing.", "The speed is decreasing and the size of the force on it is decreasing.", "The speed is constant and the force on it is constant", "The speed is increasing and the size of the force on it is decreasing"],
    { svg: d.bubbleChamberSpiral(), alt: "A broken line of bubbles forming a flat spiral that winds in towards its centre." }),

  mc(40, "North Sydney Boys 2021 Trial, Q8",
    "Various charged and uncharged particles are sent through a magnetic field as shown below.\nAssuming that all the particles enter the field at the same velocity and the magnitude of the charges on the charged particles are the same, the most likely explanation for the paths that the particles take is that:",
    ["All the particles are positively charged.", "Particle path I is positive and more massive than particle path III, which is negative.", "Particle path I is positive and less massive than particle path III, which is negative.", "All the particles are neutral."],
    { svg: d.threeTracks(), alt: "A radioactive source in a lead container sends particles to the right into a magnetic field directed into the page. Path I bends slightly up the page, path II goes straight on, and path III bends strongly down the page." }),

  mc(41, "North Sydney Boys 2022 Trial, Q7",
    "The diagram below shows the path XY of an electron that passes through a thin foil placed in a vacuum.\nThere is a uniform magnetic field acting perpendicularly to the plane of the page. Which one of the following statements best explains the path followed by the electron?",
    ["Direction of motion of the electron: Y to X; direction of the magnetic field: into the plane of the page", "Direction of motion of the electron: Y to X; direction of the magnetic field: out of the plane of the page", "Direction of motion of the electron: X to Y; direction of the magnetic field: into the plane of the page", "Direction of motion of the electron: X to Y; direction of the magnetic field: out of the plane of the page"],
    { svg: d.electronThroughFoil(), alt: "A horizontal foil. Below it, the path runs from X at the lower left in a wide curve up to the foil. Above it, the path continues in a tighter curve to Y at the upper left." }),

  mc(42, "Sydney Grammar 2022 Trial, Q18",
    "At two separate times, two charged particles approach a current-carrying wire and follow the trajectories depicted in the diagram below.\nDetermine the charge of each particle.",
    ["Particle A: positively charged; particle B: positively charged", "Particle A: positively charged; particle B: negatively charged", "Particle A: negatively charged; particle B: positively charged", "Particle A: negatively charged; particle B: negatively charged"],
    { svg: d.particlesNearWire(), alt: "A horizontal wire carries a current to the left. Above the wire, particle A comes in from the upper right, bends away from the wire and leaves to the upper left. Below the wire, particle B comes in from the lower left, bends away from the wire and leaves to the lower right." }),

  mc(43, "Newington 2019 Trial, Q8",
    "When a beta particle (β) moves at right angles through a uniform magnetic field it experiences a force F. An alpha particle (α) moves at right angles through a magnetic field of twice the magnetic flux density with velocity one tenth the velocity of the β particle. What is the magnitude of the force on the α particle?",
    ["0.2 F", "0.4 F", "0.8 F", "4.0 F"]),

  mc(44, "Sydney Grammar 2020 Trial, Q8",
    "A charged particle is fired into a region of space where the electric field is zero. It moves in a straight line. Can you therefore conclude that the magnetic field is zero?",
    ["Yes; you can.", "No; the field may be perpendicular to the particle’s velocity.", "No; the field may be parallel to the particle’s velocity.", "Yes; if the charge is positive."]),

  mc(45, "Baulkham Hills 2023 Trial, Q10",
    "A proton is travelling at half the speed of light at an angle of 7.5° to the direction of the magnetic field in a particle accelerator. The accelerator’s magnetic field strength is 2.0 × 10⁻² T.\nThe force on the proton is closest to",
    ["2.356 × 10⁻¹³ N", "6.273 × 10⁻¹⁴ N", "6.172 × 10⁻¹⁴ N", "1.19 × 10⁻¹⁵ N"]),

  mc(46, "North Sydney Boys 2021 Trial, Q1",
    "A charge of 0.7 C is moving at an angle of 38° to the vertical across magnetic field lines of strength 0.006 T that are directed vertically down at a velocity of 6.2 m s⁻¹. Ignoring any effects due to gravitational fields, the shape of the path that the charge would follow as it moves through this magnetic field would be:",
    ["Circular", "Parabolic", "Helical", "Elliptical"]),

  // --- Circular motion and crossed fields ---
  mc(47, "Ascham 2024 Trial, Q17",
    "An electron enters a region of uniform magnetic field at a speed v. The direction of the electron is perpendicular to the magnetic field. The path of the electron inside the magnetic field is circular with radius r.\nThe speed of the electron is varied to obtain different values of r.\nWhich graph represents the variation of speed v with radius r?",
    ["Graph A", "Graph B", "Graph C", "Graph D"],
    { svg: d.electronCurveAndGraphs(), alt: "An electron moving right at speed v enters a region of uniform magnetic field and curves down the page. Below are four graphs of v against r. Graph A: a straight line up from the origin. Graph B: a straight line that starts high and slopes down. Graph C: a curve from the origin that gets steeper. Graph D: a curve from the origin that rises steeply and then levels off." }),

  mc(48, "Abbotsleigh 2023 Trial, Q17",
    "A proton is moving through the following circular path of radius 102 m with a velocity of 2.25 × 10⁵ m s⁻¹.\nAssuming the magnetic field is constant at all points in the path and is perpendicular to the motion, what is the magnitude of the magnetic field needed to maintain the circular motion of the proton?",
    ["3.69 × 10⁻²² T", "2.30 × 10⁻⁵ T", "2.35 × 10⁻¹ T", "1.38 × 10²⁴ T"],
    { svg: d.protonRing(), alt: "A ring-shaped vacuum tube with bending magnets and focusing magnets placed around it, and an accelerating cavity on one side." }),

  mc(49, "Knox 2020 Trial, Q20",
    "In analytical machines, magnetic fields are used to analyse the mass and charge on ions. In the experiment shown below, a carbon-12 ion was formed by either the loss or gain of one electron and fired perpendicularly into a magnetic field of strength 0.25 T as shown.\nThe carbon-12 ion has a mass of exactly 12.00 amu and its velocity when it entered the field was 3.135 × 10⁶ m s⁻¹.\nWhat is the radius of the path and the sign (+/-) of the carbon-12 ion?",
    ["Radius: 0.130 m; sign: positive", "Radius: 0.230 m; sign: negative", "Radius: 0.260 m; sign: positive", "Radius: 1.560 m; sign: positive"],
    { svg: d.carbonIonChamber(), alt: "A rectangular deflection chamber holds a uniform magnetic field out of the page. A carbon-12 ion enters moving down through a gap near the right of the top edge and follows a semicircle to the left, back to the top edge." }),

  mc(50, "Newington 2024 Trial, Q14",
    "Cathode ray particles with a speed v pass through a velocity selector undeflected.\nThe selector comprises crossed electric and magnetic fields, arranged as shown.\nIf the magnitude of the electric field in the velocity selector is doubled, cathode ray particles with what velocity will now pass through undeflected?",
    ["2v", "v", "√2 v", "½v"],
    { svg: d.crossedFields(), alt: "Two horizontal plates, positive on top and negative below, with a magnetic field into the page between them. Cathode ray particles pass straight through from left to right." }),

  mc(51, "North Sydney Girls 2020 Trial, Q3",
    "Which of the following scenarios would result in no net force from the field stated?",
    ["A stationary charged particle placed in a magnetic field.", "A stationary charged particle placed in an electric field.", "A moving charged particle placed in a magnetic field.", "A moving charged particle placed in an electric field."]),

  mc(52, "North Sydney Girls 2023 Trial, Q11",
    "A charged particle enters a magnetic field of strength 0.422 mT perpendicular to the field with a speed of 2.675 × 10⁶ m s⁻¹ as shown in the diagram below. The particle follows a semi-circular path and arrives at a detector 262 m from where it entered the magnetic field.\nWhich of the following is the correct mass and charge of P?",
    ["Mass: 2.487 × 10⁻²⁸ kg; charge: 1.602 × 10⁻¹⁹ C", "Mass: 2.487 × 10⁻²⁸ kg; charge: −1.602 × 10⁻¹⁹ C", "Mass: 6.644 × 10⁻²⁷ kg; charge: 3.204 × 10⁻¹⁹ C", "Mass: 6.644 × 10⁻²⁷ kg; charge: −3.204 × 10⁻¹⁹ C"],
    { svg: d.particlePDetector(), alt: "A square region holds a magnetic field of 0.422 mT out of the page. Particle P enters at the top of its right-hand edge moving left at 2.675 × 10⁶ m s⁻¹, follows a semicircle down the page, and reaches a detector on the same edge, 262 m below where it entered." }),

  mc(53, "Penrith 2019 Trial, Q9",
    "Which of the following statements about a charged particle moving perpendicular to the field lines in electric and magnetic fields is most correct:",
    ["Electrical field: parabolic path; magnetic field: straight line", "Electrical field: circular path; magnetic field: parabolic path", "Electrical field: parabolic path; magnetic field: circular path", "Electrical field: straight line; magnetic field: circular path"]),

  mc(54, "Sydney Grammar 2021 Trial, Q13",
    "Charged particles of mass m and charge q, travel at a constant speed in a circle of radius r in a uniform magnetic field of flux density B.\nWhich expression gives the period of rotation of a particle in the beam?",
    ["πm/(qB)", "m/(qB)", "m/(2πqB)", "2πm/(qB)"]),

  mc(55, "Sydney Grammar 2024 Trial, Q14",
    "The diagram below shows an electron travelling at speed v within a magnetic field B. The charged plates have a voltage V across them and are separated by a distance d. The quantities B, V and d are set so that the electron passes through undeflected.\nWhich of the following adjustments could lead to the electron arriving at X?",
    ["Decrease V", "Decrease B", "Decrease v", "Decrease d"],
    { svg: d.cathodeTube(), alt: "A cathode ray tube. An electron moves right at speed v between two horizontal plates a distance d apart, positive on top and negative below, with a magnetic field B into the page between them. It can travel straight to the screen, or bend down to the point X, low on the screen." }),

  mc(56, "Shore 2021 Trial, Q8",
    "An electron is accelerated from rest across a vacuum by a potential difference, reaching a velocity of 6.5 × 10³ m s⁻¹. It then enters a perpendicular magnetic field of 2.4 × 10⁻³ T, following a circular path. What is the radius of that path?",
    ["0.154 m", "5.93 m", "1.54 × 10⁻⁵ m", "5.93 × 10⁷ m"]),

  // --- Short answer: uniform electric fields ---
  sa(21, 3, "Sydney Grammar 2024 Trial, Q23",
    "The diagram below shows two parallel, charged metal plates in a vacuum. A small ball with a charge of +4.0 × 10⁻⁶ C is placed between the plates.\nWhen the ball is released, it remains stationary. Determine:\n(a) the electric field strength between the plates. (1 mark)\n(b) the mass of the ball. (2 marks)",
    { svg: d.ballHeldStill(), alt: "Side view of two horizontal plates 1.4 × 10⁻³ m apart, connected to a 430 V battery whose positive terminal joins the bottom plate. A positively charged ball is between the plates." }),

  sa(22, 5, "North Sydney Girls 2021 Trial, Q21",
    "A proton and an electron are accelerated from one charged parallel plate to the opposite plate. The plates have a potential difference of 650 V and are separated by a distance of 5 cm. The initial positions of the proton and electron are shown below.\n(a) Find the final kinetic energy of both the electron and proton given that they were both initially at rest. (2 marks)\n(b) Quantitatively compare the accelerations of both particles as they move between the two charged plates. (3 marks)",
    { svg: d.protonElectronPlates(), alt: "Two vertical plates 5 cm apart joined to a 650 V supply, positive on the left and negative on the right. A proton starts at the positive plate and an electron starts at the negative plate. Not to scale." }),

  sa(23, 5, "Sydney Boys 2019 Trial, Q31",
    "Two parallel plates are set up as shown in the diagram below so that the positive plate is above the earthed plate.\nAn electron is placed exactly midway between the plates so that it is allowed to fall.\n(a) Calculate the net force acting on the electron. (2 marks)\n(b) Determine how long it takes for the electron to touch a plate. (3 marks)",
    { svg: d.electronMidPlates(), alt: "Two horizontal plates 1.00 cm apart. The top plate is positive at 200 V and the bottom plate is earthed at 0 V. Field lines point down. An electron sits midway between the plates." }),

  sa(24, 5, "Sydney Grammar 2021 Trial, Q23",
    "The diagram below shows a simplified version of the experiment performed by Robert Millikan in 1909 to determine the charge on an electron. In the experiment shown below, a small, negatively charged drop of oil, of mass 5.4 × 10⁻¹⁵ kg, is levitated by an electric field, until it is at rest between two metal plates. The voltage is 5000 V and the vertical separation of the plates is 3.0 × 10⁻² m.\n(a) Calculate the charge of the oil drop. (2 marks)\n(b) Explain how the results of Millikan’s original experiment allowed him to determine the charge on an electron. (3 marks)",
    { svg: d.levitatedDrop(), alt: "Two horizontal plates 3.0 × 10⁻² m apart, positive on top and negative below, joined to a variable 5000 V supply. Field lines point down. A negative oil drop rests between the plates, viewed through a microscope." }),

  sa(25, 5, "Caringbah 2024 Trial, Q39",
    "In a version of Millikan’s oil-drop experiment, a charged oil droplet with mass 3.6 × 10⁻¹⁴ kg falls with an acceleration of 1.256 m s⁻² while the electric field is turned on. The potential difference across the electric field is 6.0 × 10⁴ V and the distance of plate separation is 25 cm.\nAssume drag force is negligible.\nCalculate the number of electrons within the charged oil droplet.",
    { svg: d.millikanChamber(), alt: "Millikan’s apparatus: an atomizer sprays oil droplets above a positively charged metal plate with a hole in it. Between that plate and a negatively charged metal plate below, an X-ray source charges a droplet, which is viewed through a microscope." }),

  sa(26, 6, "North Sydney Girls 2024 Trial, Q28",
    "In an experiment, inspired by Millikan’s experiment, students set out to measure the charge on an oil droplet. A charged droplet was held stationary by a voltage of 225.0 V between two plates at a separation of 5.0 mm. When the plate voltage was switched off, the droplet descended a vertical distance of 1.20 mm in a time of 15.5 s.\nThe radius of the oil droplet could be calculated using the equation:\nr² = 9ηv/(2ρg)\nThe weight of the oil droplet could be calculated using the equation:\nW = (4/3)πr³ρg\nη = the viscosity of air = 1.8 × 10⁻⁵ N s m⁻² and ρ = density of oil = 950 kg m⁻³\n(a) Determine the mass of the oil droplet. (2 marks)\n(b) Determine the charge on the oil droplet. (2 marks)\n(c) Millikan measured the charge on each of many oil droplets. Using your calculations as evidence, explain what he concluded from his measurements. (2 marks)",
    { svg: d.oilDropCircuit(), alt: "A spray nozzle sits above a hole in the upper of two horizontal metal plates, with an oil drop between the plates viewed through a microscope. The plates are connected to a high voltage unit through a switch and a variable divider, with a voltmeter across the plates." }),

  sa(27, 6, "Penrith 2019 Trial, Q24",
    "An experiment was done where a single Bromine-79 ion (comprised of 35 protons, 44 neutrons and 36 electrons) was suspended between two charged parallel horizontal plates, as shown in the diagram below (not to scale):\nIf the separation between the plates was 15 µm:\n(a) Calculate the voltage required to keep the Bromine ion suspended. (4 marks)\n(b) Why must the positive and negative plates be arranged as shown in the diagram for this experiment to work? (2 marks)",
    { svg: d.bromideIon(), alt: "Two horizontal plates, positive on top and negative below, with field lines pointing down. A Br⁻ ion is suspended between them and viewed through a microscope." }),

  sa(28, 3, "North Sydney Boys 2021 Trial, Q11",
    "A uniform electric field is set up between two parallel charged plates P and N as shown in the figure below. There is a potential difference V between P and N which are distance d apart. The electric field provides a force F on a small plastic sphere, which is carrying a positive charge q and is on the point of moving from P to N. Assume that gravitational effects on the sphere are negligible.\nIn terms of V and q:\n(a) How much more electrical potential energy has the sphere on P than it has on N? (1 mark)\n(b) What must be the increase in the kinetic energy of the sphere as it moves from P to N? (1 mark)\n(c) How much work is done by the electric field in moving the sphere from P to N? (1 mark)",
    { svg: d.sphereBetweenPN(), alt: "Two vertical plates, P on the left and N on the right, a distance d apart. A battery joins them with its positive terminal connected to P; N is earthed. A small sphere at P is about to move towards N." }),

  sa(29, 3, "North Sydney Boys 2021 Trial, Q14",
    "Two positive charges, identical in mass and charge, enter a uniform electric field. One charge enters the field with no velocity. The other charge enters the field with a velocity that is in the same direction as the field. Mathematically or otherwise, explain why the magnitude of the change in velocity of the moving charge will always be less than the change in velocity of the stationary charge after both have moved through the same distance in the field. In your answer you should compare the work done on both charges for this distance in the field."),

  // --- Short answer: trajectories in electric fields ---
  sa(30, 8, "Barker 2021 Trial, Q26",
    "The electric field between parallel plates is represented by vectors in the diagram below.\nThe plates are 5.00 cm apart and 10.0 cm in length. The electric field strength is 560 N C⁻¹.\n(a) State which of the plates (either UPPER or LOWER) is the positively-charged plate. (1 mark)\n(b) A charged particle, −q = −0.80 µC, enters midway between the plates, initially travelling perpendicular to the electric field. Its velocity is 6.50 × 10⁵ m s⁻¹ (right).\n(i) Refer to the diagram. Predict which path – either (1) or (2) – the charge will follow. (1 mark)\n(ii) Calculate the force due to the electric field on the charged particle. (2 marks)\n(iii) The mass of the charged particle is 5.00 × 10⁻¹⁶ kg. Given the particle DOES NOT collide with either of the plates (i.e. it exits the field), calculate the work done on the particle due to the electric field. (4 marks)",
    { svg: d.fieldPaths(), alt: "Two horizontal plates 5.00 cm apart and 10.0 cm long, with field arrows pointing up from the lower plate to the upper plate. A particle of charge −q enters midway from the left with velocity v to the right. Path 1 curves up and path 2 curves down. Not to scale." }),

  sa(31, 5, "Baulkham Hills 2021 Trial, Q26",
    "An electron is shot into the electric field shown below, with infinitely long plates.\n(a) Find the acceleration experienced by the electron. (2 marks)\n(b) Determine the velocity of the electron upon impact and which plate it hits. (3 marks)",
    { svg: d.electronAt30(), alt: "Two horizontal plates 5 cm apart. The top plate is negative at 0 V and the bottom plate is positive at 10 V. An electron leaves the bottom plate at 4 × 10⁶ m s⁻¹, up and to the right at 30° to the plate." }),

  sa(32, 6, "Girraween 2023 Trial, Q24",
    "A small particle with mass 5.0 mg and a charge of +2.0 µC is shot at an angle of 30° and initial speed 4.00 m s⁻¹ into a large gravity-free region between two parallel charged plates 2.0 m apart, as shown below.\n(a) Find the acceleration of the charged particle within the gravity-free region. (3 marks)\n(b) How far along from its launch position will the charged particle hit the negative plate? (3 marks)",
    { svg: d.launchAt30(), alt: "Two horizontal plates 2.00 m apart joined to a 2000 V supply, positive on top and negative below. A +2.0 µC particle leaves the bottom plate at 4.00 m s⁻¹, up and to the right at 30° to the plate." }),

  sa(33, 7, "Knox 2020 Trial, Q33",
    "Electrons in uniform gravitational fields and uniform electric fields are subject to forces, and thus have a specific and predictable motion when moving within the fields.\nThe diagram below shows electrons being fired horizontally into a vertically oriented electric field, and a uniform gravitational field at the surface of the Earth.\nCompare qualitatively and quantitatively the motion of the electrons in the two fields.",
    { svg: d.gravityAndElectric(), alt: "Top: an electron moves right at 4.32 × 10⁶ m s⁻¹ above the ground, with g pointing down. Bottom: an electron moves right at 4.32 × 10⁶ m s⁻¹ into a vertical electric field of 5.5 × 10⁴ V m⁻¹ pointing down." }),

  sa(34, 4, "Knox 2023 Trial, Q32",
    "A charged particle, q₁, is projected horizontally into a vertical electric field, E₁, with an initial velocity of u₁. A particle of identical charge and mass, q₂, is projected horizontally into a different electric field, E₂, with an initial velocity of u₂.\nThe physical setup of the two parallel plates, including their length and distance between the two plates is identical.\nIt is known that u₁ > u₂ and E₂ > E₁ and that the particles will hit the bottom plates in both electric fields before leaving the field.\nA student predicted that particle q₁ will travel further than particle q₂ before hitting the bottom plate.\nAnalyse the accuracy of the prediction made by the student.",
    { svg: d.twoProjectedCharges(), alt: "Two identical pairs of horizontal plates, positive on top and negative below. In the left pair, q₁ enters at u₁ in a field E₁ and curves down to hit the bottom plate near its far end. In the right pair, q₂ enters at u₂ in a field E₂ and hits the bottom plate sooner." }),

  sa(35, 4, "Kotara 2020 Trial, Q27",
    "A proton is launched in an electric field, with an initial velocity of 1 m s⁻¹ at 30° to the horizontal. The parallel plates are 1 m apart with 1 mV potential difference between them. The procedure is carried out on Earth’s surface.\nWhat is the range of the proton?",
    { svg: d.protonRangePlates(), alt: "Two horizontal plates 1 m apart, the top plate at +1 mV. A proton leaves the bottom plate at 1 m s⁻¹, up and to the right at 30° to the plate." }),

  sa(36, 4, "Sydney Grammar 2022 Trial, Q29",
    "A charged particle of mass 6.0 × 10⁻⁷ kg is travelling at an initial velocity of 2.5 × 10³ m s⁻¹.\nThe particle enters a perpendicular electric field of 7.5 × 10⁴ N C⁻¹, and follows the trajectory shown below.\nCalculate the magnitude of the charge on the particle.",
    { svg: d.chargeTrajectory34cm(), alt: "Two horizontal plates, positive on top and negative below. A particle of mass 6.0 × 10⁻⁷ kg enters horizontally at 2.5 × 10³ m s⁻¹, 0.0040 m above the bottom plate, and curves down to hit it 0.34 m along." }),

  sa(37, 6, "Sydney Grammar 2024 Trial, Q34",
    "In the diagram below, a uniform electric field of strength 2.7 × 10⁴ N C⁻¹ exists between two metal plates. A proton enters the electric field mid-way between the plates, travelling at speed v parallel to the plates, as shown.\n(a) Determine the minimum speed v that the proton must have to pass through the plates without hitting them. (3 marks)\n(b) Discuss the similarities and differences between the motion of charged particles in uniform electric fields and the motion of masses in uniform gravitational fields. (3 marks)",
    { svg: d.minimumSpeedPlates(), alt: "Two horizontal plates 4.9 × 10⁻² m long, positive on top and negative below. A proton enters from the left at speed v, parallel to the plates and 8.4 × 10⁻³ m above the bottom plate." }),

  // --- Short answer: magnetic fields ---
  sa(38, 4, "Newington 2019 Trial, Q26",
    "A student uses a cathode gun to accelerate electrons to different velocities and then measures the radius of curvature of the path the electrons take in a magnetic field. The electrons enter the magnetic field at right angles to the field. A diagram of the experiment and a graph of the results obtained by the student are shown below.\n(a) Determine the gradient of the graph. (2 marks)\n(b) Use the gradient of the graph to help calculate the magnetic field strength. (2 marks)",
    { svg: d.radiusVelocityGraph(), alt: "Top: an electron moves up into a uniform magnetic field directed out of the page and follows a semicircle of radius r to the left. Bottom: a graph of radius (× 10⁻³ m) against electron velocity (× 10⁶ m s⁻¹), a straight line from the origin through (4, 1.5) and (8, 3), with points at 2, 4, 6 and 8." }),

  sa(39, 5, "Newington 2023 Trial, Q27",
    "This question refers to the diagram below, showing the paths of two charged particles, in a magnetic field of strength 1.0 T.\n(a) Identify the sign of the charge following path P. Assume it enters the field from the left. (1 mark)\n(b) Explain what happens to the kinetic energy of a charge that follows either path P or path Q as it moves through the field. (2 marks)\n(c) Calculate the size of the magnetic force on a proton entering the field at 2.4 × 10⁶ m s⁻¹. (Assume the proton enters the field perpendicular to the field direction). (2 marks)",
    { svg: d.pathsPQ(), alt: "A magnetic field of 1.0 T into the page. Two paths start at the same point on the left. Path P curves up the page to the right; path Q curves down the page more tightly." }),

  sa(40, 3, "North Sydney Boys 2021 Trial, Q17",
    "Using the formula for the force on a charge q moving through a magnetic field B with a velocity v, and simple kinematics and circuit theory, derive an expression for the force on a wire of length l carrying a current I in a magnetic field B. Show all the steps involved in your derivation."),

  sa(41, 6, "Abbotsleigh 2025 Trial, Q35",
    "A positron enters a magnetic field at velocity v as shown below.\nGiven that:\n• the positron’s initial velocity is 2.2 × 10⁴ m s⁻¹ at 45° from both the x and z axis and 90° from the y axis,\n• the magnetic field has a strength of 3.1 µT in the x direction, and\n• the magnetic field is uniform throughout the entire region,\nquantitatively describe the motion of the positron over the next 1.0 meter in the x-direction. Consider the x, y and z labels to be at the positive end of the axis.",
    { svg: d.positronAxes(), alt: "Three axes: x to the right, z up the page, and y going back into the page to the upper right. A positron at the origin has velocity v at 45° between the x and z axes. The magnetic field B points along the positive x axis." }),

  sa(42, 5, "Abbotsleigh 2025 Trial, Q25",
    "Mass spectrometry (diagram below) is a technique used to separate ions based on their charge to mass ratio. The atoms in a sample are ionised and then accelerated and passed into a region of uniform magnetic field and the ions are deflected by different amounts according to their mass.\nAnalysis of mass spectrometer data shows that bromine exists in nature as two isotopes, Br-79 (78.904 amu) and Bromine-81 (80.9163 amu). After passing through the velocity selector, both the isotope beams enter a region of uniform magnetic flux density 0.55 T with a velocity of 4.31 × 10⁵ m s⁻¹.\n(a) Calculate the ratio of the radii of the two isotopes given they have the same, non-zero, charge. (3 marks)\n(b) Explain why the isotopes move in a circular path. (2 marks)",
    { svg: d.bromineSpectrometer(), alt: "A mass spectrometer: ions leave an ion accelerator, bend along a curved path through a region of uniform magnetic field, and reach a detector." }),

  sa(43, 3, "Cherrybrook Tech 2025 Trial, Q36",
    "A charged particle is moving at 2.50 × 10⁶ m s⁻¹ at an angle of 62.0° to the direction of a uniform magnetic field of strength 160 mT, as shown in the diagram.\nThe particle moves in a helical path in the magnetic field with a radius of 0.286 m.\nCalculate the charge-to-mass ratio of the particle.",
    { svg: d.helixAt62(), alt: "Horizontal magnetic field lines point right, B = 160 mT. A particle moves up and to the right at 2.50 × 10⁶ m s⁻¹, at 62° to the field." }),

  sa(44, 5, "Girraween 2024 Trial, Q25",
    "A particle in an accelerator reaches a velocity of 2.50 × 10⁴ m s⁻¹ before entering a Wilson cloud chamber. The cloud chamber is in a uniform magnetic field of 1.95 × 10⁻⁶ T. The diagram illustrates the particle's path as observed in the cloud chamber.\n(a) Identify whether the particle is positively or negatively charged and justify your response. (2 marks)\n(b) The radius of the particle’s path is 5.0 cm. Show that the charge-to-mass ratio of the particle is 2.6 × 10¹¹ C kg⁻¹. (3 marks)",
    { svg: d.cloudChamber(), alt: "A circular cloud chamber in a magnetic field of 1.95 × 10⁻⁶ T into the page. The particle enters at the bottom moving up the page and curves to the right." }),

  sa(45, 5, "Hornsby Girls 2021 Trial, Q27",
    "A charged particle, particle X, is moving perpendicular to an electric field. Another charged particle, particle Y, is moving perpendicular to a magnetic field. The particles are identical in charge, mass and have the same initial velocity.\n(a) Outline ONE similarity and ONE difference between the behaviours of the particles in the fields. (2 marks)\n(b) If the initial velocity of each particle was doubled, what effect would this have on the motion in each field? (3 marks)",
    { svg: d.particlesXY(), alt: "Left: positive particle X moves down the page into an electric field whose lines point right. Right: positive particle Y moves down the page into a magnetic field directed into the page." }),

  sa(46, 5, "James Ruse 2019 Half-yearly, Q14",
    "An electron that has been accelerated from rest by a potential difference of 250 V, enters a region of magnetic field of strength 0.12 T that is directed into the plane of the page, as shown below.\nThe electron’s path while in the region of magnetic field is a quarter circle.\n(a) Show that the speed of the electron after acceleration is 9.4 × 10⁶ m s⁻¹. (2 marks)\n(b) Show that the radius of the path is 4.5 × 10⁻⁴ m. (2 marks)\n(c) Show that the time the electron spends in the region of the magnetic field is 7.5 × 10⁻¹¹ s. (1 mark)",
    { svg: d.quarterCircle(), alt: "A square region of magnetic field into the page. An electron enters at the bottom moving up the page, follows a quarter circle, and leaves through the right-hand side moving right." }),

  sa(47, 6, "James Ruse 2019 Trial, Q33",
    "Mass spectrometers are devices designed to separate charged particles according to their mass. A diagram of a simplified mass spectrometer is shown below.\nIn Stage 1, charged particles are accelerated to a high speed by a voltage difference between a cathode and an anode. A hole in the anode allows some of the accelerated particles to pass through into Stage 2, in which a magnetic field bends the path of the particles, so they move in the arc of a circle with a radius that depends on their mass.\n(a) If a proton is accelerated through 3000 V in stage 1, show that it emerges with a speed of 7.6 × 10⁵ m s⁻¹. (2 marks)\n(b) Determine the radius of the path followed by the proton from part (a) when it enters the magnetic field. (2 marks)\nDeuterium is an isotope of hydrogen with a nucleus consisting of one proton and one neutron, which is double the mass of the nucleus of ordinary hydrogen.\nA mix of singly ionised hydrogen (protons) and singly ionised deuterium (which carries the same charge as a proton) is accelerated by stage 1 and enters stage 2.\n(c) Find an exact expression for the ratio of the radius of curvature of deuterium ions in the magnetic field, r_D, to the radius of curvature of the protons, r_P. (2 marks)",
    { svg: d.massSpectrometerStages(), alt: "Stage 1: a particle is accelerated to the right by 3000 V between two electrodes and passes through a hole. Stage 2: it enters a 0.5 T magnetic field directed into the page and curves up the page in a semicircle of radius r, back to the wall." }),

  sa(48, 3, "Knox 2025 Trial, Q26",
    "Outline ONE similarity and ONE difference between the motion of a satellite in orbit, and a charged particle moving perpendicular to a magnetic field."),

  sa(49, 5, "North Sydney Boys 2020 Trial, Q23",
    "A particle velocity selector consists of a parallel plate electric field (E) inside a magnetic field (B) as shown in the figure. A charged particle entering the velocity selector will experience both electric and magnetic forces. When the forces are balanced, the particle will continue straight through.\n(a) Derive an expression for the velocity of a particle that will pass straight through the velocity selector. (3 marks)\n(b) A particle with the same properties except for a negative charge is now sent into the velocity selector with the same magnetic and electric fields. Describe the effect of these fields on the path of this particle. (2 marks)",
    { svg: d.velocitySelector(), alt: "Two horizontal plates, positive on top and negative below, inside a magnetic field directed into the page. A particle of charge +q enters from the left, moving right between the plates." }),

  sa(50, 5, "North Sydney Boys 2021 Trial, Q15",
    "A stream of positive ions each carrying a charge q travels vertically downwards between two charged, vertical plates between which the electric field strength is 2.0 × 10⁴ V m⁻¹ towards the west. A magnetic field at right angles to the electric field and of flux density 4.0 mT between the plates keeps the beam travelling in a straight line.\n(a) What is the net force on each ion due to the electric and magnetic fields? (1 mark)\n(b) What must be the direction of the magnetic field? (1 mark)\n(c) In terms of q, specify fully the electric force acting on each ion. (1 mark)\n(d) In terms of q and v, the speed of the ions, specify fully the magnetic force on each ion. (1 mark)\n(e) Deduce the value for the speed v. (1 mark)"),

  sa(51, 3, "North Sydney Boys 2021 Trial, Q18",
    "Using the relationship between magnetic force and the resulting centripetal force that occurs when a charged particle moves perpendicularly through a uniform magnetic field, and for circular motion kinematics, v = 2πr/T, show mathematically or otherwise that the period of rotation of the particle through the field is independent of its speed through the magnetic field."),

  sa(52, 4, "North Sydney Girls 2021 Trial, Q24",
    "Charged particles A and B move into a magnetic field and move along different circular paths as shown.\n(a) A student observes the diagrams and states that A and B are both negatively charged. Evaluate this statement. (2 marks)\n(b) Particle A is more massive than particle B. Explain how it is possible for the radii of their paths in the fields to be identical. (2 marks)",
    { svg: d.circlesAB(), alt: "Two square regions of magnetic field. Left: the field is out of the page and particle A moves clockwise in a circle. Right: the field is into the page and particle B moves anticlockwise in a circle. Not to scale." }),

  sa(53, 7, "Pymble 2022 Trial, Q30",
    "A proton is moving in a region of uniform magnetic field. The magnetic field is directed into the plane of the paper. The arrow shows the velocity of the proton at one instant and the dotted circle gives the path followed by the proton. The speed of the proton is 2.0 × 10⁶ m s⁻¹ and the magnetic field strength B is 0.35 T.\n(a) Explain why the path of the proton is a circle. (2 marks)\n(b) Calculate the radius of the path. (2 marks)\n(c) Calculate the time for one complete revolution in microseconds. (2 marks)\n(d) Calculate the work done by the magnetic field on the charge. (1 mark)",
    { svg: d.protonCircle(), alt: "A magnetic field into the page. A dotted circle shows the proton’s path. The proton is at the right-hand side of the circle, moving up the page." }),

  sa(54, 8, "Normanhurst Boys 2020 Trial, Q28",
    "An electron travelling at 8.0 × 10⁶ m s⁻¹ enters a uniform magnetic field, at an angle of 70° to the field. The electron moves in a helical path as shown in the diagram below.\n(a) Calculate the component of the electron’s initial velocity that is perpendicular to the magnetic field. (1 mark)\n(b) Calculate the component of the electron’s initial velocity that is parallel to the magnetic field. (1 mark)\n(c) Outline why the electron moves in the helical path. (1 mark)\n(d) Given that the magnetic flux density of the field is 0.015 T, calculate the radius of the loop of the helical path. (2 marks)\n(e) Calculate the distance between two adjacent loops in the helical path. (3 marks)",
    { svg: d.electronHelix(), alt: "Horizontal magnetic field lines point left. An electron enters from below at 70° to the field and follows a helix that winds along the field lines towards the right." }),

  sa(55, 3, "Sydney Grammar 2022 Trial, Q30",
    "A subatomic particle with a charge of −1.6 × 10⁻¹⁹ C travels at a speed of 5.3 × 10⁶ m s⁻¹ into a perpendicular magnetic field of strength 12.5 T. It follows the path shown in the diagram below.\nCalculate the mass of the particle.",
    { svg: d.subatomicArc(), alt: "A magnetic field of 12.5 T into the page. The particle enters moving right, follows a semicircle down the page and leaves moving left, 9.96 × 10⁻⁴ m below where it entered." }),

  sa(56, 2, "North Sydney Boys 2019 Trial, Q24",
    "A proton has a horizontal velocity of 1.5 m/s along the school's AF Henry Hall. In the hall, there is a vertical electric field of 0.001 V/m and a horizontal magnetic field of 0.02 mT, that runs perpendicular to the proton's velocity, of 1.5 m/s. If the forces of the fields are in the same direction, what is the acceleration of the proton at that instant?"),
];
