// Pure SVG builders for the "applications of the motor effect" diagrams in Module 6
// (Electromagnetism): motors, generators and magnetic braking. Every one is redrawn in code from
// the source paper (constitution Principle V): no scans or copied images. Photographs and cut-away
// pictures are replaced by schematics.

import { arrow, box, C, cell, circle, curve, dim, dot, ellipse, field, FONT, fourGraphs, graph, group, hLines, label, lamp, line, magnet, meter, midAxes, nts, path, poly, rect, solenoid, stepLine, steps, svg, track, txt, type Pt } from "./diagram-kit";

// --- Shared pictures ---

type MotorOptions = {
  left?: string;
  right?: string;
  /** Coil lying flat between the poles ("h") or standing upright ("v"). */
  coil?: "h" | "v";
  ring?: "split" | "slip";
  /** Corner names: front left, back left, back right, front right. */
  names?: [string, string, string, string];
  ext?: string;
  rot?: "cw" | "ccw";
  turns?: number;
};

/** A coil between two poles, seen from the front and slightly above, with its rings and brushes at (150, 150). */
function motor(o: MotorOptions): string {
  const pole = (x: number, l: string) => poly([[x, 72], [x + 26, 40], [x + 86, 40], [x + 60, 72]], { fill: C.body }) + rect(x, 72, 60, 46, { fill: C.metal }) + poly([[x + 60, 72], [x + 86, 40], [x + 86, 86], [x + 60, 118]], { fill: C.guide }) + txt(x + 30, 100, l, { anchor: "middle", bold: true, size: 15 });
  let s = pole(8, o.left ?? "N") + pole(262, o.right ?? "S");
  const heavy = { width: 2.2, open: true } as const;
  if (o.coil === "v") {
    s += line(118, 184, 240, 22, { dash: "4 3", width: 0.9 });
    s += poly([[163, 128], [163, 142], [212, 77], [212, 27], [163, 92], [163, 118]], heavy);
    s += o.ring === "slip" ? "" : line(163, 118, 153, 139, { width: 1.6 }) + line(163, 128, 157, 141, { width: 1.6 });
  } else {
    s += line(112, 192, 226, 26, { dash: "4 3", width: 0.9 });
    for (let k = 0; k < (o.turns ?? 1); k++) s += poly([[165, 112 + k * 3], [118 + k * 4, 112 + k * 3], [158 + k * 4, 54 + k * 3], [250 - k * 4, 54 + k * 3], [210 - k * 4, 112 + k * 3], [175, 112 + k * 3]], heavy);
    s += o.ring === "slip" ? "" : line(165, 112, 147, 140, { width: 1.6 }) + line(175, 112, 155, 142, { width: 1.6 });
    if (o.names) s += txt(114, 122, o.names[0], { anchor: "end", bold: true }) + txt(154, 50, o.names[1], { anchor: "end", bold: true }) + txt(253, 50, o.names[2], { bold: true }) + txt(214, 122, o.names[3], { bold: true });
  }
  if (o.ring === "slip") {
    const [a, b]: [Pt, Pt] = o.coil === "v" ? [[163, 118], [163, 128]] : [[165, 112], [175, 112]];
    s += line(a[0], a[1], 128, 166, { width: 1.4 }) + line(b[0], b[1], 152, 142, { width: 1.4 }) + ellipse(126, 170, 9, 11, { width: 2 }) + ellipse(148, 143, 9, 11, { width: 2 });
  } else {
    s += path("M147 139 A12 12 0 0 0 147 163", { width: 3.4 }) + path("M153 139 A12 12 0 0 1 153 163", { width: 3.4 }) + rect(125, 146, 11, 10, { fill: C.ink }) + rect(164, 146, 11, 10, { fill: C.ink });
  }
  if (o.rot) s += track(o.rot === "cw" ? "M218 22 A13 13 0 0 1 238 30" : "M240 30 A13 13 0 0 0 220 21");
  return s + (o.ext ?? "");
}

/** Battery below the commutator; `plus` is the side joined to the positive (long) plate. */
const battery = (plus: "left" | "right", mid = "") => line(125, 151, 96, 151) + line(96, 151, 96, 194) + line(96, 194, 144, 194) + line(175, 151, 204, 151) + line(204, 151, 204, 194) + line(156, 194, 204, 194) + cell(150, 194, plus) + mid;
const outputs = (a: string, b: string) => line(126, 181, 126, 194) + line(126, 194, 156, 194) + dot(158, 194, 2.4) + txt(164, 198, a, { bold: true }) + line(157, 143, 182, 160) + dot(184, 161, 2.4) + txt(190, 165, b, { bold: true });

/** Coil seen end on: a line at `deg` to a horizontal field, with "into" and "out of" wires at its ends. */
function endView(o: { deg: number; up: "left" | "right"; top: "in" | "out"; len: string; extra?: string; b?: string }): string {
  const L = 62;
  const r = (o.deg * Math.PI) / 180;
  const sg = o.up === "right" ? 1 : -1;
  const [cx, cy] = [150, 92];
  const T: Pt = [cx + sg * L * Math.cos(r), cy - L * Math.sin(r)];
  const B: Pt = [cx - sg * L * Math.cos(r), cy + L * Math.sin(r)];
  const end = (p: Pt, k: "in" | "out") => circle(p[0], p[1], 8, { fill: "#fff", width: 1.6 }) + (k === "out" ? dot(p[0], p[1], 2.8) : line(p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5) + line(p[0] - 5, p[1] + 5, p[0] + 5, p[1] - 5));
  const other = o.top === "in" ? "out" : "in";
  return hLines(40, 268, [28, 60, 92, 124, 156]) + txt(276, 96, o.b ?? "B", { bold: true }) + line(T[0], T[1], B[0], B[1], { width: 2.6 }) + end(T, o.top) + end(B, other) + circle(cx, cy, 4, { fill: C.metal }) +
    txt(T[0] + sg * 13, T[1] - 8, o.top === "in" ? "I (in)" : "I (out)", { anchor: sg > 0 ? "start" : "end", bold: true }) + txt(B[0] - sg * 13, B[1] + 17, other === "in" ? "I (in)" : "I (out)", { anchor: sg > 0 ? "end" : "start", bold: true }) + txt(cx + (sg > 0 ? -34 : 34), cy - 14, o.len, { anchor: "middle", size: 10 }) + (o.extra ?? "");
}

const twoGraphs = (y: number, l: string, f: string, t: string) => txt(0, y - 42, `Graphs ${l}`, { bold: true }) + group(30, y, f) + group(190, y, t);
const wave = (x: number, y: number, w: number, h: number, cyc: number, o: { abs?: boolean; ph?: number; dash?: string; color?: string } = {}) => curve(x, y, w, h, (u) => { const v = Math.sin(2 * Math.PI * cyc * u + (o.ph ?? 0)); return o.abs ? Math.abs(v) : v; }, { dash: o.dash, color: o.color });

/** Slotted cylinder with electromagnets round the inside (stator) or bars (rotor), seen at an angle. */
const stator = (x: number, y: number) => rect(x, y - 38, 62, 76, { fill: C.metal }) + ellipse(x, y, 14, 38, { fill: C.metal }) + ellipse(x + 62, y, 17, 38, { fill: C.body }) + ellipse(x + 62, y, 11, 26, { fill: "#fff" }) + [-20, 0, 20].map((d) => line(x + 52, y + d, x + 66, y + d, { color: C.b, width: 3 })).join("");
const cage = (x: number, y: number, w = 90) => steps(-22, 22, 6).map((d) => line(x, y + d, x + w, y + d, { width: 3, color: C.b })).join("") + ellipse(x, y, 9, 28, { width: 4, color: C.axis }) + ellipse(x + w, y, 9, 28, { width: 4, color: C.axis }) + line(x - 24, y, x - 9, y, { width: 5, color: C.axis }) + line(x + w + 9, y, x + w + 24, y, { width: 5, color: C.axis });
const inductionFront = (cx: number, cy: number, r = 62) => circle(cx, cy, r, { fill: C.metal }) + circle(cx, cy, r - 10, { fill: "#fff" }) + steps(0, 300, 6).map((a) => `<g transform="rotate(${a} ${cx} ${cy})">${rect(cx - 8, cy - r + 9, 16, 15, { fill: C.metal })}${[13, 17, 21].map((d) => line(cx - 10, cy - r + d, cx + 10, cy - r + d, { color: C.b, width: 1.6 })).join("")}</g>`).join("") + circle(cx, cy, r - 28, { fill: C.body }) + steps(0, 342, 20).map((a) => circle(cx + (r - 32) * Math.cos((a * Math.PI) / 180), cy + (r - 32) * Math.sin((a * Math.PI) / 180), 2.2, { fill: "#fff", width: 1 })).join("") + circle(cx, cy, 6, { fill: C.axis });

/** Disc seen face on, with a magnet over part of its rim. */
const discOnAxle = (o: { magnet?: string } = {}) => line(160, 14, 160, 170, { width: 7, color: C.axis }) + ellipse(160, 98, 92, 24, { fill: C.metal }) + path("M68 98 v7 a92 24 0 0 0 184 0 v-7", { width: 1.4 }) + line(160, 14, 160, 96, { width: 7, color: C.axis }) + poly([[34, 58], [92, 58], [92, 88], [74, 88], [74, 78], [54, 78], [54, 132], [74, 132], [74, 120], [92, 120], [92, 150], [34, 150]], { fill: C.guide }) + txt(28, 108, o.magnet ?? "Magnet", { anchor: "end", size: 10 });

function swingPlate(x: number, slots: boolean, name: string, hatch = false): string {
  const plate = (deg: number, ghost: boolean) => `<g transform="rotate(${deg} ${x} 18)">${line(x, 18, x, 84, { width: 2.4, dash: ghost ? "4 3" : undefined })}<rect x="${x - 18}" y="84" width="36" height="36" fill="${ghost ? "none" : hatch ? "#fef3c7" : C.metal}" stroke="${C.ink}" stroke-width="1.4"${ghost ? ' stroke-dasharray="4 3"' : ""}/>${slots && !ghost ? [-11, -4, 3, 10].map((d) => rect(x + d - 1.5, 89, 4, 31, { fill: "#fff", width: 0.8 })).join("") : ""}</g>`;
  return circle(x, 18, 4, { fill: C.axis }) + txt(x + 9, 16, "Pivot", { size: 10 }) + plate(32, false) + plate(-32, true) + track(`M${x - 34} 62 A62 62 0 0 0 ${x + 30} 66`) + rect(x - 24, 98, 48, 34, { fill: "none", color: C.a }) + txt(x, 146, "magnet poles", { anchor: "middle", size: 10, color: C.a }) + txt(x, 164, name, { anchor: "middle", bold: true });
}

// --- Multiple choice: DC motors and torque ---

