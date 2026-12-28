// Pure SVG builders for the Module 6 (Electromagnetism) diagrams. Every diagram in this unit is
// redrawn in code from the source paper (constitution Principle V): no scans or copied images.
// No dependencies — the string is embedded in question data and rendered with
// dangerouslySetInnerHTML.

import { C, f, txt, line, poly, path, rect, dot, svg, wire, dim, field, fieldLines, endOn, cell, graph, magnetOnBalance, type Anchor, type Pt } from "./diagram-kit";

/** Abbotsleigh 2023 Q16. */
export function threeConductors(): string {
  let s = wire(60, 30, 250, 30, { at: 0.95 }) + wire(60, 120, 250, 120, { at: 0.95 }) + wire(250, 146, 60, 146, { at: 0.95 });
  s += txt(120, 24, "1", { bold: true, anchor: "middle" }) + txt(120, 114, "2", { bold: true, anchor: "middle" }) + txt(120, 140, "3", { bold: true, anchor: "middle" });
  s += dim(220, 33, 220, 117, "d = 0.55 m", 262, 79, "start") + dim(220, 122, 220, 144, "d = 0.15 m", 262, 138, "start");
  return svg(340, 165, s);
}

/** Barker 2020 Q13. */
export function wireInFieldAngle(): string {
  let s = field(90, 25, 3, 3, 80, 55, "in");
  s += line(80, 128, 262, 128, { dash: "3 3", width: 1 }) + wire(80, 128, 262, 43.1, { at: 0.62 });
  s += path("M 118 128 A 38 38 0 0 0 114.4 112", { width: 1 }) + txt(122, 122, "25°") + txt(182, 62, "I = 5 A");
  return svg(340, 150, s);
}

/** North Sydney Girls 2024 Q2. */
export function wireBetweenPoles(): string {
  const p = (x: number, y: number): Pt => [(x - 1350) * 0.84 + 6, (y - 590) * 1.0 + 12];
  const L = (a: Pt, b: Pt, dash?: string) => line(a[0], a[1], b[0], b[1], { width: 1.3, dash });
  let s = "";
  s += L(p(1445, 618), p(1557, 618)) + L(p(1557, 618), p(1475, 717)) + L(p(1475, 717), p(1362, 717)) + L(p(1557, 618), p(1557, 641)) + L(p(1475, 717), p(1475, 740)) + L(p(1557, 641), p(1475, 740)) + L(p(1362, 740), p(1475, 740)) + L(p(1445, 641), p(1557, 641), "5 3");
  s += L(p(1617, 618), p(1738, 618)) + L(p(1617, 618), p(1534, 717)) + L(p(1534, 717), p(1665, 717)) + L(p(1534, 717), p(1534, 740)) + L(p(1534, 740), p(1665, 740)) + L(p(1617, 618), p(1617, 641), "4 3") + L(p(1617, 641), p(1730, 641), "5 3") + L(p(1617, 641), p(1534, 740), "5 3");
  const [px, py] = p(1604, 601);
  const [qx, qy] = p(1489, 750);
  s += line(px, py, qx, qy, { width: 2.6, color: C.b }) + txt(px + 6, py + 4, "P", { bold: true, size: 13 }) + txt(qx - 4, qy + 10, "Q", { bold: true, size: 13, anchor: "end" });
  const n = p(1462, 684);
  const z = p(1640, 684);
  s += txt(n[0], n[1], "N", { bold: true, size: 14 }) + txt(z[0], z[1], "S", { bold: true, size: 14 });
  return svg(340, 185, s);
}

/** James Ruse 2022 Q16. */
export function currentBalanceViews(): string {
  let s = line(18, 48, 130, 48, { width: 3 }) + line(18, 48, 18, 60, { width: 3 }) + rect(8, 60, 20, 16, { fill: C.guide }) + poly([[74, 50], [62, 76], [86, 76]], { fill: C.ink });
  s += txt(2, 90, "weights") + txt(74, 90, "pivot", { anchor: "middle" }) + line(98, 34, 152, 34, { head: "end", color: C.a }) + txt(124, 27, "B-field", { anchor: "middle", italic: true });
  s += txt(74, 150, "Side view", { anchor: "middle" });
  s += rect(182, 34, 104, 62, { width: 1.6 }) + line(228, 18, 228, 114, { width: 3 }) + txt(228, 128, "pivot", { anchor: "middle" });
  s += rect(173, 56, 18, 18, { fill: C.guide }) + txt(180, 88, "weights", { anchor: "end" });
  s += wire(275, 34, 240, 34, { at: 0.5, width: 1.6 }) + txt(258, 26, "I", { italic: true, anchor: "middle" }) + wire(240, 96, 275, 96, { at: 0.5, width: 1.6 }) + txt(258, 112, "I", { italic: true, anchor: "middle" });
  for (const y of [46, 58, 70, 82]) s += line(272, y, 312, y, { head: "end", color: C.a, width: 1.2 });
  s += txt(316, 62, "B", { italic: true }) + txt(258, 150, "Top view", { anchor: "middle" });
  return svg(340, 160, s);
}

