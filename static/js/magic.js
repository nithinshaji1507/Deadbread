/* magic.js: the easter eggs from BreadboardBuddy (same code, same words), so both sites feel the same.
   - Type "lumos" (outside a text box) with the Elder Wand cursor: a light follows the wand, hidden notes show where it
     shines and a glowing golden snitch flies behind the page. "nox" puts it out.
   - Colour spells (expelliarmus / vermillious, avadakedavra, aguamenti, incendio): a beam from the wand tip to the top
     of the page, then the accent colour slowly changes (saved like any accent). "finite" undoes everything.
   - Phones have no cursor: type the word in the "Custom hex" box in Settings instead.
   - Soldering iron cursor: holding the left button makes its tip glow red.
   Needs settings.js (window.DBSettings) for the theme and accent. Nothing is stored apart from the accent. */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const html = document.documentElement;
const currentTheme = () => (window.DBSettings ? window.DBSettings.currentTheme() : "dark");
const currentCursor = () => { const c = localStorage.getItem("cc_cursor"); return c === "wand" || c === "default" ? c : "iron"; };
const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let castWord = () => false;

/* colour maths (same as settings.js) */
const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgbHex = c => "#" + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase();
const mixHex = (a, b, t) => { const p = hexRgb(a), q = hexRgb(b); return rgbHex(p.map((v, i) => v + (q[i] - v) * t)); };
const lum = h => hexRgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const normHex = v => { v = (v || "").trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v.toUpperCase() : null; };

