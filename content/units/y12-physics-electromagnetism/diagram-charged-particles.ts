// Pure SVG builders for the charged-particle diagrams in Module 6 (Electromagnetism). Every one is
// redrawn in code from the source paper (constitution Principle V): no scans or copied images.

import { C, txt, line, poly, path, rect, dot, svg, dim, field, endOn, cell, graph, signs, hPlate, ball, track, arrow, nts, axes, vField, steps, shift, type Pt } from "./diagram-kit";

// --- Multiple choice: electric fields ---

export function restMidwayPlates(): string {
  return svg(340, 205,
    line(150, 45, 150, 18) + line(150, 18, 270, 18) + line(270, 18, 270, 186) + line(270, 186, 150, 186) + line(150, 186, 150, 159) + cell(270, 102, "up") + txt(288, 106, "V", { italic: true }) +
    hPlate(100, 200, 45, "+") + hPlate(100, 200, 145, "−") + ball(150, 102, "+") + txt(163, 107, "q", { italic: true }) +
    dim(86, 60, 86, 144, "d", 76, 106, "middle", true) + txt(92, 38, "top plate", { anchor: "end" }) + txt(92, 175, "bottom plate", { anchor: "end" }) + txt(300, 200, "not to scale", { anchor: "middle", size: 10 }));
}

export function voltageFieldGraph(): string {
  return svg(340, 230, txt(185, 16, "Voltage vs Electric Field", { bold: true, anchor: "middle", size: 12 }) +
    graph({ x: 65, y: 28, w: 240, h: 155, xMax: 5, yMax: 0.25, xTicks: [0, 1, 2, 3, 4, 5], yTicks: [0, 0.05, 0.1, 0.15, 0.2, 0.25], yFmt: (n) => (n === 0 ? "0" : n.toFixed(2)), xLabel: "Electric Field (N/C)", yLabel: "Voltage (V)", points: [[1, 0.05], [2, 0.1], [3, 0.15], [4, 0.2]] }) +
    line(113, 152, 257, 59, { color: C.a, dash: "3 3" }));
}

export function fieldSeparationGraphs(): string {
  let s = line(130, 60, 105, 60) + line(105, 60, 105, 18) + line(105, 18, 235, 18) + line(235, 18, 235, 60) + line(235, 60, 210, 60) + cell(158, 18, "left") + cell(182, 18, "left") + line(163, 18, 177, 18, { dash: "3 3" }) +
    rect(130, 32, 6, 62, { fill: C.metal }) + rect(204, 32, 6, 62, { fill: C.metal }) + dim(138, 80, 202, 80, "d", 170, 75, "middle", true);
  const curves = ["M8 -58 Q12 -14 58 -8", "M2 -38 L58 -38", "M8 -8 Q50 -14 56 -58", "M2 -52 L58 -16"];
  "ABCD".split("").forEach((l, i) => {
    const x = 28 + i * 82;
    s += txt(x + 28, 122, `Graph ${l}`, { bold: true, anchor: "middle" }) + axes(x, 200, 64, 66, "d", "E") + `<g transform="translate(${x} 200)">${path(curves[i], { color: C.b, width: 1.8 })}</g>`;
  });
  return svg(350, 220, s);
}

export function chargeMidwayPlates(): string {
  return svg(260, 150, line(20, 85, 80, 85) + line(180, 85, 240, 85) + line(80, 25, 80, 140, { width: 2.4 }) + line(180, 25, 180, 140, { width: 2.4 }) +
    dot(130, 85, 3) + txt(130, 102, "Q", { italic: true, anchor: "middle" }) + line(130, 32, 130, 78, { dash: "3 3", width: 1 }) +
    dim(82, 45, 129, 45, "d/2", 105, 36, "middle", true) + dim(131, 45, 178, 45, "d/2", 155, 36, "middle", true));
}

export function equipotentialLines(): string {
  return svg(260, 185, txt(90, 16, "X", { anchor: "middle", bold: true }) + txt(170, 16, "Y", { anchor: "middle", bold: true }) + line(90, 22, 90, 170) + line(170, 22, 170, 170) +
    txt(82, 90, "+50 V", { anchor: "end" }) + txt(178, 90, "+100 V") + dim(92, 158, 168, 158, "2.0 cm", 130, 150));
}

export function platesXY(): string {
  return svg(280, 150, rect(70, 15, 9, 95, { fill: C.metal }) + rect(200, 15, 9, 95, { fill: C.metal }) + txt(62, 66, "plate X", { anchor: "end" }) + txt(217, 66, "plate Y") +
    dot(96, 45, 3) + txt(88, 41, "P", { anchor: "middle" }) + arrow(104, 45, 150, 45) + dim(80, 128, 199, 128, "d", 140, 143, "middle", true));
}

export function chargeFallsToPlate(): string {
  return svg(330, 170, line(95, 30, 265, 30, { width: 3 }) + line(95, 130, 265, 130, { width: 3 }) + txt(272, 34, "120 V") + txt(272, 134, "50 V") +
    ball(48, 80, "", 5) + arrow(55, 80, 90, 80) + track("M95 80 Q165 82 195 127", { dash: true, arrow: false }) +
    dim(88, 32, 88, 76, "30 cm", 82, 58, "end") + dim(88, 84, 88, 128, "30 cm", 82, 110, "end") + dim(95, 143, 195, 143, "40 cm", 145, 158));
}

