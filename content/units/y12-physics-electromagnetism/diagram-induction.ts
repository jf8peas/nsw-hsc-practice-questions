// Pure SVG builders for the electromagnetic induction diagrams in Module 6 (Electromagnetism).
// Every one is redrawn in code from the source paper (constitution Principle V): no scans or
// copied images. Photographs and cartoons are replaced by schematics.

import { C, txt, line, poly, path, rect, dot, svg, dim, field, cell, graph, track, arrow, nts, steps, shift, circle, ellipse, group, meter, ac, lamp, label, hLines, magnet, solenoid, winding, symbol, coreTransformer, curve, stepLine, fourGraphs, midAxes, pylon, box, type Pt } from "./diagram-kit";

// --- Multiple choice: flux ---

export function loopAt55(): string {
  return svg(340, 150, hLines(40, 270, [30, 75, 120]) + txt(222, 20, "B = 0.50 T", { italic: true }) + line(135.5, 103.7, 164.5, 46.3 + 8, { width: 6, color: C.axis }) + path("M176 75 A24 24 0 0 0 164 55") + txt(180, 66, "55°") + label(118, 52, "single loop of wire", 158, 62, "end") + txt(200, 142, "side view of coil", { bold: true, size: 10 }));
}

export function ringInField(): string {
  return svg(260, 175, field(40, 28, 7, 6, 30, 25, "in") + line(130, 5, 130, 48, { width: 1 }) + circle(130, 92, 44, { width: 3 }));
}

export function fourLoops(): string {
  const one = (x: number, y: number, l: string, r: number, n: number) => group(x, y, txt(0, 38, l, { bold: true }) + hLines(18, 140, steps(8, 66, n)) + ellipse(75, 37, r * 0.42, r, { width: 1.8 }));
  return svg(350, 180, one(10, 5, "L", 32, 5) + one(190, 5, "N", 32, 3) + one(10, 95, "M", 17, 3) + one(190, 95, "O", 17, 5));
}

export function squareLoopTilted(): string {
  return svg(380, 180, txt(80, 14, "TOP VIEW", { anchor: "middle", size: 10 }) + txt(285, 14, "SIDE VIEW", { anchor: "middle", size: 10 }) + field(25, 32, 5, 5, 28, 26, "in") + rect(40, 40, 82, 88, { width: 5, color: C.axis }) + dim(40, 150, 122, 150, "0.15 m", 81, 166) + txt(168, 34, "B = 5.2 T", { italic: true, color: C.a }) +
    hLines(205, 365, [35, 62, 89, 116, 143]) + line(258, 127, 302, 51, { width: 7, color: C.axis }) + dim(243, 119, 287, 43, "0.15 m", 250, 74, "end") + path("M304 89 A24 24 0 0 0 292 68") + txt(306, 80, "60°"));
}

export function rectCoilField(): string {
  return svg(300, 165, field(30, 18, 10, 9, 22, 16, "in") + rect(64, 42, 116, 80, { width: 2 }) + txt(240, 26, "B = 0.03 T"));
}

// --- Multiple choice: induced emf ---

export function barOnRailsOut(): string {
  return svg(320, 165, txt(170, 14, "B (out of page)", { anchor: "middle", bold: true }) + field(80, 32, 10, 6, 20, 21, "out") + line(45, 38, 280, 38, { width: 4, color: C.axis }) + line(45, 132, 280, 132, { width: 4, color: C.axis }) + line(280, 36, 280, 134, { width: 4, color: C.axis }) + rect(172, 30, 14, 110, { fill: "#fdba74" }) + arrow(168, 85, 130, 85) + txt(148, 78, "v", { bold: true }) + dim(55, 42, 55, 128, "w", 47, 89, "end", true));
}

export function conductorAmmeter(): string {
  return svg(340, 180, field(95, 45, 4, 3, 40, 45, "in") + rect(108, 22, 9, 130, { fill: C.metal }) + path("M112 22 Q112 8 80 8 L45 8 L45 75 M112 152 Q112 168 80 168 L45 168 L45 98") + meter(45, 87, "A", 11) + arrow(118, 68, 170, 68) + txt(144, 62, "F", { italic: true, anchor: "middle" }) + txt(176, 66, "direction of movement of", { size: 10 }) + txt(176, 78, "conductor through the field", { size: 10 }) + txt(102, 118, "conductor", { anchor: "end", size: 10 }));
}

export function rodUResistor(): string {
  return svg(340, 190, field(80, 20, 5, 6, 45, 28, "in") + poly([[300, 45], [60, 45], [60, 75], [54, 79], [66, 86], [54, 93], [66, 100], [60, 104], [60, 135], [300, 135]], { open: true, width: 3, color: C.axis }) + txt(46, 94, "9.0 Ω", { anchor: "end" }) + rect(150, 24, 9, 132, { fill: C.metal }) + label(190, 20, "rod", 160, 30) + dim(138, 26, 138, 154, "40 cm", 132, 118, "end") + arrow(160, 90, 205, 90) + txt(210, 94, "v = 6.2 m/s", { size: 10 }) + dim(290, 48, 290, 132, "30 cm", 297, 94, "start") + txt(205, 182, "B = 0.33 T", { italic: true }));
}

export function loopAtoB(): string {
  return svg(320, 175, field(25, 18, 12, 7, 24, 23, "in") + circle(97, 87, 42) + txt(85, 80, "A", { anchor: "middle", bold: true }) + txt(205, 80, "B", { anchor: "middle", bold: true }));
}

export function magnetRingGraphs(): string {
  const f = [
    (u: number) => Math.exp(-(((u - 0.3) / 0.1) ** 2)) + Math.exp(-(((u - 0.66) / 0.1) ** 2)),
    (u: number) => Math.exp(-(((u - 0.45) / 0.18) ** 2)),
    (u: number) => Math.exp(-(((u - 0.3) / 0.12) ** 2)) - Math.exp(-(((u - 0.68) / 0.12) ** 2)),
    (u: number) => 1 - 2 / (1 + Math.exp(-(u - 0.45) * 28)),
  ];
  return svg(340, 330, magnet(160, 6, 20, 56, ["S", "N"]) + ellipse(170, 80, 50, 11) + txt(226, 84, "wire ring") + arrow(170, 92, 170, 114) +
    fourGraphs(28, 138, 165, 100, (i) => midAxes(6, 46, 118, 32, "t", "I") + curve(6, 46, 108, 26, f[i])));
}

export function fluxFiveTimes(): string {
  const X = (t: number) => 40 + t * 28;
  return svg(350, 160, arrow(40, 75, 335, 75) + line(40, 145, 40, 12, { head: "end" }) + txt(340, 79, "t", { italic: true }) + txt(34, 18, "Φ", { anchor: "end" }) +
    poly([[40, 28], [X(1.4), 28], [X(2.3), 125], [X(6.9), 125], [X(9.1), 62], [X(10.3), 62]], { open: true, color: C.b, width: 2 }) +
    ([["P", 0.8], ["Q", 1.84], ["R", 4.6], ["S", 8.65], ["T", 9.8]] as Array<[string, number]>).map(([l, t]) => line(X(t), 71, X(t), 79) + txt(X(t) + (l === "Q" ? 8 : 0), 92, l, { anchor: "middle", bold: true })).join(""));
}

export function triangularBGraphs(): string {
  const tri = (u: number) => { const p = (u * 2) % 1; return p < 0.5 ? -1 + 4 * p : 3 - 4 * p; };
  const f = [tri, (u: number) => -tri(u), (u: number) => -Math.cos(u * 4 * Math.PI), (u: number) => ((u * 2) % 1 < 0.5 ? -1 : 1)];
  const big = poly(steps(0, 1, 5).map((u): Pt => [115 + u * 110, 50 - (Math.round(u * 4) % 2 ? 26 : -26)]), { open: true, color: C.b, width: 1.8 });
  const g = (i: number) => {
    if (i < 2) return poly(steps(0, 1, 5).map((u): Pt => [6 + u * 100, 46 - (Math.round(u * 4) % 2 ? 24 : -24) * (i ? -1 : 1)]), { open: true, color: C.b, width: 1.8 });
    if (i === 2) return curve(6, 46, 100, 24, f[2]);
    return stepLine(6, 46, [[0, -24], [25, -24], [25, 24], [50, 24], [50, -24], [75, -24], [75, 24], [100, 24]]);
  };
  return svg(340, 300, midAxes(115, 50, 130, 38, "t", "B") + big + fourGraphs(28, 110, 165, 98, (i) => midAxes(6, 46, 118, 34, "t", "ε") + g(i)));
}