export function stuckCoil(): string {
  return svg(320, 175, rect(8, 55, 82, 50, { fill: C.metal }) + txt(72, 86, "N", { bold: true, size: 15 }) + rect(230, 55, 82, 50, { fill: C.metal }) + txt(238, 86, "S", { bold: true, size: 15 }) + hLines(94, 228, [66, 80, 94]) + poly([[166, 138], [178, 126], [178, 14], [144, 42], [144, 150], [156, 142]], { width: 2.4, open: true }) + line(161, 6, 161, 168, { dash: "4 3", width: 1 }) + line(156, 142, 156, 166) + line(166, 138, 166, 166) + arrow(150, 168, 150, 152) + arrow(173, 148, 173, 166) + txt(182, 164, "current"));
}

export function motorForces(): string {
  return svg(356, 212, motor({ ext: battery("right") }) + arrow(138, 84, 138, 34) + arrow(231, 84, 231, 132) + txt(132, 42, "Force", { size: 10, anchor: "end" }) + txt(237, 134, "Force", { size: 10 }) + arrow(120, 14, 200, 14) + txt(114, 18, "Magnetic field", { anchor: "end", size: 10 }) + txt(212, 170, "Split-ring", { size: 10 }) + txt(212, 182, "commutator", { size: 10 }));
}

export function torqueScenarios(): string {
  const one = (i: number) => {
    let s = "";
    const n = i === 1 ? 2 : 1;
    for (let k = 0; k < n; k++) s += poly([[62, 74 + k * 3], [30 + k * 4, 74 + k * 3], [58 + k * 4, 24 + k * 3], [122 - k * 4, 24 + k * 3], [94 - k * 4, 74 + k * 3], [72, 74 + k * 3]], { width: 1.9, open: true });
    s += line(62, 74, 62, 86) + line(72, 74, 72, 86) + path("M64 86 A10 10 0 0 0 64 106", { width: 3 }) + path("M70 86 A10 10 0 0 1 70 106", { width: 3 }) + rect(42, 91, 11, 10, { fill: C.ink }) + rect(81, 91, 11, 10, { fill: C.ink }) + line(20, 96, 42, 96) + line(92, 96, 114, 96) + txt(16, 100, i === 2 ? "−" : "+", { anchor: "end", bold: true }) + txt(118, 100, i === 2 ? "+" : "−", { bold: true });
    s += i === 2 ? [58, 76, 94].map((x) => line(x, 88 - (x - 58) * 0.3, x, 16, { color: C.a, width: 1.2, head: "end", dash: "3 2" })).join("") : (i === 3 ? [32, 42, 52, 62] : [34, 48, 62]).map((y) => line(26, y, 138, y, { color: C.a, width: 1.2, head: "end" })).join("");
    return txt(0, 8, `Diagram ${"ABCD"[i]}`, { bold: true }) + s;
  };
  return svg(345, 245, [0, 1, 2, 3].map((i) => group(14 + (i % 2) * 175, 6 + Math.floor(i / 2) * 124, one(i))).join(""));
}

export function fluxRotationGraphs(): string {
  const q = Math.PI / 2;
  const f = [(u: number) => Math.sin(4 * q * u), (u: number) => Math.abs(Math.cos(4 * q * u)), (u: number) => -Math.cos(4 * q * u), (u: number) => Math.abs(Math.sin(4 * q * u))];
  return svg(350, 210, fourGraphs(28, 14, 172, 100, (i) => midAxes(6, 46, 112, 34, "time", "Flux") + curve(6, 46, 100, 28, f[i])));
}

export function coilAtAngle60(): string {
  const end = rect(8, 20, 34, 100, { fill: C.metal }) + txt(18, 74, "S", { bold: true, anchor: "middle" }) + txt(33, 74, "N", { bold: true, anchor: "middle" }) + rect(128, 20, 34, 100, { fill: C.metal }) + txt(138, 74, "S", { bold: true, anchor: "middle" }) + txt(153, 74, "N", { bold: true, anchor: "middle" }) + line(68, 98, 100, 43, { width: 2.4 }) + dot(84, 70, 3) + txt(91, 75, "P", { bold: true }) + txt(62, 106, "B", { anchor: "end", bold: true }) + txt(103, 42, "C", { bold: true }) + line(68, 98, 104, 98, { dash: "3 3" }) + txt(83, 92, "60°", { size: 10 }) + txt(85, 142, "End on view", { anchor: "middle", size: 10 });
  const top = rect(200, 20, 34, 100, { fill: C.metal }) + txt(210, 74, "S", { bold: true, anchor: "middle" }) + txt(225, 74, "N", { bold: true, anchor: "middle" }) + rect(320, 20, 34, 100, { fill: C.metal }) + txt(330, 74, "S", { bold: true, anchor: "middle" }) + txt(345, 74, "N", { bold: true, anchor: "middle" }) + poly([[272, 14], [272, 34], [258, 34], [258, 104], [296, 104], [296, 34], [282, 34], [282, 14]], { open: true, width: 2 }) + dot(277, 70, 3) + txt(284, 74, "P", { bold: true }) + txt(254, 36, "A", { anchor: "end", bold: true }) + txt(254, 114, "B", { anchor: "end", bold: true }) + txt(300, 114, "C", { bold: true }) + txt(300, 36, "D", { bold: true }) + txt(277, 142, "Top view", { anchor: "middle", size: 10 });
  return svg(362, 150, end + top);
}

export function motorAB(): string {
  return svg(356, 214, motor({ left: "S", right: "N", names: ["", "", "B", "A"], ext: line(125, 151, 96, 151) + line(96, 151, 96, 190) + line(96, 190, 130, 190) + dot(132, 190, 2.6) + dot(168, 190, 2.6) + line(170, 190, 204, 190) + line(204, 190, 204, 151) + line(204, 151, 175, 151) + txt(150, 206, "Voltage supply", { anchor: "middle", size: 10 }) }) + label(170, 14, "Axle", 218, 38, "end") + label(60, 24, "Magnets", 62, 40, "middle") + line(82, 20, 290, 40, { width: 0.9 }));
}

export function coilPQRS(): string {
  return svg(370, 165, rect(30, 30, 84, 84, { width: 2.2 }) + txt(24, 28, "P", { anchor: "end", bold: true }) + txt(120, 28, "Q", { bold: true }) + txt(24, 122, "R", { anchor: "end", bold: true }) + txt(120, 122, "S", { bold: true }) + arrow(86, 30, 62, 30) + txt(72, 20, "3.0 A", { anchor: "middle" }) + dim(138, 32, 138, 112, "4.0 cm", 144, 76, "start") + txt(72, 156, "Diagram 1", { anchor: "middle" }) + hLines(215, 325, [36, 72, 108]) + txt(330, 76, "0.20 T") + line(230, 94, 306, 50, { width: 2.4 }) + txt(224, 104, "P", { anchor: "end", bold: true }) + txt(310, 48, "Q", { bold: true }) + txt(296, 68, "30°", { size: 10 }) + txt(268, 156, "Diagram 2", { anchor: "middle" }));
}

export function loopWXYZ(): string {
  return svg(280, 165, steps(60, 220, 7).map((x) => line(x, 150, x, 14, { color: C.a, width: 1.2, head: "end" })).join("") + txt(228, 22, "B", { italic: true }) + poly([[40, 72], [88, 72], [88, 34], [190, 34], [190, 126], [88, 126], [88, 92], [40, 92]], { open: true, width: 2.4 }) + arrow(48, 106, 74, 106) + arrow(120, 140, 160, 140) + arrow(202, 98, 202, 64) + arrow(160, 24, 120, 24) + arrow(74, 60, 48, 60) + txt(40, 122, "direction of", { size: 10, anchor: "middle" }) + txt(40, 134, "current", { size: 10, anchor: "middle" }) + txt(94, 50, "W", { bold: true }) + txt(184, 50, "Z", { bold: true, anchor: "end" }) + txt(94, 120, "X", { bold: true }) + txt(184, 120, "Y", { bold: true, anchor: "end" }));
}

export function forceTorqueGraphs(): string {
  const sq = stepLine(0, 0, [[0, 20], [26, 20], [26, -20], [52, -20], [52, 20], [78, 20], [78, -20], [104, -20]]);
  const flat = line(0, -14, 104, -14, { color: C.b, width: 1.8 });
  const ax = (yl: string) => midAxes(0, 0, 112, 28, "Time", yl);
  return svg(360, 590, motor({ names: ["A", "B", "C", "D"], ext: arrow(84, 151, 122, 151) + txt(92, 146, "I", { italic: true }) + line(175, 151, 216, 151) + txt(190, 176, "Split ring commutator", { size: 10 }) }) +
    group(10, 0, twoGraphs(248, "A", ax("Force") + flat, ax("Torque") + flat) + twoGraphs(342, "B", ax("Force") + sq, ax("Torque") + wave(0, 0, 104, 22, 2, { abs: true })) + twoGraphs(436, "C", ax("Force") + wave(0, 0, 104, 22, 2), ax("Torque") + flat) + twoGraphs(530, "D", ax("Force") + sq, ax("Torque") + wave(0, 0, 104, 22, 2))));
}

export function coil30(): string {
  return svg(330, 185, endView({ deg: 30, up: "right", top: "in", len: "0.23 m", extra: path("M118 110.5 A37 37 0 0 1 113 92") + txt(108, 106, "30°", { size: 10, anchor: "end" }) }));
}

export function coil35(): string {
  return svg(330, 185, endView({ deg: 35, up: "left", top: "out", len: "0.25 m", extra: path("M128 76.8 A27 27 0 0 0 123 92") + txt(118, 86, "35°", { size: 10, anchor: "end" }) }));
}

export function motorFm(): string {
  return svg(356, 214, motor({ left: "S", right: "N", ext: battery("left") + txt(126, 210, "+", { bold: true }) + txt(168, 210, "−", { bold: true }) }) + [66, 82, 98].map((y) => line(252 - (y - 66) * 0.8, y, 112 - (y - 66) * 0.2, y, { color: C.a, width: 1.2, head: "end" })).join("") + arrow(138, 82, 138, 24) + txt(132, 32, "F_m", { anchor: "end", bold: true }) + arrow(231, 84, 231, 138) + txt(237, 140, "F_m", { bold: true }) + txt(214, 156, "brush", { size: 10 }));
}

export function fourTorqueLoops(): string {
  const one = (x: number, w: number, h: number, l: string, tw: string, th: string) => {
    const top = 26;
    return poly([[x + w / 2 - 4, top + h + 14], [x + w / 2 - 4, top + h], [x, top + h], [x, top], [x + w, top], [x + w, top + h], [x + w / 2 + 4, top + h], [x + w / 2 + 4, top + h + 14]], { open: true, width: 2 }) + txt(x + w / 2, 18, tw, { anchor: "middle", size: 10 }) + txt(x - 5, top + h / 2 + 4, th, { anchor: "end", size: 10 }) + arrow(x + w / 2 - 9, top + h / 2 + 4, x + w / 2 + 11, top + h / 2 + 4) + txt(x + w / 2, top + h / 2 - 5, "B", { italic: true, anchor: "middle" }) + txt(x + w / 2, 176, l, { anchor: "middle", bold: true });
  };
  return svg(360, 185, one(30, 24, 120, "A", "0.2L", "L") + one(100, 60, 60, "B", "0.5L", "0.5L") + one(208, 36, 60, "C", "0.3L", "0.5L") + one(310, 24, 96, "D", "0.2L", "0.8L"));
}

