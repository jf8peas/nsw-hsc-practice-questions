import type { ExplanationTable } from "../../explanation-helpers";

// ANSWER KEY — why each wrong multiple-choice option is wrong (spec 002). Shown to a student only
// after they answer that question. Each entry is [the start of the wrong option's text, the
// explanation]; the helper resolves it to the full option text and fails if it does not match
// exactly one wrong option. Original wording, one or two sentences each. The unit's ids are three
// digits, so answers.ts calls withWrongExplanations(..., 3).

export const explanations: ExplanationTable = {
  1: [
    ["0.011 kg", "This is ten times too small, a power-of-ten slip: 10.0 cm is 0.100 m, not 0.0100 m."],
    ["1.1 kg", "This is the size of the magnetic force in newtons (about 1.05 N). Divide by g = 9.8 to get the mass."],
    ["11 kg", "This comes from leaving the length as 10.0 cm. Convert it to 0.100 m before using F = BIL."],
  ],
  2: [
    ["F = (0.12)(5)(l) sin 25°", "The 25° is the angle to a line drawn on the page, not to the field. The field is into the page, so the angle between wire and field is 90°."],
    ["F = (0.12)(5)(l) cos 25°", "No component is needed: the whole wire is already perpendicular to a field that points into the page."],
    ["F = (0.12)(5)(l) cos 45°", "There is no 45° angle here. The wire is at 90° to the field, so sin θ = 1."],
  ],
  3: [
    ["0.45 A from P to Q", "The size comes from multiplying force and length and dividing by B. Rearranging F = BIL gives I = F/(BL) = 5.0 A. The direction is also reversed."],
    ["0.45 A from Q to P", "The direction is right, but the size is not: I = F/(BL), so divide by the length instead of multiplying by it."],
    ["5.0 A from P to Q", "The size is right, but this current would push the wire upwards. Check with the right-hand rule: field from N to S, force down."],
  ],
  4: [
    ["doubling the mass", "The magnetic torque has halved, so a heavier weight would tip the frame further. The weights would need to be lighter."],
    ["reversing the direction", "Reversing the current makes the magnetic force act upwards, in the same turning sense as the weights, so the frame cannot balance."],
    ["reducing the magnitude", "Halving the current as well would cut the magnetic force to a quarter. The current would have to be doubled to restore it."],
  ],
  5: [
    ["140.7 g", "This subtracts the change for only 1.0 A (1.3 g). A current of 3.0 A changes the reading by 3 × 1.3 = 3.9 g."],
    ["145.9 g", "This has the right size of change (3.9 g) but adds it. Reversing the current reverses the force, so the reading falls."],
    ["148.5 g", "This adds 6.5 g, the change for 5.0 A. The currents should not be added, and reversing the direction lowers the reading."],
  ],
  6: [
    ["2.94 × 10⁻⁴ T", "This leaves the wire's length as 2.0 cm. Convert it to 0.020 m, which makes B a hundred times larger."],
    ["0.294 T", "This is ten times too large, a power-of-ten slip. Check the gradient: 0.30 g ÷ 5 A = 0.060 g per ampere."],
    ["29.4 T", "This leaves the mass in grams. Convert the balance reading to kilograms before finding the force."],
  ],
  7: [
    ["0.75 N", "This is B × I × L with the wrong length. The length needed is the part of the wire perpendicular to the field, 0.4 m."],
    ["0.90 N", "This uses X = 0.3 m, the part of the wire parallel to the field, which feels no force. Use Y = 0.4 m."],
    ["1.5 N", "This uses the full length of the wire, 0.5 m, as if it were perpendicular to the field. It is at an angle, so multiply by sin θ = 0.4/0.5."],
  ],
  8: [
    ["0.395 N", "This assumes the force drops to BIL sin 45°. The wire turns within the plane of the page, so it stays at 90° to the field."],
    ["0.955 N", "This is BIL sin 45°, the force if the wire were at 45° to the field, not a change in force. The wire is still perpendicular to the field."],
    ["1.35 N", "This is the force itself, BIL. It has the same size in both positions, so the change is zero."],
  ],
  9: [
    ["0.68 N", "This is far too small. Check F = BIL with B = 2.0 T, I = 3 A and the diagonal length, 0.57 m."],
    ["1.7 N", "This multiplies by sin 45°. The wire is in the plane of the page and the field is into the page, so the angle between them is 90°; the diagonal length is needed instead."],
    ["2.4 N", "This uses 0.4 m, the side of the square. The wire crosses along the diagonal, so the length in the field is 0.4√2 ≈ 0.57 m."],
  ],
  10: [
    ["Diagram A", "The current is at an angle to the field, so it has a component perpendicular to the field and there is a force, F = BIL sin θ."],
    ["Diagram B", "The current is out of the page and the field is to the right, so they are perpendicular and the force is a maximum."],
    ["Diagram C", "The slope of the wire is a distraction: the wire is in the plane of the page and the field is into the page, so they are perpendicular and the force is a maximum."],
  ],
  11: [
    ["3.0 × 10⁻⁶ N up", "This subtracts the two forces. Conductor 1 attracts conductor 2 upwards and conductor 3 repels it upwards, so they add."],
    ["3.0 × 10⁻⁶ N down", "Both forces on conductor 2 are upwards, so they should be added, not subtracted, and the net force is up."],
    ["5.3 × 10⁻⁶ N down", "The size is right, but the direction is not: currents in the same direction attract (up, towards 1) and opposite currents repel (up, away from 3)."],
  ],
  12: [
    ["Change to experimental design: reverse", "Reversing one current changes attraction to repulsion (or the reverse) but not the size of the force, which stays F."],
    ["Change to experimental design: double each", "The force depends on the product I₁I₂, so doubling both currents gives 4F, not 2F."],
    ["Change to experimental design: halve", "The force is inversely proportional to the distance, not its square, so halving the distance gives 2F, not 4F."],
  ],
  13: [
    ["(μ₀/2πa) I², upwards", "This is the size of the force from one wire only. Two forces act at 30° either side of vertical, and they add to √3 times one of them."],
    ["(μ₀/2πa) I², downwards", "This is the force from one wire only, and the direction is wrong: A's current is opposite to B's and C's, so A is repelled upwards."],
    ["(μ₀/2πa) √3 I², downwards", "The size is right, but A's current is opposite to B's and C's, so it is repelled (up), not attracted (down)."],
  ],
  14: [
    ["0.286 A in the same", "0.286 is the value of I², so take its square root. Also, currents in the same direction attract, and this force is repulsive."],
    ["0.286 A in the opposite", "The direction is right, but 0.286 is the value of I². Take the square root to get the current."],
    ["0.535 A in the same", "The size is right, but currents in the same direction attract. A repulsive force means they are opposite."],
  ],
  15: [
    ["22.5 mm", "This multiplies the distance by 1.5. In equilibrium the distance is proportional to I₁I₂, which becomes four times larger."],
    ["30 mm", "This allows for only one current doubling. Both double, so I₁I₂, and the distance, becomes four times larger."],
    ["45 mm", "This adds 3 × 15 mm as the total. The new distance is 4 × 15 = 60 mm; 45 mm is how much further up the wire moves."],
  ],
  16: [
    ["0.0102 m; same", "The height is right, but currents in the same direction attract, which would pull wire A down instead of holding it up."],
    ["0.102 m; same", "The height is ten times too large, and currents in the same direction would attract wire A downwards."],
    ["0.102 m; opposite", "The directions are right, but this is a power-of-ten slip: r = 2 × 10⁻⁷ × 100²/(0.0200 × 9.8) = 0.0102 m."],
  ],
  17: [
    ["1.25 × 10⁻⁶ N towards", "The direction is right, but the size is not. Use the 4.0 cm parallel section, 1.0 cm away: F = 2 × 10⁻⁷ × 10 × 2.5 × 0.040/0.010."],
    ["1.25 × 10⁻⁶ N away", "The size comes from the wrong lengths, and the currents in the parallel sections are in the same direction, so the wires attract."],
    ["2.00 × 10⁻⁵ N away", "The size is right, but both currents flow left in the parallel sections, so the wires attract each other."],
  ],
  18: [
    ["2.60 kg", "This doubles the answer. Each trolley feels a force of 0.130 N; the forces on the two trolleys are an action–reaction pair and are not added."],
    ["5.20 kg", "This is four times too large. Check F = 2 × 10⁻⁷ × 18.0 × 18.0 × 4.00/(2.00 × 10⁻³) ≈ 0.130 N, then divide by 0.100 m s⁻²."],
    ["10.4 kg", "This is eight times too large. Check that you used μ₀/2π = 2 × 10⁻⁷, both currents and the 2.00 mm separation once each."],
  ],
  19: [
    ["2.1 × 10² m", "This is a thousand times too large: the balance reading is in grams and must be converted to kilograms."],
    ["2.1 m", "This is a power-of-ten slip. Check the conversions: 0.042 g = 4.2 × 10⁻⁵ kg and 1.5 cm = 0.015 m."],
    ["2.1 × 10⁻² m", "This is ten times too small, a power-of-ten slip: the force is mg = 4.2 × 10⁻⁵ × 9.8 ≈ 4.1 × 10⁻⁴ N."],
  ],
  20: [
    ["Magnitude zero", "The forces from W₁ and W₃ are in opposite directions but not equal: W₃ is twice as far away, so its force is only ½F."],
    ["Magnitude ½F; direction left", "The size is right, but the force from the nearer wire, W₁, is larger and pushes W₂ to the right."],
    ["Magnitude F; direction right", "This is the force from W₁ alone. W₃ also repels W₂, to the left, with ½F."],
  ],
  // --- Charged particles in electric and magnetic fields ---
  21: [
    ["Plate: bottom; kinetic energy: qV", "The direction is right, but the particle starts midway, so it crosses only half of the potential difference. qV would be the energy gained in crossing the whole gap."],
    ["Plate: top; kinetic energy: qV", "The top plate is positive, so it repels a positive charge. The particle also crosses only half the potential difference, not all of V."],
    ["Plate: top; kinetic energy: qV/2", "The energy is right, but the top plate is positive and repels a positive charge, so it moves to the bottom plate."],
  ],
  22: [
    ["0.3 m", "The separation is the gradient of the line, V/E. Rise over run is 0.20/4 = 0.05 m, not 0.3 m."],
    ["0.5 m", "This is ten times too large, a decimal slip: 0.20/4 = 0.05 m, which is 5.0 cm."],
    ["2.5 cm", "This is half the correct value. Use a full rise and run from the graph: 0.20 V over 4 N/C gives 0.05 m."],
  ],
  23: [
    ["Graph B", "E would stay constant only if V increased in step with d. Here V is fixed, so E = V/d falls as d increases."],
    ["Graph C", "This shows E increasing with d, but E = V/d decreases when the plates are moved apart at constant voltage."],
    ["Graph D", "E does decrease, but not by equal amounts: E is proportional to 1/d, which gives a curve that never reaches zero."],
  ],
  24: [
    ["zero", "Being midway does not cancel the force. Both plates push the charge the same way, and the field is uniform across the gap."],
    ["QV/(2d)", "The field strength is V/d everywhere between the plates. It is not halved at the midpoint."],
    ["2QV/d", "This uses the potential difference V over half the gap. Only V/2 is dropped across d/2, so E is still V/d."],
  ],
  25: [
    ["Direction: X → Y; strength: 25 V", "The strength is right, but the field points from high potential to low potential, so from Y (+100 V) to X (+50 V)."],
    ["Direction: X → Y; strength: 100 V", "The field points from high to low potential, Y to X, and its strength is the difference in potential divided by the distance: 50/2.0 = 25 V cm⁻¹."],
    ["Direction: Y → X; strength: 100 V", "The direction is right, but the strength is ΔV/d = 50/2.0 = 25 V cm⁻¹. Multiplying 50 by 2.0 gives 100."],
  ],
  26: [
    ["2Ve/m", "This is v², not v. Take the square root after rearranging eV = ½mv²."],
    ["√(Ve/m)", "The factor of ½ in ½mv² has been lost. Rearranging eV = ½mv² gives v² = 2Ve/m."],
    ["Ve/m", "Both the factor of 2 and the square root are missing. Start from eV = ½mv²."],
  ],
  27: [
    ["de/K", "This is upside down. From eEd = K, dividing by ed leaves E = K/(ed)."],
    ["d/(Ke)", "Check the units: this is not volts per metre. The work done is force × distance, eE × d = K."],
    ["Ke/d", "The charge should be on the bottom. K = eEd, so E is K divided by both e and d."],
  ],
  28: [
    ["Charge: positive; work done by the electric field: 1.4", "The sign is right, but this uses the full 70 V. The particle starts midway, so it moves through only 35 V."],
    ["Charge: negative; work done by the electric field: 7.0", "The work is right, but a negative charge would curve towards the higher potential, the 120 V plate."],
    ["Charge: negative; work done by the electric field: 1.4", "A negative charge would curve up to the 120 V plate, and the particle crosses only half of the 70 V difference."],
  ],
  29: [
    ["4.2 × 10⁻¹⁹ J", "This does not use the distance moved along the field. Subtract both gaps from the plate separation: 1.24 × 10⁻² m."],
    ["7.1 × 10⁻¹⁹ J", "This uses 4.1 × 10⁻³ m, the distance still left to the negative plate. The work depends on the distance moved, 1.24 × 10⁻² m."],
    ["1.1 × 10⁻¹⁸ J", "This uses 6.5 × 10⁻³ m, the gap above the entry point. The proton moves 1.24 × 10⁻² m along the field."],
  ],
  30: [
    ["9.1 × 10⁻⁶ V", "The speed has not been squared. Kinetic energy is ½mv², so use (3.2 × 10⁶)²."],
    ["58 V", "This leaves out the ½ in ½mv², so it is twice the correct voltage."],
    ["320 V", "This does not follow from the energy equation. V = mv²/(2q) gives about 29 V."],
  ],
  31: [
    ["5 excess electrons", "The number should be about 7 (1.12 × 10⁻¹⁸ C divided by 1.602 × 10⁻¹⁹ C). A drop with excess electrons would also be pulled down to the positive plate below."],
    ["5 missing electrons", "The sign is right, but qV/d = mg gives q = 1.12 × 10⁻¹⁸ C, which is 7 electron charges."],
    ["7 excess electrons", "The number is right, but excess electrons make the drop negative. It would be attracted down to the positive plate instead of being held up."],
  ],
  32: [
    ["q < mg/v", "The electric force depends on the field strength V/d, not on the drop’s speed. The plate separation d is missing."],
    ["q = dmg/V", "This is the condition for a drop that is balanced (at rest or at constant velocity). This drop is accelerating down, so the electric force is smaller."],
    ["q = qvB/E", "This comes from balancing electric and magnetic forces, but there is no magnetic field in this experiment."],
  ],
  33: [
    ["1.52 × 10⁶", "This is roughly what the full 6.00 V would give. The electron starts halfway between the plates, so it crosses only 3.00 V."],
    ["1.03 × 10⁶", "This is only the vertical part of the velocity. Combine it with the horizontal 5.00 × 10⁵ m s⁻¹, or start the energy equation from ½mu²."],
    ["5.00 × 10⁵", "The horizontal velocity stays at this value, but the field also gives the electron a vertical velocity, so its speed increases."],
  ],
  34: [
    ["An alpha particle", "An alpha particle is positive, so it is pushed down, in the direction of the field."],
    ["An electron", "An electron is pushed up, but its charge is only half that of the O⁻² ion, so the force on it is half as large."],
    ["A proton", "A proton is positive, so it is pushed down, in the direction of the field."],
  ],
  35: [
    ["Halved", "This goes the wrong way. The second particle has half the charge-to-mass ratio, so it needs a stronger field for the same acceleration."],
    ["No change", "With 2q and 4m the acceleration qV/(md) would be half as large, so the second particle would curve less."],
    ["Tripled", "Compare a = qV/(md) for each: 2/4 = ½, so V must be multiplied by 2, not 3."],
  ],
  36: [
    ["halving the vertical distance", "A shorter fall takes less time, so the range gets smaller."],
    ["halving the electric field", "Half the acceleration makes the fall take √2 times as long, so the range becomes √2 D, not 2D."],
    ["halving the mass", "Half the mass gives twice the acceleration, so the particle hits the plate sooner and the range gets smaller."],
  ],
  37: [
    ["The diameter of the oil droplets", "The diameter alone does not give the mass, and the vertical distance fallen would still be unknown."],
    ["The mass of the oil droplets and the size", "The size is not needed once the mass is known. The vertical distance fallen is, and that depends on where the droplet entered."],
    ["The strength of the electric field", "This is already known, because E = V/d and both V and d are given."],
  ],
  38: [
    ["5.78 × 10⁻¹⁶ m/s² to the right", "5.78 × 10⁻¹⁶ is the force in newtons. Divide by the proton’s mass to get the acceleration."],
    ["5.78 × 10⁻¹⁶ m/s² to the left", "This is the force in newtons, not the acceleration, and the direction is reversed."],
    ["3.45 × 10¹¹ m/s² to the left", "The size is right, but by the right-hand rule a positive charge moving up the page in a field out of the page is pushed right. An electron would be pushed left."],
  ],
  39: [
    ["The speed is increasing and the size of the force on it is increasing", "A faster electron would move in a larger circle, since r = mv/(qB). Here the radius is shrinking."],
    ["The speed is constant", "At constant speed the radius would stay constant and the path would be a circle, not a spiral."],
    ["The speed is increasing and the size of the force on it is decreasing", "The two cannot go in opposite directions: F = qvB, so in a constant field the force changes in step with the speed."],
  ],
  40: [
    ["All the particles are positively charged", "Positive particles would all bend up the page. Path II is straight and path III bends the other way."],
    ["Particle path I is positive and less massive", "The signs are right, but with the same speed and charge a less massive particle bends more. Path I bends less, so its particle is more massive."],
    ["All the particles are neutral", "Neutral particles feel no magnetic force, so all the paths would be straight. Only path II is."],
  ],
  41: [
    ["Direction of motion of the electron: Y to X; direction of the magnetic field: into", "The electron loses energy in the foil, so its radius gets smaller. Going from Y to X the radius would get larger."],
    ["Direction of motion of the electron: Y to X; direction of the magnetic field: out", "The path gets wider from Y to X, which would mean the electron had sped up in the foil. It slows down, so it goes from X to Y."],
    ["Direction of motion of the electron: X to Y; direction of the magnetic field: into", "The direction of motion is right, but a field into the page would bend an electron moving up the page to the right. This path bends left."],
  ],
  42: [
    ["Particle A: positively charged; particle B: positively charged", "B is right. A moves in the same direction as the current, so if it were positive it would be attracted to the wire, but it is pushed away."],
    ["Particle A: positively charged; particle B: negatively charged", "Both signs are reversed. Check the field: into the page above the wire and out of the page below it."],
    ["Particle A: negatively charged; particle B: negatively charged", "A is right. B moves opposite to the current, so a negative B would be attracted to the wire, but it is pushed away."],
  ],
  43: [
    ["0.2 F", "This leaves out the alpha particle’s charge, which is twice the size of the beta particle’s."],
    ["0.8 F", "There are only two factors of 2, from the charge and the field. The alpha particle’s mass does not affect the magnetic force."],
    ["4.0 F", "This has the doubled charge and doubled field, but not the velocity, which is one tenth."],
  ],
  44: [
    ["Yes; you can", "A magnetic field exerts no force on a charge moving parallel to it, so a straight path does not prove that the field is zero."],
    ["No; the field may be perpendicular", "A field perpendicular to the velocity gives the largest force, so the path would curve."],
    ["Yes; if the charge is positive", "The sign of the charge changes only the direction of the force. It does not make the force zero."],
  ],
  45: [
    ["2.356 × 10⁻¹³ N", "This does not use sin 7.5° (it uses about half of the full qvB). Only the velocity component perpendicular to the field counts."],
    ["6.172 × 10⁻¹⁴ N", "This is close but does not match qvB sin θ. Use 1.602 × 10⁻¹⁹ C, 1.5 × 10⁸ m s⁻¹ and sin 7.5° without rounding early."],
    ["1.19 × 10⁻¹⁵ N", "This is far too small. Check the powers of ten and that your calculator is in degrees."],
  ],
  46: [
    ["Circular", "A circle needs the velocity to be entirely perpendicular to the field. Here part of it is along the field, so the circle is stretched into a helix."],
    ["Parabolic", "A parabola comes from a force that is constant in direction, as in an electric field. A magnetic force changes direction as the charge turns."],
    ["Elliptical", "The perpendicular motion is a circle, not an ellipse, and the parallel motion carries it steadily along the field."],
  ],
  47: [
    ["Graph B", "This shows v decreasing as r increases, but faster electrons follow larger circles."],
    ["Graph C", "This would be right if v were proportional to a higher power of r. From qvB = mv²/r, one v cancels, leaving v proportional to r."],
    ["Graph D", "This would mean the speed levels off for large radii. Since v = (qB/m)r, the graph is a straight line."],
  ],
  48: [
    ["3.69 × 10⁻²²", "The charge has been left out. Rearranging qvB = mv²/r gives B = mv/(qr), so divide mv/r by 1.602 × 10⁻¹⁹ C."],
    ["2.35 × 10⁻¹", "This is about what you get by multiplying by the radius instead of dividing by it. Rearranging qvB = mv²/r gives B = mv/(qr)."],
    ["1.38 × 10²⁴", "This is an impossibly large field. Check the rearrangement and that the charge is on the bottom with the radius: B = mv/(qr)."],
  ],
  49: [
    ["Radius: 0.130 m; sign: positive", "The sign is right, but this uses the mass of one nucleon. The carbon-12 ion has a mass of 12.00 amu."],
    ["Radius: 0.230 m; sign: negative", "A negative ion would curve to the right here. r = mv/(qB) also gives 1.56 m, not 0.230 m."],
    ["Radius: 0.260 m; sign: positive", "The sign is right, but this is the diameter for a mass of 1 amu. Use 12.00 amu, and give the radius."],
  ],
  50: [
    ["v", "The selected speed depends on the fields: v = E/B. If E changes and B does not, the speed must change."],
    ["√2 v", "There is no square root here. Balancing qE = qvB gives v directly proportional to E."],
    ["½v", "This would be the result of doubling B. Doubling E doubles v = E/B."],
  ],
  51: [
    ["A stationary charged particle placed in an electric field", "An electric field exerts a force F = qE on a charge even when it is at rest."],
    ["A moving charged particle placed in a magnetic field", "A charge moving across a magnetic field feels a force F = qvB sin θ. It is zero only in the special case of moving parallel to the field."],
    ["A moving charged particle placed in an electric field", "The electric force F = qE does not depend on the motion, so there is always a force."],
  ],
  52: [
    ["Mass: 2.487 × 10⁻²⁸ kg; charge: 1.602", "The mass does not fit r = 131 m, and a positive charge would bend up the page, away from the detector."],
    ["Mass: 2.487 × 10⁻²⁸ kg; charge: −1.602", "The sign is right, but m/q = Br/v = 2.07 × 10⁻⁸ kg C⁻¹. These values give only 1.55 × 10⁻⁹."],
    ["Mass: 6.644 × 10⁻²⁷ kg; charge: 3.204", "The sizes fit, but a positive charge moving left in a field out of the page would bend up the page, not down to the detector."],
  ],
  53: [
    ["Electrical field: parabolic path; magnetic field: straight line", "The electric part is right. A charge follows a straight line in a magnetic field only if it moves parallel to the field, not perpendicular to it."],
    ["Electrical field: circular path", "These are swapped. The electric force is constant in direction, giving a parabola; the magnetic force is always perpendicular to the velocity, giving a circle."],
    ["Electrical field: straight line", "The magnetic part is right. A charge moving across an electric field is pushed sideways, so it follows a parabola."],
  ],
  54: [
    ["πm/(qB)", "This is the time for half a revolution. A full period is 2πm/(qB)."],
    ["m/(qB)", "This leaves out the circumference. T = 2πr/v brings in the factor of 2π."],
    ["m/(2πqB)", "The 2π is on the wrong side. T = 2πr/v, with r/v = m/(qB)."],
  ],
  55: [
    ["Decrease B", "This weakens the downward magnetic force, so the electric force wins and the electron bends up."],
    ["Decrease v", "A slower electron feels a smaller magnetic force, qvB, so it bends up towards the positive plate."],
    ["Decrease d", "Moving the plates closer makes the field E = V/d stronger, so the electron bends up towards the positive plate."],
  ],
  56: [
    ["0.154 m", "The digits are right but the power of ten is not. Recheck the exponents in mv/(qB)."],
    ["5.93 m", "This does not fit r = mv/(qB). Check that B and q are both on the bottom."],
    ["5.93 × 10⁷", "This is an impossible size for the circle. r = mv/(qB) gives a radius of about 15 micrometres."],
  ],
  57: [
    ["5.75", "This does not fit Φ = BA cos θ. Use θ = 35°, the angle between the field and the normal to the coil."],
    ["2.00", "This is BA, the flux when the coil is perpendicular to the field. The coil is tilted, so the flux is smaller."],
    ["4.00", "This leaves out the field strength and the tilt. Multiply the area by 0.50 T and by cos 35°."],
  ],
  58: [
    ["−1/2 BA", "This is the final flux, BA cos 120°. The change is final minus initial, and the initial flux is BA."],
    ["1/2 BA", "The flux ends up negative because the ring turns past 90°, so the change is negative and larger than BA."],
    ["2/3 BA", "Flux follows the cosine of the angle, not the fraction of a turn. Use BA cos 120° − BA."],
  ],
  59: [
    ["equal in L and N.", "These loops have the same area, but L is in a stronger field, shown by its closer field lines."],
    ["greatest in M", "This is the wrong way round for M: it has the weakest field and the smallest area, so its change is the least."],
    ["greater in M", "L has both a stronger field and a larger area than M, so L’s change is greater."],
  ],
  60: [
    ["0.059", "This uses cos 60°. The 60° is measured from the plane of the loop; the normal is at 30° to the field."],
    ["0.117", "This is BA, which is right only if the field is perpendicular to the loop. The loop is tilted, so multiply by cos 30°."],
    ["0.78", "This multiplies B by the side length instead of the area. The area is 0.15² m²."],
  ],
  61: [
    ["3.6 × 10⁻⁵", "This is half the correct value. The area is 0.04 × 0.06, with no factor of ½."],
    ["3.6 × 10⁻¹", "The power of ten is wrong. The area is only 2.4 × 10⁻³ m², so the flux must be tiny."],
    ["7.2 × 10⁻¹", "The digits are right but the power of ten is not. 0.03 × 0.04 × 0.06 is 7.2 × 10⁻⁵."],
  ],
  62: [
    ["There is no", "The area of the loop is changing, so the flux changes and a current is induced."],
    ["Anti-clockwise", "This current would add to the increasing outward flux. By Lenz’s law it must oppose the increase."],
    ["Vertically", "This describes only the current in the bar. The question asks about the direction around the external circuit."],
  ],
  63: [
    ["Direction: up the page; reason: the motor", "The direction is right, but the motor effect gives the force on a current. The direction is fixed by energy conservation (Lenz’s law)."],
    ["Direction: down", "A current down the page would be pushed the same way as the motion, speeding the conductor up and creating energy."],
    ["Direction: no current", "The circuit is complete: the conductor’s ends are joined through the ammeter."],
  ],
  64: [
    ["62 mA", "This does not fit I = Blv/R with l = 0.30 m. Recheck the substitution."],
    ["91 mA", "This uses the full 40 cm of the rod. Only the 30 cm between the rails is part of the circuit."],
    ["186 mA", "This is much too large. The emf is only 0.33 × 0.30 × 6.2 = 0.61 V, shared across 9.0 Ω."],
  ],
  65: [
    ["A clockwise", "A current is induced only if the flux changes. Here the loop stays inside a uniform field, so it does not."],
    ["An anticlockwise", "A current is induced only if the flux changes. Here the loop stays inside a uniform field, so it does not."],
    ["The coil experiences", "Moving is not enough. The field strength, the area and the angle all stay the same, so the flux does too."],
  ],
  66: [
    ["Graph A", "The flux increases and then decreases, so the current must reverse. Here both humps are in the same direction."],
    ["Graph B", "This shows no reversal, but the current changes direction as the magnet goes from approaching to leaving."],
    ["Graph D", "The current depends on how fast the flux changes. It is small when the magnet is far away, not constant."],
  ],
  67: [
    ["0.10", "This is half the answer. The flux falls from BA to zero, so the change is the whole of BA."],
    ["0.02", "This is ten times too small. Check the area: the radius is 0.0925 m."],
    ["1.50", "This is just the field strength. Find BA, then divide by 0.20 s."],
  ],
  68: [
    ["Largest emf: P; smallest non-zero emf: R", "This reads the height of the graph. The emf depends on its gradient, which is zero at P and R."],
    ["Largest emf: P; smallest non-zero emf: T", "This reads the height of the graph. The emf depends on its gradient, which is zero at P and T."],
    ["Largest emf: S", "This swaps Q and S. The graph is steeper at Q, so the emf is larger there."],
  ],
  69: [
    ["Graph A", "This copies B itself. The emf depends on the gradient of B, which is constant along each straight section."],
    ["Graph B", "This is B upside down. The emf depends on the gradient of B, not on its value."],
    ["Graph C", "A smooth curve would need the gradient to change smoothly. B is made of straight lines, so the gradient jumps."],
  ],
  70: [
    ["Graph A", "A steady emf needs flux that changes at a steady rate. Here the field, area and angle stay the same."],
    ["Graph B", "This looks like the ring’s velocity. Moving through a uniform field does not change the flux."],
    ["Graph D", "This looks like the ring’s height. The flux does not depend on the height, because the field is uniform."],
  ],
  71: [
    ["I and III", "In III the loop moves parallel to the wire, so its distance from the wire and its flux stay the same."],
    ["II and III", "In III the flux stays constant, and I is missing: moving away from the wire weakens the field through the loop."],
    ["I, II and III", "III should not be here. Moving parallel to the wire does not change the flux."],
  ],
  72: [
    ["Double r and halve", "The area is unchanged, so the emf is unchanged."],
    ["Increase both", "The area becomes 1.5² = 2.25 times larger, which is less than the 2.8 times from a horizontal field and double l."],
    ["Rotate the magnetic field to vertical", "A vertical field is parallel to the axis, so no flux passes through the coil and the reading is zero."],
  ],
  73: [
    ["S", "The flux changes by BA in 2.0 s, giving BA/2. In U the area becomes four times larger, giving 3BA/2."],
    ["T", "The flux changes by BA over a longer time, 4.0 s, so this is the smallest emf."],
    ["V", "The flux changes by 2BA in 2.0 s, giving BA. In U the change is 3BA."],
  ],
  74: [
    ["+0.03", "This is a value of flux, not emf. Divide the change in flux by the time taken."],
    ["−0.03", "This is a value of flux, not emf. Divide the change in flux by the time taken."],
    ["+3 V", "The size is right. The flux increases, so the minus sign in ε = −ΔΦ/Δt makes the emf negative."],
  ],
  75: [
    ["Moving up", "The force on the electrons is perpendicular to the field, so it cannot be along the field lines."],
    ["Moving down", "The force on the electrons is perpendicular to the field, so it cannot be along the field lines."],
    ["Moving out", "This is the direction of the force on positive charges. Electrons are pushed the opposite way."],
  ],
  76: [
    ["A = B, because the strength", "The magnet’s strength is the same, but the emf also depends on speed, and the magnet is falling faster as it leaves."],
    ["A = B, because the area", "The area is the same, but the emf also depends on speed, and the magnet is falling faster as it leaves."],
    ["A > B", "The graph shows that the trough is deeper than the peak is high, and heating of the coil is not the cause."],
  ],
  77: [
    ["3.2 × 10⁻² V", "The digits are right but the power of ten is not. Check that 40.0 cm² is 40.0 × 10⁻⁴ m²."],
    ["1.6 × 10⁻³ V", "This is the current in amperes: it divides the emf by the 2.0 Ω resistance."],
    ["1.6 × 10⁻² V", "This divides by the resistance, which is not needed for the emf, and also has the wrong power of ten."],
  ],
  78: [
    ["alternating", "The current in the wire falls steadily in one direction, so the induced current does not alternate."],
    ["anticlockwise", "This would oppose the field that is already there. The flux is decreasing, so the induced current must add to it."],
    ["zero", "The current in the wire is changing, so the flux through the loop changes and a current is induced."],
  ],
  79: [
    ["Graph B", "The flux rises and falls at the same rate, so the size of the emf is the same before and after t₁."],
    ["Graph C", "On a straight section of the flux graph the gradient is constant, so the emf should be a horizontal line."],
    ["Graph D", "This copies the flux graph. The emf depends on its gradient."],
  ],
  80: [
    ["0.17", "This uses sin 25°. The angle is measured from the vertical, so the vertical part of the field is B cos 25°."],
    ["0.40", "This uses the whole field. Only its vertical part is cut by the wings."],
    ["0.44", "This divides by cos 25° instead of multiplying. The angle can only make the emf smaller."],
  ],
  81: [
    ["Position A: anticlockwise; Position B: anticlockwise", "The flux increases at A but decreases at B, so the two currents must be in opposite directions."],
    ["Position A: clockwise; Position B: clockwise", "The flux increases at A but decreases at B, so the two currents must be in opposite directions."],
    ["Position A: clockwise; Position B: anticlockwise", "This is reversed. At A the flux into the page increases, so the induced field must be out of the page."],
  ],
  82: [
    ["Doubling", "The flux changes by BA in 10 s. Rotating the loop changes it by more in the same time."],
    ["Halving", "The flux changes by only ½BA in 10 s, the smallest change here."],
    ["Reducing", "The flux changes by BA in 10 s. Rotating the loop changes it by more in the same time."],
  ],
  83: [
    ["Diagram B", "This field pushes positive charges down the page, to X."],
    ["Diagram C", "The motion is parallel to this field, so there is no force on the charges."],
    ["Diagram D", "The motion is directly along the field line, so there is no force on the charges."],
  ],
  84: [
    ["0.435", "This uses cos 30°. The 30° is from the plane of the coil, so use the angle from the normal, 60°."],
    ["0.870", "This uses the wrong angle and is also twice too large. ε = NA(ΔB/Δt) cos 60°."],
    ["1.53", "This is larger than the greatest possible value, NA(ΔB/Δt) = 0.50 V."],
  ],
  85: [
    ["1.13", "This is upside down. B = ε/(lv), not lv/ε."],
    ["45 T", "This is lv. Divide the emf by it."],
    ["1800", "This multiplies ε, l and v together. Rearrange ε = Blv to B = ε/(lv)."],
  ],
  86: [
    ["Front", "The force on the charges is perpendicular to the motion, so it cannot be along the length of the plane."],
    ["Back", "The force on the charges is perpendicular to the motion, so it cannot be along the length of the plane."],
    ["Wing tip pointing out", "This is where electrons gather. Positive charges are pushed into the page."],
  ],
  87: [
    ["X is the north pole, the coil is stationary and the bar magnet is moved to the left", "An approaching north pole would be repelled, so the coil’s right end would be a north pole. Here it is a south pole."],
    ["X is the south pole, the coil is moved to the left", "The coil’s right end is a south pole. A south pole moving apart from it would be attracted, needing a north pole there."],
    ["X is the south pole and", "If they moved apart, the coil’s right end would have to attract X, so it would be a north pole. Here it is a south pole."],
  ],
  88: [
    ["Clockwise.", "The current must reverse, because the flux increases as the coil enters and decreases as it leaves."],
    ["Anti-clockwise.", "The current must reverse, because the flux increases as the coil enters and decreases as it leaves."],
    ["Clockwise then", "This is the wrong order. On entry the flux into the page increases, so the induced field is out of the page: anti-clockwise."],
  ],
  89: [
    ["Graph A", "This shows an emf from 0 to 2 s, but the field is constant then, so the emf is zero."],
    ["Graph B", "The field changes faster from 2 to 4 s than from 4 to 6 s, so the first emf should be the larger one."],
    ["Graph C", "This shows an emf from 0 to 2 s and after 6 s, when the field is constant and the emf is zero."],
  ],
  90: [
    ["Diagram A", "A current does flow here, but fewer coils in the same length give a weaker opposing field than in B."],
    ["Diagram C", "The ends are not joined, so no current flows around the solenoid and there is no opposing field."],
    ["Diagram D", "The larger number of coils does not help, because the ends are not joined and no current flows."],
  ],
  91: [
    ["a steady", "A steady current makes a constant flux, so nothing is induced and the microammeter reads zero."],
    ["the current was being increased", "A current is induced here, but the increase was slow, so the flux changed slowly and the reading was small."],
    ["the current in X was zero", "With no current and no change of flux, nothing is induced."],
  ],
  92: [
    ["Graph A", "The currents would peak together, but when loop 1 peaks its current is momentarily not changing, so loop 2’s is zero."],
    ["Graph B", "The current in loop 1 is always changing, so a current is induced in loop 2."],
    ["Graph D", "This is loop 1 upside down. The induced current depends on the rate of change of loop 1’s current, not on its size."],
  ],
  93: [
    ["Current direction through coil: X to Y; magnetic force on solenoid: downwards", "The current is right, but by Lenz’s law the force must oppose the downward motion."],
    ["Current direction through coil: Y to X; magnetic force on solenoid: upwards", "The force is right, but this current would make the lower end a south pole, which would be attracted."],
    ["Current direction through coil: Y to X; magnetic force on solenoid: downwards", "Both are reversed. By Lenz’s law the solenoid is repelled upwards, so its lower end must be a north pole."],
  ],
  94: [
    ["Input: 5.00 A, 23.0 V; output: 2.00", "The output power would be 184 W, more than the 115 W going in."],
    ["Input: 10.0 A, 46.0 V; output: 5.00", "The voltage is right, but the output power would be 920 W, more than the 460 W going in."],
    ["Input: 10.0 A, 46.0 V; output: 2.50", "The voltage should be multiplied by 4, to 184 V."],
  ],
  95: [
    ["Current in primary: 0.29 A; current in secondary: 0.29", "The currents are equal only if the numbers of turns are equal. The voltage falls 30 times, so the current rises 30 times."],
    ["Current in primary: 8.8 A; current in secondary: 0.29", "These are swapped. A step-down transformer has the larger current in its secondary."],
    ["Current in primary: 8.8 A; current in secondary: 8.8", "The primary current is P/V = 35/120, which is much less than 8.8 A."],
  ],
  96: [
    ["29 A", "This is the ideal value, 28.8 A, rounded up. A real transformer gives less than the ideal."],
    ["30 A", "This would mean more power out than in, which is impossible."],
    ["31 A", "This would mean more power out than in, which is impossible."],
  ],
  97: [
    ["Primary current: 160 mA; secondary voltage: 6.0", "This multiplies by the efficiency. The input power is larger than the output power, so divide 48 W by 0.80."],
    ["Primary current: 250 mA; secondary voltage: 9600", "The turns ratio is upside down. The secondary has fewer turns, so its voltage is lower than 240 V."],
    ["Primary current: 160 mA; secondary voltage: 9600", "Both parts are wrong: the turns ratio is upside down and the efficiency was multiplied instead of divided."],
  ],
  98: [
    ["Number of turns: 500; current: 0.1", "The voltage ratio is 20, so the primary needs 20 × 50 = 1000 turns."],
    ["Number of turns: 500; current: 0.2", "The voltage ratio is 20, not 10, so both values are out by a factor of 2."],
    ["Number of turns: 1000; current: 0.2", "The turns are right, but the current is 2.0/20 = 0.1 A."],
  ],
  99: [
    ["1", "The turns ratio is upside down. The secondary voltage is higher, so it has more turns than the primary."],
    ["20", "This is the voltage ratio. Multiply it by the 20 turns on the primary."],
    ["200", "This is half the correct value. The voltage goes up 20 times, so the turns do too: 20 × 20."],
  ],
  100: [
    ["Change made to both transformers: increase frequency", "For a transformer, V_s = V_p × N_s/N_p. The frequency does not appear, so the output voltage does not change."],
    ["Change made to both transformers: input voltage decreased", "A smaller input gives a smaller output in both, because each turns ratio is fixed."],
    ["Change made to both transformers: input voltage increased; result: output voltage on X will", "Y is a step-down transformer, but its output is still a fixed fraction of its input, so it increases too."],
  ],
  101: [
    ["By having lower resistance", "Low resistance alone does not explain it. Energy conservation needs the product VI to stay within the input power."],
    ["By having thicker", "Thicker wires reduce heating, but they do not allow a larger current without a lower voltage."],
    ["By having no heat", "Even with no losses, the current can be larger only if the voltage is lower, because VI is conserved."],
  ],
  102: [
    ["20%", "This is the fraction lost, not the efficiency."],
    ["50%", "This is the ratio of the currents, 0.25/0.50. Efficiency compares powers."],
    ["100%", "The input power is 50 W but the output power is only 40 W."],
  ],
  103: [
    ["0.10 A", "This is the current for one lamp and an ideal transformer. There are four lamps."],
    ["0.20 A", "This would supply only 48 W. The four lamps need 96 W."],
    ["0.40 A", "This is the ideal value. A transformer that wastes energy must draw more current."],
  ],
  104: [
    ["Diagram A", "This ratio, 5 : 4, would give 32 V."],
    ["Diagram B", "This ratio, 50 : 12, would give 9.6 V, which is close but not 8 V."],
    ["Diagram D", "This ratio, 10 : 1, would give 4 V."],
  ],
  105: [
    ["DC voltage is too", "Safety is not the reason. With steady DC a transformer has no output, because its flux does not change."],
    ["AC voltage is easier", "How the electricity is generated does not explain why a transformer needs a changing current."],
    ["AC voltage is more", "It is not a matter of efficiency: steady DC induces nothing at all in the secondary."],
  ],
  106: [
    ["Frequency: (N_s/N_p)f", "The turns ratio changes the voltage, not the frequency, and the voltage ratio here is upside down."],
    ["Frequency: f; voltage: (N_p", "The frequency is right, but the voltage ratio is upside down: more secondary turns give a higher voltage."],
    ["Frequency: (N_p/N_s)f", "The voltage is right, but a transformer does not change the frequency."],
  ],
  107: [
    ["Step-up transformer: input P, output > P", "No transformer can give out more power than it takes in. A step-up transformer raises voltage, not power."],
    ["Step-up transformer: input P, output P;", "This describes ideal transformers. Real ones lose some energy as heat."],
    ["Step-up transformer: input P, output < P; step-down transformer: input P, output P", "Step-down transformers also lose energy as heat, so their output is less than P too."],
  ],
  108: [
    ["To make", "The laminations are there to limit eddy currents, not to save weight."],
    ["To transfer", "This is the job of the iron core as a whole. It would do this without laminations."],
    ["To prevent", "Laminations make eddy currents much smaller, but they do not stop them completely."],
  ],
  109: [
    ["increases the size of eddy currents to generate", "Eddy currents waste energy as heat. They do not generate useful electricity."],
    ["reduces the size of eddy currents to increase", "Smaller eddy currents mean less heat, not more."],
    ["increases the size of eddy currents to provide", "Laminations reduce eddy currents, which only waste energy."],
  ],
  110: [
    ["The dotted", "The dotted line shows the path of the magnetic flux around the core."],
    ["The soft", "The core links the coils magnetically. There is no electrical connection between them."],
    ["The transformer will", "Constant DC makes a constant flux, so nothing would be induced in the secondary."],
  ],
  111: [
    ["To reduce", "An iron core adds some heating, because eddy currents form in it."],
    ["To separate", "The core does the opposite: it links the two coils with the same flux."],
    ["To limit", "Laminating the core limits eddy currents. The iron itself is there to guide the flux."],
  ],
  112: [
    ["greater resistance", "Resistance depends on the wire, not on how much flux passes through the coil."],
    ["a lower primary", "The primary voltage is set by the supply."],
    ["more eddy", "Flux that misses the secondary lowers its voltage. It does not make larger eddy currents in the core."],
  ],
  113: [
    ["Transformers allow the high", "Stepping down does happen, but the main advantage is efficient transmission at high voltage and low current."],
    ["Transformers allow voltages to be stepped up so that larger", "For the same power, a higher voltage gives a smaller current, not a larger one."],
    ["Transformers allow the low", "Transmission voltages are far too high to use directly. The reason for stepping up is to reduce losses."],
  ],
  114: [
    ["Diagram A", "This is a step-up transformer, and its laminations run across the path of the flux."],
    ["Diagram B", "The step-down arrangement is right, but the laminations run across the flux in the vertical parts of the core."],
    ["Diagram C", "The laminations are right, but this is a step-up transformer. A substation for homes steps the voltage down."],
  ],
  115: [
    ["Transformer X: step up; transformer Y: step up", "The very high transmission voltage must be stepped down near the users, so Y is a step-down transformer."],
    ["Transformer X: step down; transformer Y: step down", "The voltage must be raised before transmission to keep the current small, so X is a step-up transformer."],
    ["Transformer X: step down; transformer Y: step up", "This is reversed. It would give a low voltage and a large current in the lines, wasting energy."],
  ],
  116: [
    ["1 –", "The transformer shown has fewer turns on its secondary, so it is a step-down transformer. Location 1 needs a step-up one."],
    ["2 and 3", "A transformer that steps the voltage down is not used so that high-voltage appliances can run."],
    ["3 and 4", "The supply is already 240 V when it reaches the house, so no transformer is needed at location 3."],
  ],
  117: [
    ["high voltages can", "This is true of transformers, but it is not why high voltages are used in the lines."],
    ["larger", "For the same power, a higher voltage means a smaller current."],
    ["transformers have", "This helps, but the reason for the high voltage is the smaller I²R loss in the lines."],
  ],
  118: [
    ["half the", "The current halves, but the loss depends on the current squared, so it falls to a quarter."],
    ["a doubling", "For the same power, doubling the voltage halves the current."],
    ["more heat", "The current is smaller, so less heat is made."],
  ],
  119: [
    ["The magnetic field must", "A weaker field makes the forces smaller. The problem is that the forces act through the axis, so they give no torque."],
    ["The magnitude", "A larger current gives larger forces, but they still act through the axis, so there is still no torque."],
    ["The direction", "Reversing the current reverses the forces, but they still act through the axis, so there is still no torque."],
  ],
  120: [
    ["A rotating", "A rotating magnetic field is used in an AC induction motor. A DC motor’s magnets are fixed."],
    ["An alternating", "A DC motor runs on direct current. The split ring does the reversing inside the coil."],
    ["A slip-ring", "Slip rings never reverse the connection, so with DC the torque would change direction every half turn."],
  ],
  121: [
    ["The forces vary as a sine", "It is the torque that varies with the angle. The sides stay at right angles to the field, so F = BIl is constant."],
    ["The forces vary as a cos", "It is the torque that varies with the angle. The sides stay at right angles to the field, so F = BIl is constant."],
    ["The forces initially", "B, I and l do not change as the coil turns, so there is no reason for the force to increase."],
  ],
  122: [
    ["provide the", "The coil turns on its axle. The commutator’s job is electrical."],
    ["close the", "The commutator does carry current, but its special role is to reverse that current every half turn."],
    ["keep the", "If the current in the coil never reversed, the torque would change direction every half turn."],
  ],
  123: [
    ["Diagram A", "This has the same field and current as B but only one turn, so half the torque."],
    ["Diagram C", "The field is at right angles to the plane of the coil, so the forces only stretch the coil and there is no torque."],
    ["Diagram D", "The closer lines show a slightly stronger field than in A, but doubling the turns, as in B, has a bigger effect."],
  ],
  124: [
    ["Graph B", "The flux does change sign, because the field passes through the coil’s other face in the second half of the turn. It also starts at zero."],
    ["Graph C", "This would be right if the coil started at right angles to the field. Here the flux starts at zero."],
    ["Graph D", "This starts at zero but never goes negative. The field passes through the other face of the coil in the second half of the turn."],
  ],
  125: [
    ["0.5", "This uses sin 60°. The 60° is between the plane of the coil and the field, so use cos 60°."],
    ["30 N m", "This is a hundred times too big. Convert the sides to metres first: 0.10 m × 0.10 m = 0.01 m²."],
    ["50 N m", "This is a hundred times too big (check the area in m²) and also uses sin 60° instead of cos 60°."],
  ],
  126: [
    ["reversing", "This reverses the direction of the torque but not its size."],
    ["decreasing the area", "τ = nIAB sin θ, so a smaller area gives a smaller torque."],
    ["decreasing the strength", "τ = nIAB sin θ, so a weaker field gives a smaller torque."],
  ],
  127: [
    ["4.2 × 10⁻⁵", "This uses sin 30°. The 30° is between the plane of the coil and the field, so its normal is at 60°."],
    ["1.4", "This is about the torque on a single loop. Multiply by the five loops."],
    ["4.2 × 10⁻⁴", "This has the wrong angle and is also ten times too big. Check the powers of ten."],
  ],
  128: [
    ["The magnitude", "AB stays at right angles to the field, so the force on it, BIl, does not change in size."],
    ["The voltage", "The supply to a DC motor is steady. The torque would vary even with a perfectly constant current."],
    ["The strength", "Permanent magnets give a constant field."],
  ],
  129: [
    ["120.0", "This leaves the side length as 4.0 cm. Convert it to 0.040 m."],
    ["60.0", "This has the length in centimetres and also uses the 30° angle, which does not affect QS."],
    ["0.6 N", "This multiplies by sin 30°. QS is vertical and the field is horizontal, so they are at 90°."],
  ],
  130: [
    ["There is a force on WZ out of the page and a force on XY into", "Both directions are reversed. Check the right-hand rule: in XY the current flows right and the field is up, so the force is out of the page."],
    ["There is a force on WZ out of the page and a force on XY out", "The currents in WZ and XY are in opposite directions, so the forces must be too."],
    ["There is a force on WZ into the page and a force on XY into", "The currents in WZ and XY are in opposite directions, so the forces must be too."],
  ],
  131: [
    ["Graphs A", "The commutator reverses the current in AB every half turn, so the force changes direction. In a uniform field the torque also varies with angle."],
    ["Graphs C", "The size of the force on AB is constant, because AB is always at right angles to the field. It is the torque that varies."],
    ["Graphs D", "The force is right, but the commutator keeps the torque in one direction, so it never goes negative."],
  ],
  132: [
    ["A split ring", "This keeps the torque in one direction, but in a uniform field its size still changes with angle."],
    ["A load", "A load changes the motor’s speed. It does not make the torque depend only on the current."],
    ["A constant", "The area is already constant. The torque still varies with the angle of the coil unless the field is radial."],
  ],
  133: [
    ["It will be less", "Motor 2’s larger number of turns and larger area more than make up for its smaller current and field."],
    ["It will be equal", "Compare nIAB for each motor, with the area proportional to the diameter squared. The values are not equal."],
    ["It will be 1.2", "This uses the diameter instead of the area. For similar armatures, doubling the diameter makes the area four times larger."],
  ],
  134: [
    ["0.11", "This is far too small. Check that the area is 0.23² m² and that all 8 turns are included."],
    ["0.87", "This uses sin 30°. The 30° is between the plane of the coil and the field, so use cos 30°."],
    ["1.7", "This is nIAB, the maximum torque. Multiply by cos 30°."],
  ],
  135: [
    ["It initially", "F = BIl, and none of B, I or l changes as the coil turns, so the force does not increase."],
    ["It decreases", "The torque falls to zero at the vertical position, but the force on the wire does not."],
    ["It increases", "The force is already at its maximum, because the wire is at right angles to the field."],
  ],
  136: [
    ["A", "This is the longest loop, but its area is only 0.20L². B’s is 0.25L²."],
    ["C", "The area is only 0.15L², the smallest of the four."],
    ["D", "The area is only 0.16L². B’s is 0.25L²."],
  ],
  137: [
    ["2.8", "This uses sin 50°. The horizontal distance from the pivot to the mass is 0.15 cos 50°."],
    ["3.7", "This uses the full 0.15 m. Only the horizontal distance, 0.15 cos 50°, counts."],
    ["4.7", "This uses the whole width, 0.30 m. The mass is only half the width, 0.15 m, from the pivot."],
  ],
  138: [
    ["0.20", "This includes only one turn. The coil has 15."],
    ["2.01", "This is close to the value from sin 35°. The 35° is between the plane of the coil and the field, so use cos 35°."],
    ["4.73", "This is larger than the maximum torque, nIAB = 3.66 N m, so it is not possible."],
  ],
  139: [
    ["It prevents", "At the start the motor is not turning, so there is no back emf to stop it."],
    ["It increases the power", "Back emf opposes the supply, so it does not add power."],
    ["It increases the current", "Back emf opposes the supply, so it reduces the net voltage and the current."],
  ],
  140: [
    ["Torque", "The current falls as the back emf rises, so the torque falls too."],
    ["Current", "The net voltage falls as the back emf rises, so the current falls."],
    ["Resistance", "The coil’s resistance does not depend on how fast it turns."],
  ],
  141: [
    ["The motor produces the most", "The torque is greatest at 0 rpm, when there is no back emf and the current is largest."],
    ["The motor will rotate", "At 2000 rpm there is no net voltage, so nothing can make the motor go faster."],
    ["The motor only", "The motor gives a torque only below 2000 rpm, where the supply is greater than the back emf."],
  ],
  142: [
    ["Resistance", "The resistance is almost constant, and the current is falling, not rising."],
    ["Overall", "The back emf opposes the supply, so the net voltage falls as the motor speeds up."],
    ["Back emf causes", "The supply emf does not change. It is the net voltage that falls."],
  ],
  143: [
    ["The back emf eventually", "If they were equal there would be no current and no torque to overcome friction. In a real motor the back emf stays a little below the supply."],
    ["The supply emf", "The supply emf stays constant. Only the back emf changes with speed."],
    ["The starting", "A starting resistance limits the current at the start. It does not set the top speed."],
  ],
  144: [
    ["Graph A", "The spike shows a motor being switched on. This motor is already running at constant speed at the start."],
    ["Graph B", "The current in a DC motor does not swing between negative and positive as the load changes."],
    ["Graph D", "The current starts small but positive. It does not flow backwards before the load is added."],
  ],
  145: [
    ["current", "The coils could carry more current. It is the back emf that keeps the current small at high speed."],
    ["area", "The area affects the torque and the back emf, but it is the back emf that limits the speed."],
    ["resistance", "The resistance affects the size of the current, but the speed stops rising because of the back emf."],
  ],
  146: [
    ["Current in coils: increases; back emf: increases", "Back emf depends on speed, so it falls when the beaters slow down."],
    ["Current in coils: decreases; back emf: increases", "Both are reversed. A slower motor has a smaller back emf, and so a larger current."],
    ["Current in coils: decreases; back emf: decreases", "The back emf does fall, but this makes the net voltage larger, so the current increases."],
  ],
  147: [
    ["Ensure", "The brushes are held on by springs. A resistor does not affect the contact."],
    ["Decrease", "The load is the job the motor does. A resistor does not change it."],
    ["Smooth", "Extra coils or curved magnets smooth the torque. A series resistor does not."],
  ],
  148: [
    ["slow down until it is stopped", "It slows only until the back emf no longer exceeds the supply. The supply then keeps it turning."],
    ["begin to speed", "The back emf is greater than the supply here, so the torque opposes the rotation."],
    ["remain", "It can stay at a constant speed only where the back emf and the supply are about equal, which is slower than X."],
  ],
  149: [
    ["Speed of rotation (RPM): increased; back EMF: increased", "A load slows a motor. A larger back emf would also give a smaller current, not a larger one."],
    ["Speed of rotation (RPM): decreased; back EMF: increased", "Back emf is proportional to speed, so it cannot increase when the motor slows."],
    ["Speed of rotation (RPM): increased; back EMF: decreased", "Back emf is proportional to speed, so the two must change in the same direction."],
  ],
  150: [
    ["Display B", "The height doubles correctly, but turning twice as fast also doubles the number of humps in the same time."],
    ["Display C", "A split-ring commutator gives an output that is always positive. A sine wave needs slip rings."],
    ["Display D", "A split-ring commutator gives an output that is always positive, and a faster coil gives a higher peak, not a lower one."],
  ],
  151: [
    ["There is no", "The motor works because currents are induced in the rotor."],
    ["Induction motors", "The rotor’s currents are induced, so it needs no slip rings or brushes."],
    ["The rotor rotates", "The rotor is dragged along by the field, so it can never go faster than it."],
  ],
  152: [
    ["Type of generator: AC; induced emf at position shown: minimum", "The flux is zero here, but it is changing at its fastest, so the emf is at its maximum."],
    ["Type of generator: DC; induced emf at position shown: maximum", "A DC generator has a split ring. This one has two slip rings."],
    ["Type of generator: DC; induced emf at position shown: minimum", "Slip rings mean AC, and the flux is changing at its fastest in this position, so the emf is a maximum."],
  ],
  153: [
    ["DC motor", "There is no battery. The handle supplies the energy, so it is a generator."],
    ["DC generator", "A DC generator has a split-ring commutator. This device has two slip rings."],
    ["AC induction", "An induction motor has no handle, brushes or slip rings."],
  ],
  154: [
    ["Reducing", "ε = −NΔΦ/Δt, so fewer turns give a smaller voltage."],
    ["Using", "This changes the output from DC to AC. It does not make the peak voltage larger."],
    ["Wrapping", "Aluminium is not magnetic, so it does not strengthen the field. A soft iron core would."],
  ],
  155: [
    ["2, 3, 1, 4, 5", "The squirrel cage cannot make a magnetic field (4) until currents have been induced in it (5)."],
    ["3, 2, 5, 4, 1", "The rotating field (3) exists only after AC is supplied to the stator (2)."],
    ["2, 3, 5, 1, 4", "The emf (5) is caused by the change of flux (1), so 1 must come first."],
  ],
  156: [
    ["Graph A", "This is the original output. Halving the speed changes both the peak and the frequency."],
    ["Graph B", "The frequency is halved correctly, but the flux also changes half as fast, so the peak voltage halves too."],
    ["Graph C", "The peak is halved correctly, but the coil takes twice as long for each turn, so there is only one cycle in 0.1 s."],
  ],
  157: [
    ["Graph A", "This shows only one revolution. The coil makes two."],
    ["Graph B", "The coil starts turning at once, so there is a current in the first second."],
    ["Graph D", "The second turn is the same as the first, so its peak is the same."],
  ],
  158: [
    ["Current flows in the direction B to A", "AB is moving up in a field that points right, so by the right-hand rule the current in it flows from A to B."],
    ["The commutators", "The current in the coil itself alternates. The commutator makes only the output direct."],
    ["The voltage", "The commutator swaps the connections every half turn, so each brush keeps the same polarity."],
  ],
  159: [
    ["It is decreased", "A higher frequency makes the stator’s field rotate faster, not slower."],
    ["It remains", "The speed of the rotating field depends on the frequency, and the rotor follows the field."],
    ["It is increased in", "The direction depends on the order of the phases, not on the frequency."],
  ],
  160: [
    ["f = 100 Hz; B = 0.50 T", "This doubles both the frequency and the turns, so there would be twice as many cycles and four times the peak."],
    ["f = 100 Hz; B = 1.00 T", "The peak would be right, but the frequency is doubled, and Diagram A shows the same number of cycles as before."],
    ["f = 50 Hz; B = 0.50 T; N = 400", "Four times the turns would give four times the peak. Diagram A shows only twice."],
  ],
  161: [
    ["It ensures the force on the section AB is always up", "The force on AB opposes its motion, so it changes direction as AB moves up and then down."],
    ["It ensures the force on the section AB is always down", "The force on AB opposes its motion, so it changes direction as AB moves up and then down."],
    ["It ensures that alternating", "Slip rings would do this. A split ring makes the output direct current."],
  ],
  162: [
    ["A straight-line", "The rate of change of flux varies as the coil turns, so the emf cannot be constant."],
    ["A full-wave", "This is the output of a generator with a split-ring commutator."],
    ["A square-wave", "The flux changes smoothly as the coil turns, so the emf is a smooth curve and has both signs."],
  ],
  163: [
    ["The stator is the rotating", "The stator is the stationary part. The rotor rotates."],
    ["The rotor is a stationary", "The rotor turns, and current is induced in the rotor, not in the stator."],
    ["The commutator", "An AC induction motor has no commutator. The currents in its rotor are induced."],
  ],
  164: [
    ["Graph B", "This copies the flux graph. The emf depends on the gradient of the flux."],
    ["Graph C", "The shape is right but the sign is wrong. The flux is increasing at first, so ε = −ΔΦ/Δt is negative."],
    ["Graph D", "This is the flux graph upside down. The emf must be zero at the start, where the flux graph is flat."],
  ],
  165: [
    ["Diagram A", "At this angle only part of the field passes through the coil, so the flux is not at its largest size."],
    ["Diagram C", "The coil lies along the field, so the flux is zero. The graph does not start at zero."],
    ["Diagram D", "At this angle only part of the field passes through the coil, so the flux is not at its largest size."],
  ],
  166: [
    ["0.025", "This is 1/40. The period is 40 milliseconds, so use 0.040 s."],
    ["0.04", "This is the period in seconds. The frequency is 1 divided by the period."],
    ["40 Hz", "This is the period in milliseconds, not the frequency."],
  ],
  167: [
    ["AC Motor", "The supply is a battery, which gives direct current, and the coil has a split ring."],
    ["AC Generator", "The battery supplies energy to the coil, so this is a motor. An AC generator also has slip rings."],
    ["DC Generator", "A generator has no battery. Here the battery makes the coil rotate."],
  ],
  168: [
    ["W only", "The flux is at its maximum at W, but the graph is flat there, so the induced voltage is zero."],
    ["X only", "X is right, but the graph is just as steep at Z."],
    ["W and Z", "Z is right, but at W the graph is flat, so the induced voltage is zero."],
  ],
  169: [
    ["DC Motor", "A DC motor’s rotor is a wire coil joined to a commutator."],
    ["DC generator", "A DC generator has a wire coil joined to a split ring."],
    ["AC generator", "An AC generator has a wire coil joined to slip rings."],
  ],
  170: [
    ["Diagram A", "This shows a magnet moving near a coil. It induces a current, but it is not a rotating generator with a DC output."],
    ["Diagram B", "The terminals are an input, so a current is supplied to the coil. This is a DC motor."],
    ["Diagram C", "This has slip rings, so it is an AC generator."],
  ],
  171: [
    ["The disc follows the magnet’s rotation but at a higher", "If the disc went faster than the magnet, the eddy currents would slow it down again."],
    ["The disc spins in the opposite direction to the magnet’s rotation but at a higher", "Turning the opposite way would increase the relative motion. By Lenz’s law the disc acts to reduce it."],
    ["The disc spins in the opposite direction to the magnet’s rotation but at a lower", "Turning the opposite way would increase the relative motion. By Lenz’s law the disc acts to reduce it."],
  ],
  172: [
    ["Direction of eddy current at X: clockwise; vector quantity Y: torque", "The current is right, but Y shows a straight push on the metal, which is a force. The torque is its turning effect about the shaft."],
    ["Direction of eddy current at X: anticlockwise; vector quantity Y: force", "X is leaving the field, so its flux into the page is decreasing. A clockwise current is needed to oppose this."],
    ["Direction of eddy current at X: anticlockwise; vector quantity Y: torque", "Both parts are wrong: the flux into the page is decreasing, so the current is clockwise, and Y is a force."],
  ],
  173: [
    ["Student B only", "The eddy currents heat the metal, so magnetic brakes do produce heat. Student A is the one who is right."],
    ["Both", "Student B is wrong. The kinetic energy becomes electrical energy in the eddy currents and then heat."],
    ["Neither", "Student A is right: the force depends on speed, so it fades smoothly as the vehicle slows."],
  ],
  174: [
    ["L, M, N", "This is the reverse order. The solid tube has the largest eddy currents, so its magnet comes out last."],
    ["M, N, L", "M still has complete rings of copper at its ends, so it slows its magnet more than N, which is open all the way down."],
    ["N, L, M", "The solid tube L allows the largest eddy currents, so its magnet comes out last."],
  ],
  175: [
    ["Friction", "The magnet does not touch the disc, so there is no friction between them."],
    ["Eddy currents form in the disc due to Lenz’s", "Lenz’s law gives the direction of the currents. It is Faraday’s law that explains why they are induced."],
    ["Eddy currents form in the magnet", "The currents that slow the disc are induced in the disc, which moves through the field."],
  ],
  176: [
    ["not generating", "The eddy currents heat the metal, so magnetic brakes do produce heat."],
    ["working even", "With no motion there is no change of flux, so there are no eddy currents and no force."],
    ["working better", "The force gets smaller as the train slows, because the flux changes more slowly."],
  ],
  177: [
    ["Plate A comes", "The slots break up the current paths, so Plate A has the smaller eddy currents and keeps swinging for longer."],
    ["Plate B oscillates", "By Lenz’s law the eddy currents oppose the motion, so they slow the plate down."],
    ["Plate A is laminated", "The slots do restrict the eddy currents, but this makes the braking force smaller, so Plate A slows down less quickly."],
  ],
  178: [
    ["North pole down: g;", "Eddy currents in the copper oppose the motion, so the acceleration is less than g."],
    ["North pole down: > g", "The eddy currents oppose the motion, so they cannot speed the magnet up."],
    ["North pole down: < g; South pole down: > g", "Turning the magnet round reverses the eddy currents too, so they still oppose the motion."],
  ],
  179: [
    ["Circuit A", "In the off position the motor is in an open circuit, so no current flows and there is no braking."],
    ["Circuit B", "In the off position the motor is left in an open circuit, and the battery is short-circuited."],
    ["Circuit C", "As drawn, in the on position, the switch short-circuits the battery and the motor is not connected."],
  ],
  180: [
    ["The disc would spin", "This would be likely without the magnet. The eddy currents give a much larger opposing force than friction alone."],
    ["The disc would stop", "The opposing force is large but not infinite, so the disc takes a short time to stop."],
    ["The disc would keep", "The field does not keep the disc turning. It induces eddy currents that oppose the motion."],
  ],
};
