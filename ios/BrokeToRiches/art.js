// ============================================================
// BROKE TO RICHES - ART
// Original vector art: business mini scenes, auction lots,
// real-estate backdrops and wealth-tiered characters.
// Everything is drawn in code as SVG; nothing is downloaded.
// Exposes window.BTRArt.
// ============================================================
(function (root) {
"use strict";

const W = 320, H = 100, GY = 78; // scene size and ground line
let uid = 0;
const nid = (p) => p + (++uid);

// ---------- tiny SVG helpers ----------
const a = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => `${k}="${v}"`).join(" ");
const R = (x, y, w, h, fill, o = {}) => `<rect ${a({ x, y, width: w, height: h, fill, ...o })}/>`;
const C = (cx, cy, r, fill, o = {}) => `<circle ${a({ cx, cy, r, fill, ...o })}/>`;
const E = (cx, cy, rx, ry, fill, o = {}) => `<ellipse ${a({ cx, cy, rx, ry, fill, ...o })}/>`;
const P = (d, fill, o = {}) => `<path ${a({ d, fill, ...o })}/>`;
const L = (x1, y1, x2, y2, stroke, w = 1, o = {}) => `<line ${a({ x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "round", ...o })}/>`;
const PL = (pts, stroke, w = 1, o = {}) => `<polyline ${a({ points: pts, fill: "none", stroke, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...o })}/>`;
const T = (x, y, size, txt, fill, o = {}) => `<text ${a({ x, y, "font-size": size, fill, "font-family": "-apple-system,Helvetica,Arial,sans-serif", "font-weight": 800, "text-anchor": "middle", ...o })}>${esc(txt)}</text>`;
const G = (inner, o = {}) => `<g ${a(o)}>${inner}</g>`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const tr = (x, y, s = 1) => `translate(${x} ${y})` + (s !== 1 ? ` scale(${s})` : "");

function hex(c) { c = c.replace("#", ""); if (c.length === 3) c = c.split("").map(x => x + x).join(""); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); }
function toHex(rgb) { return "#" + rgb.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join(""); }
function shade(c, amt) { // amt -1..1 (negative darker)
  const v = hex(c); return toHex(v.map(x => amt < 0 ? x * (1 + amt) : x + (255 - x) * amt));
}
function lin(id, stops, vertical = true) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">` +
    stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("") + `</linearGradient>`;
}
function rnd(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

// ---------- sky ----------
const SKIES = {
  day: ["#38bdf8", "#bae6fd", "#f0f9ff"],
  morning: ["#60a5fa", "#c7d2fe", "#fef3c7"],
  sunset: ["#7c3aed", "#f472b6", "#fdba74"],
  dusk: ["#1e3a8a", "#7c3aed", "#f9a8d4"],
  night: ["#020617", "#0f172a", "#1e3a8a"],
  overcast: ["#64748b", "#94a3b8", "#cbd5e1"],
  desert: ["#0ea5e9", "#7dd3fc", "#fef3c7"],
  space: ["#000000", "#0b1026", "#1e1b4b"],
  indoor: ["#fef3c7", "#fde68a", "#fcd34d"],
  studio: ["#1e1b4b", "#312e81", "#4c1d95"],
};
function sky(kind, seed) {
  const id = nid("sky"); const s = SKIES[kind] || SKIES.day; const r = rnd(seed);
  let out = `<defs>${lin(id, [[0, s[0]], [0.65, s[1]], [1, s[2]]])}</defs>` + R(0, 0, W, H, `url(#${id})`);
  if (kind === "night" || kind === "space" || kind === "dusk") {
    for (let i = 0; i < (kind === "dusk" ? 14 : 40); i++) out += C((r() * W).toFixed(1), (r() * (GY - 20)).toFixed(1), (r() * 0.9 + 0.3).toFixed(2), "#fff", { opacity: (r() * 0.6 + 0.3).toFixed(2) });
    if (kind !== "space") out += C(272, 18, 9, "#fef9c3") + C(268, 15, 8, s[0]);
  } else if (kind === "sunset") {
    out += C(250, GY - 6, 22, "#fde047", { opacity: 0.9 });
  } else if (kind === "day" || kind === "desert" || kind === "morning") {
    out += C(kind === "morning" ? 40 : 282, 18, 11, "#fde047") + C(kind === "morning" ? 40 : 282, 18, 16, "#fde047", { opacity: 0.25 });
    for (let i = 0; i < 3; i++) out += cloud(r() * 250 + 10, r() * 22 + 8, 0.6 + r() * 0.5);
  } else if (kind === "overcast") {
    for (let i = 0; i < 5; i++) out += cloud(r() * 290, r() * 20 + 4, 0.8 + r() * 0.6, "#e2e8f0");
  }
  return out;
}
function cloud(x, y, s = 1, f = "#fff") {
  return G(E(0, 6, 16, 6, f) + C(-6, 3, 7, f) + C(5, 1, 9, f) + C(13, 5, 6, f), { transform: tr(x, y, s), opacity: 0.92 });
}

// ---------- backdrops ----------
function backdrop(kind, seed, tint) {
  const r = rnd(seed + 7);
  switch (kind) {
    case "hills": return P(`M0 ${GY - 14} Q60 ${GY - 34} 120 ${GY - 16} T240 ${GY - 18} T320 ${GY - 22} V${GY} H0Z`, tint || "#86efac") +
      P(`M0 ${GY - 6} Q80 ${GY - 22} 170 ${GY - 8} T320 ${GY - 10} V${GY} H0Z`, shade(tint || "#86efac", -0.15));
    case "mountains": return P(`M0 ${GY - 10} L40 ${GY - 46} L70 ${GY - 26} L110 ${GY - 58} L160 ${GY - 20} L200 ${GY - 50} L250 ${GY - 22} L290 ${GY - 44} L320 ${GY - 30} V${GY} H0Z`, tint || "#94a3b8") +
      P(`M104 ${GY - 52} L110 ${GY - 58} L117 ${GY - 50} L112 ${GY - 52}Z M194 ${GY - 45} L200 ${GY - 50} L206 ${GY - 44}Z`, "#f8fafc");
    case "snowpeaks": return P(`M0 ${GY - 8} L50 ${GY - 56} L95 ${GY - 18} L150 ${GY - 64} L215 ${GY - 14} L265 ${GY - 52} L320 ${GY - 12} V${GY} H0Z`, "#cbd5e1") +
      P(`M38 ${GY - 44} L50 ${GY - 56} L62 ${GY - 42} L55 ${GY - 46} L48 ${GY - 41}Z M136 ${GY - 50} L150 ${GY - 64} L165 ${GY - 48} L156 ${GY - 52} L146 ${GY - 47}Z M254 ${GY - 42} L265 ${GY - 52} L277 ${GY - 40}Z`, "#fff");
    case "city": case "citynight": {
      const night = kind === "citynight"; let out = "";
      let x = -4; const base = night ? "#1e293b" : (tint || "#93c5fd");
      while (x < W) {
        const w = 14 + r() * 22, h = 18 + r() * 44;
        out += R(x.toFixed(1), (GY - h).toFixed(1), w.toFixed(1), h.toFixed(1), shade(base, -(r() * 0.15)), { opacity: night ? 1 : 0.55 });
        if (night) for (let wy = GY - h + 4; wy < GY - 4; wy += 6) for (let wx = x + 3; wx < x + w - 3; wx += 5) if (r() > 0.55) out += R(wx.toFixed(1), wy.toFixed(1), 2, 2.4, "#fde68a", { opacity: 0.8 });
        x += w + 1;
      }
      return out;
    }
    case "suburb": {
      let out = backdrop("hills", seed, "#bbf7d0");
      for (let i = 0; i < 5; i++) { const x = 8 + i * 66 + r() * 10; out += G(house({ body: ["#fde68a", "#fecaca", "#bfdbfe", "#ddd6fe", "#fed7aa"][i], roof: "#64748b", s: 0.45 }), { transform: tr(x, GY - 2), opacity: 0.6 }); }
      return out;
    }
    case "sea": return R(0, GY - 14, W, 14, "#38bdf8") + R(0, GY - 14, W, 2, "#e0f2fe", { opacity: 0.7 });
    case "dunes": return P(`M0 ${GY - 10} Q50 ${GY - 26} 110 ${GY - 12} T220 ${GY - 14} T320 ${GY - 18} V${GY} H0Z`, "#fcd34d") +
      P(`M0 ${GY - 4} Q90 ${GY - 16} 180 ${GY - 6} T320 ${GY - 8} V${GY} H0Z`, "#fbbf24");
    case "fields": {
      let out = P(`M0 ${GY - 18} Q160 ${GY - 30} 320 ${GY - 20} V${GY} H0Z`, "#a3e635");
      for (let i = 0; i < 9; i++) out += P(`M${i * 40 - 20} ${GY} L${i * 40 + 10} ${GY - 22}`, "none", { stroke: "#65a30d", "stroke-width": 1.2, opacity: 0.6 });
      return out;
    }
    case "trees": {
      let out = backdrop("hills", seed, tint);
      for (let i = 0; i < 9; i++) out += tree(10 + i * 37 + r() * 10, GY - 4 - r() * 6, 0.6 + r() * 0.3, "#16a34a", 0.75);
      return out;
    }
    case "wall": return R(0, 0, W, GY, tint || "#e0e7ff") + R(0, GY - 3, W, 3, shade(tint || "#e0e7ff", -0.2));
    case "cave": {
      let out = R(0, 0, W, H, "#3f3a36");
      out += P(`M0 0 H320 V14 Q290 30 250 16 Q210 36 170 18 Q130 34 90 16 Q50 30 0 18Z`, "#292524");
      out += P(`M0 ${GY} Q40 ${GY - 30} 20 0 H0Z`, "#57534e") + P(`M320 ${GY} Q280 ${GY - 34} 300 0 H320Z`, "#57534e");
      for (let i = 0; i < 6; i++) out += P(`M${40 + i * 48} 14 l4 14 l4 -14z`, "#78716c");
      return out;
    }
    case "track": return R(0, GY - 16, W, 16, "#16a34a") + R(0, GY - 6, W, 6, "#334155");
    case "none": default: return "";
  }
}

// ---------- grounds ----------
function ground(kind) {
  switch (kind) {
    case "grass": return R(0, GY, W, H - GY, "#22c55e") + R(0, GY, W, 2, "#4ade80");
    case "park": return R(0, GY, W, H - GY, "#22c55e") + P(`M0 ${H} Q120 ${GY + 4} 320 ${GY + 8} V${GY + 13} Q130 ${GY + 10} 40 ${H}Z`, "#fde68a");
    case "road": return R(0, GY, W, 4, "#cbd5e1") + R(0, GY + 4, W, H - GY - 4, "#334155") +
      Array.from({ length: 10 }, (_, i) => R(i * 34 + 6, GY + 12, 16, 1.6, "#facc15")).join("");
    case "sidewalk": return R(0, GY, W, H - GY, "#cbd5e1") + Array.from({ length: 12 }, (_, i) => L(i * 28, GY, i * 28 - 6, H, "#94a3b8", 0.8)).join("");
    case "sand": return R(0, GY, W, H - GY, "#fcd34d") + R(0, GY, W, 2, "#fde68a");
    case "desert": return R(0, GY, W, H - GY, "#f59e0b") + R(0, GY, W, 2, "#fbbf24");
    case "dirt": return R(0, GY, W, H - GY, "#a16207") + R(0, GY, W, 2, "#ca8a04");
    case "concrete": return R(0, GY, W, H - GY, "#94a3b8") + R(0, GY, W, 2, "#cbd5e1");
    case "water": return R(0, GY - 2, W, H - GY + 2, "#0284c7") + Array.from({ length: 8 }, (_, i) => P(`M${i * 42 + 4} ${GY + 8 + (i % 2) * 6} q5 -3 10 0 t10 0`, "none", { stroke: "#7dd3fc", "stroke-width": 1.2 })).join("");
    case "snow": return R(0, GY, W, H - GY, "#f1f5f9") + R(0, GY, W, 2, "#fff");
    case "floor": return R(0, GY, W, H - GY, "#a16207") + Array.from({ length: 11 }, (_, i) => L(i * 32, GY, i * 32, H, "#854d0e", 0.8)).join("");
    case "rail": return R(0, GY, W, H - GY, "#78716c") + R(0, GY + 6, W, 2, "#e7e5e4") + R(0, GY + 14, W, 2, "#e7e5e4") +
      Array.from({ length: 27 }, (_, i) => R(i * 12, GY + 4, 4, 14, "#57534e")).join("");
    case "runway": return R(0, GY, W, H - GY, "#475569") + Array.from({ length: 9 }, (_, i) => R(i * 38 + 4, GY + 10, 20, 2, "#fff")).join("");
    case "cave": return R(0, GY, W, H - GY, "#44403c");
    case "space": return "";
    case "green": return R(0, GY, W, H - GY, "#16a34a") + P(`M60 ${H} Q160 ${GY - 2} 300 ${H}Z`, "#4ade80");
    default: return R(0, GY, W, H - GY, "#22c55e");
  }
}

// ============================================================
// PROPS & STRUCTURES (each drawn with its base at y=0, centered or left-anchored)
// ============================================================
function tree(x, y, s = 1, c = "#16a34a", op = 1) {
  return G(R(-1.5, -8, 3, 8, "#854d0e") + C(0, -14, 8, c) + C(-5, -10, 5.5, shade(c, -0.1)) + C(5, -11, 6, shade(c, 0.1)), { transform: tr(x, y, s), opacity: op });
}
function palm(x, y, s = 1) {
  return G(P("M0 0 Q2 -14 -1 -28", "none", { stroke: "#92400e", "stroke-width": 3 }) +
    ["M-1 -28 q-10 -2 -16 6", "M-1 -28 q10 -3 16 5", "M-1 -28 q-6 -9 -14 -8", "M-1 -28 q6 -9 14 -9", "M-1 -28 q0 -8 2 -12"].map(d => P(d, "none", { stroke: "#16a34a", "stroke-width": 3, "stroke-linecap": "round" })).join(""), { transform: tr(x, y, s) });
}
function bush(x, y, s = 1, c = "#15803d") { return G(C(-5, -3, 5, c) + C(1, -5, 6, shade(c, 0.1)) + C(7, -3, 4.5, c), { transform: tr(x, y, s) }); }
function person(x, y, s = 1, o = {}) {
  const shirt = o.shirt || "#2563eb", skin = o.skin || "#f1c27d", pants = o.pants || "#1e293b";
  return G(R(-2.6, -8, 2.2, 8, pants) + R(0.4, -8, 2.2, 8, pants) + R(-3.4, -17, 6.8, 10, shirt, { rx: 2 }) +
    C(0, -20.5, 3.4, skin) + P("M-3.4 -21 q3.4 -5 6.8 0 q-3.4 -2 -6.8 0z", o.hair || "#3f2a14") +
    (o.arm ? L(3, -15, 7, -11, shirt, 2) : ""), { transform: tr(x, y, s) });
}
function dog(x, y, s = 1, c = "#a16207") {
  return G(E(0, -6, 7, 3.5, c) + C(7, -9, 3.2, c) + P("M8.5 -12 l2 -3 l0.6 3.6z", shade(c, -0.3)) + C(8.4, -9.5, 0.6, "#000") +
    R(-6, -4, 1.6, 4, c) + R(-3, -4, 1.6, 4, c) + R(2, -4, 1.6, 4, c) + R(4.6, -4, 1.6, 4, c) + P("M-7 -7 q-4 -2 -5 -6", "none", { stroke: c, "stroke-width": 1.6, "stroke-linecap": "round" }), { transform: tr(x, y, s) });
}
function cow(x, y, s = 1) {
  return G(R(-10, -14, 20, 9, "#fff", { rx: 4 }) + E(-3, -11, 3.5, 2.5, "#1f2937") + E(5, -9, 2.5, 2, "#1f2937") +
    R(9, -17, 6, 7, "#fff", { rx: 2 }) + R(12, -12, 4, 3, "#fda4af", { rx: 1 }) + C(11, -15, 0.6, "#000") +
    [-8, -4, 4, 8].map(lx => R(lx, -6, 2, 6, "#1f2937")).join(""), { transform: tr(x, y, s) });
}
function bird(x, y, s = 1, c = "#334155") { return P(`M${x} ${y} q${3 * s} ${-3 * s} ${6 * s} 0 q${3 * s} ${-3 * s} ${6 * s} 0`, "none", { stroke: c, "stroke-width": 1.1 }); }
function lamp(x, y, s = 1) { return G(R(-0.8, -26, 1.6, 26, "#334155") + R(-4, -28, 8, 3, "#334155", { rx: 1 }) + C(0, -25, 2, "#fde68a", { opacity: 0.9 }), { transform: tr(x, y, s) }); }
function cone(x, y) { return P(`M${x - 3} ${y} L${x} ${y - 8} L${x + 3} ${y}Z`, "#f97316") + R(x - 1.8, y - 4.5, 3.6, 1.2, "#fff"); }
function crate(x, y, s = 1, c = "#a16207") { return G(R(0, -10, 10, 10, c, { stroke: shade(c, -0.3), "stroke-width": 0.8 }) + L(0, -10, 10, 0, shade(c, -0.3), 0.8) + L(10, -10, 0, 0, shade(c, -0.3), 0.8), { transform: tr(x, y, s) }); }
function box(x, y, s = 1) { return G(R(0, -9, 12, 9, "#d6a35c") + R(5, -9, 2, 9, "#b45309", { opacity: 0.5 }) + R(0, -9, 12, 1.4, "#b88745"), { transform: tr(x, y, s) }); }

function house(o = {}) {
  const b = o.body || "#fde68a", rf = o.roof || "#b91c1c", s = o.s || 1;
  return G(R(-18, -20, 36, 20, b) + P("M-22 -20 L0 -36 L22 -20Z", rf) + R(-4, -12, 8, 12, shade(b, -0.35)) +
    R(-14, -15, 7, 6, "#bfdbfe") + R(7, -15, 7, 6, "#bfdbfe") + R(10, -34, 4, 8, shade(rf, -0.2)), { transform: `scale(${s})` });
}
function mansion(o = {}) {
  const b = o.body || "#f8fafc", rf = o.roof || "#475569";
  let out = R(-50, -30, 100, 30, b) + P("M-54 -30 L0 -46 L54 -30Z", rf) + R(-18, -40, 36, 40, shade(b, -0.05)) + P("M-22 -40 L0 -52 L22 -40Z", shade(rf, 0.1));
  for (let i = -3; i <= 3; i++) out += R(i * 5 - 1, -38, 2, 38, "#e2e8f0");
  for (const x of [-44, -32, 24, 36]) { out += R(x, -24, 7, 9, "#93c5fd"); out += R(x, -12, 7, 9, "#93c5fd"); }
  out += R(-5, -12, 10, 12, "#78350f");
  return out;
}
function storefront(o = {}) {
  // o: w, h, body, awning, stripes, sign, signBg, signFg, windows (bool), door, icon(fn), upper (floors)
  const w = o.w || 90, h = o.h || 40, b = o.body || "#f8fafc", aw = o.awning || "#dc2626";
  let out = R(-w / 2, -h, w, h, b) + R(-w / 2, -h, w, 3, shade(b, -0.2));
  const floors = o.upper || 0;
  for (let f = 0; f < floors; f++) for (let i = 0; i < 4; i++) out += R(-w / 2 + 8 + i * (w - 16) / 4, -h + 6 + f * 11, (w - 16) / 4 - 6, 7, "#bfdbfe");
  const sy = -h + floors * 11 + 4;
  out += R(-w / 2 + 6, sy, w - 12, 10, o.signBg || "#0f172a", { rx: 2 }) + T(0, sy + 7.8, 7.5, o.sign || "SHOP", o.signFg || "#fff");
  const ay = sy + 12;
  // awning
  let stripes = ""; const n = 8; const sw = w / n;
  for (let i = 0; i < n; i++) stripes += R(-w / 2 + i * sw, ay, sw, 7, i % 2 ? (o.stripes || "#fff") : aw);
  out += stripes + P(Array.from({ length: n }, (_, i) => `M${-w / 2 + i * sw} ${ay + 7} q${sw / 2} 4 ${sw} 0`).join(" "), aw);
  // windows + door
  const wy = ay + 11, wh = -wy - 2;
  out += R(-w / 2 + 6, wy, w / 2 - 16, wh, "#bae6fd", { stroke: shade(b, -0.35), "stroke-width": 1.4 }) +
    R(6, wy, w / 2 - 12, wh, "#bae6fd", { stroke: shade(b, -0.35), "stroke-width": 1.4 }) +
    R(-8, wy, 13, -wy, o.door || shade(aw, -0.3));
  out += L(-w / 2 + 6, wy + 2, -w / 2 + 14, wy + 10, "#fff", 1, { opacity: 0.6 });
  if (o.icon) out += G(o.icon(), { transform: tr(-w / 4 - 4, wy + wh / 2 + 1) });
  if (o.icon2) out += G(o.icon2(), { transform: tr(w / 4, wy + wh / 2 + 1) });
  return out;
}
function office(o = {}) {
  const w = o.w || 44, h = o.h || 70, b = o.body || "#1e3a8a", g = o.glass || "#93c5fd";
  let out = R(-w / 2, -h, w, h, b);
  for (let y = -h + 5; y < -6; y += 7) for (let x = -w / 2 + 4; x < w / 2 - 4; x += 7) out += R(x, y, 5, 4.5, g, { opacity: o.night ? (((x * 7 + y * 3) % 5 + 5) % 5 > 1 ? 0.95 : 0.2) : 0.85 });
  out += R(-6, -8, 12, 8, shade(b, -0.4));
  if (o.logo) out += G(R(-11, 0, 22, 14, "#fff", { rx: 3 }) + o.logo(), { transform: tr(0, -h - 16) });
  if (o.spire) out += R(-1, -h - 12, 2, 12, "#cbd5e1");
  return out;
}
function factory(o = {}) {
  const w = o.w || 110, b = o.body || "#9ca3af", rf = o.roof || "#6b7280";
  let out = "";
  const stacks = o.stacks ?? 2;
  for (let i = 0; i < stacks; i++) {
    const x = -w / 2 + 14 + i * 16; out += R(x, -62, 8, 40, o.stack || "#78716c") + R(x, -62, 8, 3, "#ef4444");
    if (o.smoke !== false) out += C(x + 6, -68, 5, "#e5e7eb", { opacity: 0.8 }) + C(x + 12, -74, 7, "#e5e7eb", { opacity: 0.6 }) + C(x + 20, -80, 8, "#e5e7eb", { opacity: 0.4 });
  }
  // sawtooth roof
  const teeth = 5, tw = w / teeth;
  let d = `M${-w / 2} -26`;
  for (let i = 0; i < teeth; i++) d += ` L${-w / 2 + i * tw} -38 L${-w / 2 + (i + 1) * tw} -26`;
  out += P(d + ` V0 H${-w / 2}Z`, rf) + R(-w / 2, -26, w, 26, b);
  for (let i = 0; i < teeth; i++) out += P(`M${-w / 2 + i * tw} -37 L${-w / 2 + i * tw + 3} -37 L${-w / 2 + (i + 1) * tw} -27 L${-w / 2 + (i + 1) * tw - 3} -27Z`, "#bae6fd", { opacity: 0.7 });
  for (let i = 0; i < 5; i++) out += R(-w / 2 + 6 + i * (w - 12) / 5, -20, (w - 12) / 5 - 6, 7, "#fde68a", { opacity: 0.85 });
  out += R(w / 2 - 30, -12, 22, 12, shade(b, -0.35));
  for (let i = 0; i < 4; i++) out += L(w / 2 - 30, -12 + i * 3, w / 2 - 8, -12 + i * 3, shade(b, -0.5), 0.6);
  if (o.sign) out += R(-w / 2 + 6, -11, 44, 9, o.signBg || "#0f172a", { rx: 1.5 }) + T(-w / 2 + 28, -4.4, 6.5, o.sign, "#fff");
  if (o.glow) out += R(w / 2 - 30, -12, 22, 12, "#f97316", { opacity: 0.85 }) + C(w / 2 - 19, -6, 8, "#fbbf24", { opacity: 0.4 });
  return out;
}
function warehouse(o = {}) {
  const w = o.w || 100, b = o.body || "#cbd5e1";
  let out = P(`M${-w / 2} -26 Q0 -40 ${w / 2} -26 V0 H${-w / 2}Z`, b) + P(`M${-w / 2} -26 Q0 -40 ${w / 2} -26`, "none", { stroke: shade(b, -0.25), "stroke-width": 2 });
  for (let i = 0; i < 3; i++) { const x = -w / 2 + 10 + i * (w - 20) / 3; out += R(x, -16, (w - 20) / 3 - 8, 16, shade(b, -0.3)); for (let j = 1; j < 5; j++) out += L(x, -16 + j * 3.2, x + (w - 20) / 3 - 8, -16 + j * 3.2, shade(b, -0.45), 0.5); }
  if (o.sign) out += R(-30, -30, 60, 9, o.signBg || "#1d4ed8", { rx: 2 }) + T(0, -23.4, 6.5, o.sign, "#fff");
  return out;
}
function barn(o = {}) {
  const c = o.c || "#b91c1c";
  return R(-22, -26, 44, 26, c) + P("M-26 -26 L-14 -40 H14 L26 -26Z", shade(c, -0.25)) + R(-9, -18, 18, 18, "#fef2f2") +
    L(-9, -18, 9, 0, c, 1.6) + L(9, -18, -9, 0, c, 1.6) + R(-4, -34, 8, 6, "#fef2f2") +
    (o.silo ? R(26, -44, 14, 44, "#94a3b8") + P("M26 -44 Q33 -54 40 -44Z", "#64748b") + L(26, -30, 40, -30, "#64748b", 0.8) + L(26, -16, 40, -16, "#64748b", 0.8) : "");
}
function columns(o = {}) {
  const w = o.w || 110, b = o.body || "#f1f5f9", n = o.n || 6;
  let out = R(-w / 2 - 4, -6, w + 8, 6, shade(b, -0.12)) + R(-w / 2 - 8, -3, w + 16, 3, shade(b, -0.2));
  out += R(-w / 2, -44, w, 6, shade(b, -0.08)) + P(`M${-w / 2 - 4} -44 L0 -62 L${w / 2 + 4} -44Z`, b) + P(`M${-w / 2 + 10} -46 L0 -58 L${w / 2 - 10} -46Z`, shade(b, -0.1));
  for (let i = 0; i < n; i++) { const x = -w / 2 + 6 + i * (w - 12) / (n - 1) - 3; out += R(x, -38, 6, 32, b) + R(x + 1.5, -38, 1, 32, shade(b, -0.12)); }
  out += R(-9, -30, 18, 24, shade(b, -0.45));
  if (o.sign) out += T(0, -39.5, 5.4, o.sign, shade(b, -0.6));
  if (o.banners) out += R(-w / 2 + 14, -36, 8, 18, o.banners[0]) + R(w / 2 - 22, -36, 8, 18, o.banners[1] || o.banners[0]);
  if (o.dome) out += P(`M-20 -62 Q0 -92 20 -62Z`, o.dome) + R(-1, -94, 2, 8, "#fbbf24");
  return out;
}
function pumpjack(o = {}) {
  const c = o.c || "#1f2937", s = o.s || 1;
  return G(R(-16, -3, 32, 3, "#57534e") + P("M-6 -3 L0 -24 L6 -3", "none", { stroke: c, "stroke-width": 2.4 }) +
    P("M-20 -26 L18 -22", "none", { stroke: o.beam || "#dc2626", "stroke-width": 3.4, "stroke-linecap": "round" }) +
    P("M-22 -30 q-6 4 0 10 l2 0 l0 -10z", o.beam || "#dc2626") + L(-20, -22, -20, -3, "#111", 0.8) + C(10, -10, 5, c) + L(10, -10, 15, -22, c, 1.6) + C(0, -24, 1.8, "#fbbf24"),
    { transform: `scale(${s})` });
}
function derrick(o = {}) {
  let out = P("M-12 0 L-3 -60 L3 -60 L12 0", "none", { stroke: "#b91c1c", "stroke-width": 1.8 });
  for (let y = -52; y < 0; y += 10) { const k = (-y) / 60; out += L(-12 + 9 * k, y, 12 - 9 * k, y + 10, "#b91c1c", 1) + L(12 - 9 * k, y, -12 + 9 * k, y + 10, "#b91c1c", 1); }
  return out + R(-6, -64, 12, 4, "#7f1d1d");
}
function tanks(o = {}) {
  let out = "";
  for (let i = 0; i < (o.n || 3); i++) { const x = i * 28; const h = 20 + (i % 2) * 8; out += R(x, -h, 24, h, o.c || "#e5e7eb") + E(x + 12, -h, 12, 3.5, shade(o.c || "#e5e7eb", -0.1)) + R(x, -h + 6, 24, 2, o.stripe || "#16a34a"); }
  out += L(-4, -8, (o.n || 3) * 28, -8, "#64748b", 2) + L(-4, -14, (o.n || 3) * 28, -14, "#94a3b8", 1.4);
  return out;
}
function coolingTower(o = {}) {
  return P("M-16 0 Q-9 -22 -13 -46 H13 Q9 -22 16 0Z", o.c || "#d1d5db") + E(0, -46, 13, 3, "#9ca3af") +
    C(0, -54, 8, "#f8fafc", { opacity: 0.9 }) + C(-8, -62, 9, "#f8fafc", { opacity: 0.7 }) + C(6, -68, 10, "#f8fafc", { opacity: 0.5 });
}
function pylon(o = {}) {
  return P("M-6 0 L-1.5 -44 L1.5 -44 L6 0", "none", { stroke: "#64748b", "stroke-width": 1.2 }) + L(-10, -38, 10, -38, "#64748b", 1.2) + L(-8, -30, 8, -30, "#64748b", 1.2) +
    L(-4, -22, 4, -10, "#64748b", 0.6) + L(4, -22, -4, -10, "#64748b", 0.6);
}
function crane(o = {}) {
  const c = o.c || "#f59e0b", h = o.h || 70;
  let out = R(-3, -h, 6, h, c);
  for (let y = -h + 6; y < 0; y += 8) out += L(-3, y, 3, y + 8, shade(c, -0.3), 0.8);
  out += R(-30, -h - 4, 80, 4, c) + R(-30, -h - 2, 10, 8, "#475569") + L(40, -h, 40, -h + (o.drop || 30), "#334155", 0.8) + R(36, -h + (o.drop || 30), 8, 6, o.load || "#ef4444");
  return out;
}
function container(x, y, c, w = 22) { return R(x, y - 9, w, 9, c) + Array.from({ length: Math.floor(w / 3) }, (_, i) => L(x + 1.5 + i * 3, y - 8, x + 1.5 + i * 3, y - 1, shade(c, -0.25), 0.5)).join(""); }

// vehicles (base at y=0, facing right)
function car(o = {}) {
  const c = o.c || "#ef4444";
  return P("M-16 -4 L-14 -10 L-7 -11 L-3 -16 H7 L12 -11 L16 -10 L17 -4Z", c) + P("M-2 -15 H6 L10 -11 H-5Z", "#bae6fd") +
    C(-9, -3, 3.4, "#111827") + C(10, -3, 3.4, "#111827") + C(-9, -3, 1.4, "#9ca3af") + C(10, -3, 1.4, "#9ca3af") + R(14, -9, 3, 1.5, "#fde68a");
}
function sportscar(o = {}) {
  const c = o.c || "#dc2626";
  return P("M-20 -4 L-18 -8 L-6 -10 L0 -14 H8 L16 -9 L21 -7 L21 -4Z", c) + P("M1 -13 H7 L13 -9.5 H-3Z", "#1e293b") +
    C(-12, -3, 3.4, "#111827") + C(13, -3, 3.4, "#111827") + C(-12, -3, 1.5, "#d1d5db") + C(13, -3, 1.5, "#d1d5db") + R(-21, -9, 4, 1.2, shade(c, -0.3));
}
function van(o = {}) {
  const c = o.c || "#f8fafc";
  return R(-20, -20, 32, 16, c, { rx: 2 }) + P("M12 -20 H16 L22 -12 V-4 H12Z", c) + P("M13 -18 H15.5 L20 -12 H13Z", "#bae6fd") +
    C(-12, -3, 3.4, "#111827") + C(14, -3, 3.4, "#111827") + (o.sign ? T(-4, -10, 5.2, o.sign, o.signFg || "#2563eb") : "");
}
function truck(o = {}) {
  const c = o.c || "#2563eb", t = o.trailer || "#e5e7eb";
  return R(-40, -24, 52, 20, t, { rx: 1.5 }) + (o.sign ? T(-14, -11, 6.4, o.sign, o.signFg || c) : "") +
    P("M14 -22 H24 L30 -13 V-4 H14Z", c) + P("M16 -20 H23 L27 -13 H16Z", "#bae6fd") +
    [-32, -24, 4, 23].map(x => C(x, -3, 3.4, "#111827") + C(x, -3, 1.3, "#9ca3af")).join("");
}
function bus(o = {}) {
  const c = o.c || "#facc15";
  let out = R(-30, -22, 60, 18, c, { rx: 3 }) + R(-30, -10, 60, 2, "#111827", { opacity: 0.6 });
  for (let i = 0; i < 6; i++) out += R(-26 + i * 9, -19, 7, 6, "#bae6fd");
  return out + C(-18, -3, 3.6, "#111827") + C(18, -3, 3.6, "#111827") + (o.sign ? T(0, -0, 0, "", "#000") : "");
}
function scooter(o = {}) {
  const c = o.c || "#22c55e";
  return C(-8, -3, 3, "#111827") + C(9, -3, 3, "#111827") + L(-8, -4, 8, -4, c, 2) + L(8, -4, 6, -20, c, 2) + L(3, -20, 9, -20, "#111827", 1.6);
}
function moped(o = {}) {
  const c = o.c || "#ef4444";
  return C(-9, -4, 4, "#111827") + C(10, -4, 4, "#111827") + P("M-12 -6 Q-8 -14 2 -12 L6 -6Z", c) + L(6, -6, 10, -18, c, 2.2) + L(8, -19, 13, -19, "#111", 1.5) +
    R(-16, -24, 12, 11, o.box || "#f97316", { rx: 1.5 }) + T(-10, -16.5, 4.5, o.label || "EATS", "#fff") + G(person(0, 0, 0.9, { shirt: o.box || "#f97316" }), { transform: tr(-3, -7) });
}
function foodtruck(o = {}) {
  const c = o.c || "#f472b6";
  return R(-30, -30, 46, 26, c, { rx: 3 }) + R(-24, -24, 30, 10, "#1e293b") + R(-26, -26, 34, 3, "#fde68a") + P("M16 -26 H22 L28 -14 V-4 H16Z", c) + P("M18 -24 H22 L25.5 -15 H18Z", "#bae6fd") +
    T(-9, -32.5, 6, o.sign || "TACOS", "#fff", { stroke: shade(c, -0.4), "stroke-width": 0.4 }) + C(-18, -3, 3.6, "#111827") + C(20, -3, 3.6, "#111827") + R(-32, -6, 4, 2, "#94a3b8");
}
function semi(o = {}) { return truck({ ...o, trailer: o.trailer || "#f8fafc" }); }
function tractor(o = {}) {
  const c = o.c || "#16a34a";
  return R(-10, -14, 18, 9, c) + R(-2, -24, 11, 11, c) + R(0, -22, 7, 6, "#bae6fd") + C(-6, -5, 7, "#111827") + C(-6, -5, 3, "#fbbf24") + C(10, -4, 4.5, "#111827") + C(10, -4, 2, "#fbbf24") + R(-12, -20, 2.5, 8, "#374151");
}
function train(o = {}) {
  const c = o.c || "#1d4ed8", cars = o.cars ?? 3;
  let out = P("M0 -24 H30 Q40 -24 42 -10 V-4 H0Z", c) + R(4, -20, 8, 7, "#bae6fd") + R(30, -12, 10, 2, "#fbbf24");
  for (let i = 0; i < cars; i++) { const x = -i * 44 - 44; out += R(x, -22, 42, 18, o.freight ? ["#b45309", "#15803d", "#9f1239", "#334155"][i % 4] : shade(c, 0.15), { rx: 2 }); if (!o.freight) for (let j = 0; j < 5; j++) out += R(x + 4 + j * 7.6, -18, 5, 6, "#bae6fd"); }
  for (let i = -cars; i <= 0; i++) out += C(i * 44 + 8, -3, 2.6, "#111827") + C(i * 44 + 34, -3, 2.6, "#111827");
  return out;
}
function plane(o = {}) {
  const c = o.c || "#f8fafc", t = o.tail || "#2563eb";
  return P("M-36 -2 Q-40 -6 -34 -8 H26 Q38 -8 40 -3 Q38 0 30 0 H-30Z", c) + P("M-34 -8 L-40 -22 H-32 L-24 -8Z", t) + P("M-6 -4 L-18 10 H-10 L8 -4Z", shade(c, -0.15)) +
    P("M-6 -6 L-14 -16 H-8 L6 -6Z", shade(c, -0.08)) + Array.from({ length: 9 }, (_, i) => C(-20 + i * 5, -5, 0.9, "#1e3a8a")).join("") + P("M30 -7 Q36 -7 38 -4 H31Z", "#1e3a8a");
}
function jet(o = {}) { // small private jet
  const c = o.c || "#f8fafc";
  return P("M-24 -2 Q-26 -5 -21 -6 H16 Q24 -6 26 -2 Q24 0 18 0 H-20Z", c) + P("M-21 -6 L-26 -16 H-20 L-15 -6Z", o.tail || "#111827") + P("M-2 -3 L-10 6 H-5 L6 -3Z", shade(c, -0.15)) +
    R(-16, -8, 8, 3, "#cbd5e1", { rx: 1.5 }) + [0, 4, 8, 12].map(x => C(x - 6, -3.6, 0.8, "#1e3a8a")).join("");
}
function heli(o = {}) {
  const c = o.c || "#334155";
  return E(0, -10, 12, 7, c) + P("M-10 -10 L-30 -12 L-30 -8 L-10 -7Z", c) + R(-33, -17, 4, 9, c) + P("M3 -15 Q10 -14 10 -9 H3Z", "#bae6fd") +
    L(-22, -20, 22, -20, "#111827", 1.4) + R(-1, -20, 2, 4, "#111827") + L(-8, -1, 8, -1, "#111827", 1.2) + L(-5, -3, -5, -1, "#111827", 1) + L(5, -3, 5, -1, "#111827", 1);
}
function boat(o = {}) { // small boat, sitting on water line y=0
  const c = o.c || "#f8fafc";
  return P("M-24 -6 H24 L18 4 H-18Z", o.hull || "#dc2626") + R(-14, -14, 18, 8, c) + R(-10, -12, 5, 4, "#bae6fd") + R(-2, -12, 5, 4, "#bae6fd") +
    (o.nets ? L(10, -6, 10, -30, "#78350f", 1.4) + L(10, -30, 24, -8, "#78350f", 0.8) + P("M12 -26 L22 -10 L14 -10Z", "none", { stroke: "#78716c", "stroke-width": 0.6, "stroke-dasharray": "1 1" }) : "");
}
function yacht(o = {}) {
  const c = o.c || "#f8fafc", L0 = o.len || 1;
  return G(P("M-50 -6 H46 Q52 -6 54 -12 L58 -12 L52 4 H-44Z", c) + R(-34, -14, 62, 8, c) + R(-24, -21, 40, 7, c) + R(-14, -27, 20, 6, c) +
    R(-32, -12, 56, 3, "#1e293b") + R(-22, -19.5, 36, 3, "#1e293b") + R(-12, -25.5, 16, 2.5, "#1e293b") + L(-50, 0, 52, 0, o.stripe || "#0ea5e9", 1.4), { transform: `scale(${L0})` });
}
function ship(o = {}) { // big cargo/war ship
  const c = o.c || "#334155";
  let out = P("M-80 -10 H70 L84 -22 L86 -22 L76 6 H-74Z", c) + R(-80, -2, 156, 3, o.stripe || "#b91c1c");
  if (o.containers) { const cols = ["#ef4444", "#2563eb", "#16a34a", "#f59e0b", "#7c3aed", "#0891b2"]; for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) out += container(-60 + i * 20, -10 - r * 9, cols[(i + r * 2) % 6], 19); out += R(52, -40, 14, 30, "#f8fafc") + R(54, -36, 10, 4, "#1e293b"); }
  if (o.war) { out += R(-20, -24, 40, 14, shade(c, 0.1)) + R(-8, -36, 16, 12, shade(c, 0.15)) + L(-2, -36, -2, -48, c, 1.4) + L(-8, -44, 4, -44, c, 1) + R(-50, -16, 12, 6, shade(c, 0.1)) + L(-50, -14, -64, -16, c, 2) + R(34, -16, 12, 6, shade(c, 0.1)) + L(46, -14, 58, -16, c, 2); }
  return out;
}
function submarine(o = {}) { const c = o.c || "#facc15"; return E(0, -8, 28, 8, c) + R(-6, -20, 12, 8, c, { rx: 3 }) + C(16, -8, 3, "#bae6fd") + C(6, -8, 3, "#bae6fd") + C(-4, -8, 3, "#bae6fd") + P("M-28 -8 L-36 -14 V-2Z", shade(c, -0.2)); }
function rocket(o = {}) {
  const c = o.c || "#f8fafc";
  return P("M-6 0 V-40 Q0 -56 6 -40 V0Z", c) + P("M-6 -8 L-12 2 H-6Z M6 -8 L12 2 H6Z", "#dc2626") + C(0, -32, 3, "#38bdf8", { stroke: "#94a3b8", "stroke-width": 1 }) +
    (o.flame ? P("M-4 2 Q0 18 4 2Z", "#f97316") + P("M-2 2 Q0 10 2 2Z", "#fde047") : "");
}
function balloon(o = {}) { return P("M0 -40 C-16 -40 -16 -20 -4 -12 H4 C16 -20 16 -40 0 -40Z", o.c || "#ef4444") + P("M-6 -36 Q0 -44 6 -36 V-18 Q0 -14 -6 -18Z", "#fde047", { opacity: 0.7 }) + L(-4, -12, -3, -5, "#78350f", 0.6) + L(4, -12, 3, -5, "#78350f", 0.6) + R(-4, -6, 8, 6, "#a16207"); }
function tank(o = {}) { // armored vehicle, generic
  const c = o.c || "#4d7c0f";
  return R(-24, -10, 48, 8, "#3f3f46", { rx: 4 }) + [-18, -9, 0, 9, 18].map(x => C(x, -6, 3, "#52525b")).join("") + R(-20, -18, 40, 9, c, { rx: 2 }) + R(-8, -25, 18, 8, shade(c, -0.1), { rx: 2 }) + L(8, -22, 30, -24, shade(c, -0.25), 2.4);
}
function armoredTruck(o = {}) {
  const c = o.c || "#4d7c0f";
  return R(-26, -20, 36, 16, c, { rx: 2 }) + P("M10 -20 H18 L24 -12 V-4 H10Z", c) + P("M12 -18 H17 L21 -12 H12Z", "#334155") + [-18, -8, 16].map(x => C(x, -3, 4, "#18181b")).join("") + R(-22, -16, 8, 4, shade(c, -0.25));
}