export function coilWithMass(): string {
  return svg(330, 215, endView({ deg: 50, up: "right", top: "in", len: "0.30 m", extra: line(110, 148, 110, 180, { width: 1.6 }) + rect(90, 180, 40, 22, { fill: C.metal }) + txt(110, 195, "2.5 kg", { anchor: "middle", size: 10 }) + path("M128 120.5 A30 30 0 0 1 139 139.5") + txt(140, 134, "50°", { size: 10 }) + txt(162, 104, "pivot", { size: 10 }) }) + line(110, 139.5, 150, 139.5, { dash: "3 3", width: 1 }) );
}

// --- Multiple choice: back emf ---

export function backEmfRpm(): string {
  return svg(350, 220, graph({ x: 60, y: 16, w: 250, h: 150, xMax: 2500, yMax: 300, xTicks: [0, 500, 1000, 1500, 2000, 2500], yTicks: [0, 50, 100, 150, 200, 250, 300], xLabel: "revolutions per minute (rpm)", yLabel: "EMF (V)", fn: (x) => x / 8, fnTo: 2000 }));
}

export function currentBackEmf(): string {
  return svg(320, 180, arrow(40, 150, 285, 150) + arrow(40, 150, 40, 14) + txt(160, 170, "Time", { anchor: "middle" }) + curve(40, 150, 220, 112, (u) => 1 - Math.exp(-6 * u)) + curve(40, 150, 220, 118, (u) => Math.exp(-6 * u), { dash: "5 3", color: C.ink }) + txt(196, 30, "Back emf", { color: C.b }) + txt(120, 124, "Current"));
}

export function loadCurrentGraphs(): string {
  return svg(350, 230, fourGraphs(28, 14, 172, 108, (i) => (i === 1 || i === 3 ? midAxes(6, i === 1 ? 46 : 56, 112, 36, "t", "I") : arrow(6, 78, 118, 78) + arrow(6, 78, 6, 10) + txt(1, 18, "I", { italic: true, anchor: "end" }) + txt(122, 82, "t", { italic: true })) +
    (i === 0 ? stepLine(6, 78, [[0, 0], [10, 58], [20, 18], [62, 18], [80, 56], [102, 56]]) : i === 1 ? wave(6, 46, 100, 30, 1, { ph: Math.PI }) : i === 2 ? stepLine(6, 78, [[0, 20], [52, 20], [74, 54], [102, 54]]) : stepLine(6, 56, [[0, -16], [48, -16], [74, 22], [102, 22]]))));
}

export function suppliedBackEmf(): string {
  return svg(340, 155, arrow(50, 125, 300, 125) + arrow(50, 125, 50, 14) + txt(44, 22, "EMF", { anchor: "end", italic: true }) + line(50, 70, 262, 70, { width: 1.8 }) + txt(266, 74, "supplied EMF", { size: 10 }) + line(50, 125, 250, 25, { width: 1.8, color: C.b }) + txt(254, 24, "back EMF", { size: 10, color: C.b }) + line(222, 121, 222, 129) + txt(222, 144, "“X”", { anchor: "middle", bold: true }) + txt(262, 144, "rotational speed", { size: 10 }));
}

// --- Multiple choice: generators and induction motors ---

const scope = (x: number, y: number) => rect(x, y, 48, 32, { fill: C.metal, r: 3 }) + rect(x + 5, y + 6, 24, 20, { fill: "#fff", r: 6 }) + dot(x + 39, y + 10, 2.4) + dot(x + 39, y + 21, 2.4);

export function oscilloscopeOptions(): string {
  const ax = (h: number, mid: boolean) => (mid ? midAxes(0, 0, 122, h, "t", "V") : arrow(0, 0, 122, 0) + arrow(0, 0, 0, -h) + txt(-5, -h + 6, "V", { italic: true, anchor: "end" }) + txt(125, 4, "t", { italic: true }));
  const row = (y: number, l: string, a: string, b: string) => txt(8, y - 58, `Display ${l}`, { bold: true }) + group(56, y, a) + group(218, y, b);
  return svg(370, 650, group(8, 0, motor({ ext: line(125, 151, 96, 151) + line(96, 151, 96, 196) + line(96, 196, 268, 196) + line(268, 196, 268, 184) + line(175, 151, 230, 151) + line(230, 151, 230, 168) + scope(228, 152) })) + txt(116, 226, "50 rpm", { anchor: "middle", bold: true }) + txt(278, 226, "100 rpm", { anchor: "middle", bold: true }) +
    row(294, "A", ax(48, false) + wave(0, 0, 112, 20, 1.5, { abs: true }), ax(48, false) + wave(0, 0, 112, 40, 3, { abs: true })) +
    row(382, "B", ax(48, false) + wave(0, 0, 112, 20, 1.5, { abs: true }), ax(48, false) + wave(0, 0, 112, 40, 1.5, { abs: true })) +
    row(476, "C", ax(44, true) + wave(0, 0, 112, 19, 1.5), ax(44, true) + wave(0, 0, 112, 38, 1.5)) +
    row(594, "D", ax(44, true) + wave(0, 0, 112, 32, 1.5), ax(44, true) + wave(0, 0, 112, 16, 3)));
}

export function slipRingGenerator(): string {
  return svg(356, 226, motor({ ring: "slip", ext: line(126, 181, 126, 206) + line(126, 206, 206, 206) + line(157, 143, 270, 160) + line(270, 160, 270, 206) + line(270, 206, 250, 206) + box(206, 196, 44, 20, "load") }) + txt(118, 162, "slip ring", { anchor: "end", size: 10 }) + txt(118, 174, "commutator", { anchor: "end", size: 10 }) + txt(236, 20, "Rotational energy input", { size: 10 }) + track("M222 30 A12 12 0 0 1 238 38") + txt(182, 134, "brushes", { size: 10 }) + label(224, 128, "coils", 212, 108));
}

export function handleDevice(): string {
  return svg(356, 226, motor({ ring: "slip", ext: line(126, 181, 126, 206) + line(126, 206, 194, 206) + circle(204, 206, 9, { fill: "#fff" }) + line(204, 212, 208, 200, { head: "end" }) + line(213, 206, 250, 206) + line(250, 206, 250, 158) + line(250, 158, 157, 143) }) + line(226, 26, 226, 12, { width: 4 }) + line(226, 12, 258, 12, { width: 4 }) + txt(264, 16, "Handle", { size: 10 }) + txt(118, 162, "Slip rings", { anchor: "end", size: 10 }) + txt(118, 194, "Carbon brush", { anchor: "end", size: 10 }) + label(214, 134, "Coil", 206, 114));
}

export function halvedSpeedGraphs(): string {
  const ax = midAxes(0, 0, 118, 46, "t (s)", "") + txt(5, -44, "V", { italic: true }) + [1, 2, -1, -2].map((v) => line(0, -v * 19, 106, -v * 19, { dash: "3 3", width: 0.8, color: C.grid }) + txt(-4, -v * 19 + 4, String(v).replace("-", "−"), { anchor: "end", size: 9 })).join("") + line(100, -3, 100, 3) + txt(104, 13, "0.1", { size: 9, anchor: "middle" });
  const o: Array<[number, number]> = [[38, 2], [38, 1], [19, 2], [19, 1]];
  return svg(372, 566, motor({ coil: "v", ring: "slip", ext: outputs("", "") + txt(176, 184, "output", { size: 10 }) }) + group(120, 262, ax + wave(0, 0, 100, 38, 2)) + fourGraphs(30, 330, 176, 118, (i) => group(14, 56, ax + wave(0, 0, 100, o[i][0], o[i][1]))));
}

export function generatorResistance(): string {
  const o = [(u: number) => (u < 0.5 ? Math.sin(4 * Math.PI * u) : 0), (u: number) => (u < 0.5 ? 0 : Math.sin(4 * Math.PI * u)), (u: number) => Math.sin(4 * Math.PI * u), (u: number) => Math.sin(4 * Math.PI * u) * (u < 0.5 ? 1 : 0.4)];
  return svg(360, 420, motor({ ring: "slip", coil: "v", ext: line(126, 181, 126, 204) + line(126, 204, 160, 204) + box(160, 194, 70, 20, "Resistance") + line(230, 204, 262, 204) + line(262, 204, 262, 160) + line(262, 160, 157, 143) }) +
    fourGraphs(40, 238, 172, 96, (i) => midAxes(6, 42, 108, 30, "Time (s)", "I (A)").replace("Time (s)", "t (s)") + txt(54, 56, "1", { anchor: "middle", size: 9 }) + txt(102, 56, "2", { anchor: "middle", size: 9 }) + curve(6, 42, 96, 26, o[i])));
}

export function motorAsGenerator(): string {
  return svg(356, 214, motor({ names: ["A", "B", "C", "D"], rot: "cw", ext: line(125, 151, 100, 151) + line(100, 151, 100, 194) + dot(100, 196, 2.6) + line(175, 151, 200, 151) + line(200, 151, 200, 194) + dot(200, 196, 2.6) }) + txt(244, 22, "Clockwise rotation", { size: 10 }));
}

export function doubledOutput(): string {
  const g = (y: number, h: number) => steps(0, 4, 5).map((k) => line(60 + k * 60, y - 36, 60 + k * 60, y + 36, { color: C.grid, width: 1 })).join("") + [-36, -18, 0, 18, 36].map((d) => line(60, y + d, 300, y + d, { color: d ? C.grid : C.ink, width: 1 })).join("") + wave(60, y, 240, h, 2);
  return svg(360, 210, txt(60, 14, "Original output", { size: 10 }) + g(56, 18) + txt(180, 118, "Diagram A", { anchor: "middle", bold: true }) + g(162, 36));
}

export function generatorGlobe(): string {
  return svg(356, 214, motor({ names: ["A", "B", "", ""], rot: "cw", ext: line(125, 151, 96, 151) + line(96, 151, 96, 194) + line(96, 194, 140, 194) + lamp(150, 194, 10) + line(160, 194, 204, 194) + line(204, 194, 204, 151) + line(204, 151, 175, 151) }) + label(222, 186, "split-ring commutator", 164, 162));
}

export function slipRingScope(): string {
  return svg(356, 226, motor({ ring: "slip", ext: line(126, 181, 126, 208) + line(126, 208, 267, 208) + line(267, 208, 267, 189) + line(157, 143, 240, 150) + line(240, 150, 267, 150) + line(267, 150, 267, 178) + scope(228, 168) + txt(252, 222, "oscilloscope", { anchor: "middle", size: 10 }) }));
}

const revGraph = (x: number, y: number, w: number, h: number, yl: string, fn: (u: number) => number) => midAxes(x, y, w + 10, h + 6, "t", yl) + [0.25, 0.5, 0.75, 1].map((k) => line(x + k * w, y - h, x + k * w, y + h, { dash: "3 3", width: 0.8 })).join("") + curve(x, y, w, h * 0.8, fn);
const cosFlux = (u: number) => -Math.cos(2 * Math.PI * u);