/** James Ruse 2022 Q19. */
export function triangleWires(): string {
  const A: Pt = [170, 30];
  const B: Pt = [110, 134];
  const D: Pt = [230, 134];
  const L = (a: Pt, b: Pt) => line(a[0], a[1], b[0], b[1], { dash: "4 3", width: 1 });
  let s = L(A, B) + L(A, D) + L(B, D) + endOn(A[0], A[1], "in", 10) + endOn(B[0], B[1], "out", 10) + endOn(D[0], D[1], "out", 10);
  s += txt(170, 14, "A", { anchor: "middle", bold: true }) + txt(92, 138, "B", { anchor: "end", bold: true }) + txt(248, 138, "C", { bold: true });
  s += txt(130, 80, "a", { italic: true, anchor: "end" }) + txt(210, 80, "a", { italic: true }) + txt(170, 150, "a", { italic: true, anchor: "middle" }) + txt(127, 126, "60°", { size: 10 }) + txt(213, 126, "60°", { size: 10, anchor: "end" });
  return svg(340, 160, s);
}

/** Normanhurst Boys 2021 Q16. */
export function horseshoeBalance(): string {
  return svg(340, 172, magnetOnBalance({ wireEnds: ["X", "Y"], reading: "g", labels: true }));
}

/** Normanhurst Boys 2021 Q19. */
export function wiresOnStand(): string {
  let s = poly([[96, 148], [140, 148], [282, 116], [238, 116]], { fill: C.metal }) + poly([[96, 148], [140, 148], [140, 158], [96, 158]], { fill: C.guide }) + poly([[140, 148], [282, 116], [282, 126], [140, 158]], { fill: "#e2e8f0" });
  s += rect(132, 28, 8, 113, { fill: C.guide }) + rect(228, 10, 8, 110, { fill: C.guide });
  s += line(104, 74, 268, 38, { width: 7, color: C.ink }) + line(104, 74, 268, 38, { width: 5, color: "#fff" }) + line(104, 116, 268, 80, { width: 7, color: C.ink }) + line(104, 116, 268, 80, { width: 5, color: "#fff" });
  s += line(66, 74, 100, 74, { width: 0.9 }) + txt(62, 78, "Wire A", { anchor: "end" }) + line(66, 116, 100, 116, { width: 0.9 }) + txt(62, 120, "Wire B", { anchor: "end" });
  return svg(340, 168, s);
}

/** Knox 2021 Q20: the apparatus above its graph. */
export function magnetBalanceAndGraph(): string {
  let s = magnetOnBalance({ left: "N", right: "S", reading: "0.00 gram", labels: true });
  s += graph({ x: 70, y: 190, w: 240, h: 150, xMax: 8, yMax: 0.55, xTicks: [0, 1, 2, 3, 4, 5, 6, 7, 8], yTicks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], yFmt: (n) => (n === 0 ? "0" : n.toFixed(1)), xLabel: "Current (amps)", yLabel: "Balance scale reading (gram)", fn: (x) => 0.06 * x, fnTo: 7.8 });
  return svg(340, 376, s);
}

/** Sydney Grammar 2020 Q9. */
export function wireAcrossFieldLines(): string {
  let s = fieldLines(40, 280, [46, 78, 110, 142], 0.3) + wire(134, 166, 218, 22, { at: 0.52, color: C.b });
  s += line(148, 46, 148, 142, { dash: "4 3", width: 1 });
  s += dim(150, 38, 201, 38, "X = 0.3 m", 172, 28) + dim(138, 48, 138, 140, "", 0, 0) + txt(132, 98, "Y = 0.4 m", { anchor: "end" });
  s += txt(284, 50, "B = 1.2 T", { color: C.a }) + txt(142, 178, "I = 2.5 A", { color: C.b });
  return svg(340, 186, s);
}

/** Sydney Grammar 2022 Q6. */
export function rotatedWire(): string {
  let s = field(92, 40, 6, 5, 34, 30, "in");
  s += dim(66, 40, 66, 160, "0.300 m", 58, 104, "end");
  s += wire(177, 40, 177, 160, { at: 0.33, color: C.b }) + wire(219.4, 57.6, 134.6, 142.4, { at: 0.3, color: C.c });
  s += txt(177, 22, "Position X", { anchor: "middle", color: C.b }) + txt(224, 56, "Position Y", { color: C.c }) + txt(170, 58, "I = 1.80 A", { anchor: "end", color: C.b });
  s += path("M 177 128 A 28 28 0 0 1 157.2 119.8", { width: 1 }) + txt(160, 142, "45°", { size: 10 }) + txt(262, 180, "B = 2.5 T", { anchor: "end", color: C.a });
  return svg(340, 188, s);
}

