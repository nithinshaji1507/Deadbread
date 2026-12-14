/*
 * DeadBread analog labs. Each model returns node voltages for a given fault:
 * a number = DC volts, a function f(t) = waveform over one period (t in [0,1)).
 * `expect` holds hand-computed textbook values used by tests/check.html.
 */
(function () {
  'use strict';
  const { analogLab } = window.DB.kit;
  const VD = 0.7;                    // silicon diode drop
  const TAU = 2 * Math.PI;
  const sin = (t) => Math.sin(TAU * t);
  const is = (f, comp, mode) => !!f && f.comp === comp && (!mode || f.mode === mode);

  // ===========================================================================
  // OHM'S LAW — 3-resistor voltage divider ladder
  // ===========================================================================
  analogLab({
    id: 'a-divider', category: "Ohm's Law", code: "LAB 01 // OHM'S LAW",
    shortName: 'Voltage Divider', title: "Ohm's Law: 3-Resistor Voltage Divider",
    spec: 'V1 = +12 V | R1 = R2 = R3 = 1 kΩ | I = 4 mA | TP2 = +8 V, TP3 = +4 V',
    components: [
      { id: 'V1', name: 'V1 (+12 V DC supply)' }, { id: 'R1', name: 'R1 (1 kΩ)' },
      { id: 'R2', name: 'R2 (1 kΩ)' }, { id: 'R3', name: 'R3 (1 kΩ)' }
    ],
    probes: [
      { id: 'TP1', node: 'top', label: 'TP1 (V1 + rail)', x: 250, y: 70 },
      { id: 'TP2', node: 'n2', label: 'TP2 (R1–R2 node)', x: 470, y: 165 },
      { id: 'TP3', node: 'n3', label: 'TP3 (R2–R3 node)', x: 470, y: 255 }
    ],
    model(f) {
      const R = { R1: 1000, R2: 1000, R3: 1000 };
      if (is(f, 'R1', 'drifted')) R.R1 = 2200;
      const open = ['R1', 'R2', 'R3'].find((r) => is(f, r, 'open'));
      ['R1', 'R2', 'R3'].forEach((r) => { if (is(f, r, 'short')) R[r] = 0; });
      const V = 12;
      if (open === 'R1') return { top: V, n2: 0, n3: 0 };
      if (open === 'R2') return { top: V, n2: V, n3: 0 };
      if (open === 'R3') return { top: V, n2: V, n3: V };
      const I = V / (R.R1 + R.R2 + R.R3);
      return { top: V, n2: V - I * R.R1, n3: I * R.R3 };
    },
    expect: { TP1: { mean: 12 }, TP2: { mean: 8 }, TP3: { mean: 4 } },
    faults: [
      { comp: 'R2', mode: 'open', explanation: 'R2 has failed OPEN. No current flows, so R1 drops nothing (TP2 sits at the full +12 V) and R3 drops nothing (TP3 = 0 V). The whole supply appears across the broken R2.' },
      { comp: 'R3', mode: 'short', explanation: 'R3 is SHORTED, so TP3 is tied to ground. Only R1 + R2 = 2 kΩ remain: I = 6 mA, and TP2 = 12 − 6 mA × 1 kΩ = +6 V.' },
      { comp: 'R1', mode: 'drifted', explanation: 'R1 has DRIFTED from 1 kΩ to 2.2 kΩ. I = 12 / 4.2 kΩ = 2.86 mA, so TP2 = 12 − 6.29 = +5.71 V and TP3 = +2.86 V. All nodes are low, but in proportion.' },
      { comp: 'R1', mode: 'open', explanation: 'R1 is OPEN at the top of the chain: no current flows and both TP2 and TP3 fall to 0 V, while TP1 still shows +12 V.' }
    ],
    render({ S }) {
      return S.dc('V1', 110, 200, 'V1|+12 V') +
        S.wire([[110, 176], [110, 70], [420, 70], [420, 90]], S.COL.pwr) +
        S.res('R1', [420, 90], [420, 150], 'R1|1 kΩ', { side: 'left' }) +
        S.wire([[420, 150], [420, 180]]) + S.wire([[420, 165], [470, 165]]) + S.dot(420, 165) +
        S.res('R2', [420, 180], [420, 240], 'R2|1 kΩ', { side: 'left' }) +
        S.wire([[420, 240], [420, 270]]) + S.wire([[420, 255], [470, 255]]) + S.dot(420, 255) +
        S.res('R3', [420, 270], [420, 330], 'R3|1 kΩ', { side: 'left' }) +
        S.wire([[420, 330], [420, 345], [110, 345], [110, 224]], S.COL.gnd) + S.gnd(265, 345);
    }
  });

  // ===========================================================================
  // WHEATSTONE BRIDGE — balanced
  // ===========================================================================
  analogLab({
    id: 'a-bridge', category: 'Wheatstone Bridge', code: 'LAB 02 // WHEATSTONE BRIDGE',
    shortName: 'Wheatstone Bridge', title: 'Balanced Wheatstone Bridge',
    spec: 'V1 = +10 V | R1 = R2 = R3 = R4 = 1 kΩ | Balance: V_A = V_B = +5 V, galvanometer reads 0',
    components: [
      { id: 'V1', name: 'V1 (+10 V DC supply)' }, { id: 'R1', name: 'R1 (1 kΩ, top-left arm)' },
      { id: 'R2', name: 'R2 (1 kΩ, top-right arm)' }, { id: 'R3', name: 'R3 (1 kΩ, bottom-left arm)' },
      { id: 'R4', name: 'R4 (1 kΩ, bottom-right arm)' }, { id: 'G1', name: 'G1 (null galvanometer)' }
    ],
    probes: [
      { id: 'TP1', node: 'top', label: 'TP1 (Bridge top, +V)', x: 430, y: 60 },
      { id: 'TP2', node: 'A', label: 'TP2 (Node A, left)', x: 300, y: 200 },
      { id: 'TP3', node: 'B', label: 'TP3 (Node B, right)', x: 560, y: 200 }
    ],
    model(f) {
      const R = { R1: 1000, R2: 1000, R3: 1000, R4: 1000 };
      if (is(f, 'R3', 'drifted')) R.R3 = 1500;
      Object.keys(R).forEach((r) => { if (is(f, r, 'short')) R[r] = 0; if (is(f, r, 'open')) R[r] = Infinity; });
      const V = 10;
      const div = (top, bot) => (top === Infinity ? 0 : bot === Infinity ? V : V * bot / (top + bot));
      return { top: V, A: div(R.R1, R.R3), B: div(R.R2, R.R4) };
    },
    expect: { TP2: { mean: 5 }, TP3: { mean: 5 } },
    faults: [
      { comp: 'R4', mode: 'open', explanation: 'R4 is OPEN, so no current flows down the right arm and node B rises to the full +10 V. The left arm is still a 1:1 divider (A = +5 V), so the galvanometer sees 5 V of imbalance.' },
      { comp: 'R3', mode: 'drifted', explanation: 'R3 has DRIFTED to 1.5 kΩ. The left arm becomes 10 × 1.5 / 2.5 = +6 V while B stays at +5 V. The bridge is off balance by 1 V.' },
      { comp: 'R1', mode: 'short', explanation: 'R1 is SHORTED, so node A is tied straight to the +10 V top. The right arm is unaffected (B = +5 V).' },
      { comp: 'R2', mode: 'open', explanation: 'R2 is OPEN, so the right arm carries no current and R4 pulls node B down to 0 V.' }
    ],
    render({ S }) {
      return S.dc('V1', 100, 200, 'V1|+10 V') +
        S.wire([[100, 176], [100, 60], [430, 60]], S.COL.pwr) + S.dot(430, 60) +
        S.wire([[430, 60], [300, 60], [300, 90]]) + S.wire([[430, 60], [560, 60], [560, 90]]) +
        S.res('R1', [300, 90], [300, 170], 'R1|1 kΩ', { side: 'left' }) +
        S.res('R2', [560, 90], [560, 170], 'R2|1 kΩ') +
        S.wire([[300, 170], [300, 230]]) + S.wire([[560, 170], [560, 230]]) +
        S.res('R3', [300, 230], [300, 310], 'R3|1 kΩ', { side: 'left' }) +
        S.res('R4', [560, 230], [560, 310], 'R4|1 kΩ') +
        S.wire([[300, 310], [300, 340], [560, 340], [560, 310]], S.COL.gnd) +
        S.wire([[300, 340], [100, 340], [100, 224]], S.COL.gnd) + S.gnd(430, 340) +
        S.dot(300, 200) + S.dot(560, 200) + S.wire([[300, 200], [400, 200]]) + S.wire([[460, 200], [560, 200]]) +
        S.group('G1', [395, 170, 70, 60],
          `<circle cx="430" cy="200" r="24" fill="${S.COL.body}" stroke="${S.COL.sub}" stroke-width="2"/>` +
          S.txt(430, 206, 'G', { fill: S.COL.lbl, size: 16, bold: true }) +
          S.line(414, 214, 446, 186, S.COL.part, 1.6) +
          S.txt(430, 245, 'G1', { cls: 'comp-label', fill: S.COL.lbl, size: 12 })) +
        S.wire([[400, 200], [406, 200]]) + S.wire([[454, 200], [460, 200]]);
    }
  });

  // ===========================================================================
  // CLIPPERS (13 circuits) — Vm = 10 V, 1 kHz, VB = 3 V, R = 1 kΩ
  // ===========================================================================
  const VM = 10; const VB = 3;
  const vi = (t) => VM * sin(t);

  // d = +1: diode conducts when its anode side is higher.
  // Series: output across RL.  d=+1 -> negative clipper (passes +), d=-1 -> positive clipper (passes −)
  function seriesClipper({ id, n, name, d, bias, expect }) {
    const biased = bias !== 0;
    const comps = [
      { id: 'VS', name: 'VS (10 Vp, 1 kHz sine)' }, { id: 'D1', name: 'D1 (1N4007 silicon diode)' },
      { id: 'RL', name: 'RL (1 kΩ load)' }
    ];
    if (biased) comps.splice(2, 0, { id: 'VB', name: `VB (${Math.abs(bias)} V bias battery)` });
    const probes = [
      { id: 'TP1', node: 'vi', label: 'TP1 (Input Vi)', x: 160, y: 110 },
      { id: 'TP2', node: 'vo', label: 'TP2 (Output Vo)', x: 600, y: 110 }
    ];
    if (biased) probes.push({ id: 'TP3', node: 'mid', label: 'TP3 (D1–VB junction)', x: 315, y: 110 });

    const faults = biased ? [
      { comp: 'VB', mode: 'reversed', explanation: `The bias battery VB is inserted REVERSED, so the threshold moves from ${(bias > 0 ? '+' : '−')}${VB} V to the opposite side and the output clips at the wrong level.` },
      { comp: 'D1', mode: 'reversed', explanation: 'D1 is REVERSED: the circuit now passes the opposite half-cycle, so the output appears on the wrong side of 0 V.' },
      { comp: 'VB', mode: 'drifted', explanation: 'VB is a weak, run-down cell (1.5 V instead of 3 V): the clipping level has moved toward 0 V.' },
      { comp: 'D1', mode: 'open', explanation: 'D1 is OPEN, so no current reaches RL and Vo stays at 0 V for the whole cycle. TP3 shows only the battery voltage.' }
    ] : [
      { comp: 'D1', mode: 'open', explanation: 'D1 is OPEN, so no current can flow through RL and the output is a flat 0 V.' },
      { comp: 'D1', mode: 'short', explanation: 'D1 is SHORTED, so the whole input sine reaches RL unclipped (Vo = Vi).' },
      { comp: 'D1', mode: 'reversed', explanation: 'D1 is REVERSED, so the circuit passes the opposite half-cycle and the output appears on the wrong side of 0 V.' }
    ];

    analogLab({
      id, category: 'Clippers', code: `CLIPPER ${String(n).padStart(2, '0')} // SERIES`,
      shortName: name.replace('Series ', 'S. ').replace(' Clipper', ''), title: `Series ${name.replace('Series ', '')}`,
      spec: `Vi = ${VM} Vp sine, 1 kHz | Vd = 0.7 V | RL = 1 kΩ${biased ? ` | VB = ${bias > 0 ? '+' : '−'}${VB} V` : ''} | Output measured across RL`,
      freq: 1000, components: comps, probes, expect, faults,
      model(f) {
        let dd = d; let b = bias;
        if (is(f, 'D1', 'reversed')) dd = -dd;
        if (is(f, 'VB', 'reversed')) b = -b;
        if (is(f, 'VB', 'drifted')) b /= 2;
        let vo;
        if (is(f, 'D1', 'open')) vo = () => 0;
        else if (is(f, 'D1', 'short')) vo = (t) => vi(t) - b;
        else if (dd > 0) vo = (t) => Math.max(0, vi(t) - VD - b);
        else vo = (t) => Math.min(0, vi(t) + VD - b);
        return { vi, vo, mid: (t) => vo(t) + b };
      },
      render({ S, fault }) {
        const an = d > 0 ? [200, 110] : [290, 110]; const ca = d > 0 ? [290, 110] : [200, 110];
        let s = S.ac('VS', 100, 210, `VS|${VM} Vp`) + S.wire([[100, 186], [100, 110], [200, 110]]) +
          S.diode('D1', an, ca, 'D1|1N4007');
        if (biased) {
          const plusMid = bias > 0;
          s += S.wire([[290, 110], [345, 110]]) +
            S.bat('VB', plusMid ? [345, 110] : [405, 110], plusMid ? [405, 110] : [345, 110], `VB|${VB} V`) +
            S.wire([[405, 110], [520, 110]]);
        } else s += S.wire([[290, 110], [520, 110]]);
        void fault;
        return s + S.dot(520, 110) + S.wire([[520, 110], [660, 110]]) +
          S.res('RL', [520, 160], [520, 280], 'RL|1 kΩ') + S.wire([[520, 110], [520, 160]]) + S.wire([[520, 280], [520, 320]], S.COL.gnd) +
          S.wire([[100, 234], [100, 320], [660, 320]], S.COL.gnd) + S.gnd(330, 320) +
          `<circle cx="664" cy="110" r="4" fill="none" stroke="#e2e8f0" stroke-width="2"/><circle cx="664" cy="320" r="4" fill="none" stroke="#e2e8f0" stroke-width="2"/>` +
          S.txt(690, 220, 'Vo', { fill: S.COL.lbl, size: 13, bold: true });
      }
    });
  }

  // Shunt: series R, diode (+battery) to ground, output across the branch.
  // branch d=+1 (anode at Vo): Vo ≤ VB+0.7 (positive clipper); d=-1: Vo ≥ VB−0.7 (negative clipper)
  function shuntVo(branches, f) {
    let lo = -Infinity; let hi = Infinity; let tie = null;
    branches.forEach((b) => {
      let d = b.d; let v = b.vb;
      if (is(f, b.D, 'open')) return;
      if (is(f, b.D, 'reversed')) d = -d;
      if (is(f, b.B, 'reversed')) v = -v;
      if (is(f, b.B, 'drifted')) v /= 2;
      if (is(f, b.D, 'short')) { tie = v; return; }
      if (d > 0) hi = Math.min(hi, v + VD); else lo = Math.max(lo, v - VD);
    });
    if (tie !== null) return () => tie;
    if (lo > hi) return () => (lo + hi) / 2;
    return (t) => Math.min(hi, Math.max(lo, vi(t)));
  }
  const term = (S, x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#e2e8f0" stroke-width="2"/>`;

  function shuntBranch(S, x, D, B, d, vb, stubX) {
    const an = d > 0 ? [x, 140] : [x, 200]; const ca = d > 0 ? [x, 200] : [x, 140];
    let s = S.dot(x, 110) + S.wire([[x, 110], [x, 140]]) + S.diode(D, an, ca, `${D}|1N4007`);
    if (B) {
      const plusTop = vb > 0;
      s += S.wire([[x, 200], [x, 232]]) + S.dot(x, 216) + S.wire([[x, 216], [stubX, 216]]) +
        S.bat(B, plusTop ? [x, 232] : [x, 282], plusTop ? [x, 282] : [x, 232], `${B}|${Math.abs(vb)} V`) +
        S.wire([[x, 282], [x, 320]], S.COL.gnd);
    } else s += S.wire([[x, 200], [x, 320]], S.COL.gnd);
    return s;
  }

  function shuntClipper({ id, n, name, d, bias, expect }) {
    const biased = bias !== 0;
    const comps = [
      { id: 'VS', name: 'VS (10 Vp, 1 kHz sine)' }, { id: 'R1', name: 'R1 (1 kΩ series resistor)' },
      { id: 'D1', name: 'D1 (1N4007 silicon diode)' }
    ];
    if (biased) comps.push({ id: 'VB', name: `VB (${Math.abs(bias)} V bias battery)` });
    const probes = [
      { id: 'TP1', node: 'vi', label: 'TP1 (Input Vi)', x: 140, y: 110 },
      { id: 'TP2', node: 'vo', label: 'TP2 (Output Vo)', x: 580, y: 110 }
    ];
    if (biased) probes.push({ id: 'TP3', node: 'vb', label: 'TP3 (D1–VB junction)', x: 470, y: 216 });
    const branches = [{ d, vb: bias, D: 'D1', B: biased ? 'VB' : null }];
    const faults = biased ? [
      { comp: 'VB', mode: 'reversed', explanation: 'VB is REVERSED, so the clipping level jumps to the opposite side of 0 V.' },
      { comp: 'D1', mode: 'open', explanation: 'D1 is OPEN, so the clipping branch never conducts and the full input sine appears at Vo. TP3 still shows the battery voltage.' },
      { comp: 'D1', mode: 'reversed', explanation: 'D1 is REVERSED, so the branch now clips the opposite half of the waveform.' },
      { comp: 'VB', mode: 'drifted', explanation: 'VB has run down to 1.5 V, so the clipping level has moved toward 0 V by 1.5 V.' }
    ] : [
      { comp: 'D1', mode: 'reversed', explanation: 'D1 is REVERSED, so it clips the opposite half-cycle: the wrong half of the waveform is flattened at 0.7 V.' },
      { comp: 'D1', mode: 'open', explanation: 'D1 is OPEN, so nothing clips and Vo is the full 20 Vp-p input sine.' },
      { comp: 'D1', mode: 'short', explanation: 'D1 is SHORTED, so Vo is tied to ground (0 V) and R1 drops the entire input.' }
    ];
    analogLab({
      id, category: 'Clippers', code: `CLIPPER ${String(n).padStart(2, '0')} // SHUNT`,
      shortName: name.replace('Shunt ', 'Sh. ').replace(' Clipper', ''), title: name,
      spec: `Vi = ${VM} Vp sine, 1 kHz | R1 = 1 kΩ | Vd = 0.7 V${biased ? ` | VB = ${bias > 0 ? '+' : '−'}${VB} V` : ''} | Output across D1${biased ? ' + VB' : ''}`,
      freq: 1000, components: comps, probes, expect, faults,
      model(f) {
        let b = bias; if (is(f, 'VB', 'reversed')) b = -b; if (is(f, 'VB', 'drifted')) b /= 2;
        return { vi, vo: shuntVo(branches, f), vb: b };
      },
      render({ S }) {
        return S.ac('VS', 100, 210, `VS|${VM} Vp`) + S.wire([[100, 186], [100, 110], [170, 110]]) +
          S.res('R1', [170, 110], [290, 110], 'R1|1 kΩ') + S.wire([[290, 110], [660, 110]]) +
          shuntBranch(S, 400, 'D1', biased ? 'VB' : null, d, bias, 470) +
          S.wire([[100, 234], [100, 320], [660, 320]], S.COL.gnd) + S.gnd(250, 320) +
          term(S, 664, 110) + term(S, 664, 320) + S.txt(690, 220, 'Vo', { fill: S.COL.lbl, size: 13, bold: true });
      }
    });
  }

  [
    { id: 'clip-1', n: 1, name: 'Series Positive Clipper', d: -1, bias: 0, expect: { TP2: { max: 0, min: -9.3 } } },
    { id: 'clip-2', n: 2, name: 'Series Negative Clipper', d: +1, bias: 0, expect: { TP2: { max: 9.3, min: 0 } } },
    { id: 'clip-3', n: 3, name: 'Series Positive Clipper (+VB)', d: -1, bias: +VB, expect: { TP2: { max: 0, min: -12.3 }, TP3: { max: 3, min: -9.3 } } },
    { id: 'clip-4', n: 4, name: 'Series Positive Clipper (−VB)', d: -1, bias: -VB, expect: { TP2: { max: 0, min: -6.3 } } },
    { id: 'clip-5', n: 5, name: 'Series Negative Clipper (+VB)', d: +1, bias: +VB, expect: { TP2: { max: 6.3, min: 0 } } },
    { id: 'clip-6', n: 6, name: 'Series Negative Clipper (−VB)', d: +1, bias: -VB, expect: { TP2: { max: 12.3, min: 0 } } }
  ].forEach(seriesClipper);

  [
    { id: 'clip-7', n: 7, name: 'Shunt Positive Clipper', d: +1, bias: 0, expect: { TP2: { max: 0.7, min: -10 } } },
    { id: 'clip-8', n: 8, name: 'Shunt Negative Clipper', d: -1, bias: 0, expect: { TP2: { max: 10, min: -0.7 } } },
    { id: 'clip-9', n: 9, name: 'Shunt Positive Clipper (+VB)', d: +1, bias: +VB, expect: { TP2: { max: 3.7, min: -10 }, TP3: { mean: 3 } } },
    { id: 'clip-10', n: 10, name: 'Shunt Positive Clipper (−VB)', d: +1, bias: -VB, expect: { TP2: { max: -2.3, min: -10 } } },
    { id: 'clip-11', n: 11, name: 'Shunt Negative Clipper (+VB)', d: -1, bias: +VB, expect: { TP2: { max: 10, min: 2.3 } } },
    { id: 'clip-12', n: 12, name: 'Shunt Negative Clipper (−VB)', d: -1, bias: -VB, expect: { TP2: { max: 10, min: -3.7 } } }
  ].forEach(shuntClipper);

  // Dual (combination) clipper: D1 + V1 (+4 V) clips top, D2 + V2 (−4 V) clips bottom
  (function dualClipper() {
    const V1 = 4; const V2 = -4;
    const branches = [{ d: +1, vb: V1, D: 'D1', B: 'V1' }, { d: -1, vb: V2, D: 'D2', B: 'V2' }];
    analogLab({
      id: 'clip-13', category: 'Clippers', code: 'CLIPPER 13 // DUAL',
      shortName: 'Dual Clipper', title: 'Dual (Combination) Clipper',
      spec: 'Vi = 10 Vp sine, 1 kHz | R1 = 1 kΩ | V1 = V2 = 4 V | Vo limited to ±4.7 V',
      freq: 1000,
      components: [
        { id: 'VS', name: 'VS (10 Vp, 1 kHz sine)' }, { id: 'R1', name: 'R1 (1 kΩ series resistor)' },
        { id: 'D1', name: 'D1 (positive-limit diode)' }, { id: 'V1', name: 'V1 (+4 V bias battery)' },
        { id: 'D2', name: 'D2 (negative-limit diode)' }, { id: 'V2', name: 'V2 (4 V bias battery, −)' }
      ],
      probes: [
        { id: 'TP1', node: 'vi', label: 'TP1 (Input Vi)', x: 140, y: 110 },
        { id: 'TP2', node: 'vo', label: 'TP2 (Output Vo)', x: 640, y: 110 },
        { id: 'TP3', node: 'v1', label: 'TP3 (D1–V1 junction)', x: 430, y: 216 },
        { id: 'TP4', node: 'v2', label: 'TP4 (D2–V2 junction)', x: 590, y: 216 }
      ],
      expect: { TP2: { max: 4.7, min: -4.7 }, TP3: { mean: 4 }, TP4: { mean: -4 } },
      faults: [
        { comp: 'D2', mode: 'open', explanation: 'D2 is OPEN, so the negative limiter never conducts. The top is still clipped at +4.7 V but the bottom swings the full −10 V.' },
        { comp: 'V1', mode: 'reversed', explanation: 'V1 is REVERSED (−4 V), so D1 now clips at −3.3 V. Together with D2 the output is squeezed into a narrow band near −4 V.' },
        { comp: 'D1', mode: 'short', explanation: 'D1 is SHORTED, so Vo is tied directly to V1 and reads a flat +4 V.' },
        { comp: 'V2', mode: 'drifted', explanation: 'V2 has run down to 2 V, so the negative limit moves from −4.7 V to −2.7 V.' }
      ],
      model(f) {
        const bv = (b) => { let v = b.vb; if (is(f, b.B, 'reversed')) v = -v; if (is(f, b.B, 'drifted')) v /= 2; return v; };
        return { vi, vo: shuntVo(branches, f), v1: bv(branches[0]), v2: bv(branches[1]) };
      },
      render({ S }) {
        return S.ac('VS', 100, 210, 'VS|10 Vp') + S.wire([[100, 186], [100, 110], [170, 110]]) +
          S.res('R1', [170, 110], [290, 110], 'R1|1 kΩ') + S.wire([[290, 110], [700, 110]]) +
          shuntBranch(S, 380, 'D1', 'V1', +1, V1, 430) + shuntBranch(S, 540, 'D2', 'V2', -1, V2, 590) +
          S.wire([[100, 234], [100, 320], [700, 320]], S.COL.gnd) + S.gnd(250, 320) +
          term(S, 704, 110) + term(S, 704, 320) + S.txt(730, 220, 'Vo', { fill: S.COL.lbl, size: 13, bold: true });
      }
    });
  })();

  // ===========================================================================
  // CLAMPERS (6 circuits) — Vm = 10 V, 1 kHz, VB = 3 V
  // positive clamper: diode cathode at Vo (d=-1) -> min(Vo) = VB − 0.7
  // negative clamper: diode anode at Vo (d=+1)   -> max(Vo) = VB + 0.7
  // ===========================================================================
  function clamper({ id, n, name, d, bias, expect }) {
    const biased = bias !== 0;
    const comps = [
      { id: 'VS', name: 'VS (10 Vp, 1 kHz sine)' }, { id: 'C1', name: 'C1 (10 µF coupling capacitor)' },
      { id: 'D1', name: 'D1 (1N4007 clamping diode)' }
    ];
    if (biased) comps.push({ id: 'VB', name: `VB (${Math.abs(bias)} V bias battery)` });
    const probes = [
      { id: 'TP1', node: 'vi', label: 'TP1 (Input Vi)', x: 140, y: 110 },
      { id: 'TP2', node: 'vo', label: 'TP2 (Output Vo)', x: 580, y: 110 }
    ];
    if (biased) probes.push({ id: 'TP3', node: 'vb', label: 'TP3 (D1–VB junction)', x: 470, y: 216 });
    const faults = biased ? [
      { comp: 'D1', mode: 'reversed', explanation: 'D1 is REVERSED, so the circuit clamps the opposite way and the waveform is shifted in the wrong direction.' },
      { comp: 'VB', mode: 'reversed', explanation: 'VB is REVERSED, so the clamp reference flips sign and the whole waveform sits 2 × VB = 6 V away from where it should.' },
      { comp: 'C1', mode: 'drifted', explanation: 'C1 has lost most of its capacitance, so it discharges between cycles and only partly restores the DC level. The shift is about half what it should be.' },
      { comp: 'D1', mode: 'open', explanation: 'D1 is OPEN, so there is no clamping action: the output is the plain input sine centred on 0 V.' }
    ] : [
      { comp: 'D1', mode: 'open', explanation: 'D1 is OPEN, so C1 never charges and the output is the plain input sine centred on 0 V. There is no DC shift.' },
      { comp: 'D1', mode: 'reversed', explanation: 'D1 is REVERSED, so the circuit clamps in the wrong direction and the waveform shifts the opposite way.' },
      { comp: 'C1', mode: 'open', explanation: 'C1 is OPEN, so no signal reaches the output and Vo is a flat 0 V.' }
    ];
    analogLab({
      id, category: 'Clampers', code: `CLAMPER ${String(n).padStart(2, '0')}`,
      shortName: name.replace(' Clamper', ' Clamp'), title: name,
      spec: `Vi = ${VM} Vp sine, 1 kHz | C1 = 10 µF | Vd = 0.7 V${biased ? ` | VB = ${bias > 0 ? '+' : '−'}${VB} V` : ''} | Output across D1${biased ? ' + VB' : ''}`,
      freq: 1000, components: comps, probes, expect, faults,
      model(f) {
        let dd = d; let b = bias;
        if (is(f, 'D1', 'reversed')) dd = -dd;
        if (is(f, 'VB', 'reversed')) b = -b;
        if (is(f, 'VB', 'drifted')) b /= 2;
        const shift = dd < 0 ? VM + (b - VD) : -VM + (b + VD);
        let vo;
        if (is(f, 'C1', 'open')) vo = () => b;
        else if (is(f, 'D1', 'open')) vo = vi;
        else if (is(f, 'C1', 'drifted')) vo = (t) => vi(t) + shift * 0.5;
        else vo = (t) => vi(t) + shift;
        return { vi, vo, vb: b };
      },
      render({ S }) {
        return S.ac('VS', 100, 210, `VS|${VM} Vp`) + S.wire([[100, 186], [100, 110], [180, 110]]) +
          S.cap('C1', [180, 110], [290, 110], 'C1|10 µF', { polar: true }) + S.wire([[290, 110], [660, 110]]) +
          shuntBranch(S, 400, 'D1', biased ? 'VB' : null, d, bias, 470) +
          S.wire([[100, 234], [100, 320], [660, 320]], S.COL.gnd) + S.gnd(250, 320) +
          term(S, 664, 110) + term(S, 664, 320) + S.txt(690, 220, 'Vo', { fill: S.COL.lbl, size: 13, bold: true });
      }
    });
  }
  [
    { id: 'clamp-1', n: 1, name: 'Positive Clamper', d: -1, bias: 0, expect: { TP2: { min: -0.7, max: 19.3 } } },
    { id: 'clamp-2', n: 2, name: 'Negative Clamper', d: +1, bias: 0, expect: { TP2: { min: -19.3, max: 0.7 } } },
    { id: 'clamp-3', n: 3, name: 'Positive Clamper (+VB)', d: -1, bias: +VB, expect: { TP2: { min: 2.3, max: 22.3 } } },
    { id: 'clamp-4', n: 4, name: 'Positive Clamper (−VB)', d: -1, bias: -VB, expect: { TP2: { min: -3.7, max: 16.3 } } },
    { id: 'clamp-5', n: 5, name: 'Negative Clamper (+VB)', d: +1, bias: +VB, expect: { TP2: { min: -16.3, max: 3.7 } } },
    { id: 'clamp-6', n: 6, name: 'Negative Clamper (−VB)', d: +1, bias: -VB, expect: { TP2: { min: -22.3, max: -2.3 } } }
  ].forEach(clamper);

  // ===========================================================================
  // VOLTAGE MULTIPLIERS — Greinacher ladder, Vm = 10 V, 50 Hz
  // N1 = Vi + Vc1 (clamped), N2 = 2(Vm−Vd), N3 = N1 + Vc3, N4 = 4(Vm−Vd)
  // ===========================================================================
  // Reservoir-capacitor ripple: slow linear discharge into the load, then a fast
  // recharge that ends at tp (the moment the charging diode conducts hardest).
  // Peak = hi, trough = hi − r.
  function ripple(hi, r, tp) {
    const w = 0.16;
    return (t) => {
      const u = (((t - tp) % 1) + 1) % 1;
      if (u < 1 - w) return hi - r * u / (1 - w);
      return hi - r + r * (1 - Math.cos(Math.PI * (u - (1 - w)) / w)) / 2;
    };
  }
  function ladder(f, stages) {
    const vs = (t) => VM * sin(t);
    let N1; let vc1;
    if (is(f, 'C1', 'short')) { N1 = (t) => Math.max(vs(t), -VD); vc1 = 0; }
    else if (is(f, 'D1', 'short')) { N1 = () => 0; vc1 = 0; }
    else { vc1 = VM - VD; N1 = (t) => vs(t) + vc1; }
    const maxN1 = is(f, 'D1', 'short') ? 0 : VM + vc1;
    const minN1 = is(f, 'D1', 'short') ? 0 : is(f, 'C1', 'short') ? -VD : -VD;
    const n2dc = is(f, 'D2', 'open') ? 0 : Math.max(0, maxN1 - VD);
    const r2 = is(f, 'C2', 'drifted') ? 5 : stages === 2 ? 1.0 : 0.6;
    const N2 = n2dc > 0 ? ripple(n2dc, r2, 0.25) : () => 0;
    const out = { vs, N1, N2 };
    if (stages >= 3) {
      let vc3 = is(f, 'D3', 'open') ? 0 : Math.max(0, (n2dc - VD) - minN1);
      const r3 = is(f, 'C3', 'drifted') ? 6 : 1.5;
      if (is(f, 'C3', 'drifted')) vc3 *= 0.8;
      out.N3 = (t) => N1(t) + vc3;
      out.VO3 = vc3 > 0 ? ripple(vc1 + vc3, r3, 0.75) : () => vc1 + vc3;
      if (stages >= 4) {
        const maxN3 = maxN1 + vc3;
        const n4dc = is(f, 'D4', 'open') ? n2dc : Math.max(n2dc, maxN3 - VD);
        const r4 = is(f, 'C4', 'drifted') ? 8 : 2.0;
        const n4 = is(f, 'C4', 'drifted') ? n2dc + (n4dc - n2dc) * 0.75 : n4dc;
        out.N4 = n4 > 0 ? ripple(n4, r4, 0.25) : () => 0;
      }
    }
    return out;
  }
  function ladderSvg(S, stages) {
    const top = 110; const bot = 290;
    let s = S.ac('VS', 60, 200, 'VS|10 Vp|50 Hz') +
      S.wire([[60, 176], [60, top], [110, top]]) + S.wire([[60, 224], [60, bot], [140, bot]], S.COL.gnd) + S.gnd(100, bot) +
      S.cap('C1', [110, top], [260, top], 'C1|100 µF', { polar: true }) +
      S.diode('D1', [140, bot], [260, top], 'D1', { side: 'left', gap: 22 }) + S.dot(260, top) +
      S.diode('D2', [260, top], [380, bot], 'D2', { side: 'right', gap: 18 }) +
      S.cap('C2', [140, bot], [380, bot], 'C2|100 µF', { side: 'bottom', polar: true }) + S.dot(380, bot) + S.dot(140, bot);
    if (stages >= 3) {
      s += S.cap('C3', [260, top], [500, top], 'C3|100 µF', { polar: true }) + S.dot(500, top) +
        S.diode('D3', [380, bot], [500, top], 'D3', { side: 'left', gap: 22 });
    }
    if (stages >= 4) {
      s += S.diode('D4', [500, top], [620, bot], 'D4', { side: 'right', gap: 18 }) +
        S.cap('C4', [380, bot], [620, bot], 'C4|100 µF', { side: 'bottom', polar: true }) + S.dot(620, bot);
    }
    const outNode = stages === 2 ? [380, bot] : stages === 4 ? [620, bot] : null;
    if (outNode) {
      s += S.wire([outNode, [730, bot]]) + `<circle cx="734" cy="${bot}" r="4" fill="none" stroke="#e2e8f0" stroke-width="2"/>` +
        S.txt(734, bot + 24, `Vo = ${stages}Vm`, { fill: S.COL.lbl, size: 12, bold: true });
    } else {
      s += `<path d="M110 70 V60 H500 V70" fill="none" stroke="${S.COL.on}" stroke-width="1.5" stroke-dasharray="4 3"/>` +
        S.txt(305, 52, 'Vo = 3Vm (across C1 + C3)', { fill: S.COL.on, size: 11, bold: true });
    }
    return s;
  }
  const mult = (stages, id, n, name, faults, extraProbes, expect) => analogLab({
    id, category: 'Voltage Multipliers', code: `MULTIPLIER ${String(n).padStart(2, '0')}`,
    shortName: name.replace('Half-Wave Voltage ', '').replace('Voltage ', ''), title: name,
    spec: `Vs = 10 Vp (7.07 Vrms), 50 Hz | C = 100 µF | Vd = 0.7 V | Vo(peak) ≈ ${stages}(Vm − Vd) = ${(stages * (VM - VD)).toFixed(1)} V | load ripple ≈ ${({ 2: '1.0', 3: '1.5', 4: '2.0' })[stages]} V p-p`,
    freq: 50,
    components: [
      { id: 'VS', name: 'VS (10 Vp, 50 Hz transformer secondary)' },
      ...Array.from({ length: stages }, (_, i) => [
        { id: `C${i + 1}`, name: `C${i + 1} (100 µF stage capacitor)` },
        { id: `D${i + 1}`, name: `D${i + 1} (1N4007 stage diode)` }
      ]).flat()
    ],
    probes: [
      { id: 'TP1', node: 'vs', label: 'TP1 (Source Vs)', x: 60, y: 145 },
      { id: 'TP2', node: 'N1', label: 'TP2 (Node N1: C1/D1/D2)', x: 260, y: 110 },
      { id: 'TP3', node: 'N2', label: 'TP3 (Node N2: across C2)', x: 380, y: 290 },
      ...extraProbes
    ],
    expect, faults,
    model: (f) => ladder(f, stages),
    render: ({ S }) => ladderSvg(S, stages)
  });

  mult(2, 'mult-2', 1, 'Half-Wave Voltage Doubler', [
    { comp: 'D2', mode: 'open', explanation: 'D2 is OPEN, so C2 never charges and the output reads 0 V. N1 still shows the clamped waveform (−0.7 V to +19.3 V), which proves C1 and D1 are working.' },
    { comp: 'C1', mode: 'short', explanation: 'C1 is SHORTED, so there is no clamping stage and the circuit acts as a plain half-wave peak rectifier: Vo ≈ Vm − Vd = 9.3 V instead of 18.6 V.' },
    { comp: 'D1', mode: 'short', explanation: 'D1 is SHORTED, so node N1 is tied to ground, C1 just takes the whole input, and nothing is passed on: Vo = 0 V.' },
    { comp: 'C2', mode: 'drifted', explanation: 'C2 has lost capacitance, so it cannot hold its charge between peaks: the output DC sags and shows several volts of 50 Hz ripple.' }
  ], [], { TP2: { min: -0.7, max: 19.3 }, TP3: { max: 18.6, pp: 1.0, tol: 0.2 } });

  mult(3, 'mult-3', 2, 'Voltage Tripler', [
    { comp: 'D3', mode: 'open', explanation: 'D3 is OPEN, so C3 never charges. The output across C1 + C3 is then only C1\'s 9.3 V. N2 still shows a healthy 18.6 V.' },
    { comp: 'D2', mode: 'open', explanation: 'D2 is OPEN, so C2 never charges (N2 = 0 V) and C3 has nothing to charge from. Only C1\'s 9.3 V remains at the output.' },
    { comp: 'C1', mode: 'short', explanation: 'C1 is SHORTED, so the first clamp stage is lost: N2 charges only to 9.3 V and the output falls to about 9.3 V.' },
    { comp: 'C3', mode: 'drifted', explanation: 'C3 has lost capacitance, so the output sags below 3Vm and shows heavy 50 Hz ripple.' }
  ], [{ id: 'TP4', node: 'VO3', label: 'TP4 (Vo across C1 + C3)', x: 500, y: 110 }],
  { TP2: { min: -0.7, max: 19.3 }, TP3: { max: 18.6, tol: 0.2 }, TP4: { max: 27.9, pp: 1.5, tol: 0.2 } });

  mult(4, 'mult-4', 3, 'Voltage Quadrupler', [
    { comp: 'D4', mode: 'open', explanation: 'D4 is OPEN, so C4 never charges and the output N4 stays at N2\'s 18.6 V (2Vm instead of 4Vm). N3 still swings normally.' },
    { comp: 'D3', mode: 'open', explanation: 'D3 is OPEN, so C3 never charges: N3 is just N1 again and the output is stuck at 18.6 V.' },
    { comp: 'C1', mode: 'short', explanation: 'C1 is SHORTED, so the first clamp is lost and every later stage builds on 9.3 V instead of 18.6 V: N2 = 9.3 V and the output is only ≈ 18.6 V.' },
    { comp: 'C4', mode: 'drifted', explanation: 'C4 has lost capacitance, so the output sags well below 4Vm with heavy ripple.' }
  ], [
    { id: 'TP4', node: 'N3', label: 'TP4 (Node N3: C3/D3/D4)', x: 500, y: 110 },
    { id: 'TP5', node: 'N4', label: 'TP5 (Output N4 = 4Vm)', x: 680, y: 290 }
  ], { TP3: { max: 18.6, tol: 0.2 }, TP5: { max: 37.2, pp: 2.0, tol: 0.2 } });

  // ===========================================================================
  // IC VOLTAGE REGULATOR — 7805 +5 V LED supply
  // ===========================================================================
  analogLab({
    id: 'a-7805', category: 'IC Regulator', code: 'LAB // 7805 REGULATOR',
    shortName: '7805 LED Supply', title: '7805 +5 V Regulated LED Supply',
    spec: 'Vin = +12 V DC | U1 = 7805 (7809 / 7812 same pinout) | C1 = 0.33 µF, C2 = 0.1 µF | R1 = 330 Ω, red LED Vf ≈ 2.0 V → ≈ 9 mA',
    components: [
      { id: 'V1', name: 'V1 (+12 V DC adaptor)' }, { id: 'C1', name: 'C1 (0.33 µF input cap)' },
      { id: 'U1', name: 'U1 (7805 regulator IC)' }, { id: 'C2', name: 'C2 (0.1 µF output cap)' },
      { id: 'R1', name: 'R1 (330 Ω LED resistor)' }, { id: 'D1', name: 'D1 (red indicator LED)' }
    ],
    probes: [
      { id: 'TP1', node: 'vin', label: 'TP1 (U1 IN pin)', x: 150, y: 115 },
      { id: 'TP2', node: 'vout', label: 'TP2 (U1 OUT pin)', x: 560, y: 115 },
      { id: 'TP3', node: 'va', label: 'TP3 (LED anode)', x: 700, y: 216 },
      { id: 'TP4', node: 'vg', label: 'TP4 (U1 GND pin)', x: 380, y: 250 }
    ],
    model(f) {
      const vin = 12;
      let vout = 5.0; let vg = 0;
      if (is(f, 'U1', 'open')) { vout = vin - 2; vg = vout - 5; }
      if (is(f, 'C2', 'short')) vout = 0;
      let va; let i;
      if (is(f, 'R1', 'open')) { va = 0; i = 0; }
      else if (is(f, 'D1', 'reversed') || vout < 1.8) { va = vout; i = 0; }
      else { const vf = vout > 6 ? 2.15 : 2.0; i = (vout - vf) / 330; va = vf; }
      return { vin, vout, vg, va, i };
    },
    outputs: (v) => ({ LED: v.i > 0.02 ? 'VERY BRIGHT' : v.i > 0.001 ? 'ON' : 'OFF' }),
    expect: { TP1: { mean: 12 }, TP2: { mean: 5 }, TP3: { mean: 2 }, TP4: { mean: 0 } },
    faults: [
      { comp: 'U1', mode: 'open', symptom: 'The LED is much brighter than usual and gets warm. The "+5 V" rail is clearly not 5 V.', explanation: 'U1\'s GND pin is OPEN (lifted from ground). The 7805 still holds OUT 5 V above its GND pin, but that pin floats up to +5 V, so the output rises to about Vin − 2 V = +10 V and over-drives the LED (≈24 mA).' },
      { comp: 'C2', mode: 'short', explanation: 'Output capacitor C2 is SHORTED, so the regulator goes into current limit with its output pulled to 0 V. The input is still +12 V and the LED is dark.' },
      { comp: 'D1', mode: 'reversed', explanation: 'The LED is fitted REVERSED, so it blocks current. With no current through R1 there is no drop across it, and the anode node sits at the full +5 V.' },
      { comp: 'R1', mode: 'open', explanation: 'R1 is OPEN, so the LED gets no current and its anode node drops to 0 V, even though the regulator output is a healthy +5 V.' }
    ],
    render({ S, vals }) {
      const u = S.ic('U1', 330, 80, 100, 70, '7805', '', { L: ['IN'], R: ['OUT'], B: ['GND'] });
      return S.dc('V1', 90, 215, 'V1|+12 V') +
        S.wire([[90, 191], [90, 115], u.pin('IN')], S.COL.pwr) + S.dot(200, 115) +
        S.cap('C1', [200, 115], [200, 320], 'C1|0.33 µF') + u.svg +
        S.wire([u.pin('GND'), [380, 320]], S.COL.gnd) +
        S.wire([u.pin('OUT'), [640, 115]], S.COL.pwr) + S.dot(500, 115) +
        S.cap('C2', [500, 115], [500, 320], 'C2|0.1 µF') +
        S.res('R1', [640, 115], [640, 200], 'R1|330 Ω', { side: 'left' }) +
        S.wire([[640, 200], [640, 232]]) + S.dot(640, 216) + S.wire([[640, 216], [700, 216]]) +
        S.led('D1', [640, 232], [640, 300], 'D1|LED', { glow: vals.i > 0.001, side: 'left' }) +
        S.wire([[640, 300], [640, 320]], S.COL.gnd) +
        S.wire([[90, 239], [90, 320], [640, 320]], S.COL.gnd) + S.gnd(280, 320);
    }
  });

  // ===========================================================================
  // PASSIVE FILTERS — RC low-pass & high-pass (R = 1 kΩ, C = 0.1 µF, fc = 1.59 kHz)
  // ===========================================================================
  const rc = (R, C, f) => { const x = f * TAU * R * C; return { lp: 1 / Math.sqrt(1 + x * x), lpPh: -Math.atan(x), hp: x / Math.sqrt(1 + x * x), hpPh: Math.PI / 2 - Math.atan(x) }; };
  const filterSvg = (S, high) => S.ac('FG', 100, 210, 'FG|4 Vp-p|1 kHz') +
    S.wire([[100, 186], [100, 110], [200, 110]]) +
    (high ? S.cap('C1', [200, 110], [320, 110], 'C1|0.1 µF') : S.res('R1', [200, 110], [320, 110], 'R1|1 kΩ')) +
    S.wire([[320, 110], [680, 110]]) + S.dot(420, 110) +
    (high ? S.res('R1', [420, 110], [420, 320], 'R1|1 kΩ') : S.cap('C1', [420, 110], [420, 320], 'C1|0.1 µF')) +
    S.wire([[100, 234], [100, 320], [680, 320]], S.COL.gnd) + S.gnd(260, 320) +
    `<circle cx="684" cy="110" r="4" fill="none" stroke="#e2e8f0" stroke-width="2"/><circle cx="684" cy="320" r="4" fill="none" stroke="#e2e8f0" stroke-width="2"/>` +
    S.txt(712, 220, 'Vo', { fill: S.COL.lbl, size: 13, bold: true });

  analogLab({
    id: 'a-lpf', category: 'Passive Filters', code: 'LAB // RC LOW-PASS',
    shortName: 'RC Low-Pass', title: 'RC Low-Pass Filter',
    spec: 'Vi = 4 Vp-p, 1 kHz | R1 = 1 kΩ, C1 = 0.1 µF | fc = 1/(2πRC) = 1.59 kHz | |H| = 0.847 → Vo = 3.39 Vp-p, −32°',
    freq: 1000,
    components: [{ id: 'FG', name: 'FG (function generator)' }, { id: 'R1', name: 'R1 (1 kΩ series resistor)' }, { id: 'C1', name: 'C1 (0.1 µF shunt capacitor)' }],
    probes: [
      { id: 'TP1', node: 'vi', label: 'TP1 (Filter input)', x: 150, y: 110 },
      { id: 'TP2', node: 'vo', label: 'TP2 (Filter output)', x: 560, y: 110 }
    ],
    model(f) {
      const vin = (t) => 2 * sin(t);
      if (is(f, 'C1', 'short')) return { vi: vin, vo: 0 };
      if (is(f, 'C1', 'open')) return { vi: vin, vo: vin };
      const h = rc(is(f, 'R1', 'drifted') ? 10000 : 1000, 1e-7, 1000);
      return { vi: vin, vo: (t) => 2 * h.lp * Math.sin(TAU * t + h.lpPh) };
    },
    expect: { TP1: { pp: 4 }, TP2: { pp: 3.39, tol: 0.02 } },
    faults: [
      { comp: 'R1', mode: 'drifted', explanation: 'R1 has DRIFTED to 10 kΩ, so the cutoff drops to 159 Hz and the 1 kHz signal is now well into the stop band: |H| = 0.157 and Vo ≈ 0.63 Vp-p.' },
      { comp: 'C1', mode: 'short', explanation: 'C1 is SHORTED, so the output node is tied to ground and Vo is 0 V at every frequency.' },
      { comp: 'C1', mode: 'open', explanation: 'C1 is OPEN, so nothing filters the signal and Vo is identical to Vi (4 Vp-p, no phase shift).' }
    ],
    render: ({ S }) => filterSvg(S, false)
  });

  analogLab({
    id: 'a-hpf', category: 'Passive Filters', code: 'LAB // RC HIGH-PASS',
    shortName: 'RC High-Pass', title: 'RC High-Pass Filter',
    spec: 'Vi = 4 Vp-p, 1 kHz riding on +2 V DC | C1 = 0.1 µF, R1 = 1 kΩ | fc = 1.59 kHz | |H| = 0.532 → Vo = 2.13 Vp-p, 0 V DC',
    freq: 1000,
    components: [{ id: 'FG', name: 'FG (function generator, +2 V offset)' }, { id: 'C1', name: 'C1 (0.1 µF series capacitor)' }, { id: 'R1', name: 'R1 (1 kΩ shunt resistor)' }],
    probes: [
      { id: 'TP1', node: 'vi', label: 'TP1 (Filter input)', x: 150, y: 110 },
      { id: 'TP2', node: 'vo', label: 'TP2 (Filter output)', x: 560, y: 110 }
    ],
    model(f) {
      const vin = (t) => 2 + 2 * sin(t);
      if (is(f, 'C1', 'open')) return { vi: vin, vo: 0 };
      if (is(f, 'C1', 'short')) return { vi: vin, vo: vin };
      if (is(f, 'R1', 'open')) return { vi: vin, vo: (t) => 2 * sin(t) };
      const h = rc(1000, is(f, 'C1', 'drifted') ? 1e-8 : 1e-7, 1000);
      return { vi: vin, vo: (t) => 2 * h.hp * Math.sin(TAU * t + h.hpPh) };
    },
    expect: { TP1: { mean: 2, pp: 4 }, TP2: { mean: 0, pp: 2.13, tol: 0.02 } },
    faults: [
      { comp: 'C1', mode: 'short', explanation: 'C1 is SHORTED, so the +2 V DC offset is no longer blocked: Vo = Vi exactly, including the DC.' },
      { comp: 'C1', mode: 'drifted', explanation: 'C1 has DRIFTED to 10 nF, so the cutoff rises to 15.9 kHz and 1 kHz is heavily attenuated: |H| = 0.063, Vo ≈ 0.25 Vp-p.' },
      { comp: 'C1', mode: 'open', explanation: 'C1 is OPEN, so no signal is coupled and the output is a flat 0 V.' },
      { comp: 'R1', mode: 'open', explanation: 'R1 is OPEN, so the high-impedance scope is the only load and the full 4 Vp-p AC passes. C1 still blocks the DC, so Vo sits at 0 V DC. Compare this with a shorted C1, which also passes the DC.' }
    ],
    render: ({ S }) => filterSvg(S, true)
  });

  // ===========================================================================
  // BJT COMMON-EMITTER AMPLIFIER — voltage-divider bias
  // VCC 12 V, R1 47k, R2 10k, RC 2.2k, RE 1k (bypassed), RL 10k, β = 150, vin = 20 mVp-p
  // ===========================================================================
  (function ceAmp() {
    const VCC = 12; const R1 = 47e3; const R2 = 10e3; const RC = 2.2e3; const RE = 1e3; const RL = 10e3; const B = 150;
    const vth = VCC * R2 / (R1 + R2); const rth = R1 * R2 / (R1 + R2);
    const IE = (vth - 0.7) / (RE + rth / (B + 1));
    const VE = IE * RE; const VB = VE + 0.7; const VC = VCC - IE * (B / (B + 1)) * RC;
    const re = 0.026 / IE; const RCL = RC * RL / (RC + RL);
    const vs = 0.01;
    analogLab({
      id: 'a-ce', category: 'BJT Amplifier', code: 'LAB // CE AMPLIFIER',
      shortName: 'CE Amplifier', title: 'Common-Emitter Amplifier (Voltage-Divider Bias)',
      spec: `VCC = 12 V | R1 47k, R2 10k, RC 2.2k, RE 1k + CE 47 µF | β = 150 | VB ≈ ${VB.toFixed(2)} V, VE ≈ ${VE.toFixed(2)} V, VC ≈ ${VC.toFixed(2)} V | Av ≈ −${(RCL / re).toFixed(0)}`,
      freq: 1000,
      components: [
        { id: 'VS', name: 'VS (20 mVp-p, 1 kHz signal)' }, { id: 'Cin', name: 'Cin (10 µF input coupling)' },
        { id: 'R1', name: 'R1 (47 kΩ upper bias)' }, { id: 'R2', name: 'R2 (10 kΩ lower bias)' },
        { id: 'Q1', name: 'Q1 (BC547 NPN)' }, { id: 'RC', name: 'RC (2.2 kΩ collector load)' },
        { id: 'RE', name: 'RE (1 kΩ emitter resistor)' }, { id: 'CE', name: 'CE (47 µF emitter bypass)' },
        { id: 'Cout', name: 'Cout (10 µF output coupling)' }, { id: 'RL', name: 'RL (10 kΩ load)' }
      ],
      probes: [
        { id: 'TP1', node: 'vin', label: 'TP1 (Signal in)', x: 145, y: 200 },
        { id: 'TP2', node: 'b', label: 'TP2 (Q1 base)', x: 330, y: 200 },
        { id: 'TP3', node: 'c', label: 'TP3 (Q1 collector)', x: 475, y: 150 },
        { id: 'TP4', node: 'e', label: 'TP4 (Q1 emitter)', x: 452, y: 262 },
        { id: 'TP5', node: 'out', label: 'TP5 (Vout across RL)', x: 655, y: 150 }
      ],
      model(f) {
        const s = (t) => vs * sin(t);
        if (is(f, 'R2', 'open')) return { vin: s, b: 4.5, c: 4.0, e: 3.8, out: 0 };
        if (is(f, 'Q1', 'open')) return { vin: s, b: (t) => vth + s(t), c: VCC, e: 0, out: 0 };
        const bypass = !is(f, 'CE', 'open');
        const av = bypass ? RCL / re : RCL / (re + RE);
        const eac = bypass ? 0 : vs * RE / (re + RE);
        const c = (t) => VC - av * s(t);
        return {
          vin: s, b: (t) => VB + s(t), c, e: (t) => VE + eac * sin(t),
          out: is(f, 'Cout', 'open') ? 0 : (t) => -av * s(t)
        };
      },
      expect: { TP2: { mean: 2.03, tol: 0.03 }, TP3: { mean: 9.09, tol: 0.05 }, TP4: { mean: 1.33, tol: 0.03 }, TP5: { pp: 1.85, tol: 0.05 } },
      faults: [
        { comp: 'CE', mode: 'open', explanation: `Emitter bypass capacitor CE is OPEN, so RE now carries the AC signal too and the gain collapses from −${(RCL / re).toFixed(0)} to −RC‖RL / (re + RE) ≈ −1.8. The emitter, which should be AC-quiet, now follows the input.` },
        { comp: 'R2', mode: 'open', explanation: 'R2 is OPEN, so only R1 drives the base. The base current far exceeds what is needed and Q1 SATURATES: VC ≈ 4.0 V, only 0.2 V above VE ≈ 3.8 V, and there is no amplified output.' },
        { comp: 'Q1', mode: 'open', explanation: 'Q1\'s base–emitter junction is OPEN. The divider holds the base at an unloaded 2.1 V, but no emitter current flows: VE = 0 V, the collector sits at the full +12 V, and there is no output.' },
        { comp: 'Cout', mode: 'open', explanation: 'Output coupling capacitor Cout is OPEN. The collector still shows the full amplified 1.85 Vp-p swing, but nothing reaches RL.' }
      ],
      render({ S }) {
        return S.rail(356, 40, '+12 V') + S.wire([[300, 40], [412, 40]], S.COL.pwr) +
          S.ac('VS', 110, 240, 'VS|20 mVp-p') + S.wire([[110, 216], [110, 200], [180, 200]]) +
          S.cap('Cin', [180, 200], [262, 200], 'Cin|10 µF', { polar: true }) + S.wire([[262, 200], [366, 200]]) + S.dot(300, 200) +
          S.res('R1', [300, 40], [300, 170], 'R1|47 kΩ', { side: 'left' }) + S.wire([[300, 170], [300, 200]]) +
          S.res('R2', [300, 220], [300, 330], 'R2|10 kΩ', { side: 'left' }) + S.wire([[300, 200], [300, 220]]) +
          S.npn('Q1', 400, 200, 'Q1|BC547', { labelLeft: false }) +
          S.res('RC', [412, 40], [412, 150], 'RC|2.2 kΩ') + S.wire([[412, 150], [412, 166]]) + S.dot(412, 150) +
          S.wire([[412, 234], [412, 250]]) + S.res('RE', [412, 250], [412, 330], 'RE|1 kΩ', { side: 'left' }) +
          S.dot(412, 262) + S.wire([[412, 262], [500, 262], [500, 270]]) +
          S.cap('CE', [500, 270], [500, 330], 'CE|47 µF', { polar: true }) +
          S.wire([[412, 150], [520, 150]]) + S.cap('Cout', [520, 150], [600, 150], 'Cout|10 µF', { polar: true }) +
          S.wire([[600, 150], [710, 150]]) + S.res('RL', [710, 150], [710, 330], 'RL|10 kΩ', { side: 'left' }) +
          S.wire([[110, 264], [110, 330], [710, 330]], S.COL.gnd) + S.gnd(210, 330);
      }
    });
  })();

  // ===========================================================================
  // BJT AS A SWITCH — NPN LED driver (input toggle)
  // ===========================================================================
  analogLab({
    id: 'a-bjt-switch', category: 'BJT Switch', code: 'LAB // BJT SWITCH',
    shortName: 'BJT LED Driver', title: 'BJT as a Switch: NPN LED Driver',
    spec: 'VCC = +5 V | RB = 10 kΩ, RC = 220 Ω, red LED Vf ≈ 2.0 V | IN = 1 → Q1 saturated (VCE ≈ 0.2 V), LED ≈ 12.7 mA',
    inputs: [{ id: 'IN', label: 'IN (SW1)', state: 1 }],
    components: [
      { id: 'SW1', name: 'SW1 (input switch to +5 V)' }, { id: 'RPD', name: 'RPD (10 kΩ input pull-down)' },
      { id: 'RB', name: 'RB (10 kΩ base resistor)' }, { id: 'Q1', name: 'Q1 (BC547 NPN switch)' },
      { id: 'RC', name: 'RC (220 Ω LED resistor)' }, { id: 'D1', name: 'D1 (red LED)' }
    ],
    probes: [
      { id: 'TP1', node: 'vin', label: 'TP1 (Input node)', x: 118, y: 200 },
      { id: 'TP2', node: 'vb', label: 'TP2 (Q1 base)', x: 290, y: 200 },
      { id: 'TP3', node: 'vc', label: 'TP3 (Q1 collector)', x: 430, y: 172 },
      { id: 'TP4', node: 'va', label: 'TP4 (LED anode)', x: 430, y: 110 }
    ],
    model(f, inp) {
      const on = (inp.IN ?? 1) === 1;
      const vin = on ? 5 : 0;
      if (is(f, 'Q1', 'short')) return { vin, vb: on ? 0.75 : 0, vc: 0.05, va: 2.05, i: (5 - 2.05) / 220 };
      if (is(f, 'RB', 'open')) return { vin, vb: 0, vc: 3.2, va: 5, i: 0 };
      if (is(f, 'Q1', 'open')) return { vin, vb: vin, vc: 3.2, va: 5, i: 0 };
      if (is(f, 'D1', 'reversed')) return { vin, vb: on ? 0.75 : 0, vc: on ? 0.05 : 0, va: 5, i: 0 };
      if (on) return { vin, vb: 0.75, vc: 0.2, va: 2.2, i: (5 - 2.2) / 220 };
      return { vin, vb: 0, vc: 3.2, va: 5, i: 0 };
    },
    outputs: (v) => ({ LED: v.i > 0.001 ? 'ON' : 'OFF' }),
    expect: {},
    faults: [
      { comp: 'RB', mode: 'open', explanation: 'Base resistor RB is OPEN. The input node reaches +5 V but no base current flows (base = 0 V), so Q1 never turns on and the LED stays dark.' },
      { comp: 'Q1', mode: 'short', explanation: 'Q1 has a collector–emitter SHORT, so the collector is always at ground and the LED is ON whatever the switch says.' },
      { comp: 'D1', mode: 'reversed', explanation: 'The LED is REVERSED. Q1 switches normally (collector ≈ 0 V when ON), but the LED blocks current, so its anode sits at +5 V and it never lights.' },
      { comp: 'Q1', mode: 'open', explanation: 'Q1\'s base–emitter junction is OPEN. With no base current there is no drop across RB, so the base sits at the full input voltage (+5 V) instead of ~0.75 V, and Q1 never conducts.' }
    ],
    render({ S, vals, inp }) {
      const closed = (inp.IN ?? 1) === 1;
      return S.rail(80, 40, '+5 V') + S.sw('SW1', [80, 50], [80, 160], 'SW1|IN', { closed, side: 'left' }) +
        S.wire([[80, 160], [80, 200], [150, 200]]) + S.dot(80, 200) +
        S.res('RPD', [80, 220], [80, 330], 'RPD|10 kΩ', { side: 'left' }) + S.wire([[80, 200], [80, 220]]) +
        S.res('RB', [150, 200], [266, 200], 'RB|10 kΩ') + S.wire([[266, 200], [306, 200]]) +
        S.npn('Q1', 340, 200, 'Q1|BC547') +
        S.rail(352, 22, '+5 V') + S.res('RC', [352, 30], [352, 110], 'RC|220 Ω', { side: 'left' }) +
        S.dot(352, 110) + S.wire([[352, 110], [430, 110]]) +
        S.led('D1', [352, 110], [352, 166], 'D1|LED', { glow: vals.i > 0.001, side: 'left' }) +
        S.dot(352, 172) + S.wire([[352, 172], [430, 172]]) +
        S.wire([[352, 234], [352, 330]], S.COL.gnd) +
        S.wire([[80, 330], [352, 330]], S.COL.gnd) + S.gnd(220, 330);
    }
  });
})();