/* a small message at the bottom of the screen */
let toastEl = null, toastTimer = 0;
function showToast(msg) {
  if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "magic-toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

/* accent: the spells save the new colour, then fade the page to it slowly */
function paintAccent(acc) {
  const st = html.style, light = currentTheme() === "light", [r, g, b] = hexRgb(acc);
  st.setProperty("--accent", acc);
  st.setProperty("--accent-hover", mixHex(acc, light ? "#000000" : "#FFFFFF", .14));
  st.setProperty("--accent-bg", `rgba(${r},${g},${b},${light ? .1 : .14})`);
  st.setProperty("--on-accent", contrast(acc, "#000000") >= contrast(acc, "#FFFFFF") ? "#0B0D10" : "#FFFFFF");
  st.setProperty("--neon", acc);
}
let accentFade = 0;
const applyAccent = () => { cancelAnimationFrame(accentFade); window.DBSettings.applyAccent(); };
function fadeAccent(ms) {
  const shown = () => normHex(getComputedStyle(html).getPropertyValue("--accent"));
  const from = shown();
  applyAccent();
  const to = shown();
  if (!from || !to || from === to) return;
  paintAccent(from);
  const t0 = performance.now();
  const step = now => {
    const u = Math.max(0, Math.min(1, (now - t0) / ms));
    if (u >= 1) { applyAccent(); return; }
    paintAccent(mixHex(from, to, u * u * (3 - 2 * u)));
    accentFade = requestAnimationFrame(step);
  };
  accentFade = requestAnimationFrame(step);
}
function setAccent(hex, fadeMs) {
  spell.active = spell.bolt = null;
  if (hex) localStorage.setItem("cc_accent", hex); else localStorage.removeItem("cc_accent");
  if (fadeMs) fadeAccent(fadeMs); else applyAccent();
}
window.addEventListener("deadbread:theme", () => cancelAnimationFrame(accentFade));

/* Easter egg: type "lumos" anywhere (not in a text box, not on the breadboard where letters add parts)
   and a soft wand light follows the pointer. "nox" puts it out. Nothing is saved. */
/* Hidden "invisible ink" notes: drawn on a layer behind the page that is masked to the lumos light,
   so they only show where the wand shines. [left %, top %, rotation°, size px, text]. Edit freely. */
const SECRET_NOTES = [
  [3, 14, -8, 26, "V = I × R"],
  [84, 9, 6, 24, "τ = RC"],
  [6, 46, 5, 22, "f₀ = 1 / (2π√LC)"],
  [80, 40, -5, 22, "(A + B)' = A'·B'"],
  [2, 78, -4, 21, "Σ I in = Σ I out"],
  [72, 74, 7, 21, "Vo = Vz while Iz > 0"],
  [34, 90, -2, 22, "BB ROY of Great Britain had a Very Good Wife"],
  [40, 4, 3, 21, "Psst… you found the hidden lab notes."],
  [56, 58, -6, 20, "Always add the pull-down resistor."],
  [16, 62, 8, 19, "Silicon diode: 0.7 V. Always."],
  [60, 24, 4, 19, "Q = (1/R)·√(L/C)"],
  [24, 30, -7, 19, "Made by Nithin, Sandeep & Mythrayan"],
  [66, 88, 3, 20, "First check: is it even plugged in?"],
  [88, 60, -9, 19, "Type nox to hide these again"],
  [30, 78, 4, 21, "Other words work too: expelliarmus, aguamenti, incendio… and one unforgivable one."],
];
// a little hand-drawn circuit: battery, resistor and LED in a loop
const SECRET_SKETCH = `<svg class="secret-sketch" viewBox="0 0 220 140" style="left:46%;top:36%;transform:rotate(-4deg)">
  <path d="M30 30 H95 l6-10 10 20 10-20 10 20 10-20 6 10 H190 V70 M190 104 V112 H30 V78 M30 62 V30"/>
  <path d="M18 62 H42 M24 78 H36"/>
  <path d="M176 70 H204 L190 92 Z M176 92 H204 M190 92 V104"/>
  <path d="M206 64 l10 -8 M211 72 l10 -8"/>
  <text x="108" y="14">R = 220 Ω</text><text x="4" y="58">9 V</text><text x="150" y="128">LED glows</text>
</svg>`;

/* Colour spells: typed like "lumos". A beam of light leaves the wand tip, climbs to the top of the page, spreads
   along the top edge, and the accent colour slowly changes. "finite" brings the old accent back.
   They need the Elder Wand cursor (phones have no cursor, so there they always work).
   [accent, message, style]. "strike" is a fast crackling bolt, straight along the wand; "curse"
   is a thicker, wilder strike that also flashes and shakes the page a little; "fire" is a stream of flames that
   licks along the top edge; "water" is a flowing jet that sheds drops and splashes. Add a line to add a spell. */
const SPELLS = {
  expelliarmus: ["#FF2D2D", "Expelliarmus!", "strike"],
  vermillious: ["#FF2D2D", "Vermillious!", "strike"],
  avadakedavra: ["#22E052", "Avada Kedavra!", "curse"],
  aguamenti: ["#38BDF8", "Aguamenti! Keep water away from the breadboard.", "water"],
  incendio: ["#FF7A1A", "Incendio! That resistor is getting warm.", "fire"],
};
const BOLT = { charge: .22, hit: .8, release: 1.15, gone: 1.75, end: 2.9 };   // seconds after casting
const STRIKE = { charge: .12, hit: .4, release: 1.05, gone: 1.4, end: 2.6 };
const CURSE = { charge: .3, hit: .5, release: 1.5, gone: 1.85, end: 3.1 };   // gathers longer, hits faster, holds longer
const FLOW = { charge: .2, hit: .75, release: 1.5, gone: 2, end: 3.2 };          // fire and water
const FLAME = ["255,246,214", "255,196,64", "255,112,26", "205,42,16"];         // white-hot, yellow, orange, red
const FLAME_LIGHT = ["255,206,90", "255,150,30", "235,80,20", "110,96,90"];     // on the light theme it ends in smoke
/* soft round blobs, drawn once per colour and stamped many times (much faster than a gradient per flame) */
const blobs = {};
function blob(rgb) {
  if (!blobs[rgb]) {
    const c = blobs[rgb] = document.createElement("canvas"), x = c.getContext("2d");
    c.width = c.height = 64;
    const q = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(.4, `rgba(${rgb},.55)`); q.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = q; x.fillRect(0, 0, 64, 64);
  }
  return blobs[rgb];
}
const canCast = () => !matchMedia("(pointer: fine)").matches || currentCursor() === "wand";
const spell = { active: null, before: null, x: null, y: null, mouse: false, bolt: null, canvas: null };
function castSpell(word) {
  const [hex, msg, style] = SPELLS[word], flow = style === "fire" || style === "water", fierce = style === "curse", strike = fierce || style === "strike";
  if (!spell.active) spell.before = localStorage.getItem("cc_accent");   // "finite" goes back to this
  spell.active = word;
  localStorage.setItem("cc_accent", hex);                                // saved now, shown when the beam lands
  const land = () => { fadeAccent(2400); showToast(msg + " Type finite to undo."); };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { spell.bolt = null; land(); return; }
  const running = !!spell.bolt, o = boltOrigin();
  spell.bolt = { hex, strike, fierce, style: flow ? style : null, parts: [], T: fierce ? CURSE : strike ? STRIKE : flow ? FLOW : BOLT, arcs: [], arcAt: -1, land, landed: false, t0: performance.now(), last: 0, ox: o.x, oy: o.y, embers: [],
    tx: Math.max(innerWidth * .07, Math.min(innerWidth * .93, spell.mouse ? o.x - (strike ? o.y : Math.max(160, o.y * .55)) : innerWidth * (strike ? .62 : .5))) };
  if (!running) requestAnimationFrame(drawBolt);
}
/* a small, fading tremble of the header and the page; the beam, toast and dialogs stay still */
function shakePage() {
  const els = [...document.querySelectorAll("#site-header, main")];
  if (!els.length || !els[0].animate) return;
  const n = 16, px = innerWidth < 640 ? 2.5 : 4;
  const html = document.documentElement;
  html.classList.add("shaking");                                         // no sideways scrollbar while it moves
  const frames = Array.from({ length: n + 1 }, (_, i) => {
    const k = i === n ? 0 : px * (1 - i / n) ** 1.3, side = i % 2 ? 1 : -1;
    return { transform: `translate(${(side * k).toFixed(2)}px, ${((Math.random() * 2 - 1) * k * .8).toFixed(2)}px)` };
  });
  const anims = els.map(el => el.animate(frames, { duration: 800, easing: "linear" }));
  anims[0].onfinish = anims[0].oncancel = () => html.classList.remove("shaking");
}
// with a mouse the beam starts at the cursor's tip; by touch there is no wand, so it rises from the bottom of the screen
function boltOrigin() { return spell.mouse && spell.x !== null ? { x: spell.x, y: spell.y } : { x: innerWidth / 2, y: innerHeight }; }
function drawBolt(now) {
  const b = spell.bolt, W = innerWidth, H = innerHeight;
  if (!b || (now - b.t0 > b.T.end * 1000 && !b.parts.length)) {
    spell.bolt = null;
    if (spell.canvas) { spell.canvas.remove(); spell.canvas = null; }
    return;
  }
  const T = b.T, k = Math.min(devicePixelRatio || 1, 2);
  let c = spell.canvas;
  if (!c) {
    c = spell.canvas = document.createElement("canvas");
    c.className = "spell-beam"; c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
  }
  if (c.width !== Math.round(W * k) || c.height !== Math.round(H * k)) { c.width = Math.round(W * k); c.height = Math.round(H * k); }
  const g = c.getContext("2d"), t = Math.max(0, (now - b.t0) / 1000), dt = Math.min(.04, Math.max(0, t - b.last));
  b.last = t;
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, W, H);
  const light = currentTheme() === "light";
  g.globalCompositeOperation = light || b.style === "water" ? "source-over" : "lighter";   // water is not a light
  const rate = (innerWidth < 640 ? .55 : 1) * dt * 60;                    // particles per frame, fewer on phones
  const rgb = hexRgb(b.hex).join(","), hot = hexRgb(mixHex(b.hex, "#FFFFFF", .86)).join(",");
  const warm = hexRgb(mixHex(b.hex, "#FFE0B8", .5)).join(",");
  const span = (from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)));
  const soft = u => u * u * (3 - 2 * u);
  const orb = (x, y, r, a) => {
    if (a <= 0 || r <= 0) return;
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, `rgba(${hot},${a})`); q.addColorStop(.12, `rgba(${rgb},${a * .75})`);
    q.addColorStop(.4, `rgba(${rgb},${a * .18})`); q.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
  };

  if (t < T.release) { const o = boltOrigin(); b.ox = o.x; b.oy = o.y; }   // the beam stays on the tip while it is held
  const ox = b.ox, oy = b.oy, tx = b.tx;
  // leaves along the wand (up and to the left), then bends up to the top edge
  const reach = oy * .5, cx = b.strike ? (ox + tx) / 2 : spell.mouse ? ox - Math.min(reach, Math.max(0, ox - 10)) * .9 : ox + W * .12, cy = b.strike ? oy / 2 : oy - reach * .9;
  const head = soft(span(T.charge, T.hit)), tail = soft(span(T.release, T.gone));
  const at = (u, strand) => {
    const v = 1 - u, env = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** .7;
    const dx = 2 * v * (cx - ox) + 2 * u * (tx - cx), dy = 2 * v * (cy - oy) + 2 * u * (0 - cy), d = Math.hypot(dx, dy) || 1;
    let off = b.strike ? (Math.sin(u * 31 - t * 47) * 2.2 + Math.sin(u * 73 - t * 83 + 1) * 1.3) * (b.fierce ? 2 : 1)
      : b.style === "water" ? Math.sin(u * 6 - t * 7) * 8 + Math.sin(u * 13 - t * 10 + 1) * 2.5   // a slow, rolling wave
      : Math.sin(u * 9 - t * 11) * 5 + Math.sin(u * 21 - t * 19 + 1) * 2.4;
    if (strand) off += Math.sin(u * 17 - t * 14 + strand * Math.PI) * 11;
    off *= env || 0;
    return [v * v * ox + 2 * v * u * cx + u * u * tx - dy / d * off, v * v * oy + 2 * v * u * cy + dx / d * off, -dy / d, dx / d];
  };
  // a ribbon of light that is thin at both ends
  const ribbon = (pts, w, fill) => {
    const L = [], R = [], n = pts.length - 1;
    pts.forEach(([x, y, nx, ny], i) => {
      const u = i / n, h = w * .5 * Math.min(1, .25 + u * 3) * (b.landed ? 1 : Math.min(1, (1 - u) * 5 + .12));
      L.push([x + nx * h, y + ny * h]); R.push([x - nx * h, y - ny * h]);
    });
    g.beginPath(); L.concat(R.reverse()).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath(); g.fillStyle = fill; g.fill();
  };
  const tangent = (core, i) => {
    const a = core[Math.max(0, i - 1)], c = core[Math.min(70, i + 1)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
    return [(c[0] - a[0]) / d, (c[1] - a[1]) / d];
  };
  const flame = (x, y, vx, vy, big) => b.parts.push({ kind: "flame", x, y, vx, vy, age: 0, life: .3 + Math.random() * .45,
    r0: 3 + Math.random() * 3, r1: (big ? 24 : 13) + Math.random() * 12, seed: Math.random() * 7 });
  const drop = (x, y, vx, vy, r, life) => b.parts.push({ kind: "drop", x, y, vx, vy, age: 0, life, r });
  if (head > tail && b.style) {
    const core = Array.from({ length: 71 }, (_, i) => at(tail + (head - tail) * i / 70, 0)), fade = 1 - tail * .6;
    if (b.style === "fire") {
      // flames pour off the stream along its direction, swell, rise and burn out from white-hot to red
      const puff = (i, big) => {
        const [x, y] = core[i], [ux, uy] = tangent(core, i), v = 40 + Math.random() * 110;
        flame(x + (Math.random() - .5) * 6, y + (Math.random() - .5) * 6, ux * v + (Math.random() - .5) * 70, uy * v + (Math.random() - .5) * 70, big);
      };
      for (let k = Math.random(); k < 16 * rate; k++) puff(Math.floor(Math.random() * 70), false);
      if (!b.landed) for (let k = Math.random(); k < 6 * rate; k++) puff(70 - Math.floor(Math.random() * 4), true);   // the fireball in front
      ribbon(core, 9, `rgba(255,140,40,${(light ? .45 : .3) * fade})`);
      ribbon(core, 3, `rgba(${light ? "255,170,60" : "255,236,190"},${.85 * fade})`);
    } else {
      // a jet of water: see-through body, a shine down one side, streaks running along it, drops falling off it
      ribbon(core, 16, `rgba(${rgb},${(light ? .45 : .34) * fade})`);
      ribbon(core, 7, `rgba(${rgb},${.6 * fade})`);
      ribbon(core.map(([x, y, nx, ny]) => [x + nx * 2.8, y + ny * 2.8, nx, ny]), 1.5, `rgba(255,255,255,${(light ? .7 : .55) * fade})`);
      g.lineCap = "round"; g.lineWidth = 1.6; g.strokeStyle = `rgba(${hot},${.75 * fade})`;
      for (let k = 0; k < 7; k++) {
        const i0 = Math.floor(((t * 1.3 + k / 7) % 1) * 64), o = Math.sin(k * 2.1) * 3;
        g.beginPath();
        for (let i = i0; i <= i0 + 6; i++) { const [x, y, nx, ny] = core[i]; i === i0 ? g.moveTo(x + nx * o, y + ny * o) : g.lineTo(x + nx * o, y + ny * o); }
        g.stroke();
      }
      if (!b.landed) { const [hx, hy] = core[70]; g.fillStyle = `rgba(${rgb},.75)`; g.beginPath(); g.arc(hx, hy, 7, 0, 7); g.fill(); }
      for (let k = Math.random(); k < 1.1 * rate; k++) {
        const i = 8 + Math.floor(Math.random() * 62), [x, y, nx, ny] = core[i], [ux, uy] = tangent(core, i), side = Math.random() * 2 - 1;
        drop(x + nx * side * 6, y + ny * side * 6, ux * (60 + Math.random() * 140) + nx * side * 90, uy * (60 + Math.random() * 140) + ny * side * 90, .9 + Math.random() * 1.3, .45 + Math.random() * .4);   // fine spray
      }
    }
  } else if (head > tail) {
    const line = strand => Array.from({ length: 71 }, (_, i) => at(tail + (head - tail) * i / 70, strand));
    const core = line(0), pulse = .92 + .08 * Math.sin(t * 38), fade = 1 - tail * .6;
    const big = b.fierce ? 1.7 : 1;
    for (let i = 9; i >= 1; i--) ribbon(core, (5 + i * i * .75) * big, `rgba(${rgb},${(light ? .05 : .042) * fade})`);
    if (b.strike) {
      // electricity around the beam: new jagged arcs about 20 times a second, some forking away from it
      if (t - b.arcAt > .05) {
        b.arcAt = t;
        const R = () => Math.random() * 2 - 1;
        b.arcs = Array.from({ length: b.fierce ? 6 : 3 }, () => ({ w: (.8 + Math.random() * .8) * big, off: Array.from({ length: 36 }, () => R() * (6 + Math.random() * 13) * big) }))
          .concat(Array.from({ length: b.fierce ? 12 : 5 }, () => ({ w: .9 * big, from: Math.random(), side: Math.random() < .5 ? -1 : 1, len: (35 + Math.random() * 75) * big, off: Array.from({ length: 7 }, () => R() * 8) })));
      }
      for (const arc of b.arcs) {
        g.beginPath();
        arc.off.forEach((o, i) => {
          const q = i / (arc.off.length - 1);
          let x, y;
          if (arc.from === undefined) {                                     // runs along the beam
            const [px, py, nx, ny] = core[Math.round(q * 70)], e = Math.min(1, Math.min(q, 1 - q) * 8);
            x = px + nx * o * e; y = py + ny * o * e;
          } else {                                                          // forks off, leaning forward
            const [px, py, nx, ny] = core[Math.round(arc.from * 70)], f = q * arc.len, e = q * (1 - q) * 4;
            x = px + (ny * .8 + nx * arc.side * .6) * f + nx * o * e; y = py + (-nx * .8 + ny * arc.side * .6) * f + ny * o * e;
          }
          i ? g.lineTo(x, y) : g.moveTo(x, y);
        });
        g.lineJoin = "round";
        g.strokeStyle = `rgba(${rgb},${.2 * fade})`; g.lineWidth = arc.w * 5; g.stroke();
        g.strokeStyle = `rgba(${light ? rgb : warm},${.85 * fade})`; g.lineWidth = arc.w; g.stroke();
      }
      // pulses of power running up the beam
      if (b.landed) [0, .5].forEach(n => { const [px, py] = core[Math.round(((t * 2.6 + n) % 1) * 70)]; orb(px, py, 38 * big, .5 * fade); });
    } else [1, 2].forEach(n => ribbon(line(n), 1.5, `rgba(${rgb},${.6 * fade})`));
    ribbon(core, (light ? 9 : 5.5) * pulse * big, `rgba(${rgb},${.85 * fade})`);
    ribbon(core, 2.4 * pulse * big, `rgba(${hot},${fade})`);
    const [hx, hy] = core[70];
    if (!b.landed) orb(hx, hy, 70 * big, .95);
    if (t < T.hit + .2 && Math.random() < .7) {
      b.embers.push({ x: hx, y: hy, vx: (Math.random() - .5) * 60, vy: 10 + Math.random() * 50, age: 0, life: .5 + Math.random() * .7, r: .6 + Math.random() * .8 });
    }
  }
  // light gathers at the tip first and dies away when the beam lets go
  orb(ox, oy, (20 + 34 * soft(span(0, T.charge))) * (b.fierce ? 1.6 : 1), .9 * soft(span(0, T.charge)) * (1 - span(T.release, T.release + .3)));

  if (t >= T.hit && !b.landed) { b.landed = true; b.land(); if (b.fierce) shakePage(); }
  if (b.landed && b.style === "fire" && t < T.hit + 1.3) {
    // the fire catches along the top edge and spreads both ways, the flames clinging to it
    const spread = (W * .15 + W * soft(span(T.hit, T.hit + 1.1))) * .5;
    for (let k = Math.random(); k < 12 * rate; k++) {
      const x = tx + (Math.random() * 2 - 1) * spread;
      flame(x, 2 + Math.random() * 4, Math.sign(x - tx) * Math.random() * 80, 20 + Math.random() * 90, Math.random() < .4);
    }
  }
  if (b.landed && b.style === "water") {
    if (!b.splashed) {                                                      // splash: a burst of drops falls back down
      b.splashed = true;
      for (let k = 0; k < (W < 640 ? 18 : 30); k++) drop(tx, 3, (Math.random() * 2 - 1) * 300, 40 + Math.random() * 260, 1 + Math.random() * 2, .7 + Math.random() * .5);
    }
    // the water runs out along the top edge as a wavy sheet, thins out and drips
    const a = 1 - soft(span(T.hit + .6, T.end)), r = 40 + (Math.max(tx, W - tx) + 100) * (1 - (1 - span(T.hit, T.end - .6)) ** 3);
    const depth = x => (3 + 6 * (1 - Math.abs(x - tx) / r)) * a * (1 + .35 * Math.sin(x * .045 - t * 6));
    if (a > 0) {
      g.beginPath(); g.moveTo(tx - r, 0);
      for (let x = tx - r; x <= tx + r; x += 8) g.lineTo(x, depth(x));
      g.lineTo(tx + r, 0); g.closePath();
      g.fillStyle = `rgba(${rgb},${(light ? .5 : .4) * a})`; g.fill();
      g.beginPath();
      for (let x = tx - r; x <= tx + r; x += 8) x === tx - r ? g.moveTo(x, depth(x)) : g.lineTo(x, depth(x));
      g.strokeStyle = `rgba(${light ? rgb : hot},${.7 * a})`; g.lineWidth = 1.2; g.stroke();
      for (let k = Math.random(); k < .35 * rate * a; k++) { const x = tx + (Math.random() * 2 - 1) * r; drop(x, depth(x), 0, 20, 1.2 + Math.random() * 1.4, .9); }
    }
  }
  if (b.landed && b.style !== "water") {
    // the light runs out along the top edge in both directions
    const a = 1 - soft(span(T.hit + .5, T.end)), r = 60 + (Math.max(tx, W - tx) + 200) * (1 - (1 - span(T.hit, T.end - .5)) ** 3);
    const wash = g.createLinearGradient(tx - r, 0, tx + r, 0);
    [[0, 0], [.18, .55], [.5, 1], [.82, .55], [1, 0]].forEach(([q, v]) => wash.addColorStop(q, `rgba(${rgb},${v * a})`));
    g.fillStyle = wash; g.fillRect(tx - r, 0, r * 2, 2.5);
    g.save(); g.translate(tx, 0); g.scale(1, Math.min(.5, 130 / r));          // soft glow hanging below the edge
    const q = g.createRadialGradient(0, 0, 0, 0, 0, r);
    q.addColorStop(0, `rgba(${rgb},${.34 * a})`); q.addColorStop(.5, `rgba(${rgb},${.1 * a})`); q.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = q; g.fillRect(-r, 0, r * 2, r); g.restore();
    if (b.fierce) {                                                         // one soft wash of light over the page, then gone
      g.fillStyle = `rgba(${rgb},${.16 * (1 - soft(span(T.hit, T.hit + .9)))})`; g.fillRect(0, 0, W, H);
    }
    orb(tx, 0, b.fierce ? 220 : 120, .9 * (1 - soft(span(T.hit, T.gone))));
  }
  // flames and drops
  b.parts = b.parts.filter(p => (p.age += dt) < p.life && p.y < H + 20);
  for (const p of b.parts) {
    const q = p.age / p.life;
    if (p.kind === "flame") {
      const drag = Math.exp(-2.6 * dt);
      p.vx *= drag; p.vy = p.vy * drag - 260 * dt;                           // hot air rises
      p.x += p.vx * dt + Math.sin(p.age * 17 + p.seed) * 26 * dt; p.y += p.vy * dt;
      const r = p.r0 + (p.r1 - p.r0) * Math.sqrt(q), col = (light ? FLAME_LIGHT : FLAME)[Math.min(3, Math.floor(q * 4))];
      g.globalAlpha = (1 - q) ** .8 * (light ? .42 : .5) * (.8 + Math.random() * .2);
      g.drawImage(blob(col), p.x - r, p.y - r, r * 2, r * 2);
    } else {
      p.vy += 1100 * dt; p.x += p.vx * dt; p.y += p.vy * dt;                 // falls, stretched along its path
      g.globalAlpha = (1 - q) ** 1.5;
      g.lineCap = "round"; g.lineWidth = p.r * 2; g.strokeStyle = `rgba(${rgb},.8)`;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .012, p.y - p.vy * .012); g.stroke();
      g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(p.x - p.r * .3, p.y - p.r * .3, p.r * .4, 0, 7); g.fill();
    }
  }
  g.globalAlpha = 1;
  b.embers = b.embers.filter(e => (e.age += dt) < e.life);
  for (const e of b.embers) {
    e.x += e.vx * dt; e.y += e.vy * dt;
    g.fillStyle = `rgba(${rgb},${(1 - e.age / e.life) * .8})`;
    g.beginPath(); g.arc(e.x, e.y, e.r, 0, 7); g.fill();
  }
  requestAnimationFrame(drawBolt);
}