/** Sydney Grammar 2024 Q11. */
export function diagonalWireSquareField(): string {
  let s = field(110, 30, 8, 8, 18.5, 18.5, "in");
  s += wire(84, 4, 266, 186, { at: 0.08 }) + txt(108, 14, "I = 3 A") + dim(92, 30, 92, 159.5, "0.4 m", 84, 98, "end");
  s += line(196, 159.5, 239.5, 159.5, { width: 1.2 }) + path("M 219 159.5 A 20 20 0 0 1 225 145.4", { width: 1 }) + txt(214, 154, "45°", { size: 10, anchor: "end" }) + txt(252, 64, "B", { bold: true, color: C.a });
  return svg(340, 192, s);
}

/** Newington 2024 Q1: four option panels. */
export function noForcePanels(): string {
  const lab = (x: number, y: number, k: string) => txt(x, y, `Diagram ${k}`, { bold: true });
  let s = lab(12, 16, "A") + lab(182, 16, "B") + lab(12, 142, "C") + lab(182, 142, "D");
  s += fieldLines(40, 140, [38, 54, 70, 86], 0.4) + wire(48, 104, 132, 26, { at: 0.72, color: C.b }) + txt(136, 26, "I", { bold: true, color: C.b }) + txt(34, 66, "B", { bold: true, anchor: "end", color: C.a });
  s += fieldLines(210, 310, [38, 54, 70, 86], 0.3) + dot(262, 62, 4.5, C.b) + txt(270, 65, "I out of page", { size: 10, color: C.b }) + txt(204, 66, "B", { bold: true, anchor: "end", color: C.a });
  s += field(46, 162, 4, 4, 30, 24, "in") + wire(48, 234, 126, 160, { at: 0.65, color: C.b }) + txt(130, 158, "I", { bold: true, color: C.b }) + txt(34, 202, "B", { bold: true, anchor: "end", color: C.a });
  s += field(216, 162, 4, 4, 30, 24, "in") + dot(261, 198, 4.5, C.b) + txt(269, 201, "I out of page", { size: 10, color: C.b }) + txt(204, 202, "B", { bold: true, anchor: "end", color: C.a });
  return svg(340, 246, s);
}

/** Newington 2022 Q14. */
export function suspendedWire(): string {
  let s = wire(250, 40, 90, 40, { at: 0.5 }) + wire(90, 76, 250, 76, { at: 0.5 });
  s += path("M 90 76 C 74 92 80 108 104 108 L 156 108 M 184 108 L 236 108 C 260 108 266 92 250 76") + path("M 90 40 C 14 48 14 150 104 150 L 156 150 M 184 150 L 236 150 C 326 150 326 48 250 40");
  for (const [y, plusLeft] of [[108, true], [150, false]] as const) {
    s += cell(163, y, plusLeft ? "left" : "right") + cell(177, y, plusLeft ? "left" : "right") + line(156, y, 159, y) + line(181, y, 184, y) + line(167, y, 173, y);
  }
  s += txt(170, 30, "I_2", { anchor: "middle", bold: true }) + txt(170, 68, "I_1", { anchor: "middle", bold: true }) + txt(82, 40, "Wire 2", { anchor: "end", bold: true }) + txt(82, 80, "Wire 1", { anchor: "end", bold: true, size: 10 });
  s += dim(222, 43, 222, 73, "15 mm", 228, 62, "start");
  return svg(340, 170, s);
}

/** Ascham 2024 Q10. */
export function wireAndBentWire(): string {
  let s = wire(306, 40, 66, 40, { at: 0.5 }) + txt(60, 44, "Wire X", { anchor: "end", bold: true }) + txt(186, 58, "10 A", { anchor: "middle" });
  s += dim(66, 24, 306, 24, "16.0 cm", 186, 17);
  s += line(216, 150, 216, 84, { width: 2.2 }) + wire(216, 150, 216, 84, { at: 0.5 }) + wire(217, 84, 155, 84, { at: 0.55 }) + wire(156, 84, 156, 150, { at: 0.6 });
  s += dim(146, 43, 146, 82, "1.0 cm", 139, 66, "end") + txt(226, 118, "2.5 A") + txt(226, 148, "Wire Y", { bold: true }) + dim(156, 162, 216, 162, "4.0 cm", 186, 177);
  return svg(340, 184, s);
}