export function protonThroughPlates(): string {
  return svg(390, 200, line(180, 12, 180, 35, { width: 2.4 }) + txt(188, 22, "+25 V") + line(105, 35, 255, 35, { width: 3 }) + line(105, 140, 255, 140, { width: 3 }) + line(180, 140, 180, 160, { width: 2.4 }) + txt(188, 160, "0 V") +
    txt(38, 72, "Proton", { anchor: "end" }) + dot(48, 68, 3.5) + arrow(52, 68, 103, 68) + track("M105 68 Q205 72 255 112 L283 146", { dash: true, arrow: false }) +
    dim(112, 37, 112, 66, "6.5 × 10⁻³ m", 119, 55, "start") + dim(255, 114, 255, 138, "4.1 × 10⁻³ m", 247, 128, "end") + line(260, 35, 300, 35, { dash: "3 3", width: 1 }) + line(260, 140, 300, 140, { dash: "3 3", width: 1 }) + dim(295, 37, 295, 138, "2.3 × 10⁻² m", 300, 90, "start") + nts(180, 188));
}

export function electronAccelerator(): string {
  const ys = [30, 50, 70, 110, 130, 150];
  let s = rect(110, 15, 14, 150, { fill: C.metal }) + rect(210, 15, 14, 66, { fill: C.metal }) + rect(210, 99, 14, 66, { fill: C.metal });
  for (const y of ys) s += line(209, y, 126, y, { color: C.a, width: 1.2, head: "end" }) + txt(117, y + 4, "−", { anchor: "middle", bold: true }) + txt(217, y + 4, "+", { anchor: "middle", bold: true });
  return svg(330, 180, s + ball(134, 90, "−") + arrow(142, 90, 270, 90) + txt(276, 94, "electron"));
}

export function oilDropPlates(): string {
  return svg(300, 130, signs(70, 210, 26, "−", 14) + line(70, 32, 210, 32, { width: 3 }) + line(70, 92, 210, 92, { width: 3 }) + signs(70, 210, 107, "+", 14) + dim(222, 34, 222, 90, "3.2 mm", 230, 66, "start") + txt(60, 66, "V = 4.7 kV", { anchor: "end" }));
}

/** Schematic of Millikan's chamber: spray above, a hole in the top plate, a drop between the plates. */
function chamber(o: { field?: boolean; dLabel?: string; right: Array<[number, number, string]>; left: Array<[number, number, string]> }): string {
  let s = rect(115, 15, 120, 175, { fill: C.body }) + rect(115, 80, 52, 8, { fill: C.metal }) + rect(183, 80, 52, 8, { fill: C.metal }) + rect(115, 172, 120, 8, { fill: C.metal });
  const drops: Pt[] = [[150, 40], [165, 34], [180, 42], [195, 36], [158, 56], [174, 58], [190, 55], [175, 72]];
  for (const [x, y] of drops) s += dot(x, y, 2.2, C.b);
  if (o.field) s += vField([128, 146, 164, 186, 204, 222], 92, 169);
  s += dot(175, 128, 3.2, C.b) + rect(236, 121, 26, 13, { fill: "#fff" });
  for (const [x, y, t] of o.right) s += txt(x, y, t);
  for (const [x, y, t] of o.left) s += txt(x, y, t, { anchor: "end" });
  if (o.dLabel) s += dim(106, 88, 106, 171, o.dLabel, 98, 133, "end", true);
  return s;
}

export function millikanFalling(): string {
  return svg(410, 205, shift(20, chamber({ field: true, dLabel: "d", right: [[242, 40, "Oil spray"], [242, 88, "Positively charged plate"], [267, 131, "Microscope"], [242, 180, "Negatively charged plate"]], left: [[108, 110, ""]] }) + line(238, 37, 200, 37, { width: 1 }) + txt(48, 118, "Uniform", { anchor: "middle" }) + txt(48, 160, "electric field", { anchor: "middle" })));
}

export function electronBetweenPlates(): string {
  return svg(360, 150, signs(110, 270, 20, "+", 7) + line(110, 28, 270, 28, { width: 3 }) + line(110, 112, 270, 112, { width: 3 }) + signs(110, 270, 128, "−", 7) +
    dot(110, 70, 4, C.a) + arrow(66, 70, 100, 70) + txt(62, 66, "5.00 × 10⁵", { anchor: "end", size: 10 }) + txt(62, 79, "m s⁻¹", { anchor: "end", size: 10 }) + txt(118, 86, "electron") + dim(205, 30, 205, 110, "40.0 cm", 211, 74, "start") +
    line(270, 28, 305, 28) + line(305, 28, 305, 112) + line(305, 112, 270, 112) + cell(305, 62, "up") + cell(305, 78, "up") + txt(320, 74, "6.00 V"));
}

export function particleIntoField(): string {
  return svg(320, 150, hPlate(105, 275, 15, "+", 9) + hPlate(105, 275, 115, "−", 9) + vField(steps(112, 268, 9), 30, 112) + dot(45, 72, 5, C.a) + arrow(54, 72, 88, 72));
}

export function particleAPath(): string {
  return svg(385, 150, shift(12, hPlate(130, 270, 25, "+", 9) + hPlate(130, 270, 100, "−", 9) + dot(74, 66, 4, C.a) + arrow(80, 66, 128, 66) + track("M130 66 Q215 68 268 99", { dash: true, arrow: false }) +
    txt(68, 62, "v = 2.19 × 10⁵", { anchor: "end", size: 9 }) + txt(68, 74, "m s⁻¹", { anchor: "end", size: 9 }) + txt(74, 86, "particle A", { anchor: "middle", size: 10 }) + txt(190, 90, "path A", { size: 10 }) + dim(130, 124, 270, 124, "11.0 cm", 200, 138) +
    line(240, 25, 240, 12) + line(240, 12, 318, 12) + line(318, 12, 318, 52) + rect(286, 52, 64, 30, { fill: "#fff" }) + txt(318, 64, "potential", { anchor: "middle", size: 10 }) + txt(318, 76, "difference", { anchor: "middle", size: 10 }) + line(318, 82, 318, 145) + line(318, 145, 250, 145) + line(250, 145, 250, 114)));
}