// devices (screen scenes)
function laptop(o = {}) {
  return P("M-34 -2 H34 L30 -6 H-30Z", "#94a3b8") + R(-28, -44, 56, 38, "#1f2937", { rx: 2 }) + R(-25, -41, 50, 32, o.screen || "#f8fafc") + (o.content ? G(o.content(), { transform: tr(0, -25) }) : "");
}
function phone(o = {}) {
  return R(-14, -54, 28, 54, "#111827", { rx: 5 }) + R(-12, -50, 24, 46, o.screen || "#f8fafc", { rx: 2 }) + R(-4, -53, 8, 1.6, "#374151", { rx: 0.8 }) + (o.content ? G(o.content(), { transform: tr(0, -27) }) : "");
}
function monitor(o = {}) {
  return R(-40, -56, 80, 46, "#111827", { rx: 2 }) + R(-37, -53, 74, 40, o.screen || "#0f172a") + R(-4, -10, 8, 8, "#374151") + R(-16, -3, 32, 3, "#374151") + (o.content ? G(o.content(), { transform: tr(0, -33) }) : "");
}
function desk(w = 140) { return R(-w / 2, -2, w, 4, "#78350f") + R(-w / 2 + 4, 2, 4, 20, "#78350f") + R(w / 2 - 8, 2, 4, 20, "#78350f"); }
function browserWindow(o = {}) {
  return R(-50, -60, 100, 56, "#f8fafc", { rx: 3, stroke: "#94a3b8", "stroke-width": 1 }) + R(-50, -60, 100, 9, "#e2e8f0", { rx: 3 }) + C(-45, -55.5, 1.5, "#ef4444") + C(-40, -55.5, 1.5, "#f59e0b") + C(-35, -55.5, 1.5, "#22c55e") +
    R(-28, -58, 60, 5, "#fff", { rx: 2.5 }) + (o.content ? G(o.content(), { transform: tr(0, -30) }) : "");
}