/** North Sydney Girls 2021 Q13. */
export function trolleys(): string {
  let s = line(10, 150, 330, 150, { width: 1.2 });
  const cart = (x: number) => rect(x, 112, 54, 26, { fill: C.body }) + `<circle cx="${x + 13}" cy="144" r="6" fill="${C.guide}" stroke="${C.ink}"/><circle cx="${x + 41}" cy="144" r="6" fill="${C.guide}" stroke="${C.ink}"/>`;
  s += cart(86) + cart(200) + wire(140, 112, 140, 40, { at: 0.5, width: 3 }) + wire(200, 40, 200, 112, { at: 0.5, width: 3 });
  s += path("M 140 40 C 96 40 96 48 96 70 M 96 84 C 96 104 100 110 140 110") + cell(96, 77, "down") + line(96, 70, 96, 74) + line(96, 80, 96, 84);
  s += path("M 200 40 C 244 40 244 48 244 70 M 244 84 C 244 104 240 110 200 110") + cell(244, 77, "up") + line(244, 70, 244, 74) + line(244, 80, 244, 84);
  s += dim(143, 60, 197, 60, "2.00 mm", 170, 52) + txt(94, 26, "I_1 = 18.0 A") + txt(184, 26, "I_2 = 18.0 A");
  s += line(72, 126, 24, 126, { head: "end", width: 4 }) + line(268, 126, 316, 126, { head: "end", width: 4 }) + txt(8, 106, "a = 0.100 m s⁻²", { size: 10 }) + txt(332, 106, "a = 0.100 m s⁻²", { size: 10, anchor: "end" });
  s += txt(330, 66, "NOT TO", { anchor: "end", size: 10 }) + txt(330, 78, "SCALE", { anchor: "end", size: 10 });
  return svg(340, 158, s);
}

/** Caringbah 2024 Q15. */
export function conductorsOnScale(): string {
  let s = line(12, 158, 328, 158, { color: C.guide }) + rect(66, 150, 60, 8, { fill: C.metal }) + rect(93, 20, 5, 130, { fill: C.metal }) + rect(88, 66, 15, 14, { fill: C.guide });
  s += line(50, 73, 262, 73, { width: 4, color: C.b }) + line(50, 104, 262, 104, { width: 4, color: C.b }) + path("M 262 73 C 318 70 318 108 262 104", { width: 2 }) + path("M 50 73 C 36 72 26 68 14 66 M 50 104 C 36 104 26 106 14 108", { width: 2 });
  s += rect(150, 106, 92, 6, { fill: C.metal }) + poly([[158, 112], [234, 112], [242, 158], [150, 158]], { fill: C.body }) + rect(168, 122, 56, 22, { fill: "#fff" }) + txt(196, 138, "0.042 g", { anchor: "middle", bold: true });
  s += txt(14, 58, "12 A") + dim(250, 76, 250, 101, "1.5 cm", 256, 93, "start") + dim(50, 172, 262, 172, "L", 156, 187, "middle", true);
  return svg(340, 194, s);
}

/** Sydney Boys 2022 Q11. */
export function threeVerticalWires(): string {
  let s = wire(90, 28, 90, 120, { at: 0.5 }) + wire(150, 120, 150, 28, { at: 0.5 }) + wire(270, 28, 270, 120, { at: 0.5 });
  s += txt(90, 20, "W_1", { anchor: "middle", italic: true }) + txt(150, 20, "W_2", { anchor: "middle", italic: true }) + txt(270, 20, "W_3", { anchor: "middle", italic: true });
  s += dim(92, 132, 148, 132, "d", 120, 147, "middle", true) + dim(152, 132, 268, 132, "2d", 210, 147, "middle", true);
  return svg(340, 154, s);
}

// ---- short answer --------------------------------------------------------------

/** Barker 2020 Q26. The left side's arrow is drawn clockwise, as the question states. */
export function wireNearLoop(): string {
  let s = wire(50, 28, 270, 28, { at: 0.5 }) + txt(160, 18, "I = 3 A", { anchor: "middle" });
  s += wire(100, 78, 220, 78, { at: 0.5 }) + wire(220, 78, 220, 128, { at: 0.5 }) + wire(220, 128, 100, 128, { at: 0.5 }) + wire(100, 128, 100, 78, { at: 0.5 }) + txt(160, 96, "I = 2 A", { anchor: "middle" });
  s += dim(236, 31, 236, 76, "2 cm", 242, 58, "start") + dim(84, 80, 84, 126, "2 cm", 77, 107, "end") + dim(100, 142, 220, 142, "4 cm", 160, 157);
  return svg(340, 164, s);
}

/** Cherrybrook Tech 2025 Q37. */
export function threeWiresDistance(): string {
  let s = wire(270, 28, 110, 28, { at: 0.94 }) + wire(270, 62, 110, 62, { at: 0.94 }) + wire(110, 116, 270, 116, { at: 0.94 });
  s += txt(94, 32, "Wire Z   2.0 A", { anchor: "end" }) + txt(94, 66, "Wire Y   5.0 A", { anchor: "end" }) + txt(94, 120, "Wire X   10.0 A", { anchor: "end" });
  s += dim(284, 30, 284, 60, "d", 291, 49, "start", true) + dim(284, 64, 284, 114, "2.0 cm", 291, 93, "start");
  return svg(340, 134, s);
}

/** Cherrybrook Tech 2025 Q40. */
export function forceAngleGraph(): string {
  const points = [0, 5, 10, 15, 20, 25, 30, 35, 40].map((d) => [d, 0.06 * Math.sin((d * Math.PI) / 180)] as const);
  const s =
    txt(192, 14, "Force vs angle", { anchor: "middle", bold: true }) +
    graph({ x: 64, y: 24, w: 256, h: 176, xMax: 40, yMax: 0.04, xTicks: [0, 5, 10, 15, 20, 25, 30, 35, 40], yTicks: [0, 0.005, 0.01, 0.015, 0.02, 0.025, 0.03, 0.035, 0.04], xLabel: "Angle (°)", yLabel: "Force (N)", points });
  return svg(340, 236, s);
}

