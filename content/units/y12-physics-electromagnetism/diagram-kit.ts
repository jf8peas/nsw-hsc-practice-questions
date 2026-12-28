// Shared SVG drawing helpers for the Module 6 (Electromagnetism) diagrams. The diagrams themselves
// are in diagram.ts (the motor effect), diagram-charged-particles.ts, diagram-induction.ts and diagram-applications.ts. No dependencies.

export const C = {
  axis: "#475569",
  ink: "#0f172a",
  a: "#1d4ed8",
  b: "#c2410c",
  c: "#15803d",
  guide: "#94a3b8",
  grid: "#e2e8f0",
  text: "#334155",
  metal: "#cbd5e1",
  body: "#f1f5f9",
};

export const FONT = "ui-sans-serif, system-ui, sans-serif";

export type Anchor = "start" | "middle" | "end";
export type Pt = readonly [number, number];

export function f(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Text; `base_sub` draws a subscript, e.g. "I_1". */
export function txt(x: number, y: number, s: string, o: { bold?: boolean; italic?: boolean; anchor?: Anchor; size?: number; color?: string; rotate?: number } = {}): string {
  const size = o.size ?? 11;
  const attrs =
    (o.bold ? ' font-weight="700"' : "") +
    (o.italic ? ' font-style="italic"' : "") +
    (o.anchor ? ` text-anchor="${o.anchor}"` : "") +
    (o.rotate ? ` transform="rotate(${o.rotate} ${f(x)} ${f(y)})"` : "");
  const [head, ...rest] = s.split("_");
  const body = rest.length
    ? `${esc(head)}<tspan font-size="${f(size * 0.72)}" dy="3">${esc(rest[0].slice(0, 1))}</tspan><tspan dy="-3">${esc(rest[0].slice(1))}</tspan>`
    : esc(s);
  return `<text x="${f(x)}" y="${f(y)}" fill="${o.color ?? C.text}" font-size="${size}" font-family="${FONT}"${attrs}>${body}</text>`;
}

export function line(x1: number, y1: number, x2: number, y2: number, o: { color?: string; width?: number; dash?: string; head?: "end" | "both" } = {}): string {
  const d = o.dash ? ` stroke-dasharray="${o.dash}"` : "";
  const m = o.head === "end" ? ' marker-end="url(#ah)"' : o.head === "both" ? ' marker-start="url(#ah)" marker-end="url(#ah)"' : "";
  return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${o.color ?? C.ink}" stroke-width="${o.width ?? 1.5}"${d}${m}/>`;
}

export function poly(pts: Pt[], o: { fill?: string; color?: string; width?: number; open?: boolean; dash?: string } = {}): string {
  const p = pts.map(([x, y]) => `${f(x)},${f(y)}`).join(" ");
  return `<${o.open ? "polyline" : "polygon"} points="${p}" fill="${o.fill ?? "none"}" stroke="${o.color ?? C.ink}" stroke-width="${o.width ?? 1.3}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
}

export function path(d: string, o: { color?: string; width?: number } = {}): string {
  return `<path d="${d}" fill="none" stroke="${o.color ?? C.ink}" stroke-width="${o.width ?? 1.3}"/>`;
}

export function rect(x: number, y: number, w: number, h: number, o: { fill?: string; color?: string; r?: number; width?: number } = {}): string {
  return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${o.r ?? 0}" fill="${o.fill ?? "none"}" stroke="${o.color ?? C.ink}" stroke-width="${o.width ?? 1.2}"/>`;
}

export function dot(x: number, y: number, r = 2.5, color = C.ink): string {
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${color}"/>`;
}

export function svg(w: number, h: number, inner: string): string {
  return (
    `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">` +
    `<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">` +
    `<path d="M0 0 L10 5 L0 10 z" fill="${C.ink}"/></marker></defs>` +
    inner +
    `</svg>`
  );
}

/** A straight wire with a filled current arrowhead at fraction `at` of its length. */
export function wire(x1: number, y1: number, x2: number, y2: number, o: { at?: number; color?: string; width?: number } = {}): string {
  const color = o.color ?? C.ink;
  const t = o.at ?? 0.55;
  const L = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / L;
  const uy = (y2 - y1) / L;
  const px = x1 + (x2 - x1) * t;
  const py = y1 + (y2 - y1) * t;
  const s = 5;
  const tri: Pt[] = [
    [px + ux * s * 1.4, py + uy * s * 1.4],
    [px - ux * s - uy * s, py - uy * s + ux * s],
    [px - ux * s + uy * s, py - uy * s - ux * s],
  ];
  return line(x1, y1, x2, y2, { color, width: o.width ?? 2.2 }) + poly(tri, { fill: color, color, width: 1 });
}

/** A two-headed measurement line with its label. */
export function dim(x1: number, y1: number, x2: number, y2: number, label: string, lx: number, ly: number, anchor: Anchor = "middle", italic = false): string {
  return line(x1, y1, x2, y2, { head: "both", width: 1 }) + txt(lx, ly, label, { anchor, italic });
}

/** A block of field marks: crosses (into the page) or dots (out of the page). */
export function field(x0: number, y0: number, cols: number, rows: number, dx: number, dy: number, kind: "in" | "out"): string {
  let s = "";
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = x0 + c * dx;
      const y = y0 + r * dy;
      s +=
        kind === "in"
          ? line(x - 3, y - 3, x + 3, y + 3, { color: C.a, width: 1.2 }) + line(x - 3, y + 3, x + 3, y - 3, { color: C.a, width: 1.2 })
          : dot(x, y, 2, C.a);
    }
  }
  return s;
}