// icons (centered at 0,0, ~16px)
const ICON = {
  cup: () => P("M-5 -4 H5 V2 Q5 6 0 6 Q-5 6 -5 2Z", "#fff") + P("M5 -2 Q9 -2 8 2 Q7 4 5 3", "none", { stroke: "#fff", "stroke-width": 1.4 }) + P("M-2 -6 q1 -2 0 -4 M1 -6 q1 -2 0 -4", "none", { stroke: "#fff", "stroke-width": 0.8 }),
  dumbbell: () => R(-7, -1, 14, 2, "#334155") + R(-8, -4, 3, 8, "#334155", { rx: 1 }) + R(5, -4, 3, 8, "#334155", { rx: 1 }),
  gear: (c = "#475569") => { let d = ""; for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; d += R(-1.6, -8, 3.2, 4, c, { transform: `rotate(${i * 45})` }); } return d + C(0, 0, 5.5, c) + C(0, 0, 2.2, "#fff"); },
  wrench: () => P("M-6 6 L2 -2", "none", { stroke: "#475569", "stroke-width": 3, "stroke-linecap": "round" }) + C(3.5, -3.5, 4, "#475569") + C(5, -5, 1.8, "#fff"),
  heart: (c = "#ef4444") => P("M0 6 C-8 0 -7 -7 -2.5 -6 Q-1 -5.5 0 -3.5 Q1 -5.5 2.5 -6 C7 -7 8 0 0 6Z", c),
  chip: () => R(-6, -6, 12, 12, "#1e293b", { rx: 1 }) + R(-3, -3, 6, 6, "#64748b") + [-4, 0, 4].map(v => R(v - 0.6, -9, 1.2, 3, "#94a3b8") + R(v - 0.6, 6, 1.2, 3, "#94a3b8") + R(-9, v - 0.6, 3, 1.2, "#94a3b8") + R(6, v - 0.6, 3, 1.2, "#94a3b8")).join(""),
  shield: () => P("M0 -7 L6 -4.5 V0 Q6 5 0 8 Q-6 5 -6 0 V-4.5Z", "#1d4ed8") + P("M-2.5 0 L-0.5 2 L3 -2", "none", { stroke: "#fff", "stroke-width": 1.4 }),
  globe: () => C(0, 0, 7, "#0ea5e9") + E(0, 0, 3, 7, "none", { stroke: "#fff", "stroke-width": 0.8 }) + L(-7, 0, 7, 0, "#fff", 0.8) + P("M-6 -3.5 H6 M-6 3.5 H6", "none", { stroke: "#fff", "stroke-width": 0.6 }),
  code: () => PL("-3,-4 -7,0 -3,4", "#22d3ee", 1.6) + PL("3,-4 7,0 3,4", "#22d3ee", 1.6) + L(1.5, -5, -1.5, 5, "#a78bfa", 1.4),
  cart: () => P("M-7 -4 H-4 L-2 3 H5 L7 -2 H-3", "none", { stroke: "#2563eb", "stroke-width": 1.4, "stroke-linejoin": "round" }) + C(-1, 5, 1.2, "#2563eb") + C(4, 5, 1.2, "#2563eb"),
  muffin: () => P("M-5 0 L-4 6 H4 L5 0Z", "#f472b6") + C(0, -1, 5.5, "#92400e") + C(-2, -3, 0.8, "#fde68a") + C(2, -2, 0.8, "#fde68a"),
  bubbles: () => C(-3, 1, 3, "#bae6fd", { stroke: "#38bdf8", "stroke-width": 0.6 }) + C(3, -2, 2.4, "#bae6fd", { stroke: "#38bdf8", "stroke-width": 0.6 }) + C(2, 4, 1.6, "#bae6fd", { stroke: "#38bdf8", "stroke-width": 0.6 }),
  washer: () => R(-6, -7, 12, 14, "#f8fafc", { stroke: "#94a3b8", "stroke-width": 0.8, rx: 1 }) + C(0, 1, 4, "#7dd3fc", { stroke: "#64748b", "stroke-width": 1 }),
  plate: () => C(0, 0, 6, "#fff", { stroke: "#cbd5e1", "stroke-width": 1 }) + L(-9, -5, -9, 5, "#94a3b8", 1) + L(9, -5, 9, 5, "#94a3b8", 1),
  tire: () => C(0, 0, 6.5, "#1f2937") + C(0, 0, 2.6, "#9ca3af"),
  chart: () => R(-7, -7, 14, 14, "#fff", { rx: 1 }) + PL("-5,4 -2,0 1,2 5,-4", "#16a34a", 1.4),
  play: () => C(0, 0, 7, "#7c3aed") + P("M-2 -4 L4 0 L-2 4Z", "#fff"),
  gamepad: () => R(-8, -4, 16, 9, "#4c1d95", { rx: 4 }) + R(-5.5, -0.8, 4, 1.6, "#fff") + R(-4.3, -2, 1.6, 4, "#fff") + C(4, -1, 1, "#22d3ee") + C(6, 1, 1, "#f472b6"),
  lemon: () => E(0, 0, 6, 4.5, "#facc15") + E(-1, -1, 2, 1.2, "#fef08a"),
  cheese: () => P("M-7 4 L7 4 L7 -2 L-7 -6Z", "#fbbf24") + C(-2, 1, 1.2, "#d97706") + C(3, -1, 1, "#d97706"),
  tv: () => R(-7, -5, 14, 10, "#1e293b", { rx: 1 }) + R(-5.5, -3.5, 11, 7, "#38bdf8") + L(-3, -9, 0, -5, "#64748b", 0.8) + L(3, -9, 0, -5, "#64748b", 0.8) + T(0, 2.2, 5.4, "7", "#fff"),
  hazard: () => P("M0 -7 L7 6 H-7Z", "#facc15", { stroke: "#111827", "stroke-width": 0.8 }) + T(0, 4.4, 7, "!", "#111827"),
  nuke: () => C(0, 0, 7, "#facc15") + C(0, 0, 1.6, "#111827") + [0, 120, 240].map(r => P("M0 0 L-3.5 -6 A7 7 0 0 1 3.5 -6Z", "#111827", { transform: `rotate(${r})`, opacity: 1 })).join("") + C(0, 0, 2.6, "#facc15") + C(0, 0, 1.4, "#111827"),
  dollar: () => C(0, 0, 7, "#16a34a") + T(0, 3.2, 9, "$", "#fff"),
  paw: () => C(0, 2, 3, "#78350f") + C(-3.5, -2, 1.5, "#78350f") + C(-1.2, -4, 1.5, "#78350f") + C(1.2, -4, 1.5, "#78350f") + C(3.5, -2, 1.5, "#78350f"),
  calc: () => R(-5, -7, 10, 14, "#334155", { rx: 1 }) + R(-3.5, -5.5, 7, 3, "#a7f3d0") + [0, 1, 2].map(r => [0, 1].map(c => R(-3.5 + c * 4, -1 + r * 2.8, 3, 2, "#cbd5e1")).join("")).join(""),
};