export function fluxOneRev(): string {
  const f = [(u: number) => -Math.sin(2 * Math.PI * u), cosFlux, (u: number) => Math.sin(2 * Math.PI * u), (u: number) => Math.cos(2 * Math.PI * u)];
  return svg(350, 330, revGraph(50, 56, 240, 38, "Φ", cosFlux) + txt(170, 112, "1 revolution of coil", { anchor: "middle", size: 10 }) + fourGraphs(28, 138, 172, 98, (i) => revGraph(6, 48, 110, 30, "ε", f[i])));
}

export function fluxStartPosition(): string {
  const ang = [-38, 90, 0, 40];
  return svg(350, 330, revGraph(50, 56, 240, 38, "Φ", cosFlux) + txt(170, 112, "1 revolution of coil", { anchor: "middle", size: 10 }) + "ABCD".split("").map((l, i) => { const a = (ang[i] * Math.PI) / 180; const [dx, dy] = [30 * Math.cos(a), 30 * Math.sin(a)]; return group(28 + (i % 2) * 172, 138 + Math.floor(i / 2) * 98, txt(0, 0, `Diagram ${l}`, { bold: true }) + hLines(10, 122, [14, 28, 42, 56, 70]) + line(66 - dx, 42 + dy, 66 + dx, 42 - dy, { width: 1.8, dash: "4 3" }) + circle(66 - dx, 42 + dy, 6, { fill: "#fff" }) + circle(66 + dx, 42 - dy, 6, { fill: "#fff" })); }).join(""));
}

export function generatorSignal(): string {
  const X = (t: number) => 56 + t * 3.2;
  const Y = (v: number) => 92 - v * 0.17;
  let s = "";
  for (let t = 0; t <= 80; t += 10) s += line(X(t), Y(400), X(t), Y(-400), { color: C.grid, width: 1 }) + (t ? txt(X(t), 106, String(t), { anchor: "middle", size: 9 }) : "");
  for (let v = -400; v <= 400; v += 100) s += line(X(0), Y(v), X(80), Y(v), { color: C.grid, width: 1 }) + txt(50, Y(v) + 3, String(v).replace("-", "−"), { anchor: "end", size: 9 });
  return svg(355, 175, s + arrow(56, 92, 322, 92) + txt(326, 88, "t (ms)", { size: 10 }) + arrow(56, 162, 56, 12) + txt(62, 16, "V") + wave(56, 92, 256, 51, 2));
}

export function identifyMotor(): string {
  return svg(356, 226, motor({ turns: 2, rot: "ccw", ext: battery("left") }) + arrow(100, 60, 148, 60) + txt(122, 54, "B", { bold: true }) + label(222, 176, "split-ring (commutator)", 160, 160) + txt(92, 148, "carbon", { anchor: "end", size: 10 }) + txt(92, 160, "brushes", { anchor: "end", size: 10 }));
}

export function fluxWXYZ(): string {
  const p: Array<[string, number]> = [["W", 0.125], ["X", 0.25], ["Y", 0.375], ["Z", 0.5]];
  return svg(350, 150, midAxes(44, 76, 270, 60, "time", "Flux Φ") + wave(44, 76, 250, 46, 2) + p.map(([l, u]) => { const y = 76 - 46 * Math.sin(4 * Math.PI * u); return dot(44 + u * 250, y, 3.4) + txt(44 + u * 250 + (l === "X" ? -8 : l === "Z" ? 9 : 0), y + (l === "W" ? -8 : 16), l, { anchor: "middle", bold: true }); }).join(""));
}

export function squirrelCage(): string {
  return svg(350, 130, cage(90, 66, 120) + label(256, 20, "End ring", 216, 42) + label(256, 34, "(shorting ring)", 0, 0).replace(/<line[^>]*>/, "") + label(150, 122, "Conductor bar", 150, 90, "middle"));
}

export function whichDcGenerator(): string {
  const mini = (ring: "split" | "slip", l: string, rot: boolean) => `<g transform="scale(0.5)">${motor({ left: "S", right: "N", ring, rot: rot ? "cw" : undefined, ext: ring === "slip" ? outputs("", "") : line(125, 151, 100, 151) + line(100, 151, 100, 194) + dot(100, 196, 3) + line(175, 151, 200, 151) + line(200, 151, 200, 194) + dot(200, 196, 3) })}</g>` + txt(76, 112, l, { anchor: "middle", size: 10 });
  const a = `<g transform="scale(0.55)">${solenoid(30, 60, 130, 52, 4, { pad: 22, lead: 0, arrows: true }) + txt(18, 92, "N", { bold: true, anchor: "end", size: 18 }) + magnet(190, 72, 90, 28, ["S", "N"]) + arrow(288, 86, 326, 86)}</g>`;
  return svg(385, 280, "ABCD".split("").map((l, i) => group(8 + (i % 2) * 194, 12 + Math.floor(i / 2) * 136, txt(0, 0, `Diagram ${l}`, { bold: true }) + group(0, 6, i === 0 ? a : mini(i === 2 ? "slip" : "split", i === 1 ? "Input" : "Output", i > 1)))).join(""));
}

// --- Multiple choice: eddy currents and magnetic braking ---

export function magnetOverDisc(): string {
  return svg(250, 185, circle(125, 98, 74, { fill: "#fdba74", width: 2 }) + txt(125, 104, "copper disc", { anchor: "middle", size: 10 }) + magnet(95, 12, 60, 22, ["N", "S"]) + track("M88 40 A66 66 0 0 0 62 78"));
}

export function discBrake(): string {
  return svg(384, 210, group(36, 0, circle(150, 120, 82, { fill: C.body, width: 2 }) + circle(150, 120, 9, { fill: C.axis }) + label(262, 124, "shaft", 160, 120) + label(262, 170, "rotating disc", 222, 158) + rect(104, 28, 42, 48, { fill: C.metal }) + txt(125, 57, "N", { anchor: "middle", bold: true, size: 14 }) + label(92, 26, "electromagnet pole in", 104, 34, "end") + txt(92, 38, "front (S pole behind", { anchor: "end", size: 10 }) + txt(92, 50, "the disc)", { anchor: "end", size: 10 }) + circle(166, 62, 14, { fill: "#fff" }) + txt(166, 66, "X", { anchor: "middle", bold: true }) + track("M182 34 A92 92 0 0 1 236 88") + txt(240, 58, "rotation", { size: 10 }) + arrow(176, 96, 146, 90) + txt(182, 102, "Y", { bold: true })));
}

export function threeTubes(): string {
  const tube = (x: number, l: string, inner: string) => ellipse(x, 24, 15, 6, { fill: C.metal }) + path(`M${x - 15} 24 v7 a15 6 0 0 0 30 0 v-7`) + rect(x - 18, 56, 36, 124, { fill: "#fed7aa" }) + ellipse(x, 56, 18, 6, { fill: "#fff" }) + inner + path(`M${x - 18} 180 a18 6 0 0 0 36 0`) + txt(x, 204, l, { anchor: "middle", bold: true });
  return svg(320, 214, tube(70, "L", "") + tube(150, "M", rect(140, 72, 5, 98, { fill: "#fff" }) + rect(155, 72, 5, 98, { fill: "#fff" })) + tube(230, "N", poly([[222, 61], [238, 61], [238, 185], [222, 185]], { fill: "#fff" })) + label(270, 18, "Magnet", 246, 24));
}

export function discAndMagnet(): string {
  return svg(350, 185, group(44, 0, discOnAxle() + track("M144 12 A18 6 0 1 0 176 12") + txt(258, 100, "Disc", { size: 10 })));
}

export function twoPlates(): string {
  return svg(330, 172, swingPlate(85, true, "Plate A") + swingPlate(245, false, "Plate B"));
}

export function sawCircuits(): string {
  const one = (i: number) => {
    const sup = i === 0
      ? line(20, 30, 62, 30) + dot(62, 30, 2.4) + line(62, 30, 88, 40, { width: 1.8 }) + dot(90, 41, 2.4) + dot(90, 22, 2.4) + line(90, 22, 102, 22) + line(90, 41, 130, 41) + line(130, 41, 130, 52)
      : i === 1
        ? line(20, 30, 54, 30) + dot(54, 30, 2.4) + line(54, 30, 80, 24, { width: 1.8 }) + dot(82, 24, 2.4) + line(82, 24, 130, 24) + line(130, 24, 130, 52) + dot(82, 42, 2.4) + line(82, 42, 82, 104)
        : i === 2
          ? line(20, 24, 62, 24) + dot(62, 24, 2.4) + line(62, 24, 74, 42, { width: 1.8 }) + dot(74, 44, 2.4) + line(74, 44, 74, 104) + dot(86, 24, 2.4) + line(86, 24, 130, 24) + line(130, 24, 130, 52)
          : line(20, 24, 68, 24) + dot(68, 24, 2.4) + line(68, 24, 92, 33, { width: 1.8 }) + dot(94, 34, 2.4) + line(94, 34, 130, 34) + line(130, 34, 130, 52) + dot(68, 44, 2.4) + line(68, 44, 68, 104);
    return txt(0, 6, `Circuit ${"ABCD"[i]}`, { bold: true }) + group(0, 6, line(20, i < 2 ? 30 : 24, 20, 58) + cell(20, 64, "up") + line(20, 70, 20, 104) + line(20, 104, 130, 104) + line(130, 92, 130, 104) + circle(130, 72, 20, { fill: C.metal }) + txt(130, 76, "Motor", { anchor: "middle", size: 10 }) + sup);
  };
  return svg(360, 260, [0, 1, 2, 3].map((i) => group(14 + (i % 2) * 180, 8 + Math.floor(i / 2) * 128, one(i))).join(""));
}

export function discPermanentMagnet(): string {
  return svg(320, 185, discOnAxle({ magnet: "" }) + txt(8, 170, "Permanent magnet", { size: 10 }) + label(262, 66, "Disc", 236, 90));
}

// --- Short answer: motors and torque ---

export function coilBetweenPoles(): string {
  return svg(340, 185, rect(8, 40, 54, 110, { fill: C.metal }) + txt(48, 100, "S", { bold: true, size: 15, anchor: "middle" }) + rect(278, 40, 54, 110, { fill: C.metal }) + txt(292, 100, "N", { bold: true, size: 15, anchor: "middle" }) + poly([[164, 14], [164, 52], [132, 52], [132, 140], [206, 140], [206, 52], [172, 52], [172, 14]], { open: true, width: 2.2 }) + label(120, 28, "Coil", 162, 34, "end") + txt(136, 66, "A", { bold: true }) + txt(202, 66, "B", { bold: true, anchor: "end" }) + txt(202, 136, "C", { bold: true, anchor: "end" }) + txt(136, 136, "D", { bold: true }) + arrow(122, 118, 122, 82) + txt(116, 104, "I", { italic: true, anchor: "end" }) + dim(220, 54, 220, 138, "0.08 m", 226, 100, "start") + dim(134, 156, 204, 156, "0.06 m", 169, 174));
}