export function rangeDAnd2D(): string {
  return svg(350, 170, signs(110, 310, 18, "+", 8) + line(110, 26, 310, 26, { width: 3 }) + line(110, 110, 310, 110, { width: 3 }) + vField(steps(120, 300, 10), 28, 108) + signs(110, 310, 124, "−", 8) +
    dot(40, 45, 4, C.b) + arrow(48, 45, 104, 45) + txt(72, 38, "v", { italic: true, bold: true, anchor: "middle" }) + txt(40, 62, "+Q", { anchor: "middle" }) + txt(320, 72, "E", { bold: true }) + dim(98, 46, 98, 109, "d", 88, 82, "middle", true) +
    dim(110, 137, 205, 137, "D", 214, 141, "start") + dim(110, 154, 300, 154, "2D", 308, 158, "start"));
}

export function dropletTrajectory(): string {
  return svg(360, 175, signs(70, 260, 18, "+", 8) + line(70, 26, 260, 26, { width: 3 }) + line(70, 120, 260, 120, { width: 3 }) + signs(70, 260, 134, "−", 8) + dot(76, 45, 4, C.b) + arrow(82, 45, 112, 45) + txt(118, 49, "u", { italic: true, bold: true }) + txt(76, 64, "q", { bold: true, anchor: "middle" }) +
    track("M128 48 Q175 56 212 118", { dash: true, arrow: false }) + txt(128, 104, "trajectory of droplet", { anchor: "middle", size: 10 }) + dim(246, 28, 246, 118, "d", 238, 76, "end") + dim(70, 150, 212, 150, "X", 141, 165) +
    line(260, 26, 300, 26) + line(300, 26, 300, 120) + line(300, 120, 260, 120) + cell(300, 65, "up") + cell(300, 81, "up") + txt(318, 77, "V", { bold: true }));
}

// --- Multiple choice: magnetic fields ---

export function protonIntoFieldOut(): string {
  return svg(240, 175, txt(120, 16, "B = 3.00 T", { anchor: "middle", italic: true }) + field(75, 35, 3, 3, 45, 35, "out") + ball(120, 155, "+") + arrow(120, 146, 120, 113));
}

export function bubbleChamberSpiral(): string {
  const pts: Pt[] = steps(0, 1, 90).map((t) => {
    const r = 66 - 60 * t;
    const a = 0.3 + t * 6.4 * Math.PI;
    return [120 + r * Math.cos(a), 78 - r * Math.sin(a)];
  });
  return svg(240, 156, poly(pts, { open: true, dash: "7 4", width: 2, color: C.ink }));
}

export function threeTracks(): string {
  return svg(340, 230, field(125, 22, 6, 6, 34, 34, "in") + rect(22, 68, 62, 62, { fill: C.metal }) + `<circle cx="53" cy="99" r="22" fill="#fff" stroke="${C.ink}"/>` + rect(72, 94, 14, 10, { fill: "#fff", color: "#fff" }) + dot(53, 99, 6) +
    track("M60 99 L110 99 Q220 98 310 82") + track("M60 99 L312 99") + track("M60 99 L110 99 Q235 104 298 200") + txt(318, 82, "I", { bold: true }) + txt(318, 104, "II", { bold: true }) + txt(304, 206, "III", { bold: true }) +
    txt(20, 60, "lead container") + txt(22, 146, "radioactive source") + txt(212, 222, "magnetic field into the page", { anchor: "middle" }));
}

export function electronThroughFoil(): string {
  return svg(260, 165, line(75, 80, 205, 80, { width: 3 }) + txt(212, 84, "Foil") + `<path d="M115 139.8 A60 60 0 0 0 180 80 A30 30 0 0 0 145 50.4" fill="none" stroke="${C.b}" stroke-width="1.8"/>` + txt(106, 146, "X", { anchor: "end", bold: true }) + txt(137, 50, "Y", { anchor: "end", bold: true }));
}

export function particlesNearWire(): string {
  return svg(365, 170, shift(14, line(70, 82, 250, 82, { width: 2.4, color: C.a }) + poly([[152, 82], [164, 76], [164, 88]], { fill: C.a, color: C.a }) + txt(258, 80, "Current-") + txt(258, 92, "carrying wire") +
    track("M225 20 Q160 114 95 20", { dash: true }) + track("M95 146 Q160 50 225 146", { dash: true }) + txt(82, 38, "Particle A’s path", { anchor: "end", size: 10 }) + txt(82, 130, "Particle B’s path", { anchor: "end", size: 10 })));
}

export function electronCurveAndGraphs(): string {
  let s = rect(120, 22, 180, 92, { fill: "#dbeafe", color: "#93c5fd" }) + txt(210, 15, "region of uniform magnetic field", { anchor: "middle" }) + ball(62, 48, "−") + arrow(70, 48, 118, 48) + txt(94, 41, "v", { italic: true, anchor: "middle" }) + txt(62, 34, "electron", { anchor: "middle" }) + track("M120 48 Q205 50 260 113", { dash: true, arrow: false });
  const c = ["M0 0 L52 -46", "M0 -48 L58 -30", "M0 0 Q48 -2 54 -52", "M0 0 Q4 -46 56 -50"];
  "ABCD".split("").forEach((l, i) => {
    const x = 30 + i * 84;
    s += txt(x + 28, 142, `Graph ${l}`, { bold: true, anchor: "middle" }) + axes(x, 216, 66, 62, "r", "v") + `<g transform="translate(${x} 216)">${path(c[i], { color: C.b, width: 1.8 })}</g>`;
  });
  return svg(360, 236, s);
}