/** Horizontal field lines at the given heights, each with an arrow part-way along. */
export function fieldLines(x1: number, x2: number, ys: number[], at = 0.45): string {
  return ys.map((y) => wire(x1, y, x2, y, { color: C.a, width: 1.2, at })).join("");
}

/** A wire seen end-on: current into (⊗) or out of (⊙) the page. */
export function endOn(x: number, y: number, dir: "in" | "out", r = 8): string {
  const ring = `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#fff" stroke="${C.ink}" stroke-width="1.4"/>`;
  const k = r * 0.68;
  return ring + (dir === "out" ? dot(x, y, 2.2) : line(x - k, y - k, x + k, y + k, { width: 1.3 }) + line(x - k, y + k, x + k, y - k, { width: 1.3 }));
}

/** A one-cell battery centred at (x, y); the long plate is the positive terminal. */
export function cell(x: number, y: number, plus: "left" | "right" | "up" | "down"): string {
  const [lx, ly] = plus === "left" ? [-3, 0] : plus === "right" ? [3, 0] : plus === "up" ? [0, -3] : [0, 3];
  const flat = plus === "up" || plus === "down";
  const gap = flat ? rect(x - 10, y - 2.6, 20, 5.2, { fill: "#fff", color: "#fff", width: 0 }) : rect(x - 2.6, y - 10, 5.2, 20, { fill: "#fff", color: "#fff", width: 0 });
  const plate = (cx: number, cy: number, half: number) => (flat ? line(cx - half, cy, cx + half, cy, { width: 1.8 }) : line(cx, cy - half, cx, cy + half, { width: 1.8 }));
  return gap + plate(x + lx, y + ly, 11) + plate(x - lx, y - ly, 6);
}