export function motorBattery5(): string {
  return svg(356, 214, motor({ names: ["A", "B", "", ""], ext: battery("left") }));
}

export function flatMotorABCD(): string {
  return svg(320, 200, rect(24, 18, 44, 122, { fill: C.metal }) + txt(46, 84, "S", { anchor: "middle", bold: true, size: 15 }) + rect(252, 18, 44, 122, { fill: C.metal }) + txt(274, 84, "N", { anchor: "middle", bold: true, size: 15 }) + poly([[154, 146], [154, 118], [104, 118], [104, 36], [216, 36], [216, 118], [166, 118], [166, 146]], { open: true, width: 2.2 }) + line(160, 14, 160, 158, { dash: "4 3", width: 1 }) + txt(100, 32, "B", { anchor: "end", bold: true }) + txt(220, 32, "C", { bold: true }) + txt(100, 130, "A", { anchor: "end", bold: true }) + txt(220, 130, "D", { bold: true }) + rect(138, 146, 16, 9, { fill: C.ink }) + rect(166, 146, 16, 9, { fill: C.ink }) + line(138, 150, 126, 150) + line(126, 150, 126, 184) + line(126, 184, 154, 184) + cell(160, 184, "right") + line(166, 184, 194, 184) + line(194, 184, 194, 150) + line(194, 150, 182, 150));
}

export function endOnMotor(): string {
  return svg(330, 150, rect(8, 12, 66, 122, { fill: C.metal }) + txt(41, 78, "N", { anchor: "middle", bold: true, size: 15 }) + rect(256, 12, 66, 122, { fill: C.metal }) + txt(289, 78, "S", { anchor: "middle", bold: true, size: 15 }) + hLines(76, 254, [22, 40, 58, 76, 94, 112, 128]) + line(110, 101.2, 218, 50.8, { width: 7, color: C.axis }) + circle(164, 76, 8, { fill: C.ink }) + circle(110, 101.2, 8, { fill: "#fff" }) + line(105, 96, 115, 106) + line(105, 106, 115, 96) + circle(218, 50.8, 8, { fill: "#fff" }) + dot(218, 50.8, 2.6) + txt(106, 122, "A", { bold: true, italic: true }) + txt(220, 38, "B", { bold: true, italic: true }) + path("M206 76 A42 42 0 0 0 202 58") + txt(210, 72, "25°", { size: 10 }));
}

export function verticalCoilField(): string {
  return svg(330, 200, steps(66, 246, 6).map((x) => line(x, 186, x, 12, { color: C.a, width: 1.2, head: "end" })).join("") + txt(254, 20, "B", { italic: true }) + poly([[56, 88], [92, 88], [92, 44], [220, 44], [220, 146], [92, 146], [92, 104], [56, 104]], { open: true, width: 2.4 }) + line(30, 96, 286, 96, { width: 1, dash: "4 3" }) + arrow(130, 44, 172, 44) + arrow(172, 146, 130, 146) + arrow(26, 84, 50, 84) + arrow(50, 110, 26, 110) + txt(30, 76, "I", { italic: true }) + txt(30, 126, "I", { italic: true }) + txt(86, 40, "A", { anchor: "end", bold: true }) + txt(226, 40, "B", { bold: true }) + txt(86, 158, "C", { anchor: "end", bold: true }) + txt(226, 158, "D", { bold: true }) + txt(228, 80, "0.077 m", { size: 10 }) + txt(156, 164, "0.092 m", { anchor: "middle", size: 10 }));
}

export function radialMotor(): string {
  return svg(356, 206, motor({ ext: "" }) + dim(108, 108, 148, 50, "", 0, 0) + txt(144, 84, "0.32 m", { size: 10 }) + dim(162, 44, 246, 44, "0.1 m", 200, 38) + txt(180, 104, "coil frame", { size: 10, anchor: "middle" }) + txt(204, 156, "leads to supply", { size: 10 }));
}

export function slotCar(): string {
  return svg(380, 190, path("M20 120 Q190 60 360 110", { width: 26, color: C.guide }) + path("M20 120 Q190 60 360 110", { width: 20, color: C.metal }) + path("M20 116 Q190 56 360 106", { width: 2 }) + path("M20 124 Q190 64 360 114", { width: 2 }) + rect(140, 48, 84, 28, { fill: C.b, r: 8 }) + rect(168, 34, 30, 16, { fill: "#fff", r: 4 }) + circle(158, 80, 9, { fill: C.axis }) + circle(206, 80, 9, { fill: C.axis }) + txt(182, 66, "Motor", { anchor: "middle", size: 10, color: "#fff" }) + label(236, 30, "electrical contacts (pickups)", 186, 84) + label(60, 84, "powered strips", 84, 100, "middle") + box(238, 144, 92, 30, "Power pack", "(low voltage DC)") + box(112, 144, 84, 30, "Speed controller", "(resistor)") + line(196, 159, 238, 159) + line(112, 159, 70, 159) + line(70, 159, 70, 112) + line(330, 159, 346, 159) + line(346, 159, 346, 112));
}

export function motorPower(): string {
  return svg(356, 206, motor({ ext: line(125, 151, 96, 151) + line(96, 151, 96, 194) + line(96, 194, 270, 194) + line(175, 151, 270, 151) + txt(276, 176, "input power", { size: 10 }) + dot(270, 151, 2.4) + dot(270, 194, 2.4) }));
}

export function motorArrows(): string {
  return svg(356, 214, motor({ left: "S", right: "N", names: ["A", "B", "C", "D"], ext: battery("left") + arrow(96, 186, 96, 162) + arrow(204, 160, 204, 186) }) + arrow(130, 95, 142, 78) + arrow(236, 74, 224, 92));
}

export function motorSNbattery(): string {
  return svg(356, 214, motor({ left: "S", right: "N", names: ["A", "B", "C", "D"], ext: battery("right") }));
}

export function modelMotor(): string {
  return svg(356, 206, motor({ names: ["W", "X", "Y", "Z"], ext: arrow(76, 151, 122, 151) + line(175, 151, 196, 151) + arrow(180, 151, 222, 151) + txt(74, 140, "0.50 A", { size: 10 }) }) + txt(144, 90, "5.0 cm", { size: 10 }) + hLines(98, 118, [66]) + hLines(248, 266, [66]) + txt(182, 176, "split-ring commutator", { size: 10 }) + txt(104, 200, "axis of rotation", { size: 10, anchor: "end" }));
}

export function topBottomPoles(): string {
  return svg(380, 205, rect(170, 8, 92, 34, { fill: C.metal }) + txt(216, 30, "N", { anchor: "middle", bold: true, size: 14 }) + rect(170, 164, 92, 34, { fill: C.metal }) + txt(216, 186, "S", { anchor: "middle", bold: true, size: 14 }) + poly([[128, 94], [170, 94], [170, 56], [262, 56], [262, 150], [170, 150], [170, 112], [128, 112]], { open: true, width: 2.2 }) + line(108, 103, 306, 103, { dash: "4 3", width: 1 }) + txt(264, 97, "Axis of rotation", { size: 9 }) + txt(164, 54, "A", { anchor: "end", bold: true }) + txt(268, 54, "B", { bold: true }) + txt(268, 162, "C", { bold: true }) + txt(164, 162, "D", { anchor: "end", bold: true }) + rect(112, 90, 16, 9, { fill: "#fff" }) + rect(112, 107, 16, 9, { fill: "#fff" }) + rect(116, 82, 8, 8, { fill: C.ink }) + rect(116, 116, 8, 8, { fill: C.ink }) + rect(52, 90, 18, 26, { fill: "#fff" }) + txt(46, 98, "Power", { anchor: "end", size: 10 }) + txt(46, 111, "supply", { anchor: "end", size: 10 }) + line(61, 90, 61, 70) + line(61, 70, 120, 70) + arrow(74, 70, 100, 70) + line(120, 70, 120, 82) + line(61, 116, 61, 138) + arrow(106, 138, 80, 138) + line(61, 138, 120, 138) + line(120, 138, 120, 124) + path("M338 103 q14 -14 26 0 q-12 14 -26 0") + circle(350, 103, 4, { fill: C.ink }) + txt(350, 126, "eye", { anchor: "middle", size: 10 }));
}

export function motorAmmeter6V(): string {
  return svg(356, 220, motor({ names: ["E", "F", "G", "H"], ext: line(125, 151, 96, 151) + line(96, 151, 96, 206) + line(96, 206, 268, 206) + line(268, 206, 268, 188) + line(175, 151, 210, 151) + meter(222, 151, "A", 12) + line(234, 151, 268, 151) + line(268, 151, 268, 172) + cell(268, 178, "up") + txt(284, 176, "+", { bold: true }) + txt(284, 192, "−", { bold: true }) + txt(298, 184, "6.0 V") }));
}

export function paperclipMotor(): string {
  return svg(380, 170, rect(24, 116, 130, 40, { fill: C.metal, r: 6 }) + rect(24, 116, 34, 40, { fill: "#fdba74", r: 6 }) + txt(100, 140, "battery", { anchor: "middle", size: 10 }) + rect(68, 102, 44, 14, { fill: C.guide }) + label(150, 100, "magnet", 112, 108) + line(24, 136, 24, 54, { width: 2.4 }) + circle(24, 48, 6, { width: 2.4 }) + line(154, 136, 154, 54, { width: 2.4 }) + circle(154, 48, 6, { width: 2.4 }) + txt(24, 32, "paperclip", { anchor: "middle", size: 10 }) + txt(154, 32, "paperclip", { anchor: "middle", size: 10 }) + line(10, 48, 62, 48, { color: C.b, width: 2.4 }) + line(116, 48, 168, 48, { color: C.b, width: 2.4 }) + circle(89, 56, 28, { color: C.b, width: 3 }) + circle(89, 56, 25, { color: C.b, width: 1.6 }) + txt(89, 18, "insulated copper coil", { anchor: "middle", size: 10 }) + rect(232, 62, 120, 12, { fill: C.b }) + rect(232, 74, 120, 12, { fill: "#fde68a" }) + ellipse(232, 74, 5, 12, { fill: C.metal }) + txt(296, 54, "end of the wire, enlarged", { anchor: "middle", size: 10 }) + label(276, 112, "Sanded side", 288, 84));
}