export function protonRing(): string {
  let s = `<circle cx="150" cy="85" r="62" fill="none" stroke="${C.guide}" stroke-width="1.5"/>`;
  for (let i = 0; i < 8; i++) {
    const a = i * 45;
    s += `<g transform="rotate(${a} 150 85)">${rect(135, 18, 30, 10, { fill: C.a, color: C.a })}</g><g transform="rotate(${a + 22.5} 150 85)"><ellipse cx="150" cy="23" rx="3.5" ry="8" fill="${C.c}"/></g>`;
  }
  s += `<g transform="rotate(-75 150 85)">${rect(144, 17, 12, 12, { fill: C.b, color: C.b })}</g>`;
  return svg(400, 170, shift(50, s + txt(236, 34, "Bending magnets") + line(232, 32, 206, 40, { width: 1 }) + txt(68, 58, "Accelerating cavity", { anchor: "end", size: 10 }) + line(71, 57, 84, 66, { width: 1 }) + txt(236, 136, "Vacuum tube") + line(233, 132, 207, 110, { width: 1 }) + txt(66, 140, "Focusing magnets", { anchor: "end", size: 10 }) + line(69, 136, 90, 112, { width: 1 })));
}

export function carbonIonChamber(): string {
  return svg(395, 190, line(60, 50, 222, 50) + line(238, 50, 270, 50) + line(270, 50, 270, 160) + line(270, 160, 60, 160) + line(60, 160, 60, 50) + field(72, 62, 9, 4, 23, 28, "out") + ball(230, 16, "", 5) + txt(242, 20, "carbon-12 ion") + arrow(230, 22, 230, 50) +
    track("M230 52 A60 60 0 0 1 110 52", { dash: true }) + txt(278, 108, "deflection chamber", { size: 10 }) + txt(60, 178, "B = uniform magnetic field out of page"));
}

export function crossedFields(): string {
  return svg(370, 150, signs(60, 210, 22, "+", 4) + line(60, 30, 210, 30, { width: 3 }) + line(60, 116, 210, 116, { width: 3 }) + signs(60, 210, 132, "−", 4) + field(80, 45, 4, 3, 37, 28, "in") + line(20, 59, 228, 59, { dash: "5 4", head: "end", color: C.b }) +
    txt(218, 34, "positive plate") + txt(234, 58, "undeflected path of") + txt(234, 71, "cathode ray particles") + txt(218, 94, "magnetic field") + txt(218, 120, "negative plate"));
}

export function particlePDetector(): string {
  return svg(340, 185, rect(90, 30, 110, 118, {}) + field(105, 46, 4, 4, 27, 28, "out") + txt(82, 92, "B = 0.422 mT", { anchor: "end" }) + dot(240, 46, 3.5) + txt(248, 50, "P", { italic: true }) + txt(240, 26, "v = 2.675 × 10⁶ m s⁻¹", { anchor: "middle" }) + arrow(236, 46, 202, 46) +
    track("M200 46 A43 43 0 0 0 200 132", { dash: true, arrow: false }) + rect(201, 126, 18, 12, { fill: C.metal }) + txt(228, 160, "Detector") + line(226, 154, 214, 140, { width: 1 }) + dim(262, 48, 262, 131, "262 m", 268, 92, "start"));
}

export function cathodeTube(): string {
  return svg(360, 190, `<path d="M20 78 L130 78 Q165 20 215 20 L290 20 M20 116 L130 116 Q165 172 215 172 L290 172" fill="none" stroke="${C.axis}" stroke-width="1.5"/><ellipse cx="290" cy="96" rx="14" ry="76" fill="${C.body}" stroke="${C.axis}" stroke-width="1.5"/>` +
    rect(40, 88, 16, 18, { fill: C.metal }) + arrow(66, 88, 90, 88) + txt(78, 82, "v", { italic: true, anchor: "middle" }) + `<ellipse cx="105" cy="97" rx="4" ry="16" fill="none" stroke="${C.ink}"/>` + line(56, 97, 290, 97, { color: C.b }) +
    signs(180, 240, 56, "+", 5) + rect(180, 60, 60, 9, { fill: C.metal }) + rect(180, 125, 60, 9, { fill: C.metal }) + signs(180, 240, 146, "−", 5) + field(188, 78, 5, 3, 11, 19, "in") + txt(172, 60, "V", { italic: true, anchor: "end" }) + txt(172, 92, "B", { italic: true, anchor: "end" }) + dim(250, 70, 250, 124, "d", 256, 88, "start", true) +
    track("M180 97 Q240 100 288 148", { arrow: false }) + txt(309, 153, "X", { bold: true }));
}

// --- Short answer: electric fields ---

export function ballHeldStill(): string {
  return svg(320, 165, line(100, 45, 190, 45, { width: 3 }) + line(100, 110, 190, 110, { width: 3 }) + ball(145, 78, "+") + dim(88, 47, 88, 108, "1.4 × 10⁻³ m", 80, 82, "end") + line(145, 45, 145, 18) + line(145, 18, 245, 18) + line(245, 18, 245, 140) + line(245, 140, 145, 140) + line(145, 140, 145, 110) + cell(245, 72, "down") + txt(262, 76, "430 V") + txt(262, 16, "SIDE VIEW", { size: 10 }));
}

export function protonElectronPlates(): string {
  const v = (x: number, ch: string) => rect(x, 45, 16, 120, { fill: C.metal }) + steps(58, 154, 7).map((y) => txt(x + 8, y + 4, ch, { anchor: "middle", bold: true })).join("");
  return svg(330, 200, line(78, 45, 78, 25) + line(78, 25, 222, 25) + line(222, 25, 222, 45) + cell(142, 25, "left") + cell(158, 25, "left") + txt(150, 10, "650 V", { anchor: "middle", bold: true }) + v(70, "+") + v(214, "−") + ball(93, 62, "", 6) + txt(106, 66, "proton") + dot(210, 138, 3.5, C.a) + txt(202, 142, "electron", { anchor: "end" }) + dim(87, 178, 213, 178, "5 cm", 150, 193) + nts(280, 105));
}