export function ringThrownGraphs(): string {
  const f = [() => 0.8, (u: number) => 0.8 - 1.6 * u, () => 0, (u: number) => 3.2 * u * (1 - u)];
  const curtain = path("M150 38 L150 100 M210 38 L210 100") + ellipse(180, 100, 30, 8) ;
  return svg(350, 330, ellipse(70, 100, 34, 9, { width: 2.4 }) + txt(70, 124, "1", { anchor: "middle" }) + curtain + ellipse(180, 38, 30, 8, { width: 2.4 }) + arrow(230, 90, 230, 48) + txt(180, 124, "2", { anchor: "middle" }) + ellipse(290, 100, 34, 9, { width: 2.4 }) + txt(290, 124, "3", { anchor: "middle" }) + txt(238, 24, "metal ring", { size: 10 }) + line(236, 22, 206, 33, { width: 0.9 }) + txt(143, 72, "curtain", { anchor: "end", size: 10 }) +
    fourGraphs(28, 152, 170, 92, (i) => midAxes(16, 42, 100, 30, "time", "EMF") + curve(16, 42, 84, 28, f[i])));
}

export function loopsNearWire(): string {
  const one = (x: number, l: string, dx: number, dy: number) => group(x, 0, arrow(20, 105, 20, 20) + txt(12, 65, "I", { italic: true, anchor: "end" }) + rect(38, 42, 24, 34, { width: 1.8 }) + arrow(dx ? 62 : 50, dy ? 42 : 59, (dx ? 62 : 50) + dx, (dy ? 42 : 59) + dy) + txt((dx ? 62 : 50) + dx + 5, (dy ? 42 : 59) + dy + 2, "v", { italic: true }) + txt(42, 128, `(${l})`, { anchor: "middle" }));
  return svg(400, 138, one(10, "I", 28, 0) + one(130, "II", 22, -20) + one(255, "III", 0, -28) + txt(392, 72, "Top View", { anchor: "end", size: 10 }));
}

export function tiltedFieldCoil(): string {
  let s = "";
  for (let i = 0; i < 9; i++) s += line(12 + i * 20, 54, 107 + i * 20, 149, { color: C.a, width: 1, head: "end" });
  s += poly([[88, 74], [150, 34], [150, 82], [124, 99], [124, 130]], { open: true, width: 2.2 }) + poly([[88, 74], [88, 122], [114, 105], [114, 130]], { open: true, width: 2.2 }) + line(119, 12, 119, 175, { dash: "4 3", width: 1 }) + meter(119, 148, "V", 11);
  return svg(370, 195, s + txt(119, 10, "Vertical axis of rotation", { anchor: "middle", size: 10 }) + txt(108, 52, "r", { italic: true, bold: true }) + txt(80, 102, "l", { italic: true, bold: true, anchor: "end" }) + line(300, 30, 300, 160, { dash: "4 3", width: 1 }) + txt(300, 22, "Vertical axis of rotation", { anchor: "middle", size: 10 }) + line(300, 80, 350, 80, { width: 1 }) + line(300, 80, 338, 118, { color: C.a, head: "end" }) + txt(318, 95, "45°", { size: 10 }) + txt(326, 134, "B-field", { size: 10 }) + txt(300, 180, "Side view", { anchor: "middle", size: 10 }));
}

export function fourLoopChanges(): string {
  const cap = [["The loop is rotated 90°", "in 2.0 s."], ["The magnetic field is", "reduced to zero in 4.0 s."], ["The loop’s radius doubles", "in 2.0 s."], ["The direction of the magnetic", "field is reversed in 2.0 s."]];
  return svg(360, 330, "STUV".split("").map((l, i) => group((i % 2) * 185, Math.floor(i / 2) * 165, txt(4, 14, `(${l})`, { bold: true }) + txt(26, 14, cap[i][0], { size: 10 }) + txt(26, 27, cap[i][1], { size: 10 }) + field(25, 48, 5, 5, 28, 25, "in") + circle(78, 98, 38, { width: 2 }) + txt(120, 72, "B", { bold: true }) + (i === 0 ? line(78, 40, 78, 156, { dash: "4 3", width: 1 }) + track("M66 46 A13 5 0 1 0 90 46") : ""))).join(""));
}

export function cosineFlux(): string {
  const x0 = 60;
  const w = 250;
  let s = "";
  for (const v of [-0.03, -0.015, 0, 0.015, 0.03]) s += line(x0, 85 - v * 2000, x0 + w, 85 - v * 2000, { color: C.grid, width: 1 });
  for (let i = 1; i <= 5; i++) s += line(x0 + i * 50, 25, x0 + i * 50, 145, { color: C.grid, width: 1 }) + txt(x0 + i * 50, 98, `0.0${i}`, { anchor: "middle", size: 9 });
  return svg(350, 160, s + arrow(x0, 85, x0 + w + 14, 85) + line(x0, 145, x0, 12, { head: "end" }) + curve(x0, 85, w, 60, (u) => Math.cos(u * 2.5 * Math.PI)) + txt(x0 - 6, 29, "0.03", { anchor: "end", size: 10 }) + txt(x0 - 6, 149, "−0.03", { anchor: "end", size: 10 }) + txt(x0 + 8, 14, "Φ (Wb)") + txt(x0 + w + 16, 98, "t (s)", { size: 10 }));
}

export function barAcrossFieldUp(): string {
  return svg(220, 150, [40, 80, 120, 160].map((x) => line(x, 140, x, 15, { color: C.a, head: "end" })).join("") + txt(170, 24, "B", { italic: true }) + rect(58, 52, 8, 50, { fill: C.axis }) + arrow(66, 77, 118, 77) + txt(126, 81, "v", { italic: true }));
}

export function peakTrough(): string {
  const f = (u: number) => 0.92 * Math.exp(-(((u - 0.42) / 0.07) ** 2)) - 1.08 * Math.exp(-(((u - 0.58) / 0.06) ** 2));
  return svg(330, 190, line(30, 90, 300, 90, { dash: "3 3", width: 1 }) + curve(30, 90, 270, 72, f) + line(40, 25, 145, 25, { dash: "3 3", width: 1 }) + dim(46, 27, 46, 88, "A", 54, 62, "start") + line(185, 166, 292, 166, { dash: "3 3", width: 1 }) + dim(284, 92, 284, 164, "B", 292, 132, "start") + nts(262, 40));
}

export function coilOutOfPage(): string {
  return svg(240, 160, field(45, 22, 4, 4, 48, 36, "out") + path("M108 150 L108 128 L72 128 Q66 128 66 122 L66 42 Q66 36 72 36 L160 36 Q166 36 166 42 L166 122 Q166 128 160 128 L124 128 L124 150", { width: 2 }));
}

export function wireAboveLoop(): string {
  return svg(280, 145, txt(125, 14, "current-carrying straight wire", { anchor: "middle" }) + line(60, 32, 190, 32, { width: 2 }) + poly([[131, 32], [119, 26], [119, 38]], { fill: C.ink }) + txt(128, 50, "I", { italic: true, anchor: "middle" }) + circle(125, 98, 32, { width: 2 }) + txt(168, 102, "loop of wire"));
}