/** James Ruse 2019 Q34: a schematic of the photographed apparatus above its graph. */
export function wireOnScalesAndGraph(): string {
  let s = rect(60, 20, 110, 12, { fill: C.guide }) + rect(64, 32, 34, 22, { fill: C.metal }) + rect(132, 32, 34, 22, { fill: C.metal });
  s += path("M 109 92 L 109 43 L 121 43 L 121 92", { color: C.b, width: 2.4 }) + rect(78, 92, 74, 40, { fill: C.body }) + txt(115, 116, "plastic box", { anchor: "middle", size: 10 });
  s += rect(66, 132, 98, 7, { fill: C.metal }) + poly([[74, 139], [156, 139], [162, 162], [68, 162]], { fill: C.body }) + txt(115, 155, "scales", { anchor: "middle", size: 10 });
  s += path("M 109 86 L 50 86 L 50 172 L 312 172 L 312 152 M 312 128 L 312 118 M 312 106 L 312 100 M 312 72 L 312 64 L 180 64 L 180 86 L 121 86", { width: 1.2 });
  s += rect(306, 72, 12, 28, { fill: "#fff" }) + txt(300, 90, "resistor", { anchor: "end", size: 10 }) + cell(312, 112, "up") + line(312, 100, 312, 109) + line(312, 115, 312, 128) + line(300, 122, 324, 102, { head: "end", width: 1 }) + txt(292, 112, "variable", { anchor: "end", size: 10 }) + txt(292, 124, "power supply", { anchor: "end", size: 10 });
  s += `<circle cx="312" cy="140" r="12" fill="#fff" stroke="${C.ink}" stroke-width="1.3"/>` + txt(312, 144, "A", { anchor: "middle", bold: true });
  s += line(196, 26, 172, 26, { width: 0.9 }) + txt(200, 30, "support for magnets", { size: 10 }) + line(196, 44, 168, 44, { width: 0.9 }) + txt(200, 48, "neodymium magnets", { size: 10 }) + line(46, 66, 111, 44, { width: 0.9 }) + txt(4, 66, "wire of", { size: 10 }) + txt(4, 78, "length", { size: 10 }) + txt(4, 90, "0.8 cm", { size: 10 });
  s += graph({ x: 64, y: 200, w: 256, h: 160, xMax: 4.2, yMin: 55.7, yMax: 56.45, xTicks: [0, 1, 2, 3, 4], yTicks: [55.7, 55.9, 56.1, 56.3], yFmt: (n) => n.toFixed(1), xLabel: "Current (A)", yLabel: "mass (g)", fn: (x) => 55.77 + 0.1566 * x, fnTo: 4 });
  s += rect(78, 214, 122, 42, { fill: "#fff", color: C.guide }) + txt(84, 227, "Linear fit: m = mI + b", { size: 9 }) + txt(84, 239, "Slope: 0.1566 g/A", { size: 9 }) + txt(84, 251, "y-intercept: 55.77 g", { size: 9 });
  return svg(340, 398, s);
}

/** James Ruse 2022 Q26. */
export function barOnRails(): string {
  let s = rect(110, 34, 200, 14, { fill: C.metal }) + rect(110, 96, 200, 14, { fill: C.metal }) + field(126, 62, 7, 2, 29, 20, "in");
  s += line(110, 41, 70, 41) + line(70, 41, 70, 62) + line(70, 80, 70, 103) + line(70, 103, 110, 103) + rect(61, 62, 18, 18, { fill: "#fff" }) + txt(54, 64, "DC", { anchor: "end" }) + txt(54, 76, "power", { anchor: "end" }) + txt(54, 88, "source", { anchor: "end" });
  s += line(76, 33, 100, 33, { head: "end", width: 1 }) + txt(88, 26, "I", { italic: true, anchor: "middle" }) + line(200, 22, 200, 120, { width: 5 }) + txt(207, 24, "bar") + txt(288, 28, "Rails") + txt(318, 76, "B", { italic: true, color: C.a }) + dim(188, 50, 188, 94, "L", 181, 76, "end", true);
  return svg(340, 130, s);
}