export function electronMidPlates(): string {
  return svg(340, 170, hPlate(80, 290, 15, "+", 5) + rect(80, 120, 210, 14, { fill: C.metal }) + vField(steps(101, 269, 5), 31, 117) + ball(206, 76, "−", 6) + txt(74, 26, "V = 200 V", { anchor: "end" }) + txt(74, 131, "V = 0", { anchor: "end" }) + dim(62, 31, 62, 118, "1.00 cm", 56, 78, "end") + line(290, 127, 310, 127) + line(310, 127, 310, 145) + line(300, 145, 320, 145) + line(304, 150, 316, 150) + line(308, 155, 312, 155));
}

export function levitatedDrop(): string {
  return svg(350, 155, hPlate(120, 240, 18, "+", 5) + hPlate(120, 240, 118, "−", 5) + vField([132, 156, 204, 228], 34, 115) + ball(180, 76, "−", 9) + rect(28, 66, 36, 18, { fill: C.metal }) + txt(46, 98, "microscope", { anchor: "middle", size: 10 }) + dim(110, 33, 110, 117, "3.0 × 10⁻² m", 104, 54, "end") + line(240, 25, 285, 25) + line(285, 25, 285, 125) + line(285, 125, 240, 125) + cell(285, 67, "up") + cell(285, 83, "up") + line(270, 92, 300, 58, { head: "end", width: 1 }) + txt(304, 79, "5000 V"));
}

export function millikanChamber(): string {
  return svg(445, 205, shift(45, chamber({ right: [[242, 40, "Atomizer"], [242, 88, "Charged metal plate (+)"], [267, 131, "Microscope"], [242, 180, "Charged metal plate (−)"]], left: [[106, 52, "Oil droplets"], [80, 124, "X-ray source"], [80, 137, "(ionizing radiation)"], [106, 164, "Charged oil droplet"]] }) + line(238, 37, 200, 37, { width: 1 }) + line(109, 49, 146, 42, { width: 1 }) + rect(86, 121, 26, 13, { fill: C.metal }) + arrow(114, 128, 166, 128, C.a) + line(108, 158, 172, 132, { width: 1 })));
}

export function oilDropCircuit(): string {
  return svg(370, 185, line(95, 55, 135, 55, { width: 4 }) + line(150, 55, 200, 55, { width: 4 }) + line(95, 110, 200, 110, { width: 4 }) + poly([[139, 14], [139, 34], [133, 44]], { open: true }) + poly([[146, 14], [146, 34], [152, 44]], { open: true }) + txt(158, 24, "spray nozzle", { size: 10 }) + txt(88, 40, "metal plates", { anchor: "end", size: 10 }) + line(90, 42, 105, 53, { width: 1 }) + line(80, 44, 100, 107, { width: 1 }) +
    dot(142, 80, 2.8, C.b) + txt(142, 128, "oil drop", { anchor: "middle", size: 10 }) + line(142, 118, 142, 84, { width: 1 }) + rect(20, 74, 50, 13, { fill: C.metal }) + txt(45, 102, "microscope", { anchor: "middle", size: 10 }) +
    line(200, 55, 200, 40) + line(200, 40, 240, 40) + line(240, 40, 240, 150) + line(200, 110, 200, 150) + line(200, 150, 325, 150) + `<circle cx="240" cy="115" r="10" fill="#fff" stroke="${C.ink}" stroke-width="1.3"/>` + txt(240, 119, "V", { anchor: "middle", bold: true }) +
    line(240, 70, 267, 70, { head: "end" }) + rect(268, 50, 10, 40, { fill: "#fff" }) + line(273, 50, 273, 28) + line(273, 90, 273, 150) + line(273, 28, 288, 28) + line(288, 28, 303, 20) + dot(288, 28, 2) + dot(305, 28, 2) + line(305, 28, 325, 28) + line(325, 28, 325, 65) + rect(313, 65, 24, 45, { fill: "#fff" }) + txt(325, 79, "+", { anchor: "middle", bold: true }) + txt(325, 105, "−", { anchor: "middle", bold: true }) + line(325, 110, 325, 150) + txt(325, 166, "high voltage unit", { anchor: "middle", size: 10 }));
}

export function bromideIon(): string {
  return svg(320, 160, hPlate(110, 260, 18, "+", 5) + hPlate(110, 260, 122, "−", 5) + vField([125, 155, 185, 215, 245], 34, 119) + `<circle cx="185" cy="78" r="14" fill="#fff" stroke="${C.ink}" stroke-width="1.3"/>` + txt(185, 82, "Br⁻", { anchor: "middle", bold: true }) + rect(42, 68, 44, 20, { fill: C.metal }) + txt(64, 102, "microscope", { anchor: "middle", size: 10 }));
}

export function sphereBetweenPN(): string {
  return svg(345, 175, rect(95, 25, 80, 90, {}) + line(120, 35, 120, 105, { width: 4 }) + line(150, 35, 150, 105, { width: 4 }) + line(120, 34, 120, 8, { dash: "3 3", width: 1 }) + line(150, 34, 150, 8, { dash: "3 3", width: 1 }) + dim(121, 15, 149, 15, "d", 160, 14, "middle", true) + dot(125, 62, 3.5, C.b) + arrow(128, 62, 145, 62) + txt(112, 104, "P", { anchor: "middle", bold: true }) + txt(162, 104, "N", { anchor: "middle", bold: true }) +
    line(120, 85, 70, 85) + line(70, 85, 70, 145) + line(70, 145, 210, 145) + line(210, 145, 210, 85) + line(210, 85, 150, 85) + cell(140, 145, "left") + txt(140, 168, "V", { anchor: "middle", italic: true }) + line(210, 145, 210, 153) + line(201, 153, 219, 153) + line(205, 157, 215, 157) + line(208, 161, 212, 161) + txt(226, 158, "earth connection"));
}