export function fluxEmfGraphs(): string {
  const tk = (x: number, y: number) => ["1", "2", "3", "4"].map((k, i) => line(x + (i + 1) * 28, y - 2, x + (i + 1) * 28, y + 2) + txt(x + (i + 1) * 28, y + 14, `t_${k}`, { anchor: "middle", size: 10 })).join("") + txt(x - 2, y + 14, "0", { anchor: "end", size: 10 });
  const ax = (yl: string) => arrow(6, 62, 136, 62) + arrow(6, 62, 6, 6) + txt(1, 14, yl, { anchor: "end" }) + txt(140, 66, "t", { italic: true }) + tk(6, 62);
  const p: Pt[][] = [
    [[0, 34], [56, 34], [56, 0], [84, 0], [84, 12], [112, 12]],
    [[0, 34], [28, 34], [28, 7], [56, 7], [56, 0], [84, 0], [84, 24], [112, 24]],
    [[0, 34], [28, 0], [56, 36], [84, 36], [112, 26]],
    [[0, 0], [28, 42], [56, 0], [84, 0], [112, 12]],
  ];
  return svg(350, 300, group(100, 2, ax("Φ") + stepLine(6, 62, [[0, 0], [28, 42], [56, 0], [84, 0], [112, 12]])) + fourGraphs(26, 100, 172, 100, (i) => group(0, 8, ax("ε") + stepLine(6, 62, p[i]))));
}

export function aeroplane(): string {
  let s = "";
  for (let i = 0; i < 6; i++) s += line(108 + i * 45, 35, 66 + i * 45, 125, { color: C.a, width: 1.2, head: "end" });
  return svg(370, 175, s + dim(85, 18, 285, 18, "37.8 m", 185, 12) + poly([[85, 72], [170, 84], [200, 84], [285, 72], [285, 76], [200, 98], [170, 98], [85, 76]], { fill: C.metal }) + ellipse(185, 90, 17, 15, { fill: C.body }) + line(185, 75, 185, 42, { width: 3 }) + circle(150, 97, 5, { fill: C.metal }) + circle(220, 97, 5, { fill: C.metal }) + line(66, 35, 66, 125, { dash: "3 3", width: 1 }) + path("M66 100 A25 25 0 0 0 76.5 102") + txt(60, 96, "25°", { anchor: "end" }) + txt(60, 150, "B = 4.59 × 10⁻⁵ T", { italic: true }));
}

export function ringPulled(): string {
  return svg(320, 140, field(85, 45, 7, 4, 26, 24, "in") + circle(76, 81, 21, { width: 2 }) + circle(250, 81, 21, { width: 2 }) + label(64, 18, "Position B", 74, 58, "middle") + label(262, 18, "Position A", 254, 58, "middle"));
}

export function loopVertical(): string {
  return svg(220, 140, field(30, 22, 5, 4, 38, 32, "in") + circle(106, 70, 45, { width: 2 }));
}

export function conductorFields(): string {
  const f = (i: number) => (i < 2 ? field(20, 22, 3, 3, 35, 24, i ? "out" : "in") : [22, 46, 70].map((y) => (i === 2 ? line(8, y, 100, y, { color: C.a, head: "end" }) : line(100, y, 8, y, { color: C.a, head: "end" }))).join(""));
  return svg(330, 300, line(140, 18, 140, 82, { width: 6, color: C.axis }) + txt(130, 20, "Y", { anchor: "end", bold: true }) + txt(130, 86, "X", { anchor: "end", bold: true }) + arrow(145, 50, 190, 50) + "ABCD".split("").map((l, i) => group(35 + (i % 2) * 155, 110 + Math.floor(i / 2) * 98, txt(0, 6, `Diagram ${l}`, { bold: true }) + f(i))).join(""));
}

export function wireAB(): string {
  return svg(300, 160, field(75, 30, 5, 3, 45, 48, "in") + line(98, 30, 98, 126, { width: 2.6 }) + txt(98, 22, "A", { anchor: "middle", bold: true }) + txt(98, 144, "B", { anchor: "middle", bold: true }) + dim(86, 32, 86, 124, "3.00 m", 62, 66, "end") + arrow(104, 102, 175, 102) + txt(108, 96, "v = 15.0 m s⁻¹", { size: 10 }));
}

export function polarPlane(): string {
  const loops = [[34, 26], [52, 44], [70, 62]].map(([a, b]) => `<path d="M168 98 C${168 - a * 1.7} ${98 - b} ${150 - a * 1.6} ${190 + b * 0.5} 152 162 M168 98 C${168 + a * 1.7} ${98 - b * 0.4} ${156 + a * 1.7} ${166 + b} 152 162" fill="none" stroke="${C.a}" stroke-width="1.1" stroke-dasharray="4 3"/>`).join("");
  return svg(340, 240, `<path d="M110 38 L222 38 Q240 40 246 48 Q240 54 222 55 L116 55 Q104 50 100 24 L108 24 L118 38 Z" fill="${C.body}" stroke="${C.ink}" stroke-width="1.3"/>` + poly([[168, 50], [186, 50], [164, 68], [156, 68]], { fill: C.metal }) + arrow(252, 47, 300, 47) + txt(276, 40, "v", { bold: true, anchor: "middle" }) + loops + circle(160, 130, 38, { fill: "#dbeafe" }) + `<g transform="rotate(14 160 130)">${magnet(152, 96, 16, 68, ["S", "N"])}</g>`);
}

export function coilMagnetX(): string {
  return svg(320, 110, solenoid(50, 30, 110, 48, 3, { pad: 20, lead: 0, arrows: true }) + rect(190, 42, 80, 24, { fill: C.metal }) + txt(202, 59, "X", { bold: true, size: 13 }));
}

export function coilThroughField(): string {
  return svg(330, 170, rect(130, 8, 72, 130, { fill: C.body, color: C.guide }) + field(146, 24, 3, 5, 20, 25, "in") + rect(48, 45, 72, 66, { width: 1.8 }) + `<rect x="212" y="45" width="72" height="66" fill="none" stroke="${C.ink}" stroke-dasharray="3 3"/>` + arrow(84, 36, 250, 36) + txt(240, 28, "v", { italic: true }) + txt(48, 38, "coil", { size: 10 }) + dim(48, 124, 120, 124, "W", 84, 138, "middle", true) + dim(212, 124, 284, 124, "W", 248, 138, "middle", true) + dim(130, 150, 202, 150, "W", 166, 164, "middle", true));
}

export function varyingBGraphs(): string {
  const tk = (x: number, y: number) => [2, 4, 6, 8].map((k) => line(x + k * 12, y - 2, x + k * 12, y + 2) + txt(x + k * 12, y + 12, String(k), { anchor: "middle", size: 9 })).join("");
  const p: Pt[][] = [
    [[0, 22], [24, 22], [24, -16], [48, -16], [48, 22], [96, 22]],
    [[0, 0], [24, 0], [24, 10], [48, 10], [48, -28], [72, -28], [72, 0], [96, 0]],
    [[0, 24], [24, 24], [24, -26], [48, -26], [48, 12], [72, 12], [72, 24], [96, 24]],
    [[0, 0], [24, 0], [24, 26], [48, 26], [48, -13], [72, -13], [72, 0], [96, 0]],
  ];
  return svg(350, 330, field(30, 20, 6, 4, 22, 26, "in") + rect(46, 30, 78, 58, { width: 2.2, r: 5 }) + txt(50, 12, "Coil", { size: 10 }) + txt(150, 12, "B-field", { size: 10, color: C.a }) + arrow(195, 92, 320, 92) + arrow(195, 92, 195, 15) + txt(190, 22, "B", { italic: true, anchor: "end" }) + txt(324, 96, "t (s)", { size: 10 }) + tk(195, 92) + stepLine(195, 92, [[0, 52], [24, 52], [48, 0], [72, 26], [96, 26]]) +
    fourGraphs(26, 132, 172, 98, (i) => midAxes(20, 46, 106, 34, "t (s)", "EMF") + tk(20, 46) + stepLine(20, 46, p[i])));
}

// --- Multiple choice: magnets, solenoids and transformers ---