/** Straight-line or curve graph with ticks, a grid, optional line and optional plotted points. */
export function graph(o: {
  x: number;
  y: number;
  w: number;
  h: number;
  xMax: number;
  yMin?: number;
  yMax: number;
  xTicks: number[];
  yTicks: number[];
  yFmt?: (n: number) => string;
  xLabel: string;
  yLabel: string;
  fn?: (x: number) => number;
  fnTo?: number;
  points?: Pt[];
}): string {
  const y0 = o.yMin ?? 0;
  const X = (v: number) => o.x + (v / o.xMax) * o.w;
  const Y = (v: number) => o.y + o.h - ((v - y0) / (o.yMax - y0)) * o.h;
  const fmt = o.yFmt ?? ((n: number) => String(n));
  let s = "";
  for (const t of o.xTicks) s += line(X(t), o.y, X(t), o.y + o.h, { color: C.grid, width: 1 }) + txt(X(t), o.y + o.h + 14, String(t), { anchor: "middle", size: 10 });
  for (const t of o.yTicks) s += line(o.x, Y(t), o.x + o.w, Y(t), { color: C.grid, width: 1 }) + txt(o.x - 5, Y(t) + 3.5, fmt(t), { anchor: "end", size: 10 });
  s += line(o.x, o.y + o.h, o.x + o.w, o.y + o.h, { color: C.axis }) + line(o.x, o.y, o.x, o.y + o.h, { color: C.axis });
  if (o.fn) s += line(X(0), Y(o.fn(0)), X(o.fnTo ?? o.xMax), Y(o.fn(o.fnTo ?? o.xMax)), { color: C.a, width: 1.8 });
  for (const [px, py] of o.points ?? []) {
    s += line(X(px) - 3, Y(py) - 3, X(px) + 3, Y(py) + 3, { color: C.b }) + line(X(px) - 3, Y(py) + 3, X(px) + 3, Y(py) - 3, { color: C.b });
  }
  s += txt(o.x + o.w / 2, o.y + o.h + 29, o.xLabel, { anchor: "middle" });
  s += txt(o.x - 38, o.y + o.h / 2, o.yLabel, { anchor: "middle", rotate: -90 });
  return s;
}

/** An electronic balance seen from the front, plate top at `y`. */
export function balance(x: number, y: number, w: number, reading: string): string {
  return (
    rect(x, y, w, 7, { fill: C.metal }) +
    poly([[x + 12, y + 7], [x + w - 12, y + 7], [x + w - 2, y + 42], [x + 2, y + 42]], { fill: C.body }) +
    rect(x + w / 2 - 36, y + 15, 72, 18, { fill: "#fff" }) +
    txt(x + w / 2, y + 28, reading, { anchor: "middle", size: 11 })
  );
}

/** A U-shaped magnet in front view with a wire passing between its poles, resting on a balance. */
export function magnetOnBalance(o: { left?: string; right?: string; wireEnds?: [string, string]; reading: string; labels?: boolean }): string {
  let s = balance(90, 122, 160, o.reading);
  s += poly([[122, 122], [122, 58], [152, 58], [152, 98], [188, 98], [188, 58], [218, 58], [218, 122]], { fill: C.metal });
  s += poly([[122, 58], [134, 46], [164, 46], [152, 58]], { fill: "#e2e8f0" }) + poly([[188, 58], [200, 46], [230, 46], [218, 58]], { fill: "#e2e8f0" });
  s += poly([[218, 58], [230, 46], [230, 110], [218, 122]], { fill: "#94a3b8" });
  s += line(130, 104, 216, 26, { width: 2.6, color: C.b });
  if (o.left) s += txt(137, 78, o.left, { bold: true, anchor: "middle", size: 13 });
  if (o.right) s += txt(203, 78, o.right, { bold: true, anchor: "middle", size: 13 });
  if (o.wireEnds) s += txt(121, 116, o.wireEnds[0], { bold: true, size: 12, anchor: "end" }) + txt(222, 26, o.wireEnds[1], { bold: true, size: 12 });
  if (o.labels) {
    s += line(276, 84, 234, 84, { width: 0.9 }) + txt(280, 88, "magnet") + line(276, 146, 252, 146, { width: 0.9 }) + txt(280, 143, "electronic") + txt(280, 156, "balance");
    s += line(120, 34, 192, 46, { width: 0.9 }) + txt(116, 36, "wire", { anchor: "end" });
  }
  return s;
}