export function fieldPaths(): string {
  return svg(370, 185, txt(88, 28, "Upper plate", { anchor: "end" }) + txt(88, 138, "Lower plate", { anchor: "end" }) + line(95, 25, 300, 25, { width: 3 }) + line(95, 135, 300, 135, { width: 3 }) + steps(102, 294, 13).map((x) => line(x, 133, x, 28, { color: C.c, width: 1, head: "end" })).join("") +
    ball(48, 80, "", 5) + txt(38, 84, "−q", { anchor: "end", italic: true }) + arrow(54, 80, 90, 80) + txt(70, 73, "v", { italic: true, anchor: "middle" }) + track("M95 80 Q210 78 296 42", { dash: true }) + track("M95 80 Q210 82 296 120", { dash: true }) + ball(258, 58, "1", 9) + ball(238, 103, "2", 9) +
    dim(312, 26, 312, 134, "5.00 cm", 318, 84, "start") + dim(95, 152, 300, 152, "10.0 cm", 198, 168) + txt(42, 52, "NOT TO", { bold: true, size: 9, anchor: "middle" }) + txt(42, 62, "SCALE", { bold: true, size: 9, anchor: "middle" }));
}

export function electronAt30(): string {
  return svg(330, 160, hPlate(60, 260, 18, "−", 8) + hPlate(60, 260, 122, "+", 8) + txt(300, 30, "0 V", { anchor: "middle" }) + txt(300, 134, "10 V", { anchor: "middle" }) + dim(272, 33, 272, 121, "5 cm", 280, 80, "start") + ball(62, 114, "−", 6) + arrow(68, 111, 130, 75) + txt(72, 72, "4 × 10⁶ m s⁻¹") + path("M98 114 A34 34 0 0 0 93 97") + txt(104, 110, "30°") + line(70, 114, 125, 114, { dash: "3 3", width: 1 }));
}

export function launchAt30(): string {
  return svg(395, 170, signs(80, 260, 20, "+", 6) + line(80, 28, 260, 28, { width: 3 }) + line(80, 130, 260, 130, { width: 3 }) + signs(80, 260, 146, "−", 6) + txt(262, 16, "parallel charged plates", { size: 10 }) + arrow(80, 129, 122, 105) + dot(128, 101, 4, C.b) + txt(138, 102, "+2.0 µC") + txt(76, 108, "4.00 m s⁻¹", { anchor: "end" }) + path("M108 130 A28 28 0 0 0 104 115") + txt(113, 126, "30°") + dim(225, 30, 225, 128, "2.00 m", 219, 72, "end") + line(260, 28, 295, 28) + line(295, 28, 295, 130) + line(295, 130, 260, 130) + cell(295, 70, "up") + cell(295, 86, "up") + txt(311, 82, "2000 V"));
}

export function gravityAndElectric(): string {
  return svg(375, 250, arrow(180, 10, 180, 38) + txt(188, 28, "g", { italic: true }) + txt(118, 55, "−q", { anchor: "end" }) + arrow(124, 51, 150, 51) + txt(150, 72, "v = 4.32 × 10⁶ m s⁻¹", { anchor: "end" }) + line(90, 92, 240, 92) + txt(246, 96, "ground") + vField(steps(150, 290, 5), 130, 235) + txt(230, 122, "E = 5.5 × 10⁴ V m⁻¹") + txt(104, 180, "−q", { anchor: "end" }) + arrow(110, 176, 140, 176) + txt(142, 200, "v = 4.32 × 10⁶ m s⁻¹", { anchor: "end" }));
}

export function twoProjectedCharges(): string {
  const one = (x: number, n: number, end: number) =>
    txt(x + 32, 14, `PARTICLE q_${n}`, { bold: true }) + line(x, 32, x + 140, 32, { width: 4 }) + line(x, 120, x + 140, 120, { width: 4 }) + txt(x - 6, 36, "+", { anchor: "end", bold: true }) + txt(x - 6, 124, "−", { anchor: "end", bold: true }) + txt(x, 66, `q_${n}`) + txt(x + 16, 66, `/ u_${n}`) + track(`M${x} 74 Q${x + end * 0.75} 76 ${x + end} 117`) + arrow(x + 136, 34, x + 136, 116, C.a) + txt(x + 112, 62, `E_${n}`);
  return svg(370, 135, one(28, 1, 124) + one(215, 2, 82));
}

export function protonRangePlates(): string {
  return svg(320, 165, line(150, 30, 150, 12) + txt(157, 20, "+ 1 mV") + line(60, 30, 250, 30, { width: 3 }) + line(60, 130, 250, 130, { width: 3 }) + line(150, 130, 150, 148) + arrow(80, 129, 120, 104) + dot(128, 99, 7) + txt(74, 104, "1 m s⁻¹", { anchor: "end" }) + txt(110, 127, "30°") + path("M106 130 A26 26 0 0 0 102 116") + dim(264, 32, 264, 128, "1 m", 271, 84, "start"));
}

export function chargeTrajectory34cm(): string {
  return svg(360, 175, hPlate(120, 300, 15, "+", 7) + hPlate(120, 300, 118, "−", 7) + dot(66, 58, 4.5, C.b) + arrow(72, 58, 118, 58) + txt(84, 46, "v = 2.5 × 10³ m s⁻¹", { anchor: "middle", size: 10 }) + txt(74, 76, "m = 6.0 × 10⁻⁷ kg", { anchor: "middle", size: 10 }) + line(120, 58, 300, 58, { dash: "3 3", width: 1, color: C.c }) + track("M120 58 Q205 62 254 117", { arrow: false }) + dim(276, 60, 276, 117, "0.0040 m", 282, 92, "start") + dim(120, 146, 254, 146, "0.34 m", 187, 162));
}