export function magnetSolenoids(): string {
  const one = (i: number) => {
    const n = i % 2 ? 17 : 8;
    let s = magnet(32, 14, 16, 40, ["N", "S"]) + rect(26, 72, 28, 74, { fill: C.body }) + rect(20, 68, 40, 5, { fill: C.metal }) + rect(20, 146, 40, 5, { fill: C.metal });
    for (let k = 0; k < n; k++) s += line(25, 78 + (k * 64) / (n - 1), 55, 75 + (k * 64) / (n - 1), { color: C.b, width: 1.3 });
    if (i < 2) s += path("M28 68 L28 60 Q8 60 8 90 Q8 104 40 104 Q72 104 72 90 Q72 60 52 60 L52 68", { width: 1.6 });
    return txt(0, 8, `Diagram ${"ABCD"[i]}`, { bold: true }) + s + txt(78, 122, i % 2 ? "500 coils" : "200 coils", { size: 10 });
  };
  return svg(330, 330, [0, 1, 2, 3].map((i) => group(20 + (i % 2) * 165, 4 + Math.floor(i / 2) * 165, one(i))).join(""));
}

export function softIronCircuit(): string {
  return svg(370, 150, coreTransformer(160, 30, 90, 90, 4, 4, { t: 14, lead: 0 }) + label(262, 16, "soft iron", 238, 34) + line(156, 53, 130, 53) + line(130, 53, 130, 30) + line(130, 30, 105, 30) + rect(75, 24, 30, 12, { fill: "#fff" }) + line(74, 44, 108, 16, { head: "end", width: 1.2 }) + line(75, 30, 40, 30) + line(40, 30, 40, 50) + dot(40, 50, 2.5) + line(40, 74, 26, 54) + dot(40, 74, 2.5) + line(40, 74, 40, 120) + line(40, 120, 130, 120) + line(130, 120, 130, 97) + line(130, 97, 156, 97) + cell(40, 98, "down") + txt(150, 78, "X", { bold: true, anchor: "end" }) + line(254, 47, 290, 47) + line(290, 47, 290, 91) + line(290, 91, 254, 91) + meter(290, 69, "A", 11) + txt(306, 73, "microammeter", { size: 9 }));
}

export function twoLoopsGraphs(): string {
  const s1 = (u: number) => Math.sin(u * 2 * Math.PI);
  const f: Array<(u: number) => number> = [(u) => 0.72 * s1(u), () => 0, (u) => -0.75 * Math.cos(u * 2 * Math.PI), (u) => -0.75 * s1(u)];
  return svg(350, 320, ellipse(140, 48, 20, 38, { width: 1.3 }) + path("M182 34 A20 38 0 1 0 182 62", { width: 2.6 }) + dot(182, 34, 2.8) + dot(182, 62, 2.8) + meter(160, 48, "A", 7) + txt(190, 52, "~ AC") + txt(190, 24, "loop 1") + txt(114, 52, "loop 2", { anchor: "end" }) +
    fourGraphs(26, 110, 172, 104, (i) => midAxes(8, 52, 124, 38, "t", "I") + curve(8, 52, 112, 32, s1, { color: C.ink }) + curve(8, 52, 112, 32, f[i], { dash: "4 3" }) + txt(14, 16, "loop 1", { size: 9 }) + txt(i === 1 ? 12 : i === 0 ? 34 : i === 2 ? 72 : 78, i === 0 ? 44 : i === 1 ? 64 : 22, i === 1 ? "loop 2 (no current)" : "loop 2", { size: 9, color: C.b })));
}

export function solenoidOntoMagnet(): string {
  let s = rect(120, 22, 70, 112, { fill: C.body, color: C.body }) + line(120, 22, 120, 134) + line(190, 22, 190, 134) + ellipse(155, 22, 35, 8, { fill: "#fff" }) + path("M120 134 A35 8 0 0 0 190 134");
  for (let i = 0; i < 4; i++) s += path(`M120 ${106 - i * 16} q-12 -3 -6 -6 q4 -2 10 -1 L190 ${93 - i * 16} q10 -3 0 -7`, { color: C.b, width: 1.7 });
  s += line(92, 114, 190, 112, { color: C.b, width: 1.7 }) + path("M190 112 q10 -3 0 -7", { color: C.b, width: 1.7 }) + line(92, 44, 120, 44, { color: C.b, width: 1.7 }) + line(92, 44, 92, 68) + line(92, 90, 92, 114) + meter(92, 79, "A", 11);
  return svg(280, 215, s + txt(84, 44, "X", { anchor: "end", bold: true }) + txt(84, 120, "Y", { anchor: "end", bold: true }) + arrow(225, 40, 225, 125) + poly([[138, 164], [146, 154], [176, 154], [168, 164]], { fill: "#e2e8f0" }) + rect(138, 164, 30, 44, { fill: C.metal }) + poly([[168, 164], [176, 154], [176, 208], [168, 208]], { fill: C.guide }) + txt(153, 182, "N", { anchor: "middle", bold: true }));
}

export function transformer1500(): string {
  return svg(330, 130, winding(135, 40, 104, 8, "left") + winding(180, 50, 94, 5, "left") + [148, 156, 164].map((x) => line(x, 34, x, 110)).join("") + line(135, 40, 85, 40) + line(135, 104, 85, 104) + dot(85, 40, 2.5) + dot(85, 104, 2.5) + txt(76, 76, "120 V AC", { anchor: "end" }) + line(180, 50, 235, 50) + line(180, 94, 235, 94) + poly([[235, 50], [235, 60], [230, 63], [240, 68], [230, 73], [240, 78], [230, 83], [235, 86], [235, 94]], { open: true }) + txt(248, 76, "R", { italic: true }) + label(90, 18, "1500 turns", 128, 38, "end") + label(205, 28, "50 turns", 182, 46));
}

export function transformer20(): string {
  return svg(330, 160, coreTransformer(110, 22, 110, 118, 8, 17, { t: 16, lead: 28 }) + line(82, 47, 82, 121) + meter(82, 84, "12 V", 15) + line(248, 41, 248, 115) + meter(248, 78, "240 V", 17) + txt(58, 76, "20 turns on", { anchor: "end", size: 10 }) + txt(58, 89, "primary coil", { anchor: "end", size: 10 }) + txt(165, 154, "core", { anchor: "middle", size: 10 }));
}

export function transformersXY(): string {
  const one = (x: number, l: string, a: number, b: number) => group(x, 0, txt(80, 14, `Transformer ${l}`, { anchor: "middle", bold: true }) + coreTransformer(45, 34, 70, 76, a, b, { t: 16, lead: 22 }) + txt(20, 70, "Input", { anchor: "end", size: 10 }) + txt(20, 82, "voltage", { anchor: "end", size: 10 }) + txt(140, 70, "Output", { size: 10 }) + txt(140, 82, "voltage", { size: 10 }));
  return svg(400, 125, one(22, "X", 4, 9) + one(222, "Y", 9, 4));
}

export function fourLamps(): string {
  return svg(400, 170, shift(24, line(80, 20, 80, 150) + line(80, 20, 135, 20) + line(135, 20, 135, 60) + line(135, 60, 151, 60) + line(80, 150, 135, 150) + line(135, 150, 135, 110) + line(135, 110, 151, 110) + ac(80, 85) + txt(62, 82, "240 V AC", { anchor: "end", size: 10 }) + txt(62, 94, "power supply", { anchor: "end", size: 10 }) + symbol(165, 85, 50, 6, 6) + line(179, 60, 200, 60) + line(200, 60, 200, 20) + line(200, 20, 345, 20) + line(179, 110, 200, 110) + line(200, 110, 200, 150) + line(200, 150, 345, 150) + [240, 275, 310, 345].map((x) => line(x, 20, x, 150) + lamp(x, 85)).join("")));
}

export function fourTransformers(): string {
  const t: Array<[number, number]> = [[16, 20], [50, 12], [6, 30], [80, 8]];
  return svg(360, 215, t.map(([a, b], i) => group((i % 2) * 180, Math.floor(i / 2) * 108, txt(4, 12, `Diagram ${"ABCD"[i]}`, { bold: true }) + rect(60, 22, 60, 66, { fill: C.metal }) + rect(75, 37, 30, 36, { fill: "#fff" }) + rect(56, 42, 22, 26, { fill: "#fed7aa", color: C.b }) + rect(102, 42, 22, 26, { fill: "#fed7aa", color: C.b }) + line(40, 45, 56, 45) + line(40, 65, 56, 65) + line(124, 45, 140, 45) + line(124, 65, 140, 65) + txt(52, 59, `${a} turns`, { anchor: "end", size: 10 }) + txt(128, 59, `${b} turns`, { size: 10 }))).join(""));
}