export function flatCoilRings(): string {
  return svg(320, 196, rect(18, 30, 34, 82, { fill: C.metal }) + txt(35, 76, "N", { anchor: "middle", bold: true, size: 15 }) + rect(262, 30, 34, 82, { fill: C.metal }) + txt(279, 76, "S", { anchor: "middle", bold: true, size: 15 }) + poly([[146, 134], [132, 108], [104, 108], [76, 36], [184, 36], [214, 108], [168, 108], [160, 134]], { open: true, width: 2.2 }) + line(120, 14, 158, 150, { dash: "4 3", width: 1 }) + arrow(85, 60, 96, 88) + arrow(204, 84, 193, 57) + txt(72, 32, "B", { anchor: "end", bold: true }) + txt(190, 32, "C", { bold: true }) + txt(98, 120, "A", { anchor: "end", bold: true }) + txt(218, 120, "D", { bold: true }) + track("M108 24 A16 14 0 0 1 134 20") + txt(140, 14, "Direction of rotation of coil", { size: 10 }) + path("M150 132 A11 11 0 0 0 150 154", { width: 3.2 }) + path("M156 132 A11 11 0 0 1 156 154", { width: 3.2 }) + txt(134, 168, "R_1", { anchor: "middle" }) + txt(174, 168, "R_2", { anchor: "middle" }) + line(139, 143, 108, 143, { width: 4 }) + line(167, 143, 198, 143, { width: 4 }) + line(108, 143, 108, 178) + line(108, 178, 147, 178) + cell(153, 178, "right") + line(159, 178, 198, 178) + line(198, 178, 198, 143));
}

export function motorMass(): string {
  return svg(356, 226, motor({ ext: battery("left") }) + line(230, 83, 230, 140, { width: 1.4 }) + rect(217, 140, 26, 22, { fill: C.metal }) + txt(230, 155, "m", { anchor: "middle", italic: true, bold: true }));
}

// --- Short answer: back emf ---

export function torqueSpeed(): string {
  return svg(300, 150, arrow(60, 120, 270, 120) + arrow(60, 120, 60, 14) + txt(54, 60, "Torque", { anchor: "end" }) + txt(220, 138, "Motor speed", { anchor: "middle" }) + line(60, 34, 216, 106, { color: C.b, width: 2 }));
}

export function drillCurrent(): string {
  return svg(350, 170, arrow(56, 140, 320, 140) + arrow(56, 140, 56, 12) + txt(50, 60, "current", { anchor: "end" }) + txt(190, 160, "time", { anchor: "middle" }) + path("M56 140 C76 138 72 28 88 28 C102 28 96 120 116 121 L204 122 C214 122 214 98 224 97 L300 97", { color: C.b, width: 2 }));
}

export function threeStages(): string {
  const st = (x: number, l: string, up: number, rot: string, off: boolean) => group(x, 0, txt(52, 12, l, { anchor: "middle", bold: true, size: 10 }) + line(12, 24, 94, 24) + line(12, 24, 12, 38) + meter(12, 47, "V", 9) + line(12, 56, 12, 70) + line(46, 24, 46, 38) + meter(46, 47, "M", 9) + line(46, 56, 46, 70) + line(12, 70, 62, 70) + meter(71, 70, "A", 9) + line(80, 70, 94, 70) + (off ? line(94, 24, 94, 70, { dash: "3 3" }) : line(94, 24, 94, 41) + cell(94, 47, "up") + line(94, 53, 94, 70)) + circle(46, 100, 13, { fill: C.guide }) + dot(46, 100, 2.4) + rot + line(33, 100, 33, up) + rect(20, up, 26, 9, { fill: C.metal }) + (up > 140 ? txt(50, up + 9, "90 g mass", { size: 9 }) : ""));
  const vel: Pt[] = [[0, 0.22], [0.1, 0.45], [0.2, 0.68], [0.35, 0.84], [0.5, 0.92], [0.64, 1], [0.7, 0.45], [0.75, 0.02], [0.8, 0], [1.4, 0], [1.5, -0.65], [1.6, -1.4], [1.7, -2], [1.8, -2.6]];
  const cur: Pt[] = [[-0.1, 0], [-0.02, 0], [0, 2.7], [0.1, 2.3], [0.25, 2.12], [0.45, 2.05], [0.68, 1.98], [0.72, 2.6], [0.8, 2.8], [1.4, 2.7], [1.42, 0.15], [1.5, 0.03], [1.65, 0.35], [1.8, 0.7]];
  const vol: Pt[] = [[-0.1, 0], [-0.02, 0], [0, 2], [0.7, 2.08], [0.72, 1.95], [1.4, 1.95], [1.42, 0.1], [1.5, -0.22], [1.65, -0.4], [1.8, -0.52]];
  const plot = (y: number, title: string, yl: string, pts: Pt[], lo: number, hi: number, h: number) => {
    const X = (t: number) => 70 + (t + 0.1) * 145;
    const Y = (v: number) => y + h - ((v - lo) / (hi - lo)) * h;
    let s = "";
    for (let t = 0; t <= 1.5; t += 0.5) s += line(X(t), y, X(t), y + h, { color: C.grid, width: 1 }) + txt(X(t), y + h + 13, t.toFixed(1), { anchor: "middle", size: 9 });
    for (let v = Math.ceil(lo); v <= hi; v++) s += line(X(-0.1), Y(v), X(1.85), Y(v), { color: v ? C.grid : C.ink, width: 1 }) + txt(64, Y(v) + 3, String(v).replace("-", "−"), { anchor: "end", size: 9 });
    s += [0.7, 1.4].map((t) => line(X(t), y, X(t), y + h, { color: C.a, dash: "4 3" })).join("") + ["1st stage", "2nd stage", "3rd stage"].map((l, i) => txt(X([0.33, 1.05, 1.62][i]), y - 4, l, { anchor: "middle", size: 9 })).join("");
    return s + `<text x="26" y="${y + h / 2}" font-family="${FONT}" font-size="10" fill="${C.ink}" text-anchor="middle" transform="rotate(-90 26 ${y + h / 2})">${yl}</text>` + poly(pts.map(([t, v]): Pt => [X(t), Y(v)]), { open: true, color: C.b, width: 1.8 }) + txt(210, y + h + 25, title, { anchor: "middle", size: 10, bold: true });
  };
  return svg(380, 660, st(12, "1st stage", 160, track("M34 90 A16 16 0 0 1 58 90"), false) + st(138, "2nd stage", 116, "", false) + st(262, "3rd stage", 160, track("M58 90 A16 16 0 0 0 34 90"), true) + txt(320, 188, "power supply off (short circuit)", { anchor: "middle", size: 9 }).replace('x="320"', 'x="308"') + plot(212, "Figure 1: vertical velocity (m/s) against time (s)", "velocity (m/s)", vel, -2.8, 1.2, 110) + plot(368, "Figure 2: current (A) against time (s)", "current (A)", cur, -0.6, 3.1, 100) + plot(514, "Figure 3: potential difference (V) against time (s)", "voltage (V)", vol, -0.8, 2.3, 100));
}

export function crankDevice(): string {
  return svg(330, 220, rect(20, 40, 40, 110, { fill: C.axis }) + `<text font-family="${FONT}" x="40" y="95" font-size="11" font-weight="700" fill="#fff" text-anchor="middle" transform="rotate(-90 40 95)">NORTH POLE</text>` + rect(240, 40, 40, 110, { fill: C.axis }) + `<text font-family="${FONT}" x="260" y="95" font-size="11" font-weight="700" fill="#fff" text-anchor="middle" transform="rotate(90 260 95)">SOUTH POLE</text>` + rect(104, 44, 92, 102, { width: 3 }) + line(150, 24, 150, 210, { dash: "4 3", width: 1 }) + line(150, 44, 150, 24, { width: 5, color: C.axis }) + line(150, 24, 104, 24, { width: 5, color: C.axis }) + txt(98, 18, "Crank used to turn coil", { size: 10 }) + txt(150, 76, "B = 0.8 T", { anchor: "middle" }) + dim(114, 48, 114, 142, "10 cm", 119, 112, "start") + dim(108, 134, 192, 134, "5 cm", 164, 128) + txt(204, 170, "Number of turns in coil = 200", { anchor: "middle", size: 10 }).replace('x="204"', 'x="246"') + rect(142, 152, 16, 10, { fill: C.metal }) + rect(142, 180, 16, 10, { fill: C.metal }) + line(142, 157, 104, 157) + line(104, 157, 104, 163) + meter(104, 173, "V", 10) + line(104, 183, 104, 185) + line(104, 185, 142, 185));
}

export function torqueRpm(): string {
  const pts: Array<[number, number]> = [[0, 1.6], [20, 1.28], [40, 0.96], [50, 0.8], [60, 0.64], [70, 0.48], [80, 0.32], [90, 0.16], [100, 0]];
  return svg(350, 225, graph({ x: 60, y: 14, w: 260, h: 160, xMax: 120, yMax: 1.8, xTicks: [0, 20, 40, 60, 80, 100, 120], yTicks: [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8], xLabel: "Rotational Speed (RPM)", yLabel: "Torque (N m)" }) + pts.map(([x, y]) => dot(60 + (x / 120) * 260, 174 - (y / 1.8) * 160, 3)).join(""));
}

export function drillResistor(): string {
  return svg(356, 226, motor({ left: "", right: "", ext: line(125, 151, 96, 151) + line(96, 151, 96, 210) + line(96, 210, 144, 210) + cell(150, 210, "left") + line(156, 210, 204, 210) + line(204, 210, 204, 194) + rect(198, 164, 12, 30, { fill: "#fff" }) + line(204, 164, 204, 151) + line(204, 151, 175, 151) + arrow(188, 192, 222, 166) + txt(228, 182, "Variable resistor", { size: 10 }) }) + line(182, 88, 226, 24, { width: 2.4, head: "end" }) + txt(232, 22, "Benchtop drill", { size: 10 }));
}

export function motorLr(): string {
  return svg(356, 230, motor({ left: "S", right: "N", ext: line(125, 151, 90, 151) + line(90, 151, 90, 165) + rect(84, 165, 12, 30, { fill: "#fff" }) + arrow(74, 192, 106, 168) + line(90, 195, 90, 214) + line(90, 214, 144, 214) + cell(150, 214, "right") + line(156, 214, 204, 214) + line(204, 214, 204, 151) + line(204, 151, 175, 151) }) + dim(108, 108, 148, 50, "L", 118, 76, "end", true) + dim(159, 46, 204, 46, "r", 182, 40, "middle", true));
}

// --- Short answer: generators and induction motors ---

export function brushedAndCage(): string {
  return svg(380, 330, txt(8, 14, "Brushed DC motor", { bold: true }) + path("M96 40 A52 52 0 0 0 96 132", { width: 16, color: C.b }) + path("M150 40 A52 52 0 0 1 150 132", { width: 16, color: C.b }) + circle(123, 86, 28, { fill: C.metal }) + [0, 60, 120].map((a) => `<g transform="rotate(${a} 123 86)">${rect(117, 60, 12, 52, { fill: C.body })}</g>`).join("") + circle(123, 86, 11, { fill: C.guide }) + rect(123, 97, 7, 10, { fill: C.ink }) + label(230, 48, "Armature", 146, 72) + label(230, 90, "Commutator", 134, 88) + label(230, 128, "Brush", 130, 104) + txt(8, 176, "AC induction motor", { bold: true }) + stator(30, 238) + txt(62, 292, "Stator", { anchor: "middle" }) + cage(196, 238, 120) + label(338, 200, "End ring", 322, 214, "middle") + label(210, 292, "End ring", 196, 266, "middle") + label(282, 304, "Rotor bars", 270, 262, "middle") + txt(256, 196, "Rotor", { anchor: "middle" }));
}