/** Normanhurst Boys 2020 Q29. */
export function coilOnBeamBalance(): string {
  let s = rect(40, 20, 240, 7, { fill: C.metal }) + poly([[160, 28], [146, 50], [174, 50]], { fill: "#fff" });
  s += line(66, 27, 66, 66, { width: 1 }) + rect(48, 66, 36, 74, { r: 5, width: 1.4 }) + rect(53, 71, 26, 64, { r: 3, width: 1.4 }) + txt(76, 58, "coil");
  s += field(32, 124, 6, 3, 14, 16, "out") + txt(32, 178, "B out of the page", { color: C.a });
  s += dim(30, 68, 30, 138, "L", 23, 107, "end", true) + dim(50, 148, 82, 148, "", 0, 0) + txt(66, 161, "w", { italic: true, anchor: "middle" });
  s += path("M 84 78 L 112 78 M 132 78 L 192 78 L 192 92 M 192 106 L 192 126 L 172 126 M 126 126 L 98 126 L 98 86 L 84 86", { width: 1.2 }) + line(112, 78, 130, 68) + dot(112, 78, 2) + dot(132, 78, 2) + cell(192, 99, "up") + line(192, 92, 192, 96) + line(192, 102, 192, 106) + txt(208, 104, "V", { italic: true }) + txt(178, 94, "+", { size: 11 });
  s += path("M 126 126 l 4 -6 l 7 12 l 7 -12 l 7 12 l 7 -12 l 7 12 l 4 -6", { width: 1.2 }) + txt(149, 146, "R", { italic: true, anchor: "middle" });
  s += line(256, 27, 256, 66, { width: 1 }) + path("M 234 112 C 234 50 278 50 278 112", { width: 1.2 }) + line(228, 112, 284, 112, { width: 3 }) + rect(244, 94, 24, 16, { fill: C.guide }) + txt(256, 90, "m", { italic: true, anchor: "middle" });
  return svg(340, 186, s);
}

/** North Sydney Girls 2021 Q26. */
export function rodOnVerticalRails(): string {
  let s = field(46, 34, 7, 4, 40, 32, "in") + rect(34, 142, 272, 46, { fill: C.body }) + line(116, 18, 116, 142, { width: 3 }) + line(216, 18, 216, 142, { width: 3 });
  s += wire(113, 50, 219, 50, { at: 0.5, width: 4, color: C.b }) + txt(146, 44, "I", { italic: true, anchor: "middle" }) + dim(118, 134, 214, 134, "d", 146, 128, "middle", true);
  s += path("M 116 142 C 104 170 130 170 156 170 M 176 170 C 202 170 228 170 216 142", { width: 1.3 }) + cell(166, 170, "left") + line(156, 170, 163, 170) + line(169, 170, 176, 170) + txt(184, 184, "power source") + txt(152, 184, "V", { italic: true, anchor: "middle" }) + txt(298, 160, "table", { anchor: "end" });
  s += txt(228, 16, "rails") + line(226, 14, 218, 22, { width: 0.9 }) + txt(236, 54, "metal rod") + txt(22, 50, "B", { italic: true, color: C.a });
  return svg(340, 194, s);
}

/** Sydney Boys 2022 Q33. */
export function rodOnInclinedRails(): string {
  const p = (x: number, y: number): Pt => [(x - 700) * 0.62 + 4, (y - 40) * 0.62 + 14];
  const L = (a: Pt, b: Pt, o: Parameters<typeof line>[4] = {}) => line(a[0], a[1], b[0], b[1], o);
  let s = poly([p(787, 368), p(703, 397), p(913, 552), p(1218, 450), p(1010, 262)], { open: true, width: 1 }) + L(p(703, 397), p(703, 436), { width: 1 }) + L(p(913, 552), p(913, 592), { width: 1 }) + L(p(1218, 450), p(1218, 490), { width: 1 });
  s += poly([p(787, 194), p(970, 134), p(1008, 162), p(826, 222)], { fill: "#e2e8f0", width: 1 }) + poly([p(787, 194), p(826, 222), p(826, 412), p(787, 384)], { fill: C.metal, width: 1 }) + poly([p(826, 222), p(1008, 162), p(1008, 352), p(826, 412)], { fill: C.body, width: 1 });
  s += L(p(826, 316), p(940, 403), { dash: "4 3", head: "end", color: C.a, width: 1.2 }) + L(p(917, 288), p(1033, 373), { dash: "4 3", head: "end", color: C.a, width: 1.2 }) + L(p(1008, 258), p(1124, 343), { dash: "4 3", head: "end", color: C.a, width: 1.2 });
  const rail = (a: Pt, b: Pt, w: number) => L(a, b, { width: w + 1.8 }) + L(a, b, { width: w, color: C.metal });
  s += rail(p(842, 152), p(934, 460), 4) + rail(p(961, 112), p(1054, 422), 4) + rail(p(880, 334), p(1031, 287), 5);
  const q = (x: number, y: number) => p(x, y).map(f).join(" ");
  s += path(`M ${q(842, 152)} C ${q(830, 120)} ${q(790, 82)} ${q(852, 80)} M ${q(866, 80)} L ${q(880, 80)} M ${q(914, 80)} C ${q(950, 72)} ${q(954, 80)} ${q(961, 112)}`, { width: 2 }) + cell(p(859, 80)[0], p(859, 80)[1], "right");
  s += dot(p(880, 80)[0], p(880, 80)[1], 2.6) + dot(p(914, 80)[0], p(914, 80)[1], 2.6) + L(p(880, 80), p(914, 80), { width: 2 });
  const T = (x: number, y: number, t: string, anchor: Anchor = "start") => txt(p(x, y)[0], p(x, y)[1], t, { anchor, size: 10 });
  s += T(850, 44, "DC power supply", "middle") + T(900, 66, "Switch") + T(800, 104, "Copper wire", "end") + T(782, 292, "Strong", "end") + T(782, 310, "magnet", "end") + T(950, 262, "Rod") + T(972, 418, "Rails") + T(1160, 384, "Table") + T(838, 440, "60°");
  const b = p(1112, 322);
  s += txt(b[0], b[1], "B", { italic: true, color: C.a }) + L(p(852, 403), p(934, 460), { dash: "3 3", width: 1 }) + path(`M ${q(884, 425)} Q ${q(894, 404)} ${q(917, 403)}`, { width: 1 });
  return svg(340, 366, s);
}