export function laminatedCore(): string {
  return svg(330, 165, coreTransformer(110, 28, 105, 90, 7, 11, { t: 20, laminated: true, flux: true, lead: 30 }) + txt(72, 72, "Primary", { anchor: "end", bold: true, size: 10 }) + txt(72, 84, "coil", { anchor: "end", bold: true, size: 10 }) + txt(252, 72, "Secondary", { bold: true, size: 10 }) + txt(252, 84, "coil", { bold: true, size: 10 }) + line(160, 116, 160, 134, { width: 1 }) + txt(160, 146, "Laminated", { anchor: "middle", bold: true, size: 10 }) + txt(160, 158, "soft iron core", { anchor: "middle", bold: true, size: 10 }));
}

export function stepDownCore(): string {
  return svg(370, 140, `<path fill-rule="evenodd" d="M130 20 h110 v96 h-110 Z M148 36 v64 h74 v-64 Z" fill="${C.body}" stroke="${C.ink}" stroke-width="1.3"/><rect x="139" y="28" width="92" height="80" rx="6" fill="none" stroke="${C.ink}" stroke-dasharray="4 3"/>` + rect(124, 42, 30, 52, { fill: "#fff", width: 2.4 }) + rect(216, 42, 30, 52, { fill: "#fff", width: 2.4 }) + line(124, 50, 90, 50) + line(124, 86, 90, 86) + line(90, 50, 90, 86) + ac(90, 68) + txt(76, 72, "AC supply", { anchor: "end", size: 10 }) + label(100, 24, "Primary coil", 126, 42, "end") + line(246, 50, 275, 50) + line(246, 86, 275, 86) + circle(278, 50, 3) + circle(278, 86, 3) + txt(284, 72, "Load", { size: 10 }) + label(272, 24, "Secondary coil", 244, 42) + label(284, 124, "Soft iron core", 238, 110));
}

export function laminationModels(): string {
  const one = (i: number) => {
    const vert = i > 1;
    let s = "";
    if (vert) for (let k = 4; k > 0; k--) s += rect(50 + k * 3, 32 - k * 3, 84, 70, { fill: C.body, width: 0.9 });
    else s += poly([[50, 32], [62, 20], [146, 20], [146, 90], [134, 102]], { open: true, width: 0.9 }) + steps(0, 1, 12).map((u) => line(134, 32 + u * 70, 146, 20 + u * 70, { width: 0.6 })).join("") + line(134, 32, 146, 20, { width: 0.9 });
    s += `<path fill-rule="evenodd" d="M50 32 h84 v70 h-84 Z M68 50 v34 h48 v-34 Z" fill="#fff" stroke="${C.ink}" stroke-width="1.2"/>`;
    if (!vert) for (let k = 1; k < 12; k++) { const y = 32 + k * 5.8; s += y > 50 && y < 84 ? line(50, y, 68, y, { width: 0.6 }) + line(116, y, 134, y, { width: 0.6 }) : line(50, y, 134, y, { width: 0.6 }); }
    s += steps(58, 76, 3).map((y) => line(46, y + 2, 72, y - 2, { color: C.a, width: 2 })).join("") + steps(53, 81, 9).map((y) => line(112, y + 1.5, 138, y - 1.5, { color: C.a, width: 2 })).join("");
    const [l, r] = i % 2 ? ["Secondary", "Primary"] : ["Primary", "Secondary"];
    return txt(0, 6, `Diagram ${"ABCD"[i]}`, { bold: true }) + txt(92, 6 + 6, vert ? "Vertical laminations" : "Horizontal laminations", { anchor: "middle", size: 9 }).replace("y=\"12\"", "y=\"116\"") + s + txt(42, 66, l, { anchor: "end", size: 9 }) + txt(42, 77, "coil", { anchor: "end", size: 9 }) + txt(150, 66, r, { size: 9 }) + txt(150, 77, "coil", { size: 9 });
  };
  return svg(420, 260, [0, 1, 2, 3].map((i) => group(12 + (i % 2) * 210, 8 + Math.floor(i / 2) * 128, one(i))).join(""));
}

export function gridXY(): string {
  return svg(380, 130, box(5, 32, 62, 42, "Power", "station") + line(67, 40, 78, 40) + line(67, 66, 78, 66) + symbol(92, 53, 26, 4, 6) + txt(92, 88, "X", { anchor: "middle", bold: true }) + line(106, 40, 125, 22) + line(106, 66, 125, 34) + line(125, 12, 125, 100, { width: 4, color: C.guide }) + line(255, 12, 255, 100, { width: 4, color: C.guide }) + path("M125 22 Q190 46 255 22 M125 34 Q190 60 255 34") + label(190, 88, "Transmission lines", 190, 48, "middle") + line(255, 22, 274, 40) + line(255, 34, 274, 66) + symbol(288, 53, 26, 6, 4) + txt(288, 88, "Y", { anchor: "middle", bold: true }) + line(302, 40, 312, 40) + line(302, 66, 312, 66) + box(312, 32, 64, 42, "Substation"));
}

export function networkAndTransformer(): string {
  return svg(400, 220, box(8, 60, 60, 38, "power", "plant") + rect(88, 74, 26, 24, { fill: C.metal }) + txt(101, 91, "1", { anchor: "middle", bold: true }) + pylon(165, 98) + rect(214, 74, 26, 24, { fill: C.metal }) + txt(227, 91, "2", { anchor: "middle", bold: true }) + line(68, 84, 88, 84) + path("M101 74 Q130 62 149 48 M181 48 Q205 62 227 74") + line(270, 98, 270, 48, { width: 2.4 }) + line(262, 54, 278, 54) + path("M240 80 Q258 72 262 54 M278 54 Q300 64 318 66") + poly([[312, 72], [334, 54], [356, 72]], { fill: C.body }) + rect(316, 72, 36, 26, { fill: "#fff" }) + txt(165, 14, "transmission lines carry", { anchor: "middle", size: 9 }) + txt(165, 25, "electricity long distances", { anchor: "middle", size: 9 }) + txt(262, 34, "distribution lines carry", { anchor: "middle", size: 9 }) + txt(262, 45, "electricity to houses", { anchor: "middle", size: 9 }) + txt(334, 44, "3  entering house", { anchor: "middle", size: 9 }).replace("y=\"44\"", "y=\"22\"") + line(334, 25, 334, 52, { width: 0.9 }) + txt(334, 114, "4  12 V appliances", { anchor: "middle", size: 9 }) +
    winding(186, 142, 206, 8, "left") + winding(214, 154, 194, 4, "right").replace("0 0 1", "0 0 1") + line(197, 138, 197, 210) + line(203, 138, 203, 210) + line(186, 142, 150, 142) + line(186, 206, 150, 206) + line(214, 154, 250, 154) + line(214, 194, 250, 194) + txt(146, 172, "Primary", { anchor: "end" }) + txt(146, 185, "Winding", { anchor: "end" }) + txt(256, 172, "Secondary") + txt(256, 185, "Winding"));
}

// --- Short answer: induced emf ---

export function handleCylinder(): string {
  return svg(365, 180, rect(140, 8, 50, 44, { fill: C.metal }) + txt(165, 36, "N", { anchor: "middle", bold: true, size: 16 }) + rect(140, 120, 50, 44, { fill: C.metal }) + txt(165, 148, "S", { anchor: "middle", bold: true, size: 16 }) + rect(112, 72, 120, 28, { fill: C.body }) + line(112, 86, 92, 86, { width: 4 }) + line(92, 88, 92, 40, { width: 4 }) + rect(66, 34, 26, 9, { fill: C.axis }) + txt(74, 28, "handle", { anchor: "middle", size: 10 }) + dim(56, 40, 56, 86, "L", 48, 67, "end") + label(240, 118, "Metal cylinder with", 222, 100) + txt(240, 131, "internal copper winding", { size: 10 }));
}