// ============================================================
// SCENE SPECS: business id -> scene
// ============================================================
function scene(spec, seed = 1, tall = 0) {
  uid = 0;
  const top = (SKIES[spec.sky || "day"] || SKIES.day)[0];
  const parts = [tall ? R(0, -tall, W, tall + 1, top) : "", sky(spec.sky || "day", seed), backdrop(spec.back || "none", seed, spec.tint), ground(spec.ground || "grass")];
  parts.push(spec.draw ? spec.draw() : "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${-tall} ${W} ${H + tall}" width="${W * 2}" height="${(H + tall) * 2}" preserveAspectRatio="xMidYMid slice">${parts.join("")}</svg>`;
}
const at = (x, y, inner, s = 1) => G(inner, { transform: tr(x, y, s) });
const flip = (x, y, inner, s = 1) => G(inner, { transform: `translate(${x} ${y}) scale(${-s} ${s})` });

const BIZ = {
  0: { sky: "morning", back: "trees", ground: "park", draw: () => tree(40, GY, 1.3) + at(210, GY + 4, person(0, 0, 1.3, { shirt: "#0ea5e9", arm: true })) + at(232, GY + 6, dog(0, 0, 1.3)) + at(256, GY + 5, dog(0, 0, 1.0, "#f5f5f4")) + L(219, GY - 11, 240, GY - 6, "#b91c1c", 0.7) + L(219, GY - 11, 262, GY - 3, "#1d4ed8", 0.7) + at(120, GY, R(-12, -9, 24, 2, "#92400e") + R(-12, -5, 24, 1.5, "#92400e") + R(-10, -5, 1.5, 5, "#57534e") + R(8.5, -5, 1.5, 5, "#57534e")) + bird(80, 20) + bird(96, 26, 0.8) },
  1: { sky: "day", back: "suburb", ground: "grass", draw: () => at(160, GY + 2, R(-26, -22, 52, 22, "#fef3c7") + R(-26, -24, 52, 3, "#92400e") + R(-28, -44, 3, 22, "#a16207") + R(25, -44, 3, 22, "#a16207") + Array.from({ length: 7 }, (_, i) => R(-30 + i * 8.6, -50, 8.6, 7, i % 2 ? "#fff" : "#facc15")).join("") + R(-20, -18, 40, 10, "#fde047", { rx: 2 }) + T(0, -10.6, 7, "LEMONADE", "#a16207") + P("M-12 -24 h7 l-1 -10 h-5z", "#fef08a", { opacity: 0.9 }) + ICON.lemon().replace(/^/, "") + at(12, -28, ICON.lemon())) + at(206, GY + 4, person(0, 0, 1.2, { shirt: "#f97316", hair: "#facc15" })) + at(110, GY + 4, person(0, 0, 1.1, { shirt: "#22c55e" })) },
  37: { sky: "dusk", back: "citynight", ground: "road", draw: () => lamp(60, GY) + lamp(260, GY) + at(170, GY + 10, moped({ c: "#ef4444", box: "#f97316", label: "EATS" }), 1.6) + at(70, GY + 16, car({ c: "#3b82f6" }), 1.1) },
  2: { sky: "day", back: "hills", ground: "grass", tint: "#bbf7d0", draw: () => at(110, GY, house({ body: "#e2e8f0", roof: "#475569" }), 1.6) + P(`M150 ${GY - 30} Q130 ${GY - 34} 118 ${GY - 22}`, "none", { stroke: "#7dd3fc", "stroke-width": 3, opacity: 0.8 }) + Array.from({ length: 8 }, (_, i) => C(120 + i * 3, GY - 24 - (i % 3) * 3, 1.2, "#e0f2fe")).join("") + at(156, GY + 4, person(0, 0, 1.25, { shirt: "#facc15", arm: true })) + at(235, GY + 6, van({ c: "#f8fafc", sign: "PRESSURE PROS", signFg: "#0284c7" }), 1.5) },
  3: { sky: "indoor", back: "wall", tint: "#ede9fe", ground: "floor", draw: () => at(160, GY, desk(190)) + at(140, GY - 2, laptop({ content: () => R(-20, -12, 40, 7, "#7c3aed", { rx: 1 }) + T(0, -6.8, 4.6, "MY SHOP", "#fff") + [-14, 0, 14].map(x => R(x - 5, -3, 10, 9, "#ede9fe") + R(x - 3, -1.5, 6, 4, "#a78bfa")).join("") + at(16, 10, ICON.cart(), 0.6) })) + at(205, GY - 2, box(0, 0, 1.3) + box(16, 0, 1.1) + box(6, -12, 1.0)) + at(70, GY - 2, R(-6, -14, 12, 14, "#fca5a5", { rx: 2 }) + tree(0, -14, 0.5, "#22c55e")) },
  4: { sky: "day", back: "suburb", ground: "grass", draw: () => at(120, GY, house({ body: "#fef3c7", roof: "#7c2d12" }), 1.8) + at(220, GY, R(-1, -26, 2, 26, "#78350f") + R(-1, -26, 26, 2, "#78350f") + R(6, -24, 18, 12, "#fff", { stroke: "#b91c1c", "stroke-width": 1 }) + T(15, -16, 5, "SOLD", "#b91c1c")) + at(260, GY + 4, person(0, 0, 1.2, { shirt: "#1e3a8a" })) + bush(70, GY) + bush(170, GY) },
  5: { sky: "indoor", back: "wall", tint: "#dbeafe", ground: "floor", draw: () => at(120, GY - 4, phone({ screen: "#1e1b4b", content: () => at(0, 4, rocket({ c: "#f8fafc", flame: true }), 0.42) + T(0, -14, 4.4, "LAUNCH", "#a5b4fc") }), 1.05) + at(210, GY - 30, R(-30, -18, 60, 36, "#fff", { stroke: "#cbd5e1" }) + PL("-24,10 -12,2 0,6 12,-6 24,-12", "#16a34a", 2) + T(0, -9, 5, "USERS ↑", "#334155")) + [[60, 24, "#fde047"], [74, 30, "#f9a8d4"], [64, 40, "#86efac"]].map(([x, y, c]) => R(x, y, 10, 10, c)).join("") },
  6: { sky: "day", back: "city", ground: "sidewalk", draw: () => tree(40, GY, 1.2) + at(170, GY + 6, foodtruck({ c: "#f472b6", sign: "TACOS" }), 1.7) + at(250, GY + 4, person(0, 0, 1.2, { shirt: "#22c55e" })) + at(268, GY + 4, person(0, 0, 1.15, { shirt: "#a855f7", hair: "#111" })) + tree(300, GY, 1.1) },
  9: { sky: "morning", back: "city", ground: "sidewalk", draw: () => at(150, GY, storefront({ w: 120, h: 58, body: "#fef3c7", awning: "#78350f", stripes: "#fde68a", sign: "CAFÉ", signBg: "#451a03", icon: () => G(ICON.cup(), { transform: "scale(1.3)" }), icon2: () => G(ICON.cup(), { transform: "scale(1.3)" }), upper: 1 })) + at(240, GY, R(-8, -14, 16, 2, "#78350f") + R(-1, -14, 2, 14, "#57534e") + R(16, -14, 16, 2, "#78350f") + R(23, -14, 2, 14, "#57534e")) + at(255, GY - 15, ICON.cup(), 0.5) + tree(40, GY, 1.1) + tree(300, GY, 1.0) },
  7: { sky: "overcast", back: "city", ground: "concrete", draw: () => at(150, GY, R(-60, -46, 120, 46, "#64748b") + P("M-64 -46 L0 -58 L64 -46Z", "#475569") + R(-50, -34, 50, 34, "#1f2937") + R(-30, -55, 60, 8, "#111827", { rx: 1 }) + T(0, -49, 6, "WELDING", "#f59e0b") + R(10, -32, 40, 16, "#94a3b8") + at(-24, -6, person(0, 0, 1.1, { shirt: "#1d4ed8" })) + Array.from({ length: 10 }, (_, i) => L(-16, -14, -16 + Math.cos(i) * 10, -14 + Math.sin(i * 1.7) * 9, "#fde047", 0.8)).join("") + C(-16, -14, 3, "#fff", { opacity: 0.9 }) + C(-16, -14, 7, "#fbbf24", { opacity: 0.35 })) + at(260, GY, crate(0, 0, 1.4, "#78716c") + crate(14, 0, 1.4, "#57534e")) },
  11: { sky: "day", back: "city", ground: "sidewalk", draw: () => at(160, GY, storefront({ w: 130, h: 56, body: "#ffffff", awning: "#ec4899", stripes: "#fce7f3", sign: "PULSE FITNESS", signBg: "#831843", icon: () => G(ICON.dumbbell(), { transform: "scale(1.4)" }), icon2: () => G(ICON.heart("#ec4899"), { transform: "scale(1.2)" }), upper: 1 })) + at(260, GY + 4, person(0, 0, 1.2, { shirt: "#ec4899", hair: "#111" })) + tree(40, GY, 1.1) },
  44: { sky: "morning", back: "fields", ground: "dirt", draw: () => at(80, GY, barn({ silo: true }), 1.3) + Array.from({ length: 12 }, (_, i) => at(170 + i * 12, GY + 2, P("M0 0 V-14 M0 -14 l-2 -4 M0 -14 l2 -4 M0 -10 l-2 -3 M0 -10 l2 -3", "none", { stroke: "#ca8a04", "stroke-width": 1.4 }))).join("") + at(220, GY + 14, tractor({}), 1.4) },
  8: { sky: "day", back: "city", ground: "concrete", draw: () => at(160, GY, R(-80, -48, 160, 48, "#e5e7eb") + R(-80, -50, 160, 4, "#b91c1c") + R(-40, -60, 80, 12, "#111827", { rx: 2 }) + T(0, -51.4, 7, "AUTO REPAIR", "#fbbf24") + R(-72, -36, 60, 36, "#374151") + R(12, -36, 60, 36, "#374151") + at(-42, -12, car({ c: "#2563eb" }), 1.4) + R(-62, -10, 40, 2, "#facc15") + at(42, -1, car({ c: "#f59e0b" }), 1.4) + at(-42, -40, ICON.wrench(), 0.9)) + cone(260, GY + 4) + cone(272, GY + 4) },
  14: { sky: "sunset", back: "city", ground: "sidewalk", draw: () => at(150, GY, storefront({ w: 130, h: 56, body: "#fff7ed", awning: "#16a34a", stripes: "#fff", sign: "THE DINER", signBg: "#14532d", icon: () => G(ICON.plate(), { transform: "scale(1.2)" }), icon2: () => G(ICON.plate(), { transform: "scale(1.2)" }), upper: 1 })) + at(258, GY, R(-12, -12, 24, 2, "#fff") + R(-1, -12, 2, 12, "#64748b") + P("M-14 -26 L0 -32 L14 -26Z", "#ef4444") + L(0, -32, 0, -12, "#64748b", 1)) + lamp(40, GY) },
  10: { sky: "overcast", back: "city", ground: "concrete", draw: () => at(160, GY, factory({ w: 140, stacks: 1, body: "#a8a29e", sign: "MACHINE SHOP", smoke: false })) + at(110, GY - 52, ICON.gear("#334155"), 1.8) + at(130, GY - 60, ICON.gear("#64748b"), 1.1) + at(270, GY, crate(0, 0, 1.3, "#64748b")) },
  45: { sky: "day", back: "hills", ground: "grass", draw: () => at(260, GY, barn({ c: "#991b1b" }), 1.2) + Array.from({ length: 16 }, (_, i) => R(i * 14, GY - 12, 2, 12, "#92400e")).join("") + R(0, GY - 10, 224, 1.6, "#92400e") + R(0, GY - 5, 224, 1.6, "#92400e") + at(60, GY + 10, cow(0, 0, 1.4)) + at(130, GY + 14, cow(0, 0, 1.5)) + at(190, GY + 8, cow(0, 0, 1.2)) },
  12: { sky: "overcast", back: "none", ground: "dirt", draw: () => P(`M20 ${GY} L60 ${GY - 30} L110 ${GY}Z`, "#78716c") + P(`M90 ${GY} L140 ${GY - 22} L190 ${GY}Z`, "#57534e") + Array.from({ length: 14 }, (_, i) => R(30 + i * 11, GY - 8 - (i * 7) % 18, 8, 4, ["#b45309", "#64748b", "#1e3a8a", "#7f1d1d"][i % 4], { transform: `rotate(${(i * 37) % 60 - 30} ${34 + i * 11} ${GY - 6})` })).join("") + at(250, GY, crane({ c: "#f59e0b", h: 56, drop: 26, load: "#334155" })) + at(270, GY + 8, car({ c: "#78716c" }), 1.2) },
  46: { sky: "day", back: "city", ground: "concrete", draw: () => at(140, GY - 4, storefront({ w: 200, h: 46, body: "#f0fdf4", awning: "#15803d", stripes: "#bbf7d0", sign: "FRESH MARKET", signBg: "#14532d", icon: () => G(ICON.cart(), { transform: "scale(1.6)" }), icon2: () => G(ICON.lemon(), { transform: "scale(1.3)" }) })) + Array.from({ length: 6 }, (_, i) => R(30 + i * 44, GY + 6, 1.4, 14, "#fff")).join("") + at(270, GY + 18, car({ c: "#0ea5e9" }), 1.2) + at(60, GY + 18, car({ c: "#a855f7" }), 1.2) },
  13: { sky: "morning", back: "hills", ground: "road", tint: "#d9f99d", draw: () => at(70, GY, warehouse({ w: 120, sign: "FREIGHT CO." })) + at(210, GY + 12, semi({ c: "#dc2626", sign: "HAUL-IT", signFg: "#dc2626" }), 1.5) },
  26: { sky: "dawn" in SKIES ? "dawn" : "morning", back: "none", ground: "water", draw: () => at(160, GY + 4, boat({ hull: "#1d4ed8", nets: true }), 2.0) + bird(60, 20) + bird(80, 14, 1.2) + bird(250, 24) + R(0, GY - 2, W, 1, "#e0f2fe", { opacity: 0.6 }) },
  16: { sky: "day", back: "city", ground: "sidewalk", draw: () => at(160, GY, office({ w: 70, h: 54, body: "#0f172a", glass: "#38bdf8", logo: () => G(ICON.code(), { transform: tr(0, 7) }) })) + at(80, GY, office({ w: 40, h: 48, body: "#334155", glass: "#93c5fd" })) + at(240, GY, office({ w: 46, h: 56, body: "#1e3a8a", glass: "#bfdbfe" })) + tree(118, GY) + tree(200, GY) },
  15: { sky: "overcast", back: "hills", ground: "dirt", tint: "#d6d3d1", draw: () => at(90, GY, R(-12, -66, 24, 50, "#9ca3af") + P("M-12 -16 L0 0 L12 -16Z", "#6b7280") + R(-16, -70, 32, 6, "#6b7280") + R(-2, -16, 4, 16, "#6b7280") + L(12, -60, 60, -30, "#475569", 3) + R(-30, -36, 16, 36, "#a8a29e")) + at(210, GY + 4, R(-28, -14, 36, 10, "#f59e0b") + E(-8, -22, 18, 10, "#e5e7eb", { transform: "rotate(-12 -8 -22)" }) + L(-26, -22, 8, -28, "#9ca3af", 1) + P("M8 -22 H18 L24 -12 V-4 H8Z", "#f59e0b") + [-20, -6, 16].map(x => C(x, -3, 3.4, "#111827")).join(""), 1.5) },
  48: { sky: "day", back: "city", ground: "sidewalk", draw: () => at(160, GY, columns({ w: 160, n: 8, body: "#f5f5f4", sign: "MUSEUM OF ART", banners: ["#b91c1c", "#1d4ed8"] })) + at(160, GY - 66, R(-12, -10, 24, 16, "#fef3c7", { stroke: "#a16207", "stroke-width": 1.6 }) + P("M-9 4 L-3 -4 L2 2 L5 -1 L9 4Z", "#16a34a") + C(5, -5, 2, "#f59e0b")) + at(40, GY + 4, person(0, 0, 1.1, { shirt: "#7c3aed" })) + at(282, GY + 4, person(0, 0, 1.1, { shirt: "#0ea5e9" })) },
  27: { sky: "desert", back: "dunes", ground: "desert", draw: () => at(130, GY, pumpjack({}), 2.0) + at(240, GY, tanks({ n: 2, c: "#e7e5e4", stripe: "#dc2626" })) + at(50, GY, R(-1, -20, 2, 20, "#78716c") + P("M-8 -20 h16 l-2 -4 h-12z", "#78716c")) },
  17: { sky: "sunset", back: "hills", ground: "concrete", tint: "#a8a29e", draw: () => at(150, GY, factory({ w: 160, stacks: 3, body: "#9ca3af", roof: "#4b5563", sign: "STEEL WORKS", glow: true })) + at(270, GY, Array.from({ length: 4 }, (_, i) => P(`M-14 ${-i * 5 - 2} h28 v-3 h-28z M-14 ${-i * 5 - 2} v-1.4 m28 0 v1.4`, "#57534e")).join("")) },
  19: { sky: "day", back: "mountains", ground: "dirt", tint: "#a8a29e", draw: () => P(`M40 ${GY} L60 ${GY - 14} H100 L116 ${GY - 28} H170 L190 ${GY - 40} H230 L250 ${GY}Z`, "#d6d3d1") + P(`M60 ${GY - 14} H100 M116 ${GY - 28} H170 M190 ${GY - 40} H230`, "none", { stroke: "#a8a29e", "stroke-width": 2 }) + at(140, GY - 28, R(-14, -10, 20, 8, "#facc15") + R(-14, -14, 10, 5, "#facc15") + L(4, -10, 16, -20, "#ca8a04", 2.2) + P("M14 -22 l8 2 l-2 6 l-8 -2z", "#ca8a04") + R(-16, -3, 22, 3, "#111827", { rx: 1.5 }), 1.2) + at(270, GY + 4, R(-24, -16, 30, 12, "#facc15") + P("M-24 -16 L-28 -26 L8 -26 L6 -16Z", "#eab308") + R(6, -18, 12, 14, "#facc15") + R(8, -16, 8, 5, "#bae6fd") + C(-16, -3, 4.5, "#111827") + C(12, -3, 4.5, "#111827"), 1.3) },
  61: { sky: "morning", back: "suburb", ground: "road", draw: () => at(70, GY, columns({ w: 100, n: 4, body: "#fecaca", sign: "SCHOOL" }) + R(-1, -86, 2, 24, "#64748b") + R(1, -86, 10, 6, "#2563eb"), 0.9) + at(210, GY + 12, bus({}), 1.6) },
  18: { sky: "dusk", back: "none", ground: "concrete", draw: () => at(40, GY, tanks({ n: 4, c: "#e5e7eb", stripe: "#7c3aed" })) + at(200, GY, R(-30, -40, 60, 40, "#94a3b8") + Array.from({ length: 4 }, (_, i) => R(-24 + i * 13, -34, 8, 6, "#fde68a")).join("") + R(18, -70, 6, 30, "#64748b") + C(21, -76, 6, "#e9d5ff", { opacity: 0.6 }) + C(28, -84, 8, "#e9d5ff", { opacity: 0.4 }) + P("M-30 -14 H-50 V-40 H-56", "none", { stroke: "#64748b", "stroke-width": 3 })) + at(280, GY, ICON.hazard(), 1.6) },
  29: { sky: "day", back: "trees", ground: "green", tint: "#86efac", draw: () => at(200, GY + 8, R(-0.6, -34, 1.2, 34, "#e5e7eb") + P("M0.6 -34 L14 -29 L0.6 -24Z", "#ef4444") + E(0, 0, 6, 2, "#14532d")) + C(150, GY + 12, 1.8, "#fff") + at(80, GY + 14, R(-14, -16, 26, 2, "#fff") + R(-14, -14, 1.5, 10, "#e5e7eb") + R(10, -14, 1.5, 10, "#e5e7eb") + R(-16, -8, 30, 6, "#fff", { rx: 2 }) + C(-9, -2, 3, "#111827") + C(8, -2, 3, "#111827"), 1.2) + E(270, GY + 12, 22, 5, "#fde68a") },
  59: { sky: "studio", back: "wall", tint: "#1e1b4b", ground: "floor", draw: () => at(160, GY - 4, monitor({ screen: "#0f172a", content: () => R(-30, -14, 60, 28, "#312e81") + R(-26, 4, 52, 3, "#22c55e") + R(-10, -2, 6, 6, "#f472b6") + C(12, -6, 3, "#facc15") + R(18, -8, 6, 12, "#22d3ee") + T(0, -6, 6, "LEVEL 99", "#fff") }), 1.3) + at(160, GY + 10, ICON.gamepad(), 1.6) + at(52, GY - 20, R(-16, -30, 32, 50, "#7c3aed", { rx: 3 }) + R(-12, -26, 24, 18, "#22d3ee") + C(-5, 0, 2.6, "#ef4444") + C(5, 0, 2.6, "#facc15")) + at(270, GY - 20, R(-16, -30, 32, 50, "#db2777", { rx: 3 }) + R(-12, -26, 24, 18, "#a3e635") + C(-5, 0, 2.6, "#22d3ee") + C(5, 0, 2.6, "#facc15")) },
  28: { sky: "overcast", back: "mountains", ground: "concrete", tint: "#a8a29e", draw: () => at(140, GY, factory({ w: 150, stacks: 2, body: "#57534e", roof: "#3f3f46", sign: "ARMORY CORP", smoke: true })) + at(260, GY, crate(0, 0, 1.6, "#4d7c0f") + crate(16, 0, 1.6, "#3f6212") + crate(8, -16, 1.6, "#4d7c0f")) + Array.from({ length: 20 }, (_, i) => R(i * 16, GY - 14, 1.2, 14, "#64748b")).join("") + R(0, GY - 14, W, 1, "#64748b") },
  60: { sky: "studio", back: "wall", tint: "#312e81", ground: "floor", draw: () => at(110, GY, desk(160)) + at(90, GY - 2, monitor({ content: () => R(-30, -14, 60, 28, "#0ea5e9") + P("M-30 8 L-10 -4 L4 6 L18 -6 L30 4 V14 H-30Z", "#16a34a") + C(14, -8, 4, "#fde047") + R(-6, -2, 5, 8, "#ef4444") }), 0.95) + at(150, GY - 2, monitor({ screen: "#1e1b4b", content: () => ICON.code() + T(0, 12, 4.4, "build: passing", "#4ade80") }), 0.8) + at(250, GY - 36, R(-22, -16, 44, 32, "#fff") + T(0, -6, 5, "SPRINT", "#4338ca") + [[-14, 0, "#fde047"], [-2, 0, "#86efac"], [10, 0, "#f9a8d4"], [-8, 8, "#93c5fd"]].map(([x, y, c]) => R(x, y, 8, 6, c)).join("")) + at(250, GY + 6, ICON.gamepad(), 1.4) },
  20: { sky: "day", back: "hills", ground: "grass", tint: "#bbf7d0", draw: () => at(90, GY, coolingTower({}), 1.4) + at(140, GY, coolingTower({}), 1.15) + at(220, GY, R(-26, -30, 52, 30, "#94a3b8") + R(-26, -34, 52, 4, "#475569") + R(10, -58, 7, 28, "#64748b")) + at(290, GY, pylon({})) + at(270, GY, pylon({}), 0.7) + P(`M290 ${GY - 38} Q280 ${GY - 30} 270 ${GY - 27}`, "none", { stroke: "#475569", "stroke-width": 0.5 }) },
  30: { sky: "sunset", back: "sea", ground: "sand", draw: () => at(150, GY, office({ w: 76, h: 72, body: "#f5f5f4", glass: "#fbbf24", spire: true }) + R(-42, -10, 84, 10, "#a16207") + T(0, -2.2, 6, "GRAND HOTEL", "#fef3c7")) + palm(60, GY, 1.4) + palm(250, GY, 1.6) + palm(285, GY, 1.2) + at(90, GY + 10, E(0, 0, 18, 4, "#38bdf8")) },
  31: { sky: "day", back: "trees", ground: "park", draw: () => { let fw = C(0, -38, 34, "none", { stroke: "#ef4444", "stroke-width": 1.8 }) + C(0, -38, 4, "#ef4444"); for (let i = 0; i < 10; i++) { const an = i * Math.PI / 5; fw += L(0, -38, Math.cos(an) * 34, -38 + Math.sin(an) * 34, "#fca5a5", 0.8) + R(Math.cos(an) * 34 - 3, -38 + Math.sin(an) * 34 - 2, 6, 5, ["#3b82f6", "#facc15", "#22c55e", "#a855f7"][i % 4], { rx: 1 }); } fw += P("M-14 0 L0 -38 L14 0", "none", { stroke: "#64748b", "stroke-width": 2 }); return at(90, GY, fw) + P(`M160 ${GY} Q180 ${GY - 60} 200 ${GY - 20} Q215 ${GY + 6} 235 ${GY - 46} Q250 ${GY - 70} 270 ${GY - 30} L300 ${GY}`, "none", { stroke: "#7c3aed", "stroke-width": 2.6 }) + Array.from({ length: 9 }, (_, i) => L(165 + i * 15, GY, 165 + i * 15, GY - 20 - ((i * 13) % 30), "#a78bfa", 0.8)).join("") + R(226, GY - 50, 10, 5, "#ef4444", { rx: 1.5 }) + at(150, GY, R(-8, -14, 16, 14, "#f472b6") + P("M-10 -14 L0 -24 L10 -14Z", "#fde047")); } },
  32: { sky: "sunset", back: "dunes", ground: "desert", draw: () => at(50, GY, pumpjack({}), 1.3) + at(120, GY, pumpjack({ beam: "#f59e0b" }), 1.6) + at(200, GY, pumpjack({}), 1.2) + at(275, GY, derrick({}), 1.0) + at(250, GY, pumpjack({ beam: "#f59e0b" }), 1.0) },
  47: { sky: "morning", back: "sea", ground: "concrete", draw: () => at(160, GY - 4, P("M-90 -10 H70 L84 -30 L88 -30 L76 0 H-80Z", "#9ca3af") + R(-88, -10, 164, 3, "#dc2626") + Array.from({ length: 10 }, (_, i) => L(-76 + i * 16, -10, -76 + i * 16, 0, "#475569", 0.8)).join("") + R(-40, -24, 30, 14, "#cbd5e1")) + at(40, GY, crane({ c: "#ef4444", h: 72, drop: 36, load: "#64748b" })) + at(280, GY, crane({ c: "#facc15", h: 60, drop: 20, load: "#1d4ed8" }), 0.9) },
  50: { sky: "day", back: "snowpeaks", ground: "snow", draw: () => { let out = R(0, GY - 14, W, 7, "#94a3b8") + R(0, GY - 14, W, 2, "#cbd5e1"); for (let i = 0; i < 11; i++) out += R(10 + i * 30, GY - 16, 4, 11, "#64748b") + R(6 + i * 30, GY - 8, 12, 2, "#475569"); out += at(260, GY, tanks({ n: 2, c: "#e7e5e4", stripe: "#0284c7" })); return out + tree(40, GY + 6, 1, "#166534") + tree(70, GY + 8, 0.8, "#166534"); } },
  62: { sky: "day", back: "wall", tint: "#e0f2fe", ground: "floor", draw: () => at(160, GY + 2, browserWindow({ content: () => at(-22, 0, ICON.globe(), 2.0) + R(0, -10, 36, 4, "#cbd5e1", { rx: 2 }) + R(0, -2, 30, 4, "#e2e8f0", { rx: 2 }) + R(0, 6, 34, 4, "#e2e8f0", { rx: 2 }) + R(0, 14, 20, 4, "#bfdbfe", { rx: 2 }) }), 1.15) + at(52, GY - 30, ICON.globe(), 1.6) + at(270, GY - 46, ICON.globe(), 1.1) },
  56: { sky: "dusk", back: "citynight", ground: "sidewalk", draw: () => at(160, GY + 4, phone({ screen: "#fdf2f8", content: () => C(0, -8, 7, "#fbcfe8") + C(0, -10, 3, "#f472b6") + E(0, -4, 5, 3, "#f472b6") + T(0, 5, 4.4, "It's a match!", "#db2777") + at(-6, 14, ICON.heart("#ef4444"), 0.5) + at(6, 14, ICON.heart("#ec4899"), 0.5) }), 1.2) + [[70, 30, 1.3], [100, 50, 0.9], [230, 26, 1.1], [262, 48, 1.5], [210, 60, 0.7]].map(([x, y, s]) => at(x, y, ICON.heart(["#f472b6", "#ef4444"][Math.round(s) % 2]), s)).join("") },
  52: { sky: "overcast", back: "mountains", ground: "dirt", draw: () => at(120, GY, P("M-50 0 Q-50 -36 0 -36 Q50 -36 50 0Z", "#78716c") + R(-14, -20, 28, 20, "#292524") + R(-18, -24, 36, 4, "#facc15") + Array.from({ length: 6 }, (_, i) => R(-17 + i * 6, -24, 3, 4, "#111827")).join("")) + at(230, GY, ICON.hazard(), 2.0) + at(270, GY, crate(0, 0, 1.4, "#b91c1c") + crate(14, 0, 1.4, "#991b1b")) + at(40, GY, R(-1, -24, 2, 24, "#64748b") + R(1, -24, 14, 9, "#ef4444")) },
  63: { sky: "overcast", back: "none", ground: "concrete", draw: () => at(110, GY, factory({ w: 180, stacks: 2, body: "#71717a", roof: "#3f3f46", sign: "HEAVY MOTORS", smoke: true })) + at(240, GY + 2, armoredTruck({}), 1.4) + at(290, GY + 4, armoredTruck({ c: "#57534e" }), 1.0) },
  51: { sky: "overcast", back: "sea", ground: "concrete", draw: () => at(160, GY - 6, ship({ war: true, c: "#64748b", stripe: "#334155" }), 1.05) + at(30, GY, crane({ c: "#facc15", h: 70, drop: 30, load: "#475569" })) + at(300, GY, crane({ c: "#ef4444", h: 60, drop: 22, load: "#475569" }), 0.8) },
  40: { sky: "night", back: "mountains", ground: "dirt", tint: "#57534e", draw: () => at(110, GY, P("M-30 0 Q-30 -34 0 -34 Q30 -34 30 0Z", "#1c1917") + P("M-30 0 Q-30 -34 0 -34 Q30 -34 30 0", "none", { stroke: "#a8a29e", "stroke-width": 3 }) + R(-20, -4, 40, 2, "#78716c") + C(0, -18, 9, "#a3e635", { opacity: 0.25 })) + at(190, GY + 8, R(-14, -10, 28, 8, "#facc15") + C(-8, -2, 3, "#111") + C(8, -2, 3, "#111") + E(0, -12, 10, 4, "#84cc16", { opacity: 0.9 })) + at(260, GY, R(-1, -26, 2, 26, "#78716c") + G(ICON.nuke(), { transform: tr(0, -32, 1.5) })) },
  64: { sky: "indoor", back: "wall", tint: "#fde68a", ground: "concrete", draw: () => { let out = R(0, GY - 24, W, 6, "#475569") + Array.from({ length: 20 }, (_, i) => C(i * 16 + 8, GY - 18, 2.6, "#334155")).join(""); for (let i = 0; i < 6; i++) out += box(14 + i * 52, GY - 24, 1.3); out += Array.from({ length: 4 }, (_, i) => R(i * 80 + 20, 6, 50, 40, "#a16207") + Array.from({ length: 3 }, (_, j) => R(i * 80 + 20, 6 + j * 13, 50, 2, "#78350f") + box(i * 80 + 24 + (j % 2) * 18, 18 + j * 13, 0.9) + box(i * 80 + 36, 18 + j * 13, 0.9)).join("")).join(""); return out + at(160, GY + 10, R(-10, -8, 20, 8, "#2563eb", { rx: 2 }) + T(0, -2, 5, "SHIP IT", "#fff")); } },
  65: { sky: "day", back: "hills", ground: "rail", tint: "#bef264", draw: () => at(90, GY - 6, factory({ w: 160, stacks: 2, body: "#cbd5e1", roof: "#64748b", sign: "RAILWORKS", smoke: false }), 0.85) + at(230, GY + 6, train({ c: "#dc2626", cars: 2 }), 0.9) },
  57: { sky: "dusk", back: "dunes", ground: "desert", draw: () => R(20, GY - 16, 280, 16, "#a16207") + Array.from({ length: 18 }, (_, i) => R(20 + i * 16, GY - 19, 10, 3, "#a16207")).join("") + at(80, GY - 16, R(-14, -30, 28, 30, "#78350f") + R(-18, -34, 36, 4, "#57534e") + R(-10, -26, 20, 6, "#fde68a", { opacity: 0.7 })) + at(200, GY - 30, heli({ c: "#3f3f46" }), 1.6) + at(260, GY + 6, armoredTruck({ c: "#78716c" }), 1.1) },
  41: { sky: "day", back: "city", ground: "runway", tint: "#bfdbfe", draw: () => at(70, GY, R(-6, -56, 12, 56, "#e5e7eb") + R(-12, -64, 24, 10, "#334155") + R(-10, -62, 20, 6, "#7dd3fc")) + at(200, GY - 26, plane({ tail: "#dc2626" }), 1.6) + P("M120 30 q20 -4 40 0", "none", { stroke: "#fff", "stroke-width": 2, opacity: 0.6 }) },
  42: { sky: "day", back: "hills", ground: "concrete", tint: "#a7f3d0", draw: () => at(160, GY, R(-90, -36, 180, 36, "#f8fafc") + R(-90, -36, 180, 4, "#0ea5e9") + Array.from({ length: 8 }, (_, i) => R(-84 + i * 22, -28, 16, 10, "#bae6fd")).join("") + R(-90, -12, 180, 2, "#e2e8f0") + G(ICON.chip(), { transform: tr(0, -50, 2) })) + tree(40, GY) + tree(290, GY) },
  66: { sky: "sunset", back: "fields", ground: "rail", draw: () => at(260, GY + 6, train({ c: "#0f766e", cars: 5, freight: true }), 0.95) },
  58: { sky: "day", back: "city", ground: "sidewalk", draw: () => at(160, GY, office({ w: 66, h: 54, body: "#1e40af", glass: "#bfdbfe", logo: () => G(ICON.shield(), { transform: tr(0, 7, 1) }) })) + at(90, GY, office({ w: 40, h: 54, body: "#334155", glass: "#cbd5e1" })) + at(232, GY, office({ w: 44, h: 60, body: "#475569", glass: "#e2e8f0" })) + tree(124, GY) },
  33: { sky: "space", back: "none", ground: "space", draw: () => C(270, 70, 46, "#1d4ed8") + P("M232 56 Q250 46 262 60 Q280 72 300 62 Q312 76 300 96 Q270 100 246 94Z", "#16a34a", { opacity: 0.8 }) + at(110, 52, P("M-34 -6 Q-30 -26 -8 -28 Q14 -32 30 -18 Q40 -4 30 12 Q10 26 -14 20 Q-36 14 -34 -6Z", "#78716c") + C(-12, -10, 6, "#57534e") + C(14, 4, 5, "#57534e") + C(2, -16, 3, "#a8a29e") + P("M-4 4 l6 -2 l2 6 l-6 2z", "#facc15") + P("M10 -6 l4 -1 l1 4 l-4 1z", "#fde047")) + at(190, 36, R(-14, -5, 28, 10, "#e5e7eb", { rx: 4 }) + R(-24, -3, 10, 6, "#38bdf8") + R(14, -3, 10, 6, "#38bdf8") + L(-4, 5, -30, 20, "#94a3b8", 1) + C(0, 0, 3, "#f97316"), 1.1) },
  49: { sky: "day", back: "city", ground: "sidewalk", draw: () => at(160, GY, columns({ w: 150, n: 6, body: "#e7e5e4", sign: "BANK & TRUST" })) + at(160, GY - 51, ICON.dollar(), 0.8) + lamp(50, GY) + lamp(270, GY) },
  // established
  21: { sky: "morning", back: "city", ground: "sidewalk", draw: () => at(160, GY, storefront({ w: 120, h: 56, body: "#fdf2f8", awning: "#ec4899", stripes: "#fff", sign: "ANNIE'S MUFFINS", signBg: "#9d174d", icon: () => G(ICON.muffin(), { transform: "scale(1.5)" }), icon2: () => G(ICON.muffin(), { transform: "scale(1.5)" }), upper: 1 })) + tree(50, GY) + at(270, GY + 4, person(0, 0, 1.1, { shirt: "#f9a8d4" })) },
  22: { sky: "day", back: "city", ground: "concrete", draw: () => at(150, GY, R(-70, -42, 140, 42, "#e0f2fe") + R(-70, -44, 140, 4, "#0284c7") + R(-50, -56, 100, 12, "#0369a1", { rx: 2 }) + T(0, -47.6, 7, "SOAPSTER'S", "#fff") + R(-34, -34, 68, 34, "#0c4a6e") + Array.from({ length: 7 }, (_, i) => R(-30 + i * 9, -34, 4, 12 + (i % 2) * 5, ["#ef4444", "#3b82f6", "#facc15"][i % 3], { opacity: 0.85 })).join("") + at(0, -2, car({ c: "#ef4444" }), 1.3) + Array.from({ length: 12 }, (_, i) => C(-30 + i * 6, -20 - (i * 7) % 12, 1.5 + (i % 3), "#fff", { opacity: 0.8 })).join("")) + at(270, GY + 4, car({ c: "#22c55e" }), 1.2) },
  23: { sky: "day", back: "city", ground: "sidewalk", draw: () => at(160, GY, storefront({ w: 130, h: 56, body: "#ecfeff", awning: "#0891b2", stripes: "#fff", sign: "SPINCYCLE LAUNDRY", signBg: "#155e75", icon: () => G(ICON.washer(), { transform: "scale(1.3)" }) + G(ICON.washer(), { transform: tr(14, 0, 1.3) }), icon2: () => G(ICON.bubbles(), { transform: "scale(1.5)" }), upper: 1 })) + at(50, GY + 4, person(0, 0, 1.1, { shirt: "#22c55e" })) },
  24: { sky: "overcast", back: "city", ground: "concrete", draw: () => at(150, GY, factory({ w: 170, stacks: 2, body: "#6b7280", roof: "#374151", sign: "IRONCLAD", smoke: true })) + at(110, GY - 52, ICON.gear("#d1d5db"), 1.2) + at(280, GY, crate(0, 0, 1.3, "#57534e")) },
  25: { sky: "night", back: "none", ground: "concrete", draw: () => at(150, GY, factory({ w: 180, stacks: 3, body: "#44403c", roof: "#292524", stack: "#57534e", sign: "FORGE & FLAME", glow: true })) + C(220, GY - 20, 30, "#f97316", { opacity: 0.15 }) },
  34: { sky: "day", back: "city", ground: "concrete", draw: () => at(140, GY, R(-70, -44, 140, 44, "#fef9c3") + R(-70, -46, 140, 4, "#1f2937") + R(-50, -58, 100, 12, "#111827", { rx: 2 }) + T(0, -49.4, 7, "TORQUE & TIRE", "#facc15") + R(-62, -34, 56, 34, "#334155") + R(6, -34, 56, 34, "#334155") + at(-34, -1, car({ c: "#dc2626" }), 1.3) + at(34, -14, ICON.tire(), 1.4) + at(48, -14, ICON.tire(), 1.4) + at(41, -26, ICON.tire(), 1.4)) + at(260, GY, Array.from({ length: 4 }, (_, i) => at(0, -i * 7, E(0, -3, 9, 3.5, "#1f2937"))).join("")) },
  35: { sky: "day", back: "city", ground: "sidewalk", draw: () => at(160, GY, office({ w: 80, h: 52, body: "#f1f5f9", glass: "#94a3b8" }) + R(-34, -16, 68, 9, "#14532d", { rx: 1.5 }) + T(0, -9.6, 5.6, "LEDGER & CO.", "#fff")) + at(160, GY - 64, ICON.calc(), 1.2) + tree(80, GY) + tree(240, GY) },
  43: { sky: "dusk", back: "citynight", ground: "sidewalk", draw: () => at(130, GY, office({ w: 90, h: 52, body: "#1e293b", glass: "#7dd3fc", night: true }) + R(-36, -62, 72, 12, "#dc2626", { rx: 2 }) + T(0, -53, 7.5, "CHANNEL 7", "#fff") + R(-1, -100, 2, 38, "#94a3b8") + C(0, -100, 2, "#ef4444")) + at(250, GY, P("M-20 -30 Q0 -6 20 -30Z", "#e5e7eb") + L(0, -18, 0, 0, "#94a3b8", 2) + L(0, -18, 8, -30, "#94a3b8", 1)) + at(130, GY - 66, ICON.tv(), 0) },
  36: { sky: "morning", back: "none", ground: "water", draw: () => at(170, GY - 2, ship({ containers: true, c: "#1e3a8a", stripe: "#dc2626" }), 1.15) + at(40, GY, crane({ c: "#0ea5e9", h: 70, drop: 38, load: "#16a34a" })) },
  38: { sky: "day", back: "city", ground: "sidewalk", draw: () => Array.from({ length: 7 }, (_, i) => at(60 + i * 32, GY + 6 + (i % 2) * 3, scooter({ c: i % 2 ? "#22c55e" : "#16a34a" }), 1.3)).join("") + at(250, GY + 4, person(0, 0, 1.2, { shirt: "#22c55e" })) + at(160, GY - 40, R(-34, -8, 68, 16, "#16a34a", { rx: 8 }) + T(0, 3.4, 8, "ZIPRIDE", "#fff")) },
  39: { sky: "dusk", back: "citynight", ground: "sidewalk", draw: () => at(160, GY, office({ w: 60, h: 90, body: "#111827", glass: "#fbbf24", night: true, spire: true })) + at(100, GY, office({ w: 40, h: 60, body: "#1f2937", glass: "#fde68a", night: true })) + at(222, GY, office({ w: 44, h: 70, body: "#1f2937", glass: "#fde68a", night: true })) + at(160, GY - 6, R(-26, -8, 52, 8, "#fbbf24") + T(0, -1.8, 5.6, "APEX CAPITAL", "#111827")) },
  53: { sky: "overcast", back: "hills", ground: "dirt", tint: "#a8a29e", draw: () => R(20, GY - 34, 280, 34, "#9ca3af") + Array.from({ length: 28 }, (_, i) => L(20 + i * 10, GY - 34, 20 + i * 10, GY - 40, "#475569", 0.8)).join("") + P(`M20 ${GY - 40} ` + Array.from({ length: 28 }, (_, i) => `q5 -3 10 0`).join(" "), "none", { stroke: "#64748b", "stroke-width": 0.7 }) + [40, 280].map(x => at(x, GY, R(-8, -60, 16, 60, "#6b7280") + R(-12, -66, 24, 8, "#4b5563") + R(-6, -64, 12, 4, "#fde68a"))).join("") + at(160, GY, R(-40, -50, 80, 16, "#e5e7eb") + Array.from({ length: 8 }, (_, i) => R(-36 + i * 9.5, -47, 5, 8, "#334155")).join("")) },
  54: { sky: "day", back: "city", ground: "runway", tint: "#c7d2fe", draw: () => at(90, GY, P("M-70 0 V-20 Q0 -38 70 -20 V0Z", "#e2e8f0") + R(-60, -16, 120, 10, "#7dd3fc", { opacity: 0.8 }) + R(64, -62, 10, 62, "#cbd5e1") + R(58, -70, 22, 10, "#334155") + R(60, -68, 18, 6, "#7dd3fc")) + at(240, GY - 30, plane({ tail: "#7c3aed" }), 1.3) + at(240, GY + 10, jet({ tail: "#0f172a" }), 0.9) },
  55: { sky: "indoor", back: "cave", ground: "cave", draw: () => { let out = ""; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = 40 + i * 28 + (r % 2) * 8, y = GY - r * 13; out += E(x, y - 6, 12, 5, "#f59e0b") + R(x - 12, y - 6, 24, 5, "#fbbf24") + E(x, y - 11, 12, 5, "#fcd34d"); } return out + at(160, 16, R(-1, 0, 2, 10, "#57534e") + C(0, 12, 4, "#fde68a", { opacity: 0.9 }) + C(0, 12, 14, "#fde68a", { opacity: 0.2 })); } },
};
// rival buyouts by industry, auction businesses
const INDUSTRY_SCENES = {
  online: { sky: "night", back: "none", ground: "concrete", draw: () => Array.from({ length: 6 }, (_, i) => at(40 + i * 48, GY, R(-18, -60, 36, 60, "#1e293b") + Array.from({ length: 10 }, (_, j) => R(-14, -56 + j * 5.5, 28, 3, "#334155") + C(10, -54.5 + j * 5.5, 0.9, j % 3 ? "#22c55e" : "#38bdf8")).join(""))).join("") },
  oilgas: { sky: "dusk", back: "none", ground: "concrete", draw: () => at(40, GY, tanks({ n: 3, c: "#e5e7eb", stripe: "#dc2626" })) + at(200, GY, derrick({}), 1.1) + at(260, GY, R(-6, -70, 12, 70, "#64748b") + C(0, -76, 6, "#f97316") + C(0, -80, 4, "#fde047")) },
  transport: { sky: "morning", back: "sea", ground: "concrete", draw: () => at(150, GY - 4, ship({ containers: true, c: "#7c2d12" }), 0.9) + at(280, GY + 10, semi({ c: "#0f766e" }), 1.0) },
  defense: { sky: "overcast", back: "none", ground: "runway", draw: () => at(110, GY, P("M-70 0 V-26 Q0 -56 70 -26 V0Z", "#64748b") + R(-46, -24, 92, 24, "#1f2937")) + at(250, GY - 6, jet({ c: "#94a3b8", tail: "#475569" }), 1.4) },
};

// lot scenes (auction + some treasures), keyed by lot id or keyword
function palace(o = {}) {
  const b = o.body || "#f8fafc";
  let out = R(-90, -30, 180, 30, b) + R(-90, -32, 180, 3, shade(b, -0.1));
  for (let i = 0; i < 14; i++) out += R(-84 + i * 12.5, -24, 6, 9, o.win || "#93c5fd") + R(-84 + i * 12.5, -12, 6, 9, o.win || "#93c5fd");
  out += G(columns({ w: 70, n: 6, body: b, dome: o.dome }), { transform: "translate(0 0)" });
  if (o.flag) out += R(-0.6, -110, 1.2, 20, "#64748b") + R(0.6, -110, 12, 7, o.flag);
  return out;
}
function castle(o = {}) {
  const c = o.c || "#a8a29e";
  let out = R(-60, -40, 120, 40, c);
  for (let i = 0; i < 12; i++) out += R(-60 + i * 10, -44, 6, 4, c);
  for (const x of [-70, 50]) { out += R(x, -64, 20, 64, shade(c, -0.08)); for (let i = 0; i < 3; i++) out += R(x + i * 7, -68, 5, 4, shade(c, -0.08)); out += P(`M${x - 2} -68 L${x + 10} -86 L${x + 22} -68Z`, o.roof || "#1e3a8a"); }
  out += P("M-12 0 V-20 Q0 -32 12 -20 V0Z", "#44403c") + R(-40, -28, 6, 10, "#1c1917") + R(34, -28, 6, 10, "#1c1917");
  return out;
}
function dome(o = {}) { return R(-40, -20, 80, 20, "#f8fafc") + P("M-30 -20 Q0 -70 30 -20Z", o.c || "#e5e7eb") + R(-1, -60, 2, 10, "#94a3b8") + R(-30, -12, 60, 8, "#cbd5e1"); }
function stadium(o = {}) { return P("M-90 0 V-24 Q0 -44 90 -24 V0Z", "#e5e7eb") + P("M-80 -6 V-20 Q0 -36 80 -20 V-6Z", "#9ca3af") + Array.from({ length: 5 }, (_, i) => R(-80 + i * 40, -44, 2, 22, "#64748b") + R(-84 + i * 40, -48, 10, 5, "#fef9c3")).join("") + R(-60, -10, 120, 6, "#16a34a") + T(0, -26, 8, o.name || "ARENA", "#1e3a8a"); }
function island(o = {}) { return E(0, 0, 70, 10, "#fcd34d") + E(0, -2, 50, 8, "#16a34a") + palm(-20, -6, 1.2) + palm(10, -8, 1.5) + palm(30, -4, 1.0) + G(house({ body: "#fff", roof: "#0ea5e9", s: 0.6 }), { transform: "translate(-40 -4)" }); }
function vineyard() { let out = ""; for (let r = 0; r < 5; r++) out += P(`M0 ${GY - 30 + r * 7} Q160 ${GY - 36 + r * 7} 320 ${GY - 30 + r * 7}`, "none", { stroke: "#15803d", "stroke-width": 3, "stroke-dasharray": "3 2" }); return out; }
function telescope() { return P("M-30 0 V-26 Q0 -60 30 -26 V0Z", "#f8fafc") + P("M-4 -48 L22 -66 L26 -60 L2 -44Z", "#475569") + R(-30, -26, 60, 3, "#cbd5e1"); }
function painting(o = {}) {
  const inner = o.inner || (() => R(-18, -14, 36, 28, "#1e3a8a") + C(6, -4, 6, "#fde047") + P("M-18 14 L-6 0 L4 8 L18 -2 V14Z", "#16a34a"));
  return R(-26, -21, 52, 42, "#a16207") + R(-23, -18, 46, 36, "#fef3c7") + G(inner(), { transform: "scale(1.15)" });
}
function gem(o = {}) { const c = o.c || "#7dd3fc"; return P("M-16 -10 L-8 -18 H8 L16 -10 L0 12Z", c) + P("M-16 -10 H16 M-8 -18 L-4 -10 L0 12 L4 -10 L8 -18", "none", { stroke: "#fff", "stroke-width": 0.8, opacity: 0.8 }) + C(-6, -12, 2, "#fff", { opacity: 0.8 }); }
function crown(o = {}) { return P("M-22 0 L-24 -22 L-12 -10 L0 -28 L12 -10 L24 -22 L22 0Z", "#facc15") + R(-22, -4, 44, 4, "#ca8a04") + C(0, -14, 3, "#ef4444") + C(-12, -8, 2, "#22c55e") + C(12, -8, 2, "#3b82f6"); }
function goldbars() { let out = ""; for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) out += P(`M${-40 + i * 14 + r * 7} ${-r * 7} h12 l-2 -6 h-8z`, r % 2 ? "#fbbf24" : "#facc15", { stroke: "#ca8a04", "stroke-width": 0.5 }); return out; }
function dino() { return P("M-40 0 L-30 -6 L-14 -14 Q0 -24 16 -20 L30 -34 Q42 -38 46 -30 L42 -26 L34 -26 L22 -14 L18 0 M-4 -14 L-6 0 M8 -16 L10 0", "none", { stroke: "#f5f5f4", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" }) + Array.from({ length: 6 }, (_, i) => L(-10 + i * 4, -18, -10 + i * 4, -10, "#e7e5e4", 1.2)).join("") + R(-46, 0, 100, 4, "#57534e"); }
function airship() { return E(0, -40, 48, 13, "#e5e7eb") + P("M40 -40 L54 -52 V-28Z", "#94a3b8") + R(-12, -28, 24, 8, "#fbbf24", { rx: 2 }) + L(-40, -40, 44, -40, "#cbd5e1", 0.6); }
function station() { return R(-40, -4, 80, 8, "#cbd5e1") + R(-6, -14, 12, 28, "#e5e7eb", { rx: 3 }) + R(-70, -10, 26, 20, "#1d4ed8") + R(44, -10, 26, 20, "#1d4ed8") + Array.from({ length: 4 }, (_, i) => L(-70 + i * 6.5, -10, -70 + i * 6.5, 10, "#93c5fd", 0.4) + L(44 + i * 6.5, -10, 44 + i * 6.5, 10, "#93c5fd", 0.4)).join(""); }
function amphitheater() { let out = P("M-80 0 V-40 Q0 -62 80 -40 V0Z", "#d6d3d1"); for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) out += P(`M${-72 + i * 12.5} ${-8 - r * 12} v-8 a4 4 0 0 1 8 0 v8z`, "#78716c"); return out; }
function supertall() { return P("M-14 0 L-6 -80 L-2 -96 L0 -110 L2 -96 L6 -80 L14 0Z", "#cbd5e1") + Array.from({ length: 12 }, (_, i) => L(-12 + i * 0.6, -6 - i * 7, 12 - i * 0.6, -6 - i * 7, "#93c5fd", 0.6)).join(""); }
function f1car() { return P("M-30 -3 L-26 -8 H-8 L-2 -12 H8 L14 -8 H28 L32 -3Z", "#dc2626") + R(-34, -12, 6, 3, "#111827") + R(28, -6, 6, 3, "#111827") + C(-20, -3, 4, "#111827") + C(20, -3, 4, "#111827") + C(2, -11, 2.4, "#fde047"); }
function clapper() { return R(-18, -10, 36, 24, "#111827") + P("M-18 -10 L-16 -20 L20 -16 L18 -10Z", "#f8fafc") + [-12, -4, 4, 12].map(x => P(`M${x} -19 l4 0.5 l-2 8 l-4 0z`, "#111827")).join("") + T(0, 6, 6, "TAKE 1", "#fff"); }
function newspaperStack() { return R(-30, -20, 60, 20, "#f8fafc", { stroke: "#94a3b8" }) + R(-26, -17, 52, 4, "#111827") + Array.from({ length: 4 }, (_, i) => R(-26, -10 + i * 2.6, 24, 1.2, "#94a3b8")).join("") + R(2, -10, 24, 10, "#cbd5e1"); }
function casino() { return office({ w: 70, h: 60, body: "#7c2d12", glass: "#fbbf24", night: true }) + R(-50, -14, 100, 14, "#fbbf24") + T(0, -4, 8, "CASINO", "#7c2d12") + C(-44, -26, 6, "#ef4444") + C(44, -26, 6, "#ef4444"); }
function satelliteDish() { return P("M-24 -30 Q0 0 24 -30Z", "#e5e7eb") + L(0, -16, 0, 0, "#94a3b8", 3) + L(0, -16, 12, -34, "#94a3b8", 1.2) + C(12, -35, 2, "#ef4444"); }

const LOT_SCENES = {
  whitehouse: { sky: "day", back: "trees", ground: "green", draw: () => at(160, GY + 2, palace({ dome: null, flag: "#dc2626" }), 0.95) },
  pentagon: { sky: "day", back: "none", ground: "grass", draw: () => at(160, GY + 4, P("M-90 0 L-60 -30 H60 L90 0Z", "#d6d3d1") + P("M-60 -6 L-40 -24 H40 L60 -6Z", "#a8a29e") + P("M-30 -10 L-20 -18 H20 L30 -10Z", "#16a34a")) },
  airforceone: { sky: "day", back: "none", ground: "runway", draw: () => at(170, GY - 18, plane({ c: "#f8fafc", tail: "#1e3a8a" }), 2.4) },
  buckingham: { sky: "overcast", back: "trees", ground: "concrete", draw: () => at(160, GY, palace({ body: "#e7e5e4", flag: "#b91c1c" })) },
  versailles: { sky: "morning", back: "none", ground: "sand", draw: () => at(160, GY, palace({ body: "#fef3c7", win: "#bfdbfe", dome: "#fbbf24" })) },
  yacht: { sky: "sunset", back: "none", ground: "water", draw: () => at(160, GY, yacht({ len: 2.0 })) },
  monalisa: { sky: "indoor", back: "wall", tint: "#7f1d1d", ground: "floor", draw: () => at(160, GY - 38, painting({ inner: () => R(-18, -14, 36, 28, "#65a30d") + E(0, 0, 7, 9, "#d97706") + E(0, 10, 11, 8, "#3f2a14") + P("M-7 -4 Q0 -14 7 -4", "#3f2a14") }), 1.3) + at(160, GY, R(-40, -2, 80, 2, "#fbbf24")) },
  spacexpad: { sky: "dusk", back: "sea", ground: "concrete", draw: () => at(160, GY, R(-30, -4, 60, 4, "#64748b") + R(18, -64, 8, 60, "#94a3b8") + rocket({ flame: true }), 1.3) },
  island: { sky: "day", back: "none", ground: "water", draw: () => at(160, GY + 2, island(), 1.5) },
  f1team: { sky: "day", back: "track", ground: "concrete", draw: () => at(160, GY - 6, f1car(), 2.4) + Array.from({ length: 16 }, (_, i) => R(i * 20, GY - 16, 10, 4, i % 2 ? "#fff" : "#dc2626")).join("") },
  vineyard: { sky: "sunset", back: "hills", ground: "dirt", tint: "#a3e635", draw: () => vineyard() + at(250, GY, mansion({ body: "#fef3c7", roof: "#b45309" }), 0.7) },
  skyscraper: { sky: "dusk", back: "citynight", ground: "sidewalk", draw: () => at(160, GY, office({ w: 60, h: 92, body: "#0f172a", glass: "#fbbf24", night: true, spire: true })) },
  submarine: { sky: "day", back: "none", ground: "water", draw: () => R(0, 30, W, 70, "#075985") + at(160, 66, submarine({}), 2.0) + Array.from({ length: 8 }, (_, i) => C(110 + i * 4, 52 - i * 3, 1.4, "#bae6fd", { opacity: 0.7 })).join("") },
  studio: { sky: "night", back: "citynight", ground: "concrete", draw: () => at(160, GY - 10, clapper(), 2.0) + P("M60 0 L110 78 H130Z", "#fef9c3", { opacity: 0.25 }) + P("M260 0 L190 78 H210Z", "#fef9c3", { opacity: 0.25 }) },
  diamond: { sky: "studio", back: "none", ground: "floor", draw: () => at(160, GY - 22, gem({}), 2.4) + at(160, GY, R(-30, -6, 60, 6, "#1f2937")) },
  railroad: { sky: "sunset", back: "fields", ground: "rail", draw: () => at(220, GY + 6, train({ c: "#7c2d12", cars: 3 }), 1.0) },
  castle: { sky: "overcast", back: "snowpeaks", ground: "grass", draw: () => at(160, GY, castle({})) + E(60, GY + 8, 40, 6, "#38bdf8") },
  newspaper: { sky: "morning", back: "city", ground: "sidewalk", draw: () => at(160, GY - 20, newspaperStack(), 2.0) },
  stadium: { sky: "night", back: "none", ground: "concrete", draw: () => at(160, GY, stadium({ name: "YOUR NAME" })) },
  observatory: { sky: "night", back: "mountains", ground: "snow", tint: "#475569", draw: () => at(160, GY, telescope(), 1.3) },
  eiffel: { sky: "dusk", back: "citynight", ground: "sidewalk", draw: () => at(160, GY + 4, P("M-30 0 Q-10 -30 -6 -80 H6 Q10 -30 30 0 H18 Q8 -16 0 -18 Q-8 -16 -18 0Z", "#78350f") + R(-16, -34, 32, 3, "#78350f") + R(-10, -58, 20, 3, "#78350f") + R(-1, -94, 2, 14, "#78350f") + R(-3, -62, 6, 4, "#fde68a"), 0.78) },
  concorde: { sky: "day", back: "none", ground: "runway", draw: () => at(160, GY - 20, P("M-60 0 L44 -4 Q60 -2 62 2 L44 4 H-60Z", "#f8fafc") + P("M-20 0 L20 0 L-40 14 H-50Z", "#e5e7eb") + P("M-56 -1 L-64 -16 H-56 L-46 -1Z", "#e5e7eb"), 2.0) },
  spaceshuttle: { sky: "space", back: "none", ground: "space", draw: () => C(70, 120, 90, "#1d4ed8") + at(190, 60, P("M-50 0 L40 -4 Q56 -2 58 2 L40 6 H-50Z", "#f8fafc") + P("M-30 2 L10 2 L-44 20 H-50Z", "#e5e7eb") + P("M-46 -2 L-56 -20 H-48 L-38 -2Z", "#e5e7eb") + R(-56, -3, 6, 8, "#111827"), 1.4) },
  trex: { sky: "indoor", back: "wall", tint: "#d6d3d1", ground: "floor", draw: () => at(160, GY - 4, dino(), 1.6) },
  crownjewel: { sky: "studio", back: "none", ground: "floor", draw: () => at(160, GY - 16, crown(), 2.0) + at(160, GY, R(-34, -6, 68, 6, "#7f1d1d")) },
  zeppelin: { sky: "sunset", back: "hills", ground: "grass", draw: () => at(160, GY + 10, airship(), 1.7) },
  megayacht: { sky: "day", back: "none", ground: "water", draw: () => at(160, GY, yacht({ len: 2.6, stripe: "#facc15" })) + at(240, 28, heli({ c: "#f8fafc" }), 0.8) },
  privatejet747: { sky: "sunset", back: "none", ground: "runway", draw: () => at(160, GY - 16, plane({ c: "#111827", tail: "#fbbf24" }), 2.1) },
  hypercar: { sky: "night", back: "citynight", ground: "road", draw: () => at(160, GY + 12, sportscar({ c: "#7c3aed" }), 3.0) },
  nfl: { sky: "night", back: "none", ground: "concrete", draw: () => at(160, GY, stadium({ name: "GRIDIRON" })) },
  soccer: { sky: "day", back: "none", ground: "concrete", draw: () => at(160, GY, stadium({ name: "FC UNITED" })) },
  casino: { sky: "night", back: "citynight", ground: "road", draw: () => at(160, GY, casino(), 1.2) },
  theme: { sky: "day", back: "trees", ground: "park", draw: () => BIZ[31].draw() + at(270, GY, castle({ c: "#fbcfe8", roof: "#7c3aed" }), 0.45) },
  telecom: { sky: "space", back: "none", ground: "space", draw: () => C(160, 170, 110, "#1d4ed8") + at(160, 36, station(), 1.1) },
  shipping: { sky: "morning", back: "none", ground: "water", draw: () => at(160, GY, ship({ containers: true, c: "#0f766e" }), 1.3) },
  refinery: { sky: "dusk", back: "none", ground: "concrete", draw: () => INDUSTRY_SCENES.oilgas.draw() },
  shipyard_navy: { sky: "overcast", back: "sea", ground: "concrete", draw: () => at(160, GY - 6, ship({ war: true, c: "#475569" }), 1.2) },
  tower_dubai: { sky: "desert", back: "dunes", ground: "desert", draw: () => at(160, GY, supertall(), 0.95) + at(90, GY, office({ w: 26, h: 40, body: "#94a3b8" })) + at(230, GY, office({ w: 30, h: 46, body: "#64748b" })) },
  skiresort: { sky: "day", back: "snowpeaks", ground: "snow", draw: () => L(60, GY - 50, 260, GY - 10, "#334155", 0.8) + Array.from({ length: 5 }, (_, i) => R(80 + i * 36, GY - 44 + i * 7, 6, 5, "#ef4444")).join("") + at(250, GY, house({ body: "#78350f", roof: "#f8fafc" }), 1.2) },
  privatecity: { sky: "sunset", back: "none", ground: "water", draw: () => at(160, GY + 2, E(0, 0, 120, 12, "#fcd34d") + E(0, -2, 100, 10, "#16a34a") + at(-30, -6, office({ w: 20, h: 40, body: "#f8fafc", glass: "#fbbf24" })) + at(0, -6, office({ w: 26, h: 56, body: "#f8fafc", glass: "#fbbf24", spire: true })) + at(30, -6, office({ w: 20, h: 36, body: "#f8fafc", glass: "#fbbf24" })) + palm(-70, -6) + palm(70, -6)) },
  moonplot: { sky: "space", back: "none", ground: "space", draw: () => C(160, 150, 100, "#d1d5db") + [[120, 64, 8], [190, 70, 12], [150, 84, 6]].map(([x, y, r]) => C(x, y, r, "#9ca3af")).join("") + at(170, 54, R(-0.6, -24, 1.2, 24, "#e5e7eb") + R(0.6, -24, 14, 9, "#fbbf24")) + C(270, 26, 10, "#1d4ed8") },
  satellite: { sky: "space", back: "none", ground: "space", draw: () => C(60, 150, 110, "#1d4ed8") + at(190, 44, station(), 1.2) },
  faberge_set: { sky: "studio", back: "none", ground: "floor", draw: () => Array.from({ length: 5 }, (_, i) => at(80 + i * 40, GY - 4, E(0, -14, 10, 14, ["#dc2626", "#2563eb", "#16a34a", "#a855f7", "#f59e0b"][i]) + P("M-9 -14 H9 M-6 -24 L6 -4 M6 -24 L-6 -4", "none", { stroke: "#fde047", "stroke-width": 1 }) + R(-6, -2, 12, 2, "#fbbf24"))).join("") },
  starrynight: { sky: "indoor", back: "wall", tint: "#1e293b", ground: "floor", draw: () => at(160, GY - 38, painting({ inner: () => R(-18, -14, 36, 28, "#1e3a8a") + P("M-18 -4 Q-8 -12 0 -4 T18 -6", "none", { stroke: "#93c5fd", "stroke-width": 2 }) + C(10, -8, 3, "#fde047") + C(-10, -10, 2, "#fde047") + P("M-14 14 L-12 -2 L-10 14Z", "#14532d") }), 1.3) },
  goldreserve: { sky: "studio", back: "none", ground: "floor", draw: () => at(160, GY, goldbars(), 1.8) },
  colosseum: { sky: "sunset", back: "none", ground: "sand", draw: () => at(160, GY, amphitheater(), 1.1) },
};

// real-estate treasure backdrops (showcase + vault)
const ESTATE_SCENES = {
  pricetower: { sky: "day", back: "hills", ground: "grass", draw: () => at(160, GY, office({ w: 34, h: 76, body: "#166534", glass: "#bbf7d0" })) },
  mansion: { sky: "day", back: "suburb", ground: "grass", draw: () => at(160, GY, mansion({}), 1.1) },
  island: LOT_SCENES.island,
  bridgehampton: { sky: "morning", back: "sea", ground: "sand", draw: () => at(160, GY, mansion({ body: "#f1f5f9", roof: "#334155" }), 1.0) },
  malibucrest: { sky: "sunset", back: "sea", ground: "sand", draw: () => at(160, GY, R(-60, -24, 120, 24, "#f8fafc") + R(-40, -44, 80, 20, "#f8fafc") + R(-56, -20, 112, 14, "#7dd3fc", { opacity: 0.8 }) + R(-36, -40, 72, 12, "#7dd3fc", { opacity: 0.8 })) + palm(60, GY, 1.3) + palm(270, GY, 1.4) },
  flatiron: { sky: "day", back: "city", ground: "sidewalk", draw: () => at(160, GY, P("M-30 0 L-20 -80 H20 L30 0Z", "#e7e5e4") + Array.from({ length: 10 }, (_, i) => R(-24 + i * 0.4, -74 + i * 7, 48 - i * 0.8, 2, "#a8a29e")).join("")) },
  gilded: { sky: "overcast", back: "city", ground: "sidewalk", draw: () => at(160, GY, office({ w: 50, h: 64, body: "#a16207", glass: "#fef3c7" })) },
  fifthave: { sky: "morning", back: "trees", ground: "sidewalk", draw: () => at(160, GY, palace({ body: "#f5f5f4" }), 0.8) },
  chrysler: { sky: "dusk", back: "citynight", ground: "sidewalk", draw: () => at(160, GY, R(-20, -70, 40, 70, "#94a3b8") + P("M-14 -70 Q0 -100 14 -70Z", "#e5e7eb") + R(-1, -110, 2, 14, "#e5e7eb") + Array.from({ length: 4 }, (_, i) => P(`M${-12 + i * 2} ${-72 - i * 6} q${12 - i * 2} -8 ${24 - i * 4} 0`, "none", { stroke: "#1e293b", "stroke-width": 0.8 })).join("")) },
  malibu: { sky: "sunset", back: "sea", ground: "sand", draw: () => at(160, GY, mansion({ body: "#fff7ed", roof: "#c2410c" }), 1.1) + palm(40, GY, 1.4) + palm(285, GY, 1.3) },
  naples: { sky: "day", back: "sea", ground: "grass", draw: () => at(160, GY, mansion({ body: "#fef3c7", roof: "#b45309" }), 1.2) + palm(50, GY, 1.5) + palm(270, GY, 1.5) },
  chalet: { sky: "day", back: "snowpeaks", ground: "snow", draw: () => at(160, GY, R(-40, -30, 80, 30, "#78350f") + P("M-50 -30 L0 -60 L50 -30Z", "#f8fafc") + R(-30, -24, 16, 12, "#fde68a") + R(14, -24, 16, 12, "#fde68a")) + tree(60, GY, 1.2, "#166534") + tree(260, GY, 1.3, "#166534") },
  lakecomo: { sky: "morning", back: "mountains", ground: "water", draw: () => at(160, GY - 6, mansion({ body: "#fde68a", roof: "#b45309" }), 0.9) + palm(260, GY - 6, 1.0) },
  alpine: { sky: "day", back: "snowpeaks", ground: "grass", draw: () => at(160, GY, mansion({ body: "#f8fafc", roof: "#475569" }), 1.0) },
  beverly: { sky: "sunset", back: "hills", ground: "grass", tint: "#fde68a", draw: () => at(160, GY, R(-90, -26, 180, 26, "#f8fafc") + R(-60, -46, 120, 20, "#f8fafc") + R(-86, -22, 172, 14, "#7dd3fc", { opacity: 0.8 }) + R(-56, -42, 112, 12, "#7dd3fc", { opacity: 0.8 })) + palm(40, GY, 1.5) + palm(290, GY, 1.5) },
  mayfair: { sky: "overcast", back: "city", ground: "sidewalk", draw: () => at(160, GY, office({ w: 60, h: 56, body: "#f5f5f4", glass: "#cbd5e1" }) + R(-6, -14, 12, 14, "#111827")) },
  monaco: { sky: "dusk", back: "sea", ground: "concrete", draw: () => at(160, GY, office({ w: 50, h: 84, body: "#f8fafc", glass: "#fbbf24", night: true })) + at(250, GY + 6, yacht({ len: 0.8 })) },
  ranch: { sky: "sunset", back: "mountains", ground: "dirt", tint: "#d97706", draw: () => at(160, GY, R(-50, -22, 100, 22, "#92400e") + P("M-56 -22 L0 -40 L56 -22Z", "#57534e")) + at(260, GY + 8, cow(0, 0, 1.2)) + Array.from({ length: 10 }, (_, i) => R(i * 20, GY - 8, 1.6, 8, "#78350f")).join("") },
  hawaii: LOT_SCENES.privatecity,
  tokyo: { sky: "night", back: "citynight", ground: "sidewalk", draw: () => at(160, GY, office({ w: 48, h: 90, body: "#111827", glass: "#f472b6", night: true, spire: true })) },
  napa: LOT_SCENES.vineyard,
};

// ============================================================
// CHARACTERS
// ============================================================
const CHAR_DEFS = {
  char1: { name: "Businessman", skin: "#f1c27d", hair: "short", hairC: "#6b4423", body: "m" },
  char2: { name: "Businesswoman", skin: "#c68642", hair: "long", hairC: "#1c1917", body: "f" },
  char3: { name: "Tech Founder", skin: "#e0ac69", hair: "curly", hairC: "#3f2a14", body: "m", glasses: true },
  char4: { name: "Tycoon", skin: "#f5d0b5", hair: "side", hairC: "#d6d3d1", body: "m", mustache: true, age: true },
  char5: { name: "Veteran Investor", skin: "#8d5524", hair: "bun", hairC: "#e5e7eb", body: "f", glasses: true, age: true },
  char6: { name: "Hustler", skin: "#6b3e26", hair: "fade", hairC: "#111827", body: "m", beard: true },
  char7: { name: "Heiress", skin: "#fde3cf", hair: "ponytail", hairC: "#eab308", body: "f" },
  char8: { name: "Mogul", skin: "#b87d4b", hair: "bald", hairC: "#111827", body: "m", beard: true },
};
const TIER_NAMES = ["Street", "Smart Casual", "Executive", "Black Tie", "Legend"];
function wealthTier(nw) { return nw >= 1e12 ? 4 : nw >= 1e9 ? 3 : nw >= 1e7 ? 2 : nw >= 1e5 ? 1 : 0; }

function character(id, tier = 0) {
  uid = 0;
  const d = CHAR_DEFS[id] || CHAR_DEFS.char1;
  const sk = d.skin, hc = d.hairC, f = d.body === "f";
  // outfit palette per tier
  const OUT = [
    { top: f ? "#f472b6" : "#64748b", pants: "#1e40af", shoes: "#f8fafc", style: "hoodie" },
    { top: f ? "#fef3c7" : "#e0f2fe", pants: f ? "#78350f" : "#a16207", shoes: "#78350f", style: "shirt", jacket: f ? "#a16207" : "#1e3a8a" },
    { top: "#f8fafc", pants: "#1f2937", shoes: "#111827", style: "suit", jacket: "#1f2937", tie: "#b91c1c" },
    { top: "#f8fafc", pants: "#0f172a", shoes: "#020617", style: "tux", jacket: "#0f172a", tie: "#020617", watch: true },
    { top: "#f8fafc", pants: "#2e1065", shoes: "#020617", style: "legend", jacket: "#4c1d95", tie: "#facc15", watch: true, gold: true, shades: true },
  ][tier] || {};
  let s = "";
  const id2 = nid("g");
  s += `<defs><radialGradient id="${id2}" cx="50%" cy="60%" r="60%"><stop offset="0" stop-color="${tier >= 4 ? "#fde68a" : "#ffffff"}" stop-opacity="${tier >= 3 ? 0.55 : 0}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
  s += R(0, 0, 100, 140, `url(#${id2})`);
  s += E(50, 136, 24, 3.5, "#000", { opacity: 0.15 });
  // legs / skirt / gown
  if (f && tier >= 3) {
    const gown = tier === 4 ? "#7c3aed" : "#be123c";
    s += P("M36 74 Q32 110 26 134 H74 Q68 110 64 74Z", gown) + P("M50 78 Q48 110 46 134", "none", { stroke: shade(gown, -0.2), "stroke-width": 1 });
  } else if (f && tier === 2) {
    s += P("M37 74 L34 106 H66 L63 74Z", OUT.pants) + R(39, 106, 6, 24, sk) + R(55, 106, 6, 24, sk) + R(37, 129, 9, 5, OUT.shoes, { rx: 2 }) + R(54, 129, 9, 5, OUT.shoes, { rx: 2 });
  } else {
    s += R(38, 74, 11, 56, OUT.pants, { rx: 3 }) + R(51, 74, 11, 56, OUT.pants, { rx: 3 }) + R(36, 128, 14, 6, OUT.shoes, { rx: 3 }) + R(50, 128, 14, 6, OUT.shoes, { rx: 3 });
    if (OUT.style === "hoodie") s += R(38, 104, 11, 1.4, "#1e3a8a") + R(51, 98, 11, 1.4, "#1e3a8a");
  }
  // torso
  const tw = f ? 26 : 30, tx = 50 - tw / 2;
  if (OUT.style === "hoodie") {
    s += R(tx, 40, tw, 38, OUT.top, { rx: 8 }) + R(tx - 6, 44, 8, 30, OUT.top, { rx: 4 }) + R(tx + tw - 2, 44, 8, 30, OUT.top, { rx: 4 }) + R(44, 62, 12, 8, shade(OUT.top, -0.15), { rx: 2 }) + L(47, 44, 47, 54, "#f8fafc", 0.8) + L(53, 44, 53, 54, "#f8fafc", 0.8);
  } else {
    const jk = OUT.jacket || OUT.top;
    s += R(tx, 40, tw, 38, jk, { rx: 6 }) + P(`M44 40 L50 ${OUT.style === "shirt" ? 58 : 62} L56 40Z`, OUT.top);
    if (!(f && tier >= 3)) s += R(tx - 6, 43, 8, 31, jk, { rx: 4 }) + R(tx + tw - 2, 43, 8, 31, jk, { rx: 4 });
    if (OUT.tie && OUT.style !== "tux" && !(f && tier >= 2)) s += P("M48.5 42 H51.5 L52.5 58 L50 61 L47.5 58Z", OUT.tie);
    if (OUT.style === "tux" || OUT.style === "legend") s += P("M46 43 L50 45 L54 43 L54 47 L50 45 L46 47Z", OUT.tie) + P(`M44 40 L50 62 L46 78 H${tx}`, "none", { stroke: shade(jk, 0.25), "stroke-width": 1.4 }) + P(`M56 40 L50 62 L54 78 H${tx + tw}`, "none", { stroke: shade(jk, 0.25), "stroke-width": 1.4 });
    if (OUT.style === "suit" || OUT.style === "tux" || OUT.style === "legend") s += R(57, 50, 5, 3, OUT.gold ? "#facc15" : "#f8fafc", { rx: 1 }) + C(50, 66, 1, shade(jk, 0.3)) + C(50, 71, 1, shade(jk, 0.3));
    if (OUT.gold) s += P(`M${tx} 40 V78 M${tx + tw} 40 V78`, "none", { stroke: "#facc15", "stroke-width": 1.2 });
    if (f && tier >= 3) s += R(tx, 40, tw, 38, tier === 4 ? "#7c3aed" : "#be123c", { rx: 6 }) + P("M42 40 Q50 48 58 40", "none", { stroke: sk, "stroke-width": 3 }) + R(tx - 6, 43, 8, 31, sk, { rx: 4 }) + R(tx + tw - 2, 43, 8, 31, sk, { rx: 4 });
  }
  // hands
  s += C(tx - 2, 76, 3.6, sk) + C(tx + tw + 2, 76, 3.6, sk);
  if (OUT.watch) s += R(tx + tw - 1, 70, 6, 3, OUT.gold || tier === 3 ? "#facc15" : "#94a3b8", { rx: 1 });
  if (tier === 4 && !f) s += L(tx + tw + 4, 78, tx + tw + 10, 134, "#111827", 2.2) + C(tx + tw + 4, 77, 2.4, "#facc15");
  // neck + head
  s += R(46, 30, 8, 12, sk) + E(50, 24, 12, 13.5, sk);
  s += C(38.5, 25, 2.6, sk) + C(61.5, 25, 2.6, sk);
  // face
  if (OUT.shades) s += R(41, 20, 8, 4.5, "#111827", { rx: 2 }) + R(51, 20, 8, 4.5, "#111827", { rx: 2 }) + L(49, 21.5, 51, 21.5, "#111827", 1);
  else s += C(45.5, 22.5, 1.3, "#1f2937") + C(54.5, 22.5, 1.3, "#1f2937");
  if (d.glasses && !OUT.shades) s += C(45.5, 22.5, 3.6, "none", { stroke: "#1f2937", "stroke-width": 1 }) + C(54.5, 22.5, 3.6, "none", { stroke: "#1f2937", "stroke-width": 1 }) + L(49.1, 22.5, 50.9, 22.5, "#1f2937", 1);
  s += P("M49.5 24 Q48.5 27 50.5 27.4", "none", { stroke: shade(sk, -0.25), "stroke-width": 0.8 });
  if (d.age) s += P("M42 18 q3 -1.5 6 0 M52 18 q3 -1.5 6 0", "none", { stroke: shade(sk, -0.3), "stroke-width": 0.6 });
  if (d.mustache) s += P("M44.5 29 Q50 26 55.5 29 Q50 28 44.5 29Z", hc);
  if (d.beard) s += P("M38.5 22 Q38 36 50 38.5 Q62 36 61.5 22 Q60 31 50 32.5 Q40 31 38.5 22Z", hc);
  s += P("M45 30 Q50 33.5 55 30", "none", { stroke: "#7f1d1d", "stroke-width": 1.2, "stroke-linecap": "round" });
  if (f) s += C(38.5, 29, 1.2, OUT.gold || tier >= 3 ? "#facc15" : "#e5e7eb") + C(61.5, 29, 1.2, OUT.gold || tier >= 3 ? "#facc15" : "#e5e7eb");
  // hair
  switch (d.hair) {
    case "short": s += P("M38 22 Q37 8 50 8.5 Q63 8 62 22 Q60 14 50 14.5 Q41 14 38 22Z", hc); break;
    case "side": s += P("M38 22 Q36 9 50 9 Q64 9 62 22 Q61 15 54 13 Q44 16 38 22Z", hc); break;
    case "fade": s += P("M38.6 20 Q38 9.5 50 9.5 Q62 9.5 61.4 20 Q58 14 50 14 Q42 14 38.6 20Z", hc); break;
    case "curly": for (let i = 0; i < 9; i++) s += C(39 + i * 2.8, 11 + Math.abs(4 - i) * 0.9, 3.4, hc); break;
    case "long": s += P("M37 26 Q35 7 50 8 Q65 7 63 26 L65 48 Q58 44 60 26 Q58 14 50 14 Q42 14 40 26 Q42 44 35 48Z", hc); break;
    case "bun": s += P("M38 21 Q37 9 50 9 Q63 9 62 21 Q58 14 50 14 Q42 14 38 21Z", hc) + C(50, 6.5, 5, hc); break;
    case "ponytail": s += P("M38 21 Q37 8 50 8.5 Q63 8 62 21 Q58 13.5 50 13.5 Q42 13.5 38 21Z", hc) + P("M60 14 Q72 22 66 44 Q64 30 59 20Z", hc); break;
    case "bald": s += P("M39 17 Q42 10 50 10 Q58 10 61 17", "none", { stroke: shade(sk, 0.2), "stroke-width": 1.4, opacity: 0.7 }); break;
  }
  if (tier === 4) {
    s += P("M41 41 Q50 54 59 41", "none", { stroke: "#facc15", "stroke-width": 1.4 }) + C(50, 52, 2, "#facc15");
    if (f) s += P("M42 6 L44 1 L47 5 L50 0 L53 5 L56 1 L58 6Z", "#facc15") + C(50, 3.6, 1, "#ef4444");
  } else if (tier === 3 && f) s += P("M42 41 Q50 50 58 41", "none", { stroke: "#e5e7eb", "stroke-width": 1.2 });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140" width="200" height="280">${s}</svg>`;
}

// ============================================================
// PUBLIC API with blob-URL caching (cheap to re-render lists)
// ============================================================
const cache = new Map();
function toURL(key, svgFn) {
  if (cache.has(key)) return cache.get(key);
  let url;
  try {
    const svg = svgFn();
    url = (typeof Blob !== "undefined" && typeof URL !== "undefined" && URL.createObjectURL)
      ? URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
      : "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  } catch (e) { url = ""; }
  cache.set(key, url);
  return url;
}
function hashStr(s) { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; }

function bizSpec(b) {
  if (!b) return null;
  if (BIZ[b.id]) return BIZ[b.id];
  if (b.fromAuctionId && LOT_SCENES[b.fromAuctionId]) return LOT_SCENES[b.fromAuctionId];
  if (b.industry && INDUSTRY_SCENES[b.industry]) return INDUSTRY_SCENES[b.industry];
  return { sky: "day", back: "city", ground: "sidewalk", draw: () => at(160, GY, office({ w: 60, h: 70, body: "#334155" })) };
}

root.BTRArt = {
  businessSVG: (b) => scene(bizSpec(b), hashStr("b" + (b && b.id))),
  businessURL: (b) => toURL("biz:" + (b && (b.fromAuctionId || b.id)), () => scene(bizSpec(b), hashStr("b" + (b && b.id)))),
  hasLotScene: (id) => !!LOT_SCENES[id],
  lotURL: (id) => LOT_SCENES[id] ? toURL("lot:" + id, () => scene(LOT_SCENES[id], hashStr("l" + id))) : "",
  lotSVG: (id) => LOT_SCENES[id] ? scene(LOT_SCENES[id], hashStr("l" + id)) : "",
  hasEstateScene: (id) => !!ESTATE_SCENES[String(id).replace(/^auction_/, "")] || !!LOT_SCENES[String(id).replace(/^auction_/, "")],
  estateURL: (id) => { const k = String(id).replace(/^auction_/, ""); const sp = ESTATE_SCENES[k] || LOT_SCENES[k]; return sp ? toURL("est:" + k, () => scene(sp, hashStr("e" + k))) : ""; },
  estateShowcaseURL: (id) => { const k = String(id).replace(/^auction_/, ""); const sp = ESTATE_SCENES[k] || LOT_SCENES[k]; return sp ? toURL("estT:" + k, () => scene(sp, hashStr("e" + k), 150)) : ""; },
  estateSVG: (id) => { const k = String(id).replace(/^auction_/, ""); const sp = ESTATE_SCENES[k] || LOT_SCENES[k]; return sp ? scene(sp, hashStr("e" + k)) : ""; },
  characterURL: (id, tier) => toURL("chr:" + id + ":" + tier, () => character(id, tier)),
  characterSVG: character,
  characters: Object.entries(CHAR_DEFS).map(([id, d]) => ({ id, name: d.name })),
  tierNames: TIER_NAMES,
  wealthTier,
  _ids: { biz: Object.keys(BIZ), lots: Object.keys(LOT_SCENES), estates: Object.keys(ESTATE_SCENES) },
};
})(typeof window !== "undefined" ? window : globalThis);