/** Sydney Grammar 2021 Q32. */
export function hangingRod(): string {
  let s = field(60, 70, 5, 4, 55, 38, "in") + rect(66, 8, 208, 10, { fill: "#fde68a", color: "#fde68a" });
  s += line(110, 18, 110, 142) + line(230, 18, 230, 142) + line(110, 46, 230, 46) + dot(110, 46, 3) + dot(230, 46, 3) + cell(170, 46, "left") + line(180, 58, 160, 32, { head: "end", width: 1 });
  s += line(107, 144, 233, 144, { width: 9 }) + line(108, 144, 232, 144, { width: 6.5, color: C.metal });
  s += line(118, 116, 118, 82, { head: "end", color: C.b, width: 2.4 }) + line(222, 116, 222, 82, { head: "end", color: C.b, width: 2.4 }) + txt(124, 104, "4.5 N") + txt(216, 104, "4.5 N", { anchor: "end" });
  s += dim(110, 162, 230, 162, "50 cm", 170, 176) + txt(290, 188, "B", { bold: true, color: C.a });
  return svg(340, 196, s);
}

/** Sydney Grammar 2022 Q31. */
export function wireAt48Degrees(): string {
  const ys = [28, 58, 88, 118, 148];
  let s = fieldLines(76, 284, ys, 0.25) + wire(264, 28, 154, 148, { at: 0.6, color: C.b });
  s += dim(58, 28, 58, 148, "0.82 m", 50, 92, "end") + dim(154, 162, 264, 162, "0.75 m", 209, 177);
  s += path("M 231 88 A 22 22 0 0 0 224.5 71", { width: 1 }) + txt(234, 80, "48°") + txt(150, 136, "I = 2.5 A", { anchor: "end", color: C.b }) + txt(288, 152, "B = 3.6 T", { color: C.a, size: 10 });
  return svg(340, 184, s);
}

/** Shore 2020 half-yearly Q11. */
export function wiresABC(): string {
  let s = wire(80, 28, 262, 28, { at: 0.5 }) + wire(80, 86, 262, 86, { at: 0.5 }) + wire(80, 122, 262, 122, { at: 0.5 });
  s += txt(72, 32, "Wire A", { anchor: "end", bold: true }) + txt(72, 90, "Wire B", { anchor: "end", bold: true }) + txt(72, 126, "Wire C", { anchor: "end", bold: true });
  s += txt(140, 20, "I = ?") + txt(140, 78, "I = 2 A") + txt(140, 114, "I = 1 A") + dim(276, 30, 276, 84, "8 cm", 283, 61, "start") + dim(276, 88, 276, 120, "5 cm", 283, 108, "start");
  return svg(340, 136, s);
}

/** Shore 2021 Q30. */
export function conductorOnScales(): string {
  let s = endOn(110, 24, "in") + endOn(230, 24, "out") + endOn(170, 84, "out") + txt(96, 28, "A", { anchor: "end", bold: true }) + txt(216, 28, "B", { anchor: "end", bold: true }) + txt(156, 88, "C", { anchor: "end", bold: true });
  s += dim(110, 54, 169, 54, "2.0 mm", 139, 47) + dim(171, 54, 230, 54, "2.0 mm", 201, 47) + dim(256, 24, 256, 84, "2.0 mm", 263, 58, "start");
  s += rect(70, 93, 200, 7, { fill: C.metal }) + rect(64, 100, 212, 44, { fill: C.body, r: 5 }) + rect(80, 111, 32, 22, { r: 3, fill: "#fde68a" }) + txt(96, 126, "TARE", { anchor: "middle", size: 9 }) + rect(130, 108, 120, 28, { fill: "#fff" }) + txt(190, 127, "0.000 kg", { anchor: "middle", bold: true, size: 14 });
  return svg(340, 152, s);
}