export function loopFigs(): string {
  const a = field(75, 25, 5, 6, 22, 22, "in") + rect(22, 38, 66, 86, { width: 2 }) + arrow(70, 30, 40, 30) + arrow(30, 60, 30, 100) + arrow(40, 134, 70, 134) + arrow(80, 100, 80, 62) + line(90, 81, 128, 81, { width: 4, head: "end" });
  const b = field(20, 25, 6, 6, 22, 22, "in") + rect(34, 38, 66, 86, { width: 2 }) + line(102, 81, 138, 81, { width: 4, head: "end" });
  return svg(380, 170, group(5, 0, a + txt(60, 162, "Fig. 1", { anchor: "middle" })) + group(215, 0, b + txt(66, 162, "Fig. 2", { anchor: "middle" })));
}

export function sevenPositions(): string {
  const xs = [22, 65, 112, 187, 262, 309, 352];
  return svg(375, 150, rect(65, 18, 244, 112, {}) + field(82, 38, 5, 4, 20, 25, "in") + field(207, 38, 5, 4, 20, 25, "out") + txt(368, 12, "Direction of motion of the coil", { anchor: "end", size: 10 }) + arrow(6, 26, 368, 26) + xs.map((x, i) => circle(x, 75, 18, { fill: "#fff", width: 2 }) + txt(x, 79, "ABCDEFG"[i], { anchor: "middle", bold: true })).join(""));
}

export function loopABC(): string {
  const one = (i: number) => {
    const x = [-14, 32, 82][i];
    return txt(52, 12, "ABC"[i], { anchor: "middle", bold: true }) + txt(52, 26, ["Entering field", "Within field", "Exiting field"][i], { anchor: "middle", size: 10 }) + `<rect x="0" y="36" width="104" height="100" fill="none" stroke="${C.ink}" stroke-dasharray="4 3"/>` + field(12, 50, 6, 4, 16, 23, "out") + rect(x, 66, 34, 36, { width: 2 }) + arrow(x + 4, 114, x + 32, 114) + txt(x + 18, 128, "v", { italic: true, anchor: "middle" });
  };
  return svg(400, 145, group(20, 0, one(0)) + group(142, 0, one(1)) + group(264, 0, one(2)));
}

export function spinningRing(): string {
  return svg(320, 160, hLines(60, 125, steps(30, 128, 8)) + txt(48, 84, "B", { bold: true, anchor: "end" }) + circle(190, 80, 46, { width: 4, color: C.axis }) + line(190, 18, 190, 145, { width: 1.6 }) + track("M176 16 A15 5 0 1 0 204 16") + txt(214, 16, "ω", { italic: true }) + dim(256, 34, 256, 126, "d = 15 cm", 264, 84, "start"));
}

export function coilXX(): string {
  return svg(280, 160, field(50, 25, 4, 4, 42, 36, "out") + circle(113, 79, 40, { width: 2 }) + line(113, 20, 113, 138, { dash: "4 3", width: 1 }) + txt(113, 14, "X", { italic: true, anchor: "middle" }) + txt(113, 152, "X′", { italic: true, anchor: "middle" }) + dim(74, 79, 152, 79, "125 mm", 113, 72) + txt(196, 83, "B = 85 mT", { italic: true }));
}

export function squareCoilGraph(): string {
  return svg(370, 345, field(120, 20, 5, 4, 28, 26, "in") + rect(148, 28, 58, 58, { width: 2 }) + dim(110, 30, 110, 84, "12 cm", 104, 60, "end") + path("M150 86 Q146 110 138 122 M156 86 Q160 110 166 122") + circle(137, 125, 3) + circle(167, 125, 3) + txt(152, 142, "terminals", { anchor: "middle", size: 10 }) + label(256, 38, "magnetic field lines", 236, 22) + txt(256, 50, "into the page", { size: 10 }) + label(256, 74, "square coil", 208, 68) + txt(256, 86, "8 turns", { size: 10 }) +
    graph({ x: 70, y: 165, w: 230, h: 130, xMax: 0.8, yMax: 400, xTicks: [0, 0.2, 0.4, 0.6, 0.8], yTicks: [0, 200, 400], xLabel: "t (s)", yLabel: "B (mT)", fn: (x) => (400 / 0.6) * x, fnTo: 0.6 }));
}

export function tether(): string {
  const loop = (r: number, h: number) => `<path d="M190 72 C${190 + r} ${72 - h} ${190 + r} ${128 + h} 190 128 M190 72 C${190 - r} ${72 - h} ${190 - r} ${128 + h} 190 128" fill="none" stroke="${C.a}" stroke-width="1.1"/>`;
  const up = (x: number) => poly([[x, 94], [x - 4, 104], [x + 4, 104]], { fill: C.a, color: C.a, width: 1 });
  return svg(390, 200, txt(190, 12, "Earth’s magnetic field", { anchor: "middle", size: 10 }) + loop(80, 20) + loop(130, 45) + loop(185, 60) + up(250) + up(130) + up(287.5) + up(92.5) + up(329) + up(51) + circle(190, 100, 28, { fill: C.metal }) + txt(190, 104, "Earth", { anchor: "middle", size: 10 }) + `<ellipse cx="190" cy="100" rx="122" ry="30" fill="none" stroke="${C.ink}" stroke-width="1.4" stroke-dasharray="5 3"/>` + line(290, 100, 314, 100, { width: 2 }) + dot(290, 100, 4) + rect(311, 94, 12, 12, { fill: C.ink }) + txt(284, 97, "Y", { anchor: "end", bold: true }) + txt(317, 88, "X", { bold: true, anchor: "middle" }) + label(338, 72, "cable", 302, 98) + label(300, 150, "orbit of X", 272, 122));
}

export function ringFieldOff(): string {
  const ring = (x: number) => circle(x, 80, 44, { width: 9, color: C.axis }) + circle(x, 80, 44, { width: 6, color: C.metal });
  return svg(350, 165, ring(90) + field(24, 17, 6, 6, 26, 25, "in") + arrow(165, 80, 215, 80) + ring(280));
}

export function coilBatteryGraph(): string {
  const coil = rect(18, 28, 92, 32, { fill: C.body }) + steps(24, 104, 14).map((x) => line(x, 64, x + 3, 24, { color: C.b, width: 1.7 })).join("") + line(24, 64, 24, 100) + line(24, 100, 34, 100) + cell(40, 100, "left") + cell(50, 100, "left") + line(56, 100, 68, 100) + rect(68, 95, 22, 10, { fill: "#fff" }) + line(90, 100, 107, 100) + line(107, 100, 107, 90) + dot(107, 90, 2.4) + line(107, 90, 98, 74) + dot(107, 72, 2.4) + line(107, 72, 107, 62);
  return svg(400, 175, coil + graph({ x: 175, y: 18, w: 205, h: 110, xMax: 8, yMax: 12, xTicks: [0, 1, 2, 3, 4, 5, 6, 7, 8], yTicks: [0, 4, 8, 12], xLabel: "Time (s)", yLabel: "P.D. (V)" }) + stepLine(175, 128, [[0, 0], [51.25, 0], [51.25, 110], [128.1, 110], [128.1, 0], [205, 0]]));
}

export function squareToCircle(): string {
  return svg(350, 155, group(10, 0, field(15, 18, 4, 4, 38, 34, "in") + rect(34, 32, 72, 72, { width: 1.8 }) + txt(72, 150, "Figure 1", { anchor: "middle" })) + group(190, 0, field(15, 18, 4, 4, 38, 34, "in") + circle(72, 68, 45, { width: 1.8 }) + txt(72, 150, "Figure 2", { anchor: "middle" })));
}

export function rotatingCoil(): string {
  return svg(290, 200, field(50, 42, 6, 5, 26, 28, "in") + path("M108 182 L108 166 L88 166 Q82 166 82 160 L82 40 Q82 34 88 34 L142 34 Q148 34 148 40 L148 160 Q148 166 142 166 L122 166 L122 182", { width: 4, color: C.b }) + line(115, 26, 115, 176, { dash: "4 3", width: 1 }) + dim(82, 20, 148, 20, "100 cm", 115, 13) + dim(206, 35, 206, 165, "200 cm", 212, 104, "start"));
}