function initLumos() {
  let typed = "";
  const light = document.createElement("div");
  light.className = "lumos-light";
  light.setAttribute("aria-hidden", "true");
  document.body.appendChild(light);
  const secret = document.createElement("div");
  secret.className = "secret-ink";
  secret.setAttribute("aria-hidden", "true");
  document.body.prepend(secret);
  const html = document.documentElement;
  const shine = () => { html.style.setProperty("--mx", spell.x + "px"); html.style.setProperty("--my", spell.y + "px"); };
  // always know where the wand tip is, so a spell starts there even if the mouse hasn't moved since
  const track = e => {
    spell.x = e.clientX; spell.y = e.clientY; spell.mouse = e.pointerType === "mouse";
    if (html.classList.contains("lumos")) shine();
  };
  const reveal = () => {
    if (!secret.innerHTML) {
      // handwriting font, loaded only the first time someone finds the easter egg
      const f = document.createElement("link");
      f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap";
      document.head.appendChild(f);
      secret.innerHTML = SECRET_NOTES.map(([x, y, r, s, t]) =>
        `<span style="left:${x}%;top:${y}%;transform:rotate(${r}deg);font-size:${s}px">${escapeHtml(t)}</span>`).join("") + SECRET_SKETCH;
    }
  };
  window.addEventListener("keydown", e => {
    const tag = (e.target.tagName || "").toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!/^[a-z]$/i.test(e.key)) return;
    typed = (typed + e.key.toLowerCase()).slice(-14);
    // a letter that carries on a spell word must not set off DeadBread's one-key shortcuts (R = random fault, H = hint)
    const words = Object.keys(SPELLS).concat(["lumos", "nox", "finite"]);
    if (words.some(w => { for (let n = Math.min(w.length, typed.length); n >= 2; n--) if (w.startsWith(typed.slice(-n))) return true; return false; }))
      e.stopImmediatePropagation();
    if (cast(typed)) typed = "";
  }, true);
  // runs the spell that the text ends with; also used by the colour box in settings, so phones can cast too
  const cast = text => {
    const word = Object.keys(SPELLS).find(w => text.endsWith(w));
    const lit = html.classList.contains("lumos");
    if ((word || (text.endsWith("lumos") && !lit)) && !canCast()) showToast("Only the Elder Wand can do that. Pick it in Settings.");
    else if (word) castSpell(word);
    else if (text.endsWith("lumos") && !lit) {
      reveal();
      if (spell.x !== null) shine();
      html.classList.add("lumos");
      startSnitch();
      showToast(currentTheme() === "light" ? "Lumos! (It was already quite bright in here.) Type nox to put it out." : "Lumos! Type nox to put it out.");
    } else if (text.endsWith("finite") && (spell.active || lit)) {
      if (spell.active) setAccent(spell.before, 1200);
      if (lit) putOut();
      showToast("Finite! Everything is back to normal.");
    } else if (text.endsWith("nox") && lit) {
      putOut();
      showToast("Nox.");
    } else return false;
    return true;
  };
  const putOut = () => html.classList.remove("lumos");
  castWord = cast;
  ["pointermove", "pointerover", "pointerdown"].forEach(t => window.addEventListener(t, track, { passive: true, capture: true }));
}