export function dcAndAc(): string {
  const half = (ring: "split" | "slip") => `<g transform="scale(0.52)">${motor({ ring, rot: "cw", ext: ring === "slip" ? outputs("", "") : line(125, 151, 100, 151) + line(100, 151, 100, 194) + dot(100, 196, 3) + line(175, 151, 200, 151) + line(200, 151, 200, 194) + dot(200, 196, 3) })}</g>`;
  return svg(390, 150, line(195, 4, 195, 146) + txt(96, 14, "DC generator", { anchor: "middle", bold: true }) + txt(292, 14, "AC generator", { anchor: "middle", bold: true }) + group(4, 20, half("split")) + label(112, 138, "A", 84, 106) + group(200, 20, half("slip")) + txt(322, 28, "rotation", { size: 9 }).replace('x="322"', 'x="332"') + txt(134, 28, "rotation", { size: 9 }));
}

export function acDcScopes(): string {
  const wires = (slip: boolean) => (slip ? line(126, 181, 126, 212) + line(126, 212, 290, 212) + line(157, 143, 220, 156) + line(220, 156, 220, 176) + lamp(220, 186, 10) + line(220, 196, 220, 212) + line(220, 156, 290, 156) + line(290, 156, 290, 176) + line(290, 194, 290, 212) : line(125, 151, 100, 151) + line(100, 151, 100, 212) + line(100, 212, 290, 212) + line(290, 212, 290, 194) + line(175, 151, 290, 151) + line(290, 151, 290, 176)) + scope(251, 170);
  return svg(356, 480, txt(8, 14, "AC generator", { bold: true }) + txt(246, 14, "External torque", { size: 10 }) + group(0, 12, motor({ ring: "slip", coil: "v", rot: "cw", ext: wires(true) })) + txt(214, 246, "light globe", { size: 10, anchor: "middle" }).replace('y="246"', 'y="236"') + txt(306, 202, "oscilloscope", { size: 9 }) .replace('x="306"', 'x="302"')+ txt(8, 256, "DC generator", { bold: true }) + txt(246, 256, "External torque", { size: 10 }) + group(0, 254, motor({ rot: "cw", ext: wires(false) })));
}

export function threeEmfGraphs(): string {
  const g = (y: number, t: string, yMax: number, neg: boolean, fn: (x: number) => number) => {
    const u = neg ? 14 : 20;
    const X = (v: number) => 60 + v * 5.4;
    let s = txt(180, y - 10, t, { anchor: "middle", bold: true });
    for (let v = neg ? -yMax : 0; v <= yMax; v++) s += line(60, y + (yMax - v) * u, X(48), y + (yMax - v) * u, { color: v ? C.grid : C.ink, width: 1 }) + txt(54, y + (yMax - v) * u + 3, String(v).replace("-", "−"), { anchor: "end", size: 9 });
    const base = y + yMax * u;
    for (let x = 5; x <= 45; x += 5) s += line(X(x), y, X(x), base + (neg ? yMax * u : 0), { color: C.grid, width: 1 }) + txt(X(x), base + 12, String(x), { anchor: "middle", size: 9 });
    return s + line(60, y - 4, 60, base + (neg ? yMax * u : 0)) + txt(36, y - 6, "emf (V)", { size: 10, anchor: "middle" }) + txt(X(48) + 2, base + 12, "Time (ms)", { size: 9 }) + poly(steps(0, 45, 181).map((x): Pt => [X(x), base - fn(x) * u]), { open: true, color: C.b, width: 1.8 });
  };
  return svg(372, 420, g(28, "GRAPH 1", 3, false, (x) => 3 * Math.abs(Math.sin((Math.PI * x) / 15))) + g(140, "GRAPH 2", 3, true, (x) => 3 * Math.sin((Math.PI * x) / 15)) + g(276, "GRAPH 3", 5, false, (x) => 4 + 0.35 * Math.abs(Math.sin((Math.PI * x) / 5))));
}

export function handGenerator(): string {
  const scr = (x: number, t: string, pts: Pt[]) => {
    let s = txt(x + 70, 196, t, { anchor: "middle", bold: true });
    for (let k = 0; k <= 10; k++) s += line(x + k * 14, 204, x + k * 14, 316, { color: C.grid, width: 1 });
    for (let k = 0; k <= 8; k++) s += line(x, 204 + k * 14, x + 140, 204 + k * 14, { color: k === 4 ? C.ink : C.grid, width: 1 });
    return s + poly(pts.map(([a, b]): Pt => [x + a * 14, 260 - b * 14]), { open: true, color: C.b, width: 1.8 }) + txt(x + 70, 330, "0.2 V/Div     5 ms/Div", { anchor: "middle", size: 9 });
  };
  const hump = (a: number, h: number, w: number): Pt[] => [[a, 0], [a + w * 0.15, h * 0.75], [a + w * 0.5, h], [a + w * 0.85, h * 0.75], [a + w, 0]];
  return svg(370, 340, rect(60, 140, 190, 16, { fill: C.axis }) + rect(130, 60, 34, 26, { fill: C.metal }) + txt(147, 78, "S", { anchor: "middle", bold: true }) + rect(130, 114, 34, 26, { fill: C.metal }) + txt(147, 132, "N", { anchor: "middle", bold: true }) + circle(147, 100, 11, { fill: "#fed7aa", color: C.b, width: 2.6 }) + line(158, 100, 196, 100, { width: 3 }) + ellipse(200, 80, 7, 52, { fill: C.body, width: 2 }) + line(204, 36, 224, 30, { width: 4 }) + label(110, 72, "bar magnets", 130, 74, "end") + label(238, 84, "pulley connected to the coil", 207, 84) + label(110, 102, "insulated copper", 136, 100, "end") + txt(110, 114, "wire coil", { anchor: "end", size: 10 }) + lamp(84, 130, 8) + label(70, 126, "light globe", 77, 128, "end") + scr(26, "Student A", [[0, 0], ...hump(2.1, 1.7, 0.8), ...hump(5.6, 1.7, 0.8), ...hump(9.1, 1.7, 0.8), [10, 0]]) + scr(210, "Student B", [[0, 0], ...hump(0.1, -2, 0.55), ...hump(2.4, -2, 0.55), ...hump(4.7, -2, 0.55), ...hump(7, -2, 0.55), ...hump(9.2, -2, 0.55), [10, 0]]));
}

export function driveBrake(): string {
  return svg(340, 225, rect(40, 14, 30, 70, { fill: C.metal }) + txt(55, 54, "N", { anchor: "middle", bold: true }) + rect(250, 14, 30, 70, { fill: C.metal }) + txt(265, 54, "S", { anchor: "middle", bold: true }) + poly([[148, 104], [136, 84], [112, 84], [90, 20], [194, 20], [218, 84], [166, 84], [158, 104]], { open: true, width: 2 }) + arrow(106, 66, 96, 38) + arrow(200, 38, 211, 66) + path("M150 100 A9 9 0 0 0 150 118", { width: 3 }) + path("M156 100 A9 9 0 0 1 156 118", { width: 3 }) + line(141, 109, 120, 109, { width: 4 }) + line(165, 109, 186, 109, { width: 4 }) + line(120, 109, 60, 109) + line(60, 109, 60, 164) + line(186, 109, 276, 109) + line(276, 109, 276, 168) + line(60, 164, 96, 164) + cell(102, 164, "right") + cell(112, 164, "right") + line(118, 164, 150, 164) + line(80, 164, 80, 194) + line(80, 194, 150, 194) + box(150, 150, 62, 28, "Drive") + box(150, 180, 62, 28, "Brake") + line(212, 164, 252, 172) + line(212, 194, 252, 182) + box(252, 168, 48, 18, "switch"));
}

export function inductionParts(): string {
  return svg(390, 160, stator(24, 70) + cage(150, 70, 74) + inductionFront(322, 72, 58) + txt(56, 136, "stator", { anchor: "middle", size: 10 }) + txt(187, 136, "rotor", { anchor: "middle", size: 10 }) + txt(322, 150, "rotor inside the stator, end view", { anchor: "middle", size: 9 }));
}

export function torchAndMotor(): string {
  return svg(380, 370, group(28, 0, path("M40 60 Q40 30 70 30 L200 30 L250 16 L250 142 L200 128 L70 128 Q40 128 40 98 Z", { width: 1.8 }) + ellipse(250, 79, 14, 63, { fill: C.metal }) + circle(100, 79, 34, { dash: "4 3" }) + magnet(74, 70, 52, 18, ["N", "S"]) + track("M118 56 A30 30 0 0 0 84 54") + [156, 161, 166, 171].map((x) => ellipse(x, 79, 5, 24, { color: C.b })).join("") + line(176, 70, 218, 70) + line(176, 88, 218, 88) + lamp(226, 79, 9) + path("M52 128 Q60 152 150 150 L176 128", { width: 1.8 }) + arrow(44, 156, 40, 138) + label(30, 56, "Rotating", 74, 74, "end") + txt(30, 68, "magnet", { anchor: "end", size: 10 }) + label(164, 12, "Fixed coil", 164, 54, "middle") + label(276, 44, "Bulb", 233, 74) + txt(108, 166, "Handle", { size: 10 }) + txt(150, 184, "Dynamo torch", { anchor: "middle", bold: true }) + inductionFront(160, 276, 72) + label(262, 220, "Electromagnet", 170, 218) + label(262, 276, "Rotor", 196, 276) + label(56, 270, "Stator", 92, 262, "end") + txt(160, 364, "AC induction motor", { anchor: "middle", bold: true })));
}

export function motorComponents(): string {
  return svg(370, 170, stator(40, 80) + cage(210, 80, 90) + label(72, 14, "stator electromagnets", 104, 60, "middle") + label(250, 14, "rotor with conducting bars", 250, 58, "middle") + txt(71, 146, "motor frame and stator", { anchor: "middle", size: 10 }) + txt(255, 146, "rotor (fits inside the stator)", { anchor: "middle", size: 10 }));
}

export function gLite(): string {
  return svg(300, 230, lamp(96, 22, 12) + label(120, 20, "Light globe", 108, 22) + line(90, 33, 90, 60) + line(102, 33, 102, 60) + rect(56, 60, 84, 46, { fill: C.metal, r: 6 }) + txt(98, 87, "Generator", { anchor: "middle", size: 10 }) + line(140, 83, 158, 83, { width: 5, color: C.axis }) + ellipse(166, 83, 9, 30, { fill: C.guide }) + label(196, 62, "Pulley", 174, 70) + line(175, 84, 175, 162, { width: 1.6 }) + poly([[150, 206], [160, 162], [190, 162], [200, 206]], { fill: C.axis }) + label(214, 190, "Mass", 196, 188));
}

export function generatorAB(): string {
  return svg(356, 214, motor({ ring: "slip", rot: "cw", ext: line(126, 181, 126, 196) + dot(126, 198, 2.6) + txt(114, 204, "A", { bold: true, anchor: "end" }) + line(157, 143, 186, 162) + dot(188, 163, 2.6) + txt(194, 168, "B", { bold: true }) + txt(214, 190, "output", { size: 10 }) }));
}