export function figureEight(): string {
  return svg(300, 205, field(60, 18, 6, 8, 26, 25, "in") + path("M122 74 A25 25 0 1 1 128 74 M122 74 Q125 78 130 80 M128 74 Q125 78 120 80 M120 80 A50 50 0 1 0 130 80", { width: 2.4, color: C.axis }) + label(214, 42, "Top circle", 152, 50) + txt(214, 55, "Radius r", { size: 10 }) + label(214, 118, "Bottom circle", 177, 125) + txt(214, 131, "Radius 2r", { size: 10 }) + dot(125, 180, 3.5) + txt(125, 197, "A", { anchor: "middle", bold: true }));
}

export function coilSideView(): string {
  return svg(330, 175, hLines(55, 230, [35, 60, 85, 110, 135]) + `<g transform="rotate(-30 142 85)">${rect(136, 48, 12, 74, { fill: C.metal })}${[139, 142, 145].map((x) => line(x, 48, x, 122, { width: 0.7 })).join("")}</g>` + dot(142, 85, 3.5) + line(142, 85, 84, 118.5, { dash: "4 3" }) + path("M106 85 A36 36 0 0 0 110.8 103") + txt(100, 100, "30°", { anchor: "end" }) + track("M150 34 Q122 20 106 44") + txt(90, 24, "rotation", { size: 10, anchor: "middle" }) + label(182, 16, "axle", 146, 81) + label(128, 165, "coil", 158, 118, "middle") + ["uniform", "magnetic", "field"].map((t, i) => txt(240, 64 + i * 25, t)).join(""));
}

// --- Short answer: magnets and solenoids ---

export function trainSolenoid(): string {
  return svg(380, 150, line(10, 128, 370, 128, { width: 2 }) + rect(70, 40, 100, 72, { fill: C.body }) + steps(76, 164, 20).map((x) => line(x, 40, x, 112, { color: C.b, width: 2 })).join("") + rect(63, 34, 7, 84, { fill: C.axis }) + rect(170, 34, 7, 84, { fill: C.axis }) + line(82, 40, 82, 16) + line(158, 40, 158, 16) + line(82, 16, 110, 16) + line(130, 16, 158, 16) + meter(120, 16, "G", 10) + rect(205, 92, 62, 26, { fill: C.metal }) + rect(247, 76, 20, 18, { fill: C.metal }) + rect(212, 80, 8, 12, { fill: C.metal }) + [215, 235, 256].map((x) => circle(x, 121, 6, { fill: "#fff" })).join("") + line(267, 112, 276, 112) + rect(276, 108, 72, 9, { fill: C.axis }) + [288, 336].map((x) => circle(x, 121, 6, { fill: "#fff" })).join("") + magnet(278, 86, 68, 22, ["N", "S"]) + arrow(262, 62, 214, 62) + txt(120, 145, "solenoid", { anchor: "middle", size: 10 }));
}

export function springMagnets(): string {
  const spring = (x: number, y1: number, y2: number) => poly(steps(0, 1, 17).map((u, i): Pt => [x + (i === 0 || i === 16 ? 0 : i % 2 ? 6 : -6), y1 + u * (y2 - y1)]), { open: true });
  const one = (x: number) => line(x - 38, 16, x + 22, 16, { width: 4, color: C.axis }) + line(x - 32, 16, x - 32, 170, { width: 4, color: C.guide }) + line(x - 38, 170, x + 26, 170, { width: 4, color: C.axis }) + spring(x, 18, 78) + magnet(x - 7, 78, 14, 46, ["N", "S"]) + rect(x - 18, 120, 36, 5, { fill: C.metal }) + rect(x - 14, 125, 28, 32, { fill: C.body }) + steps(129, 153, 7).map((y) => line(x - 16, y, x + 16, y, { color: C.b, width: 2 })).join("") + rect(x - 18, 157, 36, 5, { fill: C.metal });
  return svg(380, 185, one(140) + one(255) + path("M156 132 Q195 112 239 132 M156 150 Q195 168 239 150") + dim(162, 80, 162, 112, "", 0, 0) + label(76, 46, "springs", 132, 44, "end") + label(76, 98, "bar magnet A", 132, 98, "end") + label(76, 146, "solenoid", 122, 142, "end") + label(300, 98, "bar magnet B", 263, 98) + label(300, 146, "solenoid", 272, 142) + txt(197, 104, "conducting", { anchor: "middle", size: 9 }) + txt(197, 114, "wires", { anchor: "middle", size: 9 }));
}

export function wirelessCharger(): string {
  const slab = (y: number, fill: string) => poly([[70, y], [130, y - 28], [210, y - 28], [150, y]], { fill });
  const spiral = (cx: number, cy: number) => [8, 14, 20, 26].map((r) => ellipse(cx, cy, r, r * 0.42, { color: C.b, width: 1.4 })).join("");
  return svg(330, 260, slab(40, C.axis) + slab(68, "#bbf7d0") + slab(96, C.body) + poly([[100, 92], [114, 85], [134, 85], [120, 92]], { fill: C.metal }) + slab(130, C.body) + spiral(140, 116) + ellipse(140, 178, 62, 22, { fill: C.axis }) + ellipse(140, 228, 62, 22, { fill: C.body }) + spiral(140, 228) + label(228, 24, "Screen assembly", 200, 22) + label(228, 52, "Circuit board", 200, 50) + label(228, 80, "Battery", 134, 88) + label(228, 118, "Coil", 168, 116) + label(228, 180, "Wireless charger", 204, 178) + label(228, 232, "Coil", 168, 228));
}

export function twoCoils(): string {
  const L = solenoid(30, 24, 135, 34, 5, { front: "left", pad: 28, lead: 26 });
  const R = solenoid(205, 24, 135, 34, 5, { front: "right", pad: 28, lead: 60 });
  return svg(370, 165, L + dot(58, 84, 2.6) + line(58, 108, 44, 88) + dot(58, 108, 2.6) + txt(38, 102, "S", { anchor: "end", bold: true }) + line(58, 108, 58, 130) + line(58, 130, 133.6, 130) + line(133.6, 84, 133.6, 130) + cell(95, 130, "right") + txt(84, 148, "−", { bold: true, anchor: "middle" }) + txt(108, 148, "+", { bold: true, anchor: "middle" }) + R + line(225, 118, 240, 118) + poly([[240, 118], [243, 112], [249, 124], [255, 112], [261, 124], [267, 112], [270, 118]], { open: true }) + line(270, 118, 296, 118) + txt(255, 142, "R", { italic: true, anchor: "middle" }));
}

export function trolleyMagnet(): string {
  const one = (y: number, l: string, open: boolean) => group(0, y, txt(8, 14, l, { bold: true }) + solenoid(50, 46, 95, 30, 7, { pad: 14, lead: 0 }) + line(64, 46, 64, 26) + line(64, 26, 78, 26) + dot(80, 26, 2.2) + (open ? line(80, 26, 94, 18) : line(80, 26, 96, 26)) + dot(97, 26, 2.2) + line(97, 26, 108, 26) + meter(118, 26, "A", 9) + line(127, 26, 134, 26) + line(134, 26, 134, 46) + rect(40, 80, 115, 9, { fill: C.metal }) + circle(62, 96, 7, { fill: "#fff" }) + circle(133, 96, 7, { fill: "#fff" }) + arrow(170, 60, 218, 60) + txt(194, 53, "v", { italic: true, anchor: "middle" }) + magnet(245, 48, 84, 26, ["N", "S"]));
  return svg(345, 225, one(0, "Experiment 1", true) + one(112, "Experiment 2", false));
}

// --- Short answer: transformers and transmission ---

export function transformer6to12(): string {
  return svg(360, 160, coreTransformer(120, 20, 120, 120, 6, 12, { t: 14, lead: 30 }) + line(90, 43, 90, 123) + ac(90, 83) + txt(72, 80, "primary", { anchor: "end" }) + txt(72, 93, "(6 turns)", { anchor: "end" }) + line(270, 37, 270, 117) + rect(264, 62, 12, 30, { fill: "#fff" }) + txt(284, 74, "secondary") + txt(284, 87, "(12 turns)"));
}