// ---- multiple choice ----------------------------------------------------------

/** A row of plate charges. */
export function signs(x1: number, x2: number, y: number, ch: "+" | "−", n: number): string {
  let s = "";
  for (let i = 0; i < n; i++) s += txt(x1 + ((x2 - x1) * (i + 0.5)) / n, y, ch, { anchor: "middle", size: 12, bold: true });
  return s;
}

/** A thick horizontal plate with its charges drawn inside it (top edge at y). */
export function hPlate(x1: number, x2: number, y: number, ch: "+" | "−" | "", n = 7): string {
  return rect(x1, y, x2 - x1, 14, { fill: C.metal }) + (ch ? signs(x1, x2, y + 11, ch, n) : "");
}

/** A particle: a small circle with its sign inside. */
export function ball(x: number, y: number, ch: string, r = 7): string {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${C.ink}" stroke-width="1.3"/>` + txt(x, y + 4, ch, { anchor: "middle", size: 11, bold: true });
}

/** A particle path, optionally dashed, with an arrowhead at its end. */
export function track(d: string, o: { dash?: boolean; arrow?: boolean; color?: string } = {}): string {
  return `<path d="${d}" fill="none" stroke="${o.color ?? C.b}" stroke-width="1.7"${o.dash ? ' stroke-dasharray="5 4"' : ""}${o.arrow === false ? "" : ' marker-end="url(#ah)"'}/>`;
}

export const arrow = (x1: number, y1: number, x2: number, y2: number, color?: string) => line(x1, y1, x2, y2, { head: "end", color });
export const nts = (x: number, y: number) => txt(x, y, "NOT TO SCALE", { bold: true, size: 10, anchor: "middle" });

/** Axes for a sketch graph with no scale. */
export function axes(x: number, y: number, w: number, h: number, xl: string, yl: string): string {
  return arrow(x, y, x + w, y) + arrow(x, y, x, y - h) + txt(x + w - 2, y + 14, xl, { italic: true, anchor: "end" }) + txt(x - 6, y - h + 8, yl, { italic: true, anchor: "end" });
}

/** Vertical field arrows. */
export function vField(xs: number[], y1: number, y2: number): string {
  return xs.map((x) => line(x, y1, x, y2, { color: C.a, width: 1.2, head: "end" })).join("");
}

export const steps = (from: number, to: number, n: number) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / (n - 1));

/** Shift a drawing right by dx, to leave room for labels on its left. */
export const shift = (dx: number, inner: string) => `<g transform="translate(${dx} 0)">${inner}</g>`;

export const circle = (x: number, y: number, r: number, o: { fill?: string; color?: string; width?: number; dash?: string } = {}) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.fill ?? "none"}" stroke="${o.color ?? C.ink}" stroke-width="${o.width ?? 1.5}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
export const ellipse = (x: number, y: number, rx: number, ry: number, o: { fill?: string; color?: string; width?: number } = {}) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${o.fill ?? "none"}" stroke="${o.color ?? C.ink}" stroke-width="${o.width ?? 1.5}"/>`;
export const group = (dx: number, dy: number, inner: string) => `<g transform="translate(${dx} ${dy})">${inner}</g>`;
export const meter = (x: number, y: number, l: string, r = 10) => circle(x, y, r, { fill: "#fff" }) + txt(x, y + 4, l, { anchor: "middle", bold: true });
export const ac = (x: number, y: number, r = 10) => circle(x, y, r, { fill: "#fff" }) + path(`M${x - 6} ${y} q3 -7 6 0 t6 0`);
export const lamp = (x: number, y: number, r = 8) => circle(x, y, r, { fill: "#fff" }) + line(x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7) + line(x - r * 0.7, y + r * 0.7, x + r * 0.7, y - r * 0.7);
export const label = (x: number, y: number, s: string, x2: number, y2: number, anchor: "start" | "middle" | "end" = "start") =>
  txt(x, y, s, { anchor, size: 10 }) + line(anchor === "end" ? x + 3 : anchor === "start" ? x - 3 : x, anchor !== "middle" ? y - 3 : y2 < y ? y - 11 : y + 4, x2, y2, { width: 0.9 });