/** Sydney Grammar 2020 Q25. */
export function twoVerticalWires(): string {
  let s = wire(110, 150, 110, 26, { at: 0.75 }) + wire(204, 150, 204, 26, { at: 0.75 });
  s += txt(110, 18, "X", { anchor: "middle", italic: true, size: 13 }) + txt(204, 18, "Y", { anchor: "middle", italic: true, size: 13 }) + txt(116, 40, "I_1 = 3.0 A", { size: 10 }) + txt(210, 40, "I_2 = 5.0 A", { size: 10 });
  s += dim(113, 104, 201, 104, "0.17 m", 157, 98) + dim(280, 28, 280, 148, "4.6 m", 287, 92, "start");
  return svg(340, 160, s);
}

/** Sydney Grammar 2021 Q30. */
export function antiparallelPair(): string {
  let s = wire(60, 30, 270, 30, { at: 0.95 }) + wire(270, 88, 60, 88, { at: 0.95 }) + txt(284, 34, "3 A") + txt(284, 92, "5 A");
  s += dim(90, 33, 90, 85, "12 cm", 98, 63, "start") + dim(62, 106, 268, 106, "80 cm", 165, 121);
  return svg(340, 128, s);
}

/** Sydney Grammar 2020 Q26. */
export function railGun(): string {
  let s = poly([[120, 62], [300, 62], [300, 72], [120, 72]], { fill: C.metal }) + poly([[70, 122], [250, 122], [250, 132], [70, 132]], { fill: C.metal });
  s += path("M 128 60 L 92 60 L 70 82 M 60 92 L 36 118 L 74 118", { width: 1.3 }) + line(62, 76, 78, 90, { width: 1.8 }) + line(56, 88, 64, 96, { width: 1.8 });
  s += line(150, 56, 96, 118, { width: 11 }) + line(150, 56, 96, 118, { width: 8.5, color: "#f59e0b" }) + line(140, 68, 108, 104, { width: 2, head: "end" }) + txt(136, 100, "I", { italic: true, bold: true });
  for (const [x, y] of [[180, 24], [215, 24], [250, 24], [285, 24], [165, 60], [200, 60], [235, 60]] as const) s += line(x, y, x, y + 56, { color: C.c, head: "end", width: 1.6 });
  s += txt(292, 96, "B", { bold: true, color: C.c }) + dim(134, 52, 80, 114, "d", 98, 84, "end", true) + dim(72, 144, 248, 144, "L", 160, 158, "middle", true);
  return svg(340, 164, s);
}

/** North Sydney Boys 2021 Q13. */
export function loopVWXYZ(): string {
  let s = "";
  for (const y of [14, 152]) s += line(320, y, 20, y, { head: "end", color: C.a, width: 1.2 });
  for (const y of [40, 66, 92, 118]) s += line(92, y, 20, y, { head: "end", color: C.a, width: 1.2 });
  for (const y of [40, 66]) s += line(320, y, 240, y, { head: "end", color: C.a, width: 1.2 });
  s += line(320, 130, 222, 130, { head: "end", color: C.a, width: 1.2 });
  s += path("M 124 74 L 124 42 L 206 42 L 206 82 L 176 122 L 124 122 L 124 88", { width: 2.2 }) + cell(124, 81, "up") + line(124, 74, 124, 78, { width: 2.2 }) + line(124, 84, 124, 88, { width: 2.2 });
  s += txt(120, 36, "V", { bold: true, anchor: "middle" }) + txt(208, 36, "W", { bold: true, anchor: "middle" }) + txt(212, 86, "X", { bold: true }) + txt(180, 136, "Y", { bold: true, anchor: "middle" }) + txt(120, 136, "Z", { bold: true, anchor: "middle" }) + txt(244, 90, "direction of", { color: C.a }) + txt(244, 103, "magnetic field", { color: C.a });
  return svg(340, 166, s);
}

/** Newington 2024 Q26: the set-up for (a) and (b) above the sketch for (c). */
export function conductorAndMotorCurrent(): string {
  let s = line(74, 92, 74, 26, { width: 2.4 }) + line(74, 26, 158, 26, { width: 2.4 }) + line(182, 26, 266, 26, { width: 2.4 }) + line(266, 26, 266, 92, { width: 2.4 }) + cell(170, 26, "right") + line(158, 26, 167, 26, { width: 2.4 }) + line(173, 26, 182, 26, { width: 2.4 });
  s += rect(72, 88, 196, 10, { fill: C.guide }) + field(90, 74, 6, 1, 32, 1, "in") + field(90, 112, 6, 1, 32, 1, "in") + txt(276, 116, "B", { bold: true, color: C.a });
  s += txt(12, 146, "Sketch for part (c):", { bold: true }) + line(100, 280, 100, 152, { head: "end" }) + line(100, 280, 300, 280, { head: "end" }) + txt(92, 200, "Current", { anchor: "end" }) + txt(296, 296, "Time", { anchor: "end" });
  s += path("M 100 280 C 106 240 108 180 112 172 C 116 168 120 210 140 240 C 160 266 190 272 220 272 L 288 272", { color: C.b, width: 2 }) + line(214, 276, 214, 284) + txt(214, 296, "t_1", { anchor: "middle" });
  return svg(340, 304, s);
}