export function transformerBulb(): string {
  return svg(360, 150, coreTransformer(115, 22, 100, 100, 6, 6, { t: 18, lead: 34 }) + txt(200, 34, "N_s = 50", { anchor: "end", size: 10, bold: true }) + txt(122, 117, "N_p = 300", { size: 10, bold: true }) + line(81, 49, 81, 101) + ac(81, 75) + txt(64, 79, "12 V", { anchor: "end" }) + line(249, 43, 285, 43) + lamp(262, 43, 9) + line(285, 43, 296, 43) + line(296, 43, 296, 56) + dot(296, 56, 2.2) + line(296, 80, 306, 60) + dot(296, 80, 2.2) + line(296, 80, 296, 95) + line(296, 95, 249, 95) + meter(268, 95, "A", 9) + txt(312, 74, "S", { bold: true }) + label(230, 144, "Soft iron core", 208, 122));
}

export function transformerCoreFixed(): string {
  return svg(330, 145, coreTransformer(110, 28, 105, 100, 14, 6, { t: 24, lead: 34 }) + label(172, 14, "core", 158, 28) + txt(68, 78, "primary", { anchor: "end" }) + txt(68, 91, "coil", { anchor: "end" }) + txt(256, 78, "secondary") + txt(256, 91, "coil"));
}

export function ironCore400(): string {
  return svg(350, 150, coreTransformer(125, 36, 95, 92, 6, 14, { t: 20, lead: 32 }) + txt(172, 14, "Iron core", { anchor: "middle", size: 10 }) + line(172, 17, 172, 35, { width: 0.9 }) + txt(88, 40, "Primary coil", { anchor: "end", size: 10 }) + txt(88, 52, "400 turns", { anchor: "end", size: 10 }) + txt(88, 90, "V_p = 200 V", { anchor: "end" }) + txt(258, 40, "Secondary coil", { size: 10 }) + txt(258, 52, "1200 turns", { size: 10 }) + txt(258, 90, "V_s"));
}

export function transformerCoreFlux(): string {
  return svg(380, 190, coreTransformer(130, 28, 125, 130, 11, 6, { t: 28, flux: true, lead: 36 }) + txt(192, 20, "Magnetic flux, Φ", { anchor: "middle", size: 10, bold: true }) + txt(192, 176, "Transformer core", { anchor: "middle", size: 10, bold: true }) + txt(88, 28, "Primary winding", { anchor: "end", size: 10, bold: true }) + txt(88, 41, "N_P turns", { anchor: "end", size: 10 }) + txt(292, 28, "Secondary winding", { size: 10, bold: true }).replace("Secondary winding", "Secondary") + txt(292, 41, "winding, N_S turns", { size: 10 }) + txt(90, 62, "I_P", { anchor: "end" }) + txt(88, 82, "+", { anchor: "end", bold: true }) + txt(88, 100, "V_P", { anchor: "end" }) + txt(88, 124, "−", { anchor: "end", bold: true }) + txt(294, 58, "I_S") + txt(294, 76, "+", { bold: true }) + txt(294, 96, "V_S") + txt(294, 120, "−", { bold: true }));
}

export function powerNetwork(): string {
  return svg(390, 130, box(5, 62, 58, 36, "Power", "station") + line(63, 80, 80, 80, { color: C.b }) + rect(80, 68, 26, 24, { fill: C.metal }) + pylon(150, 98) + pylon(240, 98) + path("M106 80 Q124 70 134 48 M166 48 Q195 66 224 48 M256 48 Q268 70 284 80", { color: C.b }) + rect(284, 68, 26, 24, { fill: C.metal }) + line(310, 80, 330, 80, { color: C.b }) + poly([[326, 74], [350, 56], [374, 74]], { fill: C.body }) + rect(330, 74, 40, 24, { fill: "#fff" }) + txt(93, 112, "Step-up", { anchor: "middle", size: 10 }) + txt(93, 124, "transformer", { anchor: "middle", size: 10 }) + txt(297, 112, "Step-down", { anchor: "middle", size: 10 }) + txt(297, 124, "transformer", { anchor: "middle", size: 10 }));
}

export function gridData(): string {
  return svg(390, 105, box(5, 35, 72, 32, "generator") + line(77, 40, 100, 40) + line(77, 62, 100, 62) + symbol(114, 51, 24, 4, 4) + line(128, 39, 236, 39) + line(128, 63, 236, 63) + txt(182, 55, "R_T = 3.0 Ω", { anchor: "middle" }) + symbol(250, 51, 24, 4, 4) + line(264, 40, 290, 40) + line(264, 62, 290, 62) + box(290, 35, 95, 32, "substation") + txt(114, 24, "T_1", { anchor: "middle" }) + txt(182, 24, "transmission wires", { anchor: "middle", size: 10 }) + txt(250, 24, "T_2", { anchor: "middle" }) + txt(41, 86, "100 MW at 10 kV", { anchor: "middle", size: 10 }) + txt(140, 86, "500 kV", { anchor: "middle", size: 10 }) + txt(270, 86, "50 kV", { anchor: "middle", size: 10 }));
}

export function windTurbine(): string {
  return svg(380, 130, line(40, 45, 40, 115, { width: 3 }) + line(20, 115, 62, 115) + poly([[40, 45], [36, 10], [42, 12]], { fill: C.metal }) + poly([[40, 45], [68, 62], [64, 66]], { fill: C.metal }) + poly([[40, 45], [12, 62], [16, 66]], { fill: C.metal }) + dot(40, 45, 3) + line(62, 64, 90, 64) + line(62, 90, 90, 90) + symbol(104, 77, 28, 3, 6) + line(118, 63, 242, 63) + line(118, 91, 242, 91) + symbol(256, 77, 28, 6, 3) + line(270, 64, 292, 64) + line(270, 90, 292, 90) + txt(104, 48, "T_1", { anchor: "middle" }) + txt(256, 48, "T_2", { anchor: "middle" }) + txt(180, 56, "5 km", { anchor: "middle" }) + txt(180, 81, "Total resistance = 2 Ω", { anchor: "middle", size: 10 }) + txt(180, 108, "power lines", { anchor: "middle", size: 10 }) + rect(292, 58, 72, 57, { fill: "#fff" }) + poly([[288, 58], [300, 42], [356, 42], [368, 58]], { fill: C.body }) + rect(306, 24, 8, 18, { fill: C.metal }) + rect(322, 12, 8, 30, { fill: C.metal }) + [300, 316, 332].map((x) => rect(x, 72, 11, 11, {})).join("") + rect(348, 84, 11, 31, {}));
}

export function twoProposals(): string {
  const one = (y: number, n: number) => {
    const tr = n === 2;
    return group(0, y, txt(195, 14, `Proposal ${n}`, { anchor: "middle", bold: true }) + box(5, 62, 70, 36, tr ? "AC power" : "DC power", "station") + txt(40, 112, "100.0 MW at 25.0 kV", { anchor: "middle", size: 9 }).replace("text-anchor=\"middle\"", "text-anchor=\"start\"").replace("x=\"40\"", "x=\"5\"") + pylon(145, 98) + pylon(255, 98) + path(`M${tr ? 110 : 75} 78 Q122 70 129 48 M161 48 Q200 64 239 48 M271 48 Q280 70 ${tr ? 288 : 322} 78`) + dim(158, 76, 242, 76, "15 km", 200, 90) + txt(200, 38, tr ? "500.0 kV" : "", { anchor: "middle", size: 10 }) + txt(275, 32, "Transmission lines", { size: 10 }) + (tr ? line(75, 82, 88, 82) + rect(88, 70, 24, 24, { fill: C.metal }) + rect(286, 70, 24, 24, { fill: C.metal }) + line(310, 82, 322, 82) + txt(120, 124, "Transformer 1", { size: 9 }) + line(140, 115, 102, 95, { width: 0.9 }) + txt(238, 124, "Transformer 2", { size: 9 }) + line(275, 115, 294, 95, { width: 0.9 }) + txt(352, 52, "240 V", { anchor: "middle", size: 10 }) : "") + box(322, 62, 62, 36, "Factory"));
  };
  return svg(392, 270, one(0, 1) + one(135, 2));
}