export const hLines = (x1: number, x2: number, ys: number[]) => ys.map((y) => line(x1, y, x2, y, { color: C.a, width: 1.2, head: "end" })).join("");

/** A bar magnet drawn end to end, `poles` from left (or top) to right (or bottom). */
export function magnet(x: number, y: number, w: number, h: number, poles: [string, string]): string {
  const across = w > h;
  return rect(x, y, w, h, { fill: C.metal }) + (across ? line(x + w / 2, y, x + w / 2, y + h, { width: 1 }) : line(x, y + h / 2, x + w, y + h / 2, { width: 1 })) +
    (across
      ? txt(x + w * 0.2, y + h / 2 + 4, poles[0], { anchor: "middle", bold: true }) + txt(x + w * 0.8, y + h / 2 + 4, poles[1], { anchor: "middle", bold: true })
      : txt(x + w / 2, y + h * 0.28 + 4, poles[0], { anchor: "middle", bold: true }) + txt(x + w / 2, y + h * 0.76 + 4, poles[1], { anchor: "middle", bold: true }));
}

/** A horizontal rod with a coil round it. Front strands slope from lower left to upper right; one lead
 * joins a front strand at the bottom edge and the other passes behind the rod. */
export function solenoid(x: number, y: number, w: number, h: number, n: number, o: { front?: "left" | "right"; pad?: number; lead?: number; arrows?: boolean } = {}): string {
  const pad = o.pad ?? 16;
  const p = (w - 2 * pad) / n;
  let s = rect(x, y, w, h, { fill: C.body }) + ellipse(x + w, y + h / 2, 6, h / 2, { fill: C.metal, width: 1.2 }) + path(`M${x} ${y} a6 ${h / 2} 0 0 0 0 ${h}`);
  for (let i = 0; i < n; i++) {
    const a = x + pad + i * p;
    s += path(`M${a} ${y + h + 1} Q${a - 1} ${y + h / 2} ${a + p * 0.6} ${y - 3} q3 -2 4 3`, { color: C.b, width: 1.8 });
    if (o.arrows) s += poly([[a + 1, y + h * 0.42], [a - 2.5, y + h * 0.62], [a + 6, y + h * 0.6]], { fill: C.b, color: C.b, width: 1 });
  }
  const L = o.lead ?? 24;
  const lx = x + pad;
  const rx = x + pad + (n - 1) * p + (o.front === "right" ? 0 : p * 0.8);
  if (o.lead !== 0) s += line(lx - (o.front === "right" ? p * 0.5 : 0), y + h, lx - (o.front === "right" ? p * 0.5 : 0), y + h + L) + line(rx, y + h, rx, y + h + L);
  return s;
}

/** Coil symbol for a circuit diagram: n bumps down a vertical line, bulging left or right. */
export function winding(x: number, y1: number, y2: number, n: number, side: "left" | "right"): string {
  const h = (y2 - y1) / n;
  let d = `M${x} ${y1}`;
  for (let i = 0; i < n; i++) d += ` a${h * 0.55} ${h / 2} 0 0 ${side === "right" ? 1 : 0} 0 ${h}`;
  return path(d, { width: 1.6 });
}

/** The two windings and core lines of a transformer symbol, centred at (x, y). */
export function symbol(x: number, y: number, h: number, np: number, ns: number, hs = h): string {
  return winding(x - 14, y - h / 2, y + h / 2, np, "right") + winding(x + 14, y - hs / 2, y + hs / 2, ns, "left") + line(x - 3, y - h / 2, x - 3, y + h / 2) + line(x + 3, y - h / 2, x + 3, y + h / 2);
}