export function minimumSpeedPlates(): string {
  return svg(360, 175, line(205, 14, 205, 32) + txt(212, 24, "+", { bold: true, size: 14 }) + line(120, 32, 290, 32, { width: 3 }) + line(120, 130, 290, 130, { width: 3 }) + line(205, 130, 205, 150) + txt(212, 150, "−", { bold: true, size: 14 }) + line(120, 18, 120, 146, { dash: "4 3", width: 1 }) + line(290, 18, 290, 146, { dash: "4 3", width: 1 }) + dim(122, 48, 288, 48, "4.9 × 10⁻² m", 205, 62) + ball(80, 81, "+") + arrow(89, 81, 114, 81) + txt(101, 74, "v", { italic: true, anchor: "middle" }) + line(70, 130, 118, 130, { dash: "4 3", width: 1 }) + dim(80, 90, 80, 129, "8.4 × 10⁻³ m", 74, 113, "end"));
}

// --- Short answer: magnetic fields ---

export function radiusVelocityGraph(): string {
  return svg(360, 370, field(120, 20, 6, 5, 22, 20, "out") + track("M197 128 L197 82 A28 28 0 0 0 141 82 L141 112", {}) + txt(204, 132, "e⁻") + txt(204, 115, "v", { italic: true }) + dot(197, 128, 3) + line(169, 82, 149, 62, { head: "end", width: 1 }) + txt(166, 68, "r", { italic: true }) + txt(258, 50, "Uniform B field") + txt(258, 63, "directed out") + txt(258, 76, "the page") +
    graph({ x: 65, y: 155, w: 260, h: 165, xMax: 9, yMax: 3.3, xTicks: [1, 2, 3, 4, 5, 6, 7, 8], yTicks: [0, 1, 2, 3], xLabel: "Velocity of electron (× 10⁶ m s⁻¹)", yLabel: "Radius (× 10⁻³ m)", fn: (x) => 0.375 * x, fnTo: 8.4, points: [[2, 0.75], [4, 1.5], [6, 2.28], [8, 3]] }));
}

export function pathsPQ(): string {
  return svg(270, 210, field(40, 25, 4, 4, 58, 52, "in") + txt(46, 58, "B = 1.0 T") + track("M40 104 Q150 104 196 22", { dash: true, arrow: false }) + `<path d="M40 104 A78 78 0 0 1 118 182" fill="none" stroke="${C.b}" stroke-width="1.7"/>` + txt(184, 62, "Path P") + txt(122, 156, "Path Q"));
}

export function positronAxes(): string {
  return svg(300, 215, line(60, 115, 250, 115, { color: C.guide }) + line(150, 205, 150, 25, { color: C.guide }) + line(80, 158, 222, 71, { color: C.guide }) + txt(258, 119, "x", { italic: true }) + txt(150, 18, "z", { italic: true, anchor: "middle" }) + txt(228, 70, "y", { italic: true }) + line(150, 115, 228, 115, { color: C.a, width: 2.4, head: "end" }) + txt(218, 134, "B", { italic: true, bold: true }) + line(150, 115, 199, 66, { color: C.c, width: 2.8, head: "end" }) + txt(190, 58, "v", { italic: true, bold: true }) + path("M178 115 A28 28 0 0 0 170 95") + txt(182, 110, "45°") + ball(150, 115, "+"));
}

export function bromineSpectrometer(): string {
  return svg(405, 190, `<g transform="rotate(-16 75 95)">${rect(25, 72, 100, 46, { fill: "#fff" })}</g>` + txt(72, 88, "ions", { anchor: "middle" }) + arrow(40, 105, 112, 84) + txt(98, 142, "ion accelerator", { anchor: "middle" }) + line(88, 130, 80, 112, { width: 1 }) +
    `<path d="M166 38 A96 96 0 0 1 262 104 L240 113 A72 72 0 0 0 171 62 Z M172 82 A52 52 0 0 1 222 120 L200 128 A28 28 0 0 0 178 106 Z" fill="${C.axis}"/>` + track("M124 81 L168 72 A63 63 0 0 1 231 117 L243 150") + txt(272, 38, "uniform magnetic field", { size: 10 }) + line(270, 38, 238, 62, { width: 1 }) + `<g transform="rotate(-16 250 168)">${rect(222, 154, 54, 26, { fill: "#fff" })}</g>` + txt(250, 171, "detector", { anchor: "middle", size: 10 }));
}

export function helixAt62(): string {
  return svg(320, 170, txt(235, 20, "B = 160 mT", { italic: true }) + [35, 85, 135].map((y) => line(60, y, 280, y, { color: C.a, head: "end" })).join("") + dot(115, 122, 4) + line(115, 122, 162, 34, { dash: "5 4", color: C.b, width: 1.8, head: "end" }) + path("M157 85 A22 22 0 0 0 145 66") + txt(160, 76, "62°") + txt(118, 74, "2.50 × 10⁶ m s⁻¹", { anchor: "end", size: 10 }));
}

export function cloudChamber(): string {
  return svg(340, 215, txt(170, 16, "B = 1.95 × 10⁻⁶ T", { anchor: "middle", italic: true }) + field(80, 38, 4, 4, 60, 52, "in") + `<circle cx="170" cy="112" r="56" fill="none" stroke="${C.ink}" stroke-width="1.5"/>` + track("M168 167 Q172 112 218 100", { dash: true }) + line(70, 125, 115, 125, { width: 1 }) + txt(66, 129, "Cloud", { anchor: "end" }) + txt(66, 142, "chamber", { anchor: "end" }) + line(192, 118, 266, 125, { width: 1 }) + txt(270, 124, "Path of") + txt(270, 137, "particle"));
}

export function particlesXY(): string {
  const one = (x: number, l: string) => txt(x, 16, l, { italic: true, anchor: "middle", bold: true }) + ball(x, 32, "+") + arrow(x, 42, x, 62);
  return svg(330, 190, one(85, "X") + steps(70, 175, 7).map((y) => line(35, y, 135, y, { color: C.a, width: 1.2, head: "end" })).join("") + one(245, "Y") + field(189, 76, 5, 5, 28, 24, "in"));
}