export function fluxGenerator(): string {
  const w = 240;
  return svg(356, 400, motor({ coil: "v", ring: "slip", rot: "ccw", ext: line(126, 181, 142, 188) + txt(148, 193, "P", { bold: true }) + line(157, 143, 176, 150) + txt(182, 155, "Q", { bold: true }) }) + txt(246, 22, "motion", { size: 10 }) + [4, 2, -2, -4].map((v) => line(60, 300 - v * 16, 60 + w, 300 - v * 16, { color: C.grid, width: 1 }) + txt(54, 304 - v * 16, String(v).replace("-", "−"), { anchor: "end", size: 10 })).join("") + arrow(60, 300, 60 + w + 14, 300) + line(60, 372, 60, 224, { head: "end" }) + txt(68, 230, "Φ (Wb)") + txt(60 + w + 18, 304, "t (s)") + [1, 2, 3, 4, 5, 6].map((k) => line(60 + k * 36, 297, 60 + k * 36, 303) + txt(60 + k * 36, 316, `0.${k}`, { anchor: "middle", size: 9 })).join("") + curve(60, 300, 234, 64, (u) => Math.cos((2 * Math.PI * u * 0.65) / 0.4)));
}

// --- Short answer: eddy currents and magnetic braking ---

export function threePlates(): string {
  return svg(460, 172, swingPlate(78, false, "X") + swingPlate(230, true, "Y") + swingPlate(382, false, "Z", true));
}

export function copperRamp(): string {
  return svg(380, 190, poly([[14, 150], [30, 162], [142, 50], [126, 38]], { fill: "#fdba74" }) + `<g transform="rotate(-45 118 42)">${rect(100, 32, 26, 12, { fill: C.metal })}</g>` + line(120, 60, 120, 166, { width: 3 }) + line(92, 168, 150, 168, { width: 4 }) + txt(70, 32, "strong magnet", { size: 10, anchor: "middle" }) + txt(30, 116, "copper", { size: 10, anchor: "middle" }) + txt(30, 128, "sheet", { size: 10, anchor: "middle" }) + graph({ x: 205, y: 24, w: 160, h: 120, xMax: 1.2, yMax: 0.5, xTicks: [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2], yTicks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], xLabel: "Time (s)", yLabel: "Velocity (m/s)" }) + curve(205, 144, 160, 113, (u) => 1 - Math.exp(-u * 15)));
}

export function twoTubes(): string {
  const t = (x: number, slots: boolean) => magnet(x - 9, 8, 18, 44, ["N", "S"]) + rect(x - 20, 72, 40, 118, { fill: "#fed7aa" }) + ellipse(x, 72, 20, 6, { fill: "#fff" }) + (slots ? [-12, -4, 4, 12].map((d) => rect(x + d - 1.5, 84, 3, 98, { fill: "#fff", width: 0.7 })).join("") : "") + path(`M${x - 20} 190 a20 6 0 0 0 40 0`);
  return svg(360, 206, t(130, false) + t(230, true) + txt(102, 124, "Solid, hollow", { anchor: "end", size: 10 }) + txt(102, 137, "copper tube", { anchor: "end", size: 10 }) + txt(258, 130, "slotted copper tube", { size: 10 }));
}

export function carBrake(): string {
  return svg(330, 190, ellipse(170, 100, 40, 72, { fill: C.metal, width: 2 }) + path("M170 28 h14 a40 72 0 0 1 0 144 h-14") + ellipse(170, 100, 14, 26, { fill: C.guide }) + rect(104, 26, 34, 58, { fill: C.axis }) + rect(214, 26, 34, 58, { fill: C.axis }) + rect(104, 10, 144, 18, { fill: C.guide }) + label(84, 16, "Casing", 104, 18, "end") + label(84, 58, "Electromagnet", 104, 56, "end") + label(98, 140, "Metal brake disc", 136, 130, "end"));
}

export function coinTrack(): string {
  return svg(370, 220, ellipse(180, 176, 120, 26, { fill: C.metal }) + poly([[110, 82], [150, 82], [150, 146], [212, 122], [212, 58], [250, 58], [250, 140], [150, 184], [110, 170]], { fill: C.body }) + txt(130, 104, "N", { anchor: "middle", bold: true, size: 14 }) + txt(231, 80, "S", { anchor: "middle", bold: true, size: 14 }) + line(70, 34, 312, 146, { width: 4 }) + circle(124, 38, 18, { fill: "#fdba74" }) + label(170, 26, "Coin", 142, 34) + txt(58, 36, "A", { anchor: "end", bold: true }) + txt(318, 156, "B", { bold: true }) + txt(292, 114, "Downward", { size: 10 }) + txt(292, 126, "sloping track", { size: 10 }) + label(268, 50, "horseshoe magnet", 250, 62) + txt(52, 160, "Electronic", { anchor: "end", size: 10 }) + txt(52, 172, "balance", { anchor: "end", size: 10 }));
}

export function hairRaiser(): string {
  let s = rect(58, 14, 26, 150, {}) + steps(14, 134, 5).map((y) => line(58, y, 84, y + 30) + line(84, y, 58, y + 30)).join("") + rect(30, 28, 82, 22, { fill: C.guide }) + label(134, 42, "platform", 112, 40) + line(54, 100, 54, 164, { width: 4, color: C.b }) + line(88, 100, 88, 164, { width: 4, color: C.b }) + txt(71, 180, "copper fins", { anchor: "middle", size: 10 }) + rect(200, 14, 160, 150, { fill: "#fff" }) + line(90, 112, 200, 60, { width: 0.9 }) + rect(276, 48, 8, 96, { fill: "#fdba74" }) + rect(256, 52, 13, 24, { fill: C.metal }) + rect(291, 52, 13, 24, { fill: C.metal }) + arrow(262, 80, 262, 104) + arrow(298, 80, 298, 104) + txt(280, 32, "magnets under the platform", { anchor: "middle", size: 10 }) + txt(280, 158, "copper fin", { anchor: "middle", size: 10 }) + nts(280, 180);
  const X = (t: number) => 60 + t * 78;
  const Y = (v: number) => 216 - v * 7;
  for (let v = 0; v >= -20; v -= 5) s += line(60, Y(v), X(3.6), Y(v), { color: v ? C.grid : C.ink, width: 1 }) + txt(54, Y(v) + 3, String(v).replace("-", "−"), { anchor: "end", size: 9 });
  for (let t = 1; t <= 3; t++) s += line(X(t), Y(0), X(t), Y(-21), { color: C.grid, width: 1 }) + txt(X(t), 210, String(t), { anchor: "middle", size: 9 });
  const p: Pt[] = [[0, 0], [0.2, -1.8], [0.4, -3.7], [0.6, -5.5], [0.8, -7.3], [1, -9.1], [1.2, -11], [1.4, -12.8], [1.6, -14.6], [1.8, -16.5], [2, -18.3], [2.2, -20], [2.3, -11.5], [2.4, -7.2], [2.5, -5], [2.6, -4], [2.8, -3.2], [3, -3], [3.2, -3], [3.5, -3]];
  return svg(370, 380, s + txt(X(3.6), 206, "time (s)", { size: 10, anchor: "end" }) + `<text font-family="${FONT}" x="22" y="286" font-size="10" fill="${C.ink}" text-anchor="middle" transform="rotate(-90 22 286)">velocity (m s⁻¹)</text>` + poly(p.map(([a, b]): Pt => [X(a), Y(b)]), { open: true, color: C.b, width: 1.8 }) + p.map(([a, b]) => dot(X(a), Y(b), 1.8)).join(""));
}

export function galvanometer(): string {
  return svg(360, 370, txt(176, 14, "Front view", { anchor: "middle", bold: true }) + path("M96 62 A104 104 0 0 1 256 62", { width: 2 }) + txt(190, 44, "0", { anchor: "middle" }) + txt(98, 80, "−", { bold: true, anchor: "middle", size: 15 }) + txt(254, 80, "+", { bold: true, anchor: "middle", size: 15 }) + line(176, 140, 176, 34, { width: 3, head: "end" }) + rect(30, 108, 86, 64, { fill: C.metal }) + txt(70, 145, "N", { anchor: "middle", bold: true, size: 14 }) + rect(236, 108, 86, 64, { fill: C.metal }) + txt(282, 145, "S", { anchor: "middle", bold: true, size: 14 }) + circle(176, 140, 28, { fill: C.body }) + rect(132, 134, 88, 12, { fill: "#fdba74" }) + dot(176, 140, 3) + arrow(208, 158, 146, 158) + txt(214, 162, "I", { italic: true }) + label(262, 92, "Pointer", 180, 84) + label(120, 190, "Moving coil", 144, 146, "middle") + label(248, 190, "Soft iron cylinder", 196, 160, "middle") + txt(176, 216, "Top view", { anchor: "middle", bold: true }) + rect(30, 226, 80, 116, { fill: C.metal }) + txt(70, 290, "N", { anchor: "middle", bold: true, size: 14 }) + rect(242, 226, 80, 116, { fill: C.metal }) + txt(282, 290, "S", { anchor: "middle", bold: true, size: 14 }) + rect(130, 236, 92, 96, { color: C.b, width: 3 }) + rect(146, 250, 60, 68, { fill: C.body }) + txt(176, 282, "soft iron", { anchor: "middle", size: 9 }) + txt(176, 293, "cylinder", { anchor: "middle", size: 9 }) + line(176, 228, 176, 340, { dash: "4 3", width: 1 }) + dot(176, 332, 4) + txt(126, 236, "C", { anchor: "end", bold: true }) + txt(226, 236, "B", { bold: true }) + txt(126, 340, "D", { anchor: "end", bold: true }) + txt(226, 340, "A", { bold: true }) + arrow(206, 348, 146, 348) + txt(212, 352, "I", { italic: true }) + txt(176, 364, "pivot", { anchor: "middle", size: 10 }));
}

export function platesAB(): string {
  const one = (x: number, l: string, slit: boolean) => group(x, 0, dot(70, 14, 4) + line(70, 14, 48, 72, { width: 4, color: C.guide }) + circle(42, 88, 20, { fill: "#fdba74", width: 1.6 }) + (slit ? [-13, -8, -3, 2, 7, 12].map((d) => line(42 + d, 88 - Math.sqrt(400 - d * d) + 2, 42 + d, 88 + Math.sqrt(400 - d * d) - 2, { width: 2, color: "#fff" })).join("") + circle(42, 88, 20, { width: 1.6 }) : "") + txt(76, 34, l) + track("M4 62 A50 50 0 0 0 20 102") + txt(2, 56, "v", { italic: true }) + rect(76, 86, 78, 52, {}) + field(86, 96, 5, 4, 15, 11, "in") + txt(158, 100, "B", { italic: true, color: C.a }));
  return svg(370, 150, one(10, "Plate A", false) + one(190, "Plate B", true));
}