/** An iron-core transformer seen from the front, with np turns on the left limb and ns on the right. */
export function coreTransformer(x: number, y: number, w: number, h: number, np: number, ns: number, o: { t?: number; laminated?: boolean; flux?: boolean; lead?: number } = {}): string {
  const t = o.t ?? 20;
  let s = "";
  if (o.laminated) for (let k = 4; k > 0; k--) s += rect(x + k * 3, y - k * 3, w, h, { fill: C.metal, width: 0.8 });
  s += `<path fill-rule="evenodd" d="M${x} ${y} h${w} v${h} h${-w} Z M${x + t} ${y + t} v${h - 2 * t} h${w - 2 * t} v${-(h - 2 * t)} Z" fill="${C.metal}" stroke="${C.ink}" stroke-width="1.3"/>`;
  const coil = (cx: number, n: number) => {
    const y1 = y + t + 6;
    const gap = (h - 2 * t - 12) / Math.max(n - 1, 1);
    return steps(0, n - 1, n).map((i) => line(cx - 4, y1 + i * gap + 3, cx + t + 4, y1 + i * gap - 3, { color: C.b, width: 1.8 })).join("");
  };
  s += coil(x, np) + coil(x + w - t, ns);
  const L = o.lead ?? 26;
  const ya = y + t + 9;
  const yb = y + h - t - 3;
  if (L) s += line(x - L, ya, x - 4, ya) + line(x - L, yb, x - 4, yb) + line(x + w + 4, ya - 6, x + w + L, ya - 6) + line(x + w + 4, yb - 6, x + w + L, yb - 6);
  if (o.flux) s += `<rect x="${x + t / 2}" y="${y + t / 2}" width="${w - t}" height="${h - t}" rx="5" fill="none" stroke="${C.ink}" stroke-dasharray="4 3"/>`;
  return s;
}

/** Curve sampled from fn(u), u from 0 to 1, drawn in a w × h box with its zero line at (x, y). */
export const curve = (x: number, y: number, w: number, h: number, fn: (u: number) => number, o: { dash?: string; color?: string } = {}) =>
  poly(steps(0, 1, 60).map((u): Pt => [x + u * w, y - fn(u) * h]), { open: true, color: o.color ?? C.b, width: 1.8, dash: o.dash });
export const stepLine = (x: number, y: number, pts: Pt[]) => poly(pts.map(([a, b]): Pt => [x + a, y - b]), { open: true, color: C.b, width: 1.8 });

/** Four small graphs in a 2 × 2 block, labelled Graph A–D. */
export function fourGraphs(x: number, y: number, dx: number, dy: number, one: (i: number) => string): string {
  return "ABCD".split("").map((l, i) => group(x + (i % 2) * dx, y + Math.floor(i / 2) * dy, txt(0, 0, `Graph ${l}`, { bold: true }) + one(i))).join("");
}

/** Axes whose time axis runs through the middle, for quantities that change sign. */
export const midAxes = (x: number, y: number, w: number, h: number, xl: string, yl: string) =>
  arrow(x, y, x + w, y) + line(x, y + h, x, y - h, { head: "end" }) + txt(x + w + 3, y + 4, xl, { italic: true }) + txt(x - 5, y - h + 6, yl, { italic: true, anchor: "end" });

export const pylon = (x: number, y: number) => poly([[x - 10, y], [x, y - 62], [x + 10, y]], { open: true }) + line(x - 16, y - 50, x + 16, y - 50) + line(x - 7, y - 20, x + 7, y - 20) + line(x - 10, y, x + 7, y - 20) + line(x + 10, y, x - 7, y - 20);
export const box = (x: number, y: number, w: number, h: number, a: string, b?: string) => rect(x, y, w, h, { fill: "#fff" }) + txt(x + w / 2, y + h / 2 + (b ? -2 : 4), a, { anchor: "middle", size: 10 }) + (b ? txt(x + w / 2, y + h / 2 + 11, b, { anchor: "middle", size: 10 }) : "");