/* The soldering iron heats up while the left button is held: its tip turns red and glows, then cools down. */
function initIronHeat() {
  const glow = document.createElement("div"), html = document.documentElement, on = { passive: true, capture: true };
  glow.className = "iron-glow"; glow.setAttribute("aria-hidden", "true");
  document.body.appendChild(glow);
  const place = e => { glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; };
  const cool = () => html.classList.remove("iron-hot");
  window.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0 || currentCursor() !== "iron") return;
    if (e.target.closest && e.target.closest("input[type=text], input[type=number], input:not([type]), textarea")) return;   // text cursor there
    place(e); html.classList.add("iron-hot");
  }, on);
  window.addEventListener("pointermove", e => { if (e.pointerType === "mouse") place(e); }, on);
  ["pointerup", "pointercancel", "dragend", "blur"].forEach(t => window.addEventListener(t, cool, on));
}
/* Lumos also brings out a glowing golden snitch. It darts about, hovers and dodges the mouse, and is blended so it
   looks like it flies behind the text (see .snitch). It never blocks a click; click or tap right on it to catch it
   and it flies off for a few seconds. Nox sends it away. */
const SNITCH_WING = "M5 -3 C12 -13 24 -16 38 -13 C34 -11 32 -10 30 -9 C33 -9 34 -8.6 35 -8 C30 -6.6 27 -6 24 -5.6 C26 -5 27 -4.6 28 -4 C20 -1.6 12 -.6 5 0 Z";
const snitch = { el: null, raf: 0, timer: 0, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, hold: 0, dodge: 0, last: 0, leaving: false };
const lumosLit = () => document.documentElement.classList.contains("lumos");
const between = (a, b) => a + Math.random() * (b - a);
function endSnitch() { cancelAnimationFrame(snitch.raf); snitch.raf = 0; if (snitch.el) { snitch.el.remove(); snitch.el = null; } }
function startSnitch() {
  clearTimeout(snitch.timer);
  if (snitch.raf || !lumosLit() || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = snitch.el = document.createElement("div");
  el.className = "snitch"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<svg viewBox="-40 -20 80 40"><defs><radialGradient id="snitchGold" cx=".36" cy=".3" r=".8">
      <stop offset="0" stop-color="#FFF6CF"/><stop offset=".35" stop-color="#F2C14A"/><stop offset="1" stop-color="#8A5A0C"/></radialGradient></defs>
    ${[1, -1].map(m => `<g transform="scale(${m} 1)"><g class="snitch-wing"><path d="${SNITCH_WING}"/><path class="vein" d="M6 -2 C14 -9 24 -12 35 -12.6 M7 -1.6 C15 -6 23 -8 31 -8.2"/></g></g>`).join("")}
    <circle r="6.4" fill="url(#snitchGold)" stroke="#6E470A" stroke-width=".6"/>
    <path d="M-6.2 .6 C-3 2.6 3 2.6 6.2 .6 M-3.4 -5.2 C-1.4 -3 -1.4 -1 -3.6 1.6 M3.4 -5.2 C1.4 -3 1.4 -1 3.6 1.6" fill="none" stroke="#7A4F0B" stroke-width=".7" stroke-linecap="round"/></svg>`;
  document.body.appendChild(el);
  const side = Math.random() < .5 ? -60 : innerWidth + 60;
  Object.assign(snitch, { x: side, y: between(.15, .7) * innerHeight, vx: 0, vy: 0, hold: 0, dodge: 0, leaving: false, last: performance.now() });
  aimSnitch();
  snitch.raf = requestAnimationFrame(flySnitch);
}
/* pick the next spot: usually a short hop, sometimes a long dash; never right next to where it is now */
function aimSnitch(fromX, fromY) {
  const W = innerWidth, H = innerHeight, m = Math.min(50, W * .12);
  const a = fromX === undefined ? Math.random() * Math.PI * 2 : Math.atan2(snitch.y - fromY, snitch.x - fromX) + between(-.7, .7);
  const d = Math.min(W, 900) * (Math.random() < .3 ? between(.5, .9) : between(.15, .4));
  const fold = (v, lo, hi) => Math.max(lo, Math.min(hi, v < lo ? 2 * lo - v : v > hi ? 2 * hi - v : v));   // bounce off the edges
  snitch.tx = fold(snitch.x + Math.cos(a) * d, m, W - m);
  snitch.ty = fold(snitch.y + Math.sin(a) * d * .7, 70, H - 60);
  snitch.hold = 0;
}
function leaveSnitch() { snitch.leaving = true; snitch.tx = snitch.x < innerWidth / 2 ? -160 : innerWidth + 160; snitch.ty = snitch.y - between(40, 200); }
function flySnitch(now) {
  const s = snitch, dt = Math.min(.033, Math.max(0, (now - s.last) / 1000)), t = now / 1000;
  s.last = now;
  if (!s.leaving && !lumosLit()) leaveSnitch();
  const dx = s.tx - s.x, dy = s.ty - s.y;
  if (!s.leaving) {
    if (Math.hypot(dx, dy) < 14) { if (!s.hold) s.hold = now + between(250, 1900); else if (now > s.hold) aimSnitch(); }
    // it notices the mouse, but not instantly, so a quick hand can catch it
    if (spell.mouse && now > s.dodge && Math.hypot(spell.x - s.x, spell.y - s.y) < 75) { s.dodge = now + 1100; aimSnitch(spell.x, spell.y); }
  }
  s.vx += (dx * 16 - s.vx * 6.4) * dt; s.vy += (dy * 16 - s.vy * 6.4) * dt;
  s.x += s.vx * dt; s.y += s.vy * dt;
  if (s.leaving && (s.x < -50 || s.x > innerWidth + 50)) { endSnitch(); if (lumosLit()) s.timer = setTimeout(startSnitch, 4000); return; }
  const bob = Math.sin(t * 5.2) * 3 + Math.sin(t * 8.7) * 1.6, tilt = Math.max(-28, Math.min(28, s.vx * .04));
  s.el.style.transform = `translate(${s.x.toFixed(1)}px, ${(s.y + bob).toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`;
  s.raf = requestAnimationFrame(flySnitch);
}
function initSnitch() {
  window.addEventListener("pointerdown", e => {
    if (!snitch.raf || snitch.leaving || Math.hypot(e.clientX - snitch.x, e.clientY - snitch.y) > (e.pointerType === "mouse" ? 18 : 30)) return;
    snitch.el.classList.add("caught");
    showToast("You caught the snitch! 150 points.");
    leaveSnitch();
  }, { passive: true, capture: true });
}

/* hint under the cursor setting while the Elder Wand is picked; switching away from the wand puts its light out */
function onCursor() {
  const hint = $("wand-hint");
  if (hint) hint.textContent = currentCursor() !== "wand" ? "" : matchMedia("(pointer: fine)").matches
    ? "The wand is listening. Close this and try typing \u201clumos\u201d."
    : "The wand is listening. Try \u201clumos\u201d in the Custom hex box above.";
  if (!canCast()) html.classList.remove("lumos");
}

function init() {
  initLumos();
  initIronHeat();
  initSnitch();
  document.querySelectorAll("[data-cursor-pick]").forEach(b => b.addEventListener("click", () => setTimeout(onCursor, 0)));
  onCursor();
  // the colour box also takes spell words (that is how phones cast)
  const form = $("set-hex-form");
  if (form) form.addEventListener("submit", e => {
    const word = $("set-hex").value.replace(/\s+/g, "").toLowerCase();
    if (!/^[a-z]+$/.test(word) || !castWord(word)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    $("set-hex").value = ""; $("set-err").textContent = ""; $("set-hex").blur();
    $("settings-close").click();
  }, true);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