export function quarterCircle(): string {
  return svg(220, 175, `<rect x="45" y="15" width="130" height="125" fill="none" stroke="${C.ink}" stroke-dasharray="4 3"/>` + field(58, 28, 7, 7, 17.5, 17, "in") + track("M115 162 L115 140 A60 60 0 0 1 175 80 L192 80") + dot(115, 162, 3) + txt(122, 168, "e⁻"));
}

export function massSpectrometerStages(): string {
  return svg(340, 200, txt(75, 18, "Stage 1", { bold: true, anchor: "middle" }) + txt(235, 18, "Stage 2", { bold: true, anchor: "middle" }) + line(150, 28, 150, 112) + line(150, 124, 150, 175) + field(168, 40, 6, 6, 27, 25, "in") + line(52, 100, 52, 136, { width: 3 }) + line(100, 96, 100, 113, { width: 4 }) + line(100, 123, 100, 140, { width: 4 }) + dot(66, 118, 3) + track("M66 118 L150 118 L160 118 A32 32 0 0 0 160 54 L152 54", { dash: true }) + dim(142, 55, 142, 86, "r", 135, 74, "end", true) + line(52, 136, 52, 172) + line(52, 172, 100, 172) + line(100, 172, 100, 140) + cell(76, 172, "left") + txt(76, 194, "3000 V", { anchor: "middle" }) + txt(235, 192, "B = 0.5 T", { anchor: "middle" }));
}

export function velocitySelector(): string {
  let s = "";
  for (const y of [18, 62, 100, 138, 182]) for (const x of [110, 150, 190, 230, 270]) s += endOn(x, y, "in", 7);
  return svg(320, 200, s + rect(100, 34, 180, 13, { fill: "#fff" }) + signs(102, 278, 45, "+", 14) + rect(100, 153, 180, 13, { fill: "#fff" }) + signs(102, 278, 163, "−", 14) + dot(40, 100, 4, C.b) + arrow(46, 100, 80, 100) + txt(40, 118, "+q", { anchor: "middle" }));
}

export function circlesAB(): string {
  const one = (x: number, l: string, kind: "in" | "out") => {
    const cw = kind === "out";
    const a = (deg: number) => {
      const r = (deg * Math.PI) / 180;
      const px = x + 65 + 46 * Math.cos(r);
      const py = 100 - 46 * Math.sin(r);
      const k = cw ? 1 : -1;
      const tx = Math.sin(r) * k;
      const ty = Math.cos(r) * k;
      return poly([[px + tx * 7, py + ty * 7], [px - tx * 4 - ty * 5, py - ty * 4 + tx * 5], [px - tx * 4 + ty * 5, py - ty * 4 - tx * 5]], { fill: C.b, color: C.b, width: 1 });
    };
    const p = cw ? 55 : 125;
    const r = (p * Math.PI) / 180;
    return rect(x, 35, 130, 130, {}) + field(x + 10, 45, 6, 6, 22, 22, kind) + `<circle cx="${x + 65}" cy="100" r="46" fill="none" stroke="${C.b}" stroke-width="1.7"/>` + [0, 90, 180, 270].map(a).join("") + dot(x + 65 + 46 * Math.cos(r), 100 - 46 * Math.sin(r), 4) + txt(x + 65, 14, l, { anchor: "middle", bold: true }) + line(x + 65, 18, x + 65 + 44 * Math.cos(r), 97 - 46 * Math.sin(r), { width: 1 });
  };
  return svg(330, 190, one(20, "particle A", "out") + one(180, "particle B", "in") + nts(165, 184));
}

export function protonCircle(): string {
  let s = "";
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) s += endOn(75 + c * 34, 30 + r * 38, "in", 5);
  return svg(320, 175, rect(20, 10, 280, 155, {}) + s + `<circle cx="150" cy="88" r="46" fill="none" stroke="${C.b}" stroke-width="1.7" stroke-dasharray="4 4"/>` + arrow(196, 88, 196, 46) + dot(196, 88, 4.5) + txt(204, 92, "proton"));
}

export function electronHelix(): string {
  const pt = (t: number): Pt => [122 + (30 * t) / (2 * Math.PI) - 10 * Math.sin(t), 90 + 42 * Math.cos(t)];
  let s = "";
  for (let k = 0; k < 9; k++) {
    const seg = steps(k * Math.PI, (k + 1) * Math.PI, 24).map(pt);
    s += poly(seg, { open: true, color: C.b, width: 1.7, dash: k % 2 ? "4 3" : undefined });
  }
  return svg(330, 200, txt(285, 18, "B field", { anchor: "middle", italic: true }) + [30, 60, 90, 120, 150].map((y) => line(300, y, 60, y, { color: C.a, width: 1.2 }) + poly([[272, y], [282, y - 4], [282, y + 4]], { fill: C.a, color: C.a, width: 1 })).join("") + s + line(101, 182, 120, 134, { color: C.b, width: 1.8 }) + poly([[112, 154], [113, 164], [105, 161]], { fill: C.b, color: C.b, width: 1 }) + path("M94 150 A20 20 0 0 0 107 168") + txt(88, 168, "70°", { anchor: "end" }) + txt(116, 178, "electron path"));
}

export function subatomicArc(): string {
  return svg(350, 195, field(130, 25, 4, 7, 34, 24, "in") + dot(66, 37, 4.5, C.b) + track("M66 37 L150 37 A60 60 0 0 1 150 157 L90 157") + txt(62, 24, "v = 5.3 × 10⁶ m s⁻¹", { anchor: "middle", size: 10 }) + txt(62, 58, "q = −1.6 × 10⁻¹⁹ C", { anchor: "middle", size: 10 }) + dim(256, 38, 256, 156, "9.96 × 10⁻⁴ m", 262, 100, "start") + txt(182, 188, "B = 12.5 T", { anchor: "middle", italic: true }));
}
