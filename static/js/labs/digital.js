/*
 * DeadBread digital labs. Gate-level labs use DB.kit.gateLab (auto schematic);
 * transistor / switch / IC-level labs use DB.kit.digitalLab with hand-drawn schematics.
 * `truth(inp)` is the textbook function each lab must implement; tests/check.html
 * compares it against the healthy circuit for every input combination.
 */
(function () {
  'use strict';
  const { gateLab, digitalLab, S } = window.DB.kit;
  const is = (f, comp, mode) => !!f && f.comp === comp && (!mode || f.mode === mode);
  const ins = (...ids) => ids.map((id) => ({ id, label: id, state: 0 }));
  const num = (inp, bits) => bits.reduce((n, b) => n * 2 + (inp[b] ? 1 : 0), 0);
  const bin = (n, w) => (n >>> 0).toString(2).padStart(w, '0').slice(-w);
  const V = (v) => ({ V: v });

  // ===========================================================================
  // SWITCH LOGIC — series switches = AND, parallel switches = OR
  // ===========================================================================
  function switchLab(kind) {
    const isAnd = kind === 'AND';
    digitalLab({
      id: `d-switch-${kind.toLowerCase()}`, category: 'Switch Logic', code: `SWITCH LOGIC // ${kind}`,
      shortName: `${kind} (${isAnd ? 'Series' : 'Parallel'} SW)`,
      title: `${kind} Gate Using ${isAnd ? 'Series' : 'Parallel'} Switches`,
      spec: `+5 V → SW-A ${isAnd ? 'in series with' : 'in parallel with'} SW-B → R1 330 Ω → LED | LED = A ${isAnd ? '·' : '+'} B`,
      inputs: ins('A', 'B'),
      truth: (i) => ({ LED: isAnd ? i.A & i.B : i.A | i.B }),
      components: [
        { id: 'SW_A', name: 'SW-A (push switch A)' }, { id: 'SW_B', name: 'SW-B (push switch B)' },
        { id: 'R1', name: 'R1 (330 Ω current limit)' }, { id: 'D1', name: 'D1 (LED indicator)' }
      ],
      probes: isAnd ? [
        { id: 'TP1', node: 'n1', label: 'TP1 (Between SW-A and SW-B)', x: 330, y: 90 },
        { id: 'TP2', node: 'n2', label: 'TP2 (After SW-B)', x: 520, y: 90 },
        { id: 'TP3', node: 'va', label: 'TP3 (LED anode)', x: 640, y: 236 }
      ] : [
        { id: 'TP1', node: 'n2', label: 'TP1 (Switch output node)', x: 470, y: 90 },
        { id: 'TP2', node: 'va', label: 'TP2 (LED anode)', x: 640, y: 236 }
      ],
      evaluate(f, i) {
        let a = i.A; let b = i.B;
        if (is(f, 'SW_A', 'open')) a = 0; if (is(f, 'SW_B', 'open')) b = 0;
        if (is(f, 'SW_A', 'short')) a = 1; if (is(f, 'SW_B', 'short')) b = 1;
        const n1 = isAnd ? a : 0;
        const live = isAnd ? a && b : a || b;
        const n2 = live ? 5 : 0;
        let va; let on;
        if (is(f, 'R1', 'open')) { va = 0; on = 0; }
        else if (is(f, 'D1', 'reversed')) { va = n2; on = 0; }
        else { on = live ? 1 : 0; va = live ? 2.0 : 0; }
        return { n1: V(isAnd ? (n1 ? 5 : 0) : 0), n2: V(n2), va: V(va), LED: on };
      },
      outputs: [{ label: 'LED', get: (v) => v.LED }],
      faults: isAnd ? [
        { comp: 'SW_B', mode: 'open', explanation: 'SW-B\'s contacts are worn OPEN, so pressing B never completes the series path: the node after SW-B stays at 0 V even with both switches pressed.' },
        { comp: 'SW_A', mode: 'short', explanation: 'SW-A is SHORTED (welded closed), so the LED lights with B alone. TP1 reads +5 V even when A is released.' },
        { comp: 'D1', mode: 'reversed', explanation: 'The LED is REVERSED. Both switches pass +5 V, but the LED blocks current, so its anode sits at +5 V with no light.' },
        { comp: 'R1', mode: 'open', explanation: 'R1 is OPEN, so +5 V reaches R1 but the LED anode reads 0 V and it never lights.' }
      ] : [
        { comp: 'SW_A', mode: 'open', explanation: 'SW-A\'s contacts are OPEN, so pressing A alone does nothing; only B lights the LED.' },
        { comp: 'SW_B', mode: 'short', explanation: 'SW-B is SHORTED closed, so the LED is ON in every row of the truth table.' },
        { comp: 'D1', mode: 'reversed', explanation: 'The LED is REVERSED. The switch node reaches +5 V, but the LED never conducts and its anode sits at +5 V.' },
        { comp: 'R1', mode: 'open', explanation: 'R1 is OPEN, so the switch node reaches +5 V but the LED anode stays at 0 V.' }
      ],
      render({ inp, vals, fault }) {
        const ca = (inp.A && !is(fault, 'SW_A', 'open')) || is(fault, 'SW_A', 'short');
        const cb = (inp.B && !is(fault, 'SW_B', 'open')) || is(fault, 'SW_B', 'short');
        let s = S.rail(90, 40, '+5 V') + S.wire([[90, 40], [90, 90]], S.COL.pwr);
        if (isAnd) {
          s += S.wire([[90, 90], [200, 90]]) + S.sw('SW_A', [200, 90], [290, 90], 'SW-A', { closed: ca }) +
            S.wire([[290, 90], [400, 90]]) + S.sw('SW_B', [400, 90], [490, 90], 'SW-B', { closed: cb }) +
            S.wire([[490, 90], [580, 90]]);
        } else {
          s += S.wire([[90, 90], [200, 90]]) + S.dot(200, 90) + S.wire([[200, 90], [200, 170], [280, 170]]) +
            S.wire([[200, 90], [280, 90]]) +
            S.sw('SW_A', [280, 90], [380, 90], 'SW-A', { closed: ca }) + S.sw('SW_B', [280, 170], [380, 170], 'SW-B', { closed: cb, side: 'bottom' }) +
            S.wire([[380, 90], [580, 90]]) + S.wire([[380, 170], [420, 170], [420, 90]]) + S.dot(420, 90);
        }
        return s + S.res('R1', [580, 90], [580, 210], 'R1|330 Ω', { side: 'left' }) +
          S.wire([[580, 210], [580, 236]]) + S.dot(580, 236) + S.wire([[580, 236], [640, 236]]) +
          S.led('D1', [580, 236], [580, 310], 'D1|LED', { glow: vals.LED === 1, side: 'left' }) +
          S.wire([[580, 310], [580, 340]], S.COL.gnd) + S.gnd(580, 340) +
          S.txt(700, 330, `LED = A ${isAnd ? '·' : '+'} B`, { fill: S.COL.on, size: 12, bold: true });
      }
    });
  }
  switchLab('AND');
  switchLab('OR');

  // ===========================================================================
  // TRANSISTOR LOGIC (RTL) — NOT, NOR, NAND
  // ===========================================================================
  const RTL_HI = 5.0; const VBE = 0.75; const VSAT = 0.2;

  digitalLab({
    id: 'd-rtl-not', category: 'Transistor Logic', code: 'RTL // NOT',
    shortName: 'RTL NOT', title: 'RTL NOT Gate (Single NPN Inverter)',
    spec: 'VCC = +5 V | RB = 10 kΩ, RC = 1 kΩ | Y = A′ (HIGH ≈ 5 V, LOW ≈ 0.2 V)',
    inputs: ins('A'), truth: (i) => ({ Y: i.A ? 0 : 1 }),
    components: [{ id: 'RB', name: 'RB (10 kΩ base resistor)' }, { id: 'Q1', name: 'Q1 (BC547 NPN)' }, { id: 'RC', name: 'RC (1 kΩ pull-up)' }],
    probes: [
      { id: 'TP1', node: 'a', label: 'TP1 (Input A)', x: 140, y: 220 },
      { id: 'TP2', node: 'b', label: 'TP2 (Q1 base)', x: 330, y: 220 },
      { id: 'TP3', node: 'y', label: 'TP3 (Output Y)', x: 560, y: 150 }
    ],
    evaluate(f, i) {
      const a = i.A ? RTL_HI : 0;
      let b = i.A ? VBE : 0; let on = !!i.A;
      if (is(f, 'RB', 'open')) { b = 0; on = false; }
      if (is(f, 'Q1', 'open')) { b = a; on = false; }
      let y = on ? VSAT : RTL_HI;
      if (is(f, 'Q1', 'short')) y = 0.05;
      return { a: V(a), b: V(b), y: V(y) };
    },
    outputs: [{ label: 'Y', node: 'y' }],
    faults: [
      { comp: 'RB', mode: 'open', explanation: 'RB is OPEN, so no base current flows and Q1 never turns on. Y is stuck HIGH (+5 V) and the base reads 0 V even with A = 1.' },
      { comp: 'Q1', mode: 'short', explanation: 'Q1 has a collector–emitter SHORT, so Y is stuck LOW for every input.' },
      { comp: 'Q1', mode: 'open', explanation: 'Q1\'s base–emitter junction is OPEN, so with no base current there is no drop across RB and the base reads the full +5 V instead of ~0.75 V. Y stays HIGH.' }
    ],
    render({ inp, vals }) {
      return S.rail(482, 40, '+5 V') + S.bit(70, 220, 'A', inp.A) + S.wire([[100, 220], [180, 220]]) +
        S.res('RB', [180, 220], [300, 220], 'RB|10 kΩ') + S.wire([[300, 220], [366, 220]]) +
        S.npn('Q1', 400, 220, 'Q1|BC547', { labelLeft: false }) +
        S.res('RC', [412, 48], [412, 150], 'RC|1 kΩ', { side: 'left' }) + S.wire([[412, 150], [412, 186]]) + S.dot(412, 150) +
        S.wire([[412, 150], [700, 150]]) + S.lamp(710, 150, 'Y', vals.y.V > 2) +
        S.wire([[412, 254], [412, 320]], S.COL.gnd) + S.gnd(412, 320) + S.wire([[412, 48], [412, 40], [482, 40]], S.COL.pwr);
    }
  });

  digitalLab({
    id: 'd-rtl-nor', category: 'Transistor Logic', code: 'RTL // NOR',
    shortName: 'RTL NOR', title: 'RTL NOR Gate (Parallel Transistors)',
    spec: 'VCC = +5 V | RB1 = RB2 = 10 kΩ, shared RC = 1 kΩ | Q1 ‖ Q2 → Y = (A + B)′',
    inputs: ins('A', 'B'), truth: (i) => ({ Y: i.A | i.B ? 0 : 1 }),
    components: [
      { id: 'RB1', name: 'RB1 (10 kΩ, input A)' }, { id: 'RB2', name: 'RB2 (10 kΩ, input B)' },
      { id: 'Q1', name: 'Q1 (BC547, input A)' }, { id: 'Q2', name: 'Q2 (BC547, input B)' }, { id: 'RC', name: 'RC (1 kΩ shared pull-up)' }
    ],
    probes: [
      { id: 'TP1', node: 'b1', label: 'TP1 (Q1 base)', x: 250, y: 220 },
      { id: 'TP2', node: 'b2', label: 'TP2 (Q2 base)', x: 470, y: 220 },
      { id: 'TP3', node: 'y', label: 'TP3 (Output Y)', x: 640, y: 120 }
    ],
    evaluate(f, i) {
      const tr = (inp, rb, q) => {
        let b = inp ? VBE : 0; let on = !!inp;
        if (is(f, rb, 'open')) { b = 0; on = false; }
        if (is(f, q, 'open')) { b = inp ? RTL_HI : 0; on = false; }
        if (is(f, q, 'short')) on = 'short';
        return { b, on };
      };
      const t1 = tr(i.A, 'RB1', 'Q1'); const t2 = tr(i.B, 'RB2', 'Q2');
      let y = RTL_HI;
      if (t1.on || t2.on) y = VSAT;
      if (t1.on === 'short' || t2.on === 'short') y = 0.05;
      return { b1: V(t1.b), b2: V(t2.b), y: V(y) };
    },
    outputs: [{ label: 'Y', node: 'y' }],
    faults: [
      { comp: 'RB2', mode: 'open', explanation: 'RB2 is OPEN, so input B can never turn Q2 on. With A = 0, B = 1 the output wrongly stays HIGH, and TP2 reads 0 V.' },
      { comp: 'Q1', mode: 'short', explanation: 'Q1 is SHORTED collector-to-emitter, so it pulls Y LOW permanently and Y is 0 in every row.' },
      { comp: 'Q2', mode: 'open', explanation: 'Q2\'s base–emitter junction is OPEN: its base floats up to the full +5 V when B = 1 (no V_BE clamp), Q2 never conducts, and B is ignored.' }
    ],
    render({ inp, vals }) {
      return S.rail(560, 40, '+5 V') + S.res('RC', [560, 48], [560, 120], 'RC|1 kΩ') +
        S.wire([[560, 120], [300, 120], [300, 186]]) + S.wire([[560, 120], [520, 120], [520, 186]]) + S.dot(560, 120) + S.dot(520, 120) +
        S.wire([[560, 120], [700, 120]]) + S.lamp(710, 120, 'Y', vals.y.V > 2) +
        S.bit(60, 220, 'A', inp.A) + S.wire([[90, 220], [110, 220]]) + S.res('RB1', [110, 220], [220, 220], 'RB1|10 kΩ') + S.wire([[220, 220], [254, 220]]) +
        S.npn('Q1', 288, 220, 'Q1') +
        S.bit(60, 300, 'B', inp.B) + S.wire([[90, 300], [360, 300], [360, 220], [380, 220]]) + S.res('RB2', [380, 220], [450, 220], 'RB2|10 kΩ', { side: 'bottom' }) + S.wire([[450, 220], [474, 220]]) +
        S.npn('Q2', 508, 220, 'Q2') +
        S.wire([[300, 254], [300, 340], [520, 340], [520, 254]], S.COL.gnd) + S.gnd(410, 340);
    }
  });

  digitalLab({
    id: 'd-rtl-nand', category: 'Transistor Logic', code: 'RTL // NAND',
    shortName: 'RTL NAND', title: 'RTL NAND Gate (Series / Stacked Transistors)',
    spec: 'VCC = +5 V | Q1 stacked on Q2, shared RC = 1 kΩ | Y = (A · B)′ | LOW ≈ 0.4 V (two VCE(sat))',
    inputs: ins('A', 'B'), truth: (i) => ({ Y: i.A & i.B ? 0 : 1 }),
    components: [
      { id: 'RB1', name: 'RB1 (10 kΩ, input A)' }, { id: 'RB2', name: 'RB2 (10 kΩ, input B)' },
      { id: 'Q1', name: 'Q1 (BC547 upper)' }, { id: 'Q2', name: 'Q2 (BC547 lower)' }, { id: 'RC', name: 'RC (1 kΩ pull-up)' }
    ],
    probes: [
      { id: 'TP1', node: 'b1', label: 'TP1 (Q1 base)', x: 300, y: 150 },
      { id: 'TP2', node: 'b2', label: 'TP2 (Q2 base)', x: 300, y: 270 },
      { id: 'TP3', node: 'mid', label: 'TP3 (Q1 E / Q2 C)', x: 520, y: 210 },
      { id: 'TP4', node: 'y', label: 'TP4 (Output Y)', x: 640, y: 90 }
    ],
    evaluate(f, i) {
      let a = !!i.A; const b = !!i.B;
      if (is(f, 'RB1', 'open')) a = false;
      const q2 = b || is(f, 'Q2', 'short');
      const path = a && q2;
      let y = path ? 2 * VSAT : RTL_HI;
      if (is(f, 'RC', 'open')) y = path ? 0.1 : 0.0;
      const mid = q2 ? (is(f, 'Q2', 'short') ? 0.05 : (a ? VSAT : 0.05)) : (a ? 4.4 : 0);
      const b1 = is(f, 'RB1', 'open') ? 0 : i.A ? (q2 ? VSAT + VBE : 5.0) : 0;
      const b2 = i.B ? VBE : 0;
      return { b1: V(b1), b2: V(b2), mid: V(mid), y: V(y) };
    },
    outputs: [{ label: 'Y', node: 'y' }],
    faults: [
      { comp: 'Q2', mode: 'short', explanation: 'Lower transistor Q2 is SHORTED C–E, so it always conducts. The stack then depends only on A: Y = A′ (wrong in row A=1, B=0).' },
      { comp: 'RB1', mode: 'open', explanation: 'RB1 is OPEN, so Q1 can never turn on, the stack never conducts, and Y is stuck HIGH. Q1\'s base reads 0 V even with A = 1.' },
      { comp: 'RC', mode: 'open', explanation: 'Pull-up RC is OPEN, so nothing pulls Y up and the output reads ~0 V (LOW) in every row, even when it should be HIGH.' }
    ],
    render({ inp, vals }) {
      return S.rail(482, 40, '+5 V') + S.res('RC', [482, 48], [482, 90], 'RC|1 kΩ', { side: 'left' }) +
        S.wire([[482, 90], [482, 116]]) + S.dot(482, 90) + S.wire([[482, 90], [700, 90]]) + S.lamp(710, 90, 'Y', vals.y.V > 2) +
        S.bit(60, 150, 'A', inp.A) + S.wire([[90, 150], [180, 150]]) + S.res('RB1', [180, 150], [290, 150], 'RB1|10 kΩ') + S.wire([[290, 150], [436, 150]]) +
        S.npn('Q1', 470, 150, 'Q1') +
        S.wire([[482, 184], [482, 236]]) + S.dot(482, 210) + S.wire([[482, 210], [520, 210]]) +
        S.bit(60, 270, 'B', inp.B) + S.wire([[90, 270], [180, 270]]) + S.res('RB2', [180, 270], [290, 270], 'RB2|10 kΩ') + S.wire([[290, 270], [436, 270]]) +
        S.npn('Q2', 470, 270, 'Q2') + S.wire([[482, 304], [482, 340]], S.COL.gnd) + S.gnd(482, 340);
    }
  });

  // ===========================================================================
  // LOGIC GATE ICs — all six basic gates from inputs A, B
  // ===========================================================================
  gateLab({
    id: 'd-gate-ics', category: 'Logic Gate ICs', code: 'GATE ICs // BASIC GATES',
    shortName: 'Basic Gate ICs', title: 'Basic Logic Gate ICs (7408 / 7432 / 7404 / 7400 / 7402 / 7486)',
    spec: 'Vcc = +5 V on every IC | Y1 = AB, Y2 = A+B, Y3 = A′, Y4 = (AB)′, Y5 = (A+B)′, Y6 = A⊕B',
    inputs: ins('A', 'B'),
    truth: (i) => ({ Y1: i.A & i.B, Y2: i.A | i.B, Y3: +!i.A, Y4: +!(i.A & i.B), Y5: +!(i.A | i.B), Y6: i.A ^ i.B }),
    gates: [
      { id: 'U1', type: 'AND', in: ['A', 'B'], out: 'Y1', x: 300, y: 62, part: '7408', name: 'AB' },
      { id: 'U2', type: 'OR', in: ['A', 'B'], out: 'Y2', x: 300, y: 118, part: '7432', name: 'A+B' },
      { id: 'U3', type: 'NOT', in: ['A'], out: 'Y3', x: 300, y: 174, part: '7404', name: "A'" },
      { id: 'U4', type: 'NAND', in: ['A', 'B'], out: 'Y4', x: 300, y: 230, part: '7400', name: "(AB)'" },
      { id: 'U5', type: 'NOR', in: ['A', 'B'], out: 'Y5', x: 300, y: 286, part: '7402', name: "(A+B)'" },
      { id: 'U6', type: 'XOR', in: ['A', 'B'], out: 'Y6', x: 300, y: 342, part: '7486', name: 'A⊕B' }
    ],
    outs: ['Y1', 'Y2', 'Y3', 'Y4', 'Y5', 'Y6'].map((n) => ({ node: n, label: n })),
    faults: [
      { comp: 'U6', mode: 'floating', pin: 1, explanation: 'Input pin B of the 7486 XOR is FLOATING (open breadboard wire). TTL reads it as 1, so Y6 = A ⊕ 1 = A′, which is wrong whenever B = 1.' },
      { comp: 'U2', mode: 'short', to: 0, explanation: 'The 7432 OR output is SHORTED to ground (solder bridge), so Y2 is stuck at 0.' },
      { comp: 'U4', mode: 'short', to: 1, explanation: 'The 7400 NAND output is SHORTED to Vcc, so Y4 is stuck at 1 and fails in row A=1, B=1.' },
      { comp: 'U1', mode: 'floating', pin: 0, explanation: 'Input pin A of the 7408 AND is FLOATING, so Y1 follows B alone.' }
    ]
  });

  // ===========================================================================
  // UNIVERSAL GATES — NAND-only / NOR-only, SOP & POS
  // ===========================================================================
  gateLab({
    id: 'd-nand-xor', category: 'Universal Gates', code: 'UNIVERSAL // NAND-ONLY XOR',
    shortName: 'NAND-only XOR', title: 'XOR Using Only NAND Gates (4 × 7400)',
    spec: 'G1 = (AB)′, G2 = (A·G1)′, G3 = (B·G1)′, Y = (G2·G3)′ = A ⊕ B',
    inputs: ins('A', 'B'), truth: (i) => ({ Y: i.A ^ i.B }),
    gates: [
      { id: 'U1A', type: 'NAND', in: ['A', 'B'], out: 'g1', x: 160, y: 195, part: '7400', name: "(AB)'" },
      { id: 'U1B', type: 'NAND', in: ['A', 'g1'], out: 'g2', x: 360, y: 110, part: '7400', via: [0, 300] },
      { id: 'U1C', type: 'NAND', in: ['g1', 'B'], out: 'g3', x: 360, y: 280, part: '7400', via: [300] },
      { id: 'U1D', type: 'NAND', in: ['g2', 'g3'], out: 'y', x: 560, y: 195, part: '7400', name: 'A⊕B', via: [500, 500] }
    ],
    outs: [{ node: 'y', label: 'Y' }],
    faults: [
      { comp: 'U1C', mode: 'short', to: 0, explanation: 'Gate U1C\'s output is SHORTED to ground, so the final NAND always sees a 0 and Y is stuck at 1.' },
      { comp: 'U1B', mode: 'floating', pin: 0, explanation: 'Input A of gate U1B is FLOATING (reads 1), so U1B always outputs G1′ = AB and Y becomes wrong in rows where A = 0.' },
      { comp: 'U1A', mode: 'short', to: 1, explanation: 'Gate U1A\'s output is SHORTED to Vcc, so G1 is always 1: U1B = A′ and U1C = B′, giving Y = A + B (OR, not XOR).' }
    ]
  });

  gateLab({
    id: 'd-nor-and-or', category: 'Universal Gates', code: 'UNIVERSAL // NOR-ONLY AND & OR',
    shortName: 'NOR-only AND/OR', title: 'AND and OR Using Only NOR Gates (7402)',
    spec: "Y1 = (A′ + B′)′ = AB using three NORs | Y2 = ((A+B)′)′ = A + B using two NORs",
    inputs: ins('A', 'B'), truth: (i) => ({ Y1: i.A & i.B, Y2: i.A | i.B }),
    gates: [
      { id: 'U1A', type: 'NOR', in: ['A', 'A'], out: 'na', x: 160, y: 80, part: '7402', name: "A'" },
      { id: 'U1B', type: 'NOR', in: ['B', 'B'], out: 'nb', x: 160, y: 190, part: '7402', name: "B'" },
      { id: 'U1C', type: 'NOR', in: ['na', 'nb'], out: 'y1', x: 380, y: 135, part: '7402', name: 'AB', via: [300, 320] },
      { id: 'U1D', type: 'NOR', in: ['A', 'B'], out: 'nor', x: 160, y: 300, part: '7402', name: "(A+B)'" },
      { id: 'U2A', type: 'NOR', in: ['nor', 'nor'], out: 'y2', x: 380, y: 300, part: '7402', name: 'A+B', via: [300, 300] }
    ],
    outs: [{ node: 'y1', label: 'Y1' }, { node: 'y2', label: 'Y2' }],
    faults: [
      { comp: 'U1B', mode: 'short', to: 0, explanation: 'U1B\'s output (B′) is SHORTED to ground, so U1C = (A′ + 0)′ = A and Y1 follows A alone.' },
      { comp: 'U2A', mode: 'floating', pin: 1, explanation: 'One input of the inverter-wired NOR U2A is FLOATING (reads 1), so Y2 = (x + 1)′ = 0 is stuck LOW.' },
      { comp: 'U1A', mode: 'floating', pin: 0, explanation: 'One of U1A\'s tied inputs is FLOATING (reads 1), so A′ is stuck at 0 and Y1 becomes B instead of AB.' }
    ]
  });

  gateLab({
    id: 'd-nand-sop', category: 'Universal Gates', code: 'UNIVERSAL // NAND-NAND SOP',
    shortName: 'NAND SOP', title: 'SOP Y = AB + CD Using NAND–NAND Logic',
    spec: 'Two-level NAND–NAND realisation of the sum-of-products Y = AB + CD',
    inputs: ins('A', 'B', 'C', 'D'), truth: (i) => ({ Y: (i.A & i.B) | (i.C & i.D) }),
    gates: [
      { id: 'U1A', type: 'NAND', in: ['A', 'B'], out: 'p', x: 240, y: 110, part: '7400', name: "(AB)'" },
      { id: 'U1B', type: 'NAND', in: ['C', 'D'], out: 'q', x: 240, y: 270, part: '7400', name: "(CD)'" },
      { id: 'U1C', type: 'NAND', in: ['p', 'q'], out: 'y', x: 480, y: 190, part: '7400', name: 'AB+CD', via: [400, 420] }
    ],
    outs: [{ node: 'y', label: 'Y' }],
    faults: [
      { comp: 'U1B', mode: 'floating', pin: 1, explanation: 'Input D of U1B is FLOATING (reads 1), so the second product becomes C·1 = C and Y = AB + C.' },
      { comp: 'U1A', mode: 'short', to: 1, explanation: 'U1A\'s output is SHORTED to Vcc, so (AB)′ is always 1 and the AB term disappears: Y = CD only.' },
      { comp: 'U1C', mode: 'short', to: 0, explanation: 'The output NAND U1C is SHORTED to ground, so Y is stuck at 0.' }
    ]
  });

  gateLab({
    id: 'd-nor-pos', category: 'Universal Gates', code: 'UNIVERSAL // NOR-NOR POS',
    shortName: 'NOR POS', title: 'POS Y = (A + B)(C + D) Using NOR–NOR Logic',
    spec: 'Two-level NOR–NOR realisation of the product-of-sums Y = (A + B)(C + D)',
    inputs: ins('A', 'B', 'C', 'D'), truth: (i) => ({ Y: (i.A | i.B) & (i.C | i.D) }),
    gates: [
      { id: 'U1A', type: 'NOR', in: ['A', 'B'], out: 'p', x: 240, y: 110, part: '7402', name: "(A+B)'" },
      { id: 'U1B', type: 'NOR', in: ['C', 'D'], out: 'q', x: 240, y: 270, part: '7402', name: "(C+D)'" },
      { id: 'U1C', type: 'NOR', in: ['p', 'q'], out: 'y', x: 480, y: 190, part: '7402', name: '(A+B)(C+D)', via: [400, 420] }
    ],
    outs: [{ node: 'y', label: 'Y' }],
    faults: [
      { comp: 'U1A', mode: 'floating', pin: 0, explanation: 'Input A of U1A is FLOATING (reads 1), so (A + B) is always 1 and Y reduces to C + D.' },
      { comp: 'U1B', mode: 'short', to: 1, explanation: 'U1B\'s output is SHORTED to Vcc, so the final NOR always sees a 1 and Y is stuck at 0.' },
      { comp: 'U1C', mode: 'floating', pin: 1, explanation: 'The second input of the output NOR is FLOATING (reads 1), so Y is stuck LOW.' }
    ]
  });

  // ===========================================================================
  // ADDERS
  // ===========================================================================
  gateLab({
    id: 'd-half-adder', category: 'Adders', code: 'ADDER // HALF ADDER',
    shortName: 'Half Adder', title: 'Half Adder (7486 XOR + 7408 AND)',
    spec: 'S = A ⊕ B | C = A · B',
    inputs: ins('A', 'B'), truth: (i) => ({ S: i.A ^ i.B, C: i.A & i.B }),
    gates: [
      { id: 'U1A', type: 'XOR', in: ['A', 'B'], out: 's', x: 260, y: 120, part: '7486', name: 'Sum' },
      { id: 'U2A', type: 'AND', in: ['A', 'B'], out: 'c', x: 260, y: 270, part: '7408', name: 'Carry' }
    ],
    outs: [{ node: 's', label: 'S' }, { node: 'c', label: 'C' }],
    faults: [
      { comp: 'U2A', mode: 'floating', pin: 1, explanation: 'Input B of the carry AND gate is FLOATING (reads 1), so C = A. A carry appears for 1 + 0.' },
      { comp: 'U1A', mode: 'short', to: 0, explanation: 'The XOR output is SHORTED to ground, so Sum is stuck at 0.' },
      { comp: 'U1A', mode: 'floating', pin: 0, explanation: 'Input A of the XOR is FLOATING (reads 1), so S = B′ instead of A ⊕ B.' }
    ]
  });

  gateLab({
    id: 'd-full-adder', category: 'Adders', code: 'ADDER // FULL ADDER',
    shortName: 'Full Adder', title: 'Full Adder (2 × XOR, 2 × AND, 1 × OR)',
    spec: 'S = A ⊕ B ⊕ Cin | Cout = AB + Cin(A ⊕ B)',
    inputs: ins('A', 'B', 'Cin'),
    truth: (i) => { const t = i.A + i.B + i.Cin; return { S: t & 1, Cout: t >> 1 }; },
    gates: [
      { id: 'U1A', type: 'XOR', in: ['A', 'B'], out: 'p', x: 170, y: 90, part: '7486', name: 'A⊕B' },
      { id: 'U1B', type: 'XOR', in: ['p', 'Cin'], out: 's', x: 400, y: 130, part: '7486', name: 'Sum', via: [320] },
      { id: 'U2B', type: 'AND', in: ['p', 'Cin'], out: 'pc', x: 400, y: 215, part: '7408', name: 'Cin(A⊕B)', via: [320] },
      { id: 'U2A', type: 'AND', in: ['A', 'B'], out: 'g', x: 170, y: 310, part: '7408', name: 'AB' },
      { id: 'U3A', type: 'OR', in: ['pc', 'g'], out: 'co', x: 600, y: 260, part: '7432', name: 'Cout', via: [530, 550] }
    ],
    outs: [{ node: 's', label: 'S' }, { node: 'co', label: 'Cout' }],
    faults: [
      { comp: 'U2B', mode: 'short', to: 0, explanation: 'The Cin·(A⊕B) AND gate output is SHORTED to ground, so carries that should come from Cin are lost (e.g. 1 + 0 + 1 gives Cout = 0).' },
      { comp: 'U1B', mode: 'floating', pin: 1, explanation: 'The Cin input of the sum XOR is FLOATING (reads 1), so S = (A ⊕ B)′ whenever Cin = 0.' },
      { comp: 'U3A', mode: 'short', to: 1, explanation: 'The carry OR output is SHORTED to Vcc, so Cout is stuck at 1.' },
      { comp: 'U1A', mode: 'short', to: 0, explanation: 'The first XOR (A⊕B) is SHORTED low: Sum then just equals Cin, and the Cin carry path never activates.' }
    ]
  });

  gateLab({
    id: 'd-nand-ha', category: 'Adders', code: 'ADDER // NAND-ONLY HALF ADDER',
    shortName: 'NAND Half Adder', title: 'Half Adder Using Only NAND Gates (5 × NAND)',
    spec: 'S = A ⊕ B from four NANDs | C = ((AB)′)′ from the fifth NAND wired as an inverter',
    inputs: ins('A', 'B'), truth: (i) => ({ S: i.A ^ i.B, C: i.A & i.B }),
    gates: [
      { id: 'U1A', type: 'NAND', in: ['A', 'B'], out: 'g1', x: 150, y: 180, part: '7400', name: "(AB)'" },
      { id: 'U1B', type: 'NAND', in: ['A', 'g1'], out: 'g2', x: 340, y: 90, part: '7400', via: [0, 280] },
      { id: 'U1C', type: 'NAND', in: ['g1', 'B'], out: 'g3', x: 340, y: 250, part: '7400', via: [280] },
      { id: 'U1D', type: 'NAND', in: ['g2', 'g3'], out: 's', x: 530, y: 170, part: '7400', name: 'Sum', via: [470, 470] },
      { id: 'U2A', type: 'NAND', in: ['g1', 'g1'], out: 'c', x: 530, y: 330, part: '7400', name: 'Carry', via: [280, 280] }
    ],
    outs: [{ node: 's', label: 'S' }, { node: 'c', label: 'C' }],
    faults: [
      { comp: 'U1A', mode: 'short', to: 1, explanation: 'U1A (the shared (AB)′ gate) is SHORTED to Vcc. The XOR becomes OR (S = A + B) and the carry is stuck at 0.' },
      { comp: 'U1D', mode: 'short', to: 0, explanation: 'The sum NAND U1D is SHORTED to ground, so S is stuck at 0 while C still works.' },
      { comp: 'U1C', mode: 'floating', pin: 1, explanation: 'Input B of U1C is FLOATING (reads 1), so U1C = G1′ = AB and Sum becomes wrong whenever B = 0 and A = 1.' }
    ]
  });

  gateLab({
    id: 'd-nor-ha', category: 'Adders', code: 'ADDER // NOR-ONLY HALF ADDER',
    shortName: 'NOR Half Adder', title: 'Half Adder Using Only NOR Gates (5 × NOR)',
    spec: "C = (A′ + B′)′ = AB | S = ((A + B)′ + AB)′ = A ⊕ B",
    inputs: ins('A', 'B'), truth: (i) => ({ S: i.A ^ i.B, C: i.A & i.B }),
    gates: [
      { id: 'U1A', type: 'NOR', in: ['A', 'A'], out: 'na', x: 150, y: 70, part: '7402', name: "A'" },
      { id: 'U1B', type: 'NOR', in: ['B', 'B'], out: 'nb', x: 150, y: 170, part: '7402', name: "B'" },
      { id: 'U1C', type: 'NOR', in: ['na', 'nb'], out: 'c', x: 360, y: 120, part: '7402', name: 'Carry', via: [290, 310] },
      { id: 'U1D', type: 'NOR', in: ['A', 'B'], out: 'nor', x: 150, y: 300, part: '7402', name: "(A+B)'" },
      { id: 'U2A', type: 'NOR', in: ['c', 'nor'], out: 's', x: 560, y: 250, part: '7402', name: 'Sum', via: [490, 510] }
    ],
    outs: [{ node: 's', label: 'S' }, { node: 'c', label: 'C', via: 732 }],
    faults: [
      { comp: 'U1D', mode: 'short', to: 0, explanation: 'U1D ((A+B)′) is SHORTED to ground, so S = (AB)′ (the NAND of the inputs), which is wrong for A = B = 0.' },
      { comp: 'U1B', mode: 'floating', pin: 0, explanation: 'One input of the B-inverter U1B is FLOATING (reads 1), so B′ is stuck at 0 and the carry becomes C = A.' },
      { comp: 'U2A', mode: 'short', to: 1, explanation: 'The sum NOR U2A is SHORTED to Vcc, so S is stuck at 1.' }
    ]
  });

  // ===========================================================================
  // SUBTRACTORS
  // ===========================================================================
  gateLab({
    id: 'd-half-sub', category: 'Subtractors', code: 'SUBTRACTOR // HALF',
    shortName: 'Half Subtractor', title: 'Half Subtractor (A − B)',
    spec: 'D = A ⊕ B | Bo = A′ · B',
    inputs: ins('A', 'B'), truth: (i) => ({ D: i.A ^ i.B, Bo: (1 - i.A) & i.B }),
    gates: [
      { id: 'U1A', type: 'XOR', in: ['A', 'B'], out: 'd', x: 220, y: 100, part: '7486', name: 'Difference' },
      { id: 'U2A', type: 'NOT', in: ['A'], out: 'na', x: 160, y: 240, part: '7404', name: "A'" },
      { id: 'U3A', type: 'AND', in: ['na', 'B'], out: 'bo', x: 380, y: 250, part: '7408', name: 'Borrow', via: [300] }
    ],
    outs: [{ node: 'd', label: 'D' }, { node: 'bo', label: 'Bo' }],
    faults: [
      { comp: 'U2A', mode: 'short', to: 1, explanation: 'The 7404 inverter output is SHORTED to Vcc, so A′ is always 1 and Borrow = B, appearing even for 1 − 1.' },
      { comp: 'U3A', mode: 'floating', pin: 1, explanation: 'The B input of the borrow AND is FLOATING (reads 1), so Borrow = A′ (a borrow for 0 − 0).' },
      { comp: 'U1A', mode: 'short', to: 0, explanation: 'The difference XOR is SHORTED to ground, so D is stuck at 0.' }
    ]
  });

  gateLab({
    id: 'd-full-sub', category: 'Subtractors', code: 'SUBTRACTOR // FULL',
    shortName: 'Full Subtractor', title: 'Full Subtractor (A − B − Bin)',
    spec: "D = A ⊕ B ⊕ Bin | Bout = A′B + (A ⊕ B)′·Bin",
    inputs: ins('A', 'B', 'Bin'),
    truth: (i) => { const r = i.A - i.B - i.Bin; return { D: r & 1, Bout: r < 0 ? 1 : 0 }; },
    gates: [
      { id: 'U1A', type: 'XOR', in: ['A', 'B'], out: 'x', x: 170, y: 70, part: '7486', name: 'A⊕B' },
      { id: 'U1B', type: 'XOR', in: ['x', 'Bin'], out: 'd', x: 400, y: 112, part: '7486', name: 'Difference' },
      { id: 'U2A', type: 'NOT', in: ['A'], out: 'na', x: 170, y: 170, part: '7404', name: "A'" },
      { id: 'U3A', type: 'AND', in: ['na', 'B'], out: 'g1', x: 400, y: 180, part: '7408', name: "A'B", via: [330] },
      { id: 'U2B', type: 'NOT', in: ['x'], out: 'nx', x: 300, y: 270, part: '7404', name: "(A⊕B)'", via: [270] },
      { id: 'U3B', type: 'AND', in: ['nx', 'Bin'], out: 'g2', x: 450, y: 280, part: '7408', name: "(A⊕B)'Bin" },
      { id: 'U4A', type: 'OR', in: ['g1', 'g2'], out: 'bo', x: 620, y: 230, part: '7432', name: 'Borrow', via: [560, 580] }
    ],
    outs: [{ node: 'd', label: 'D' }, { node: 'bo', label: 'Bout' }],
    faults: [
      { comp: 'U2B', mode: 'short', to: 0, explanation: 'The inverter U2B that makes (A⊕B)′ is SHORTED low, so a borrow-in is never passed on when A = B (e.g. 0 − 0 − 1 gives Bout = 0).' },
      { comp: 'U1B', mode: 'floating', pin: 1, explanation: 'The Bin input of the difference XOR is FLOATING (reads 1), so D is inverted whenever Bin = 0.' },
      { comp: 'U3A', mode: 'short', to: 1, explanation: 'The A′B AND gate is SHORTED to Vcc, so Bout is stuck at 1.' }
    ]
  });

  // ===========================================================================
  // PARITY GENERATORS & CHECKERS
  // ===========================================================================
  const parity = (i, ks) => ks.reduce((p, k) => p ^ i[k], 0);
  gateLab({
    id: 'd-parity-gen-even', category: 'Parity', code: 'PARITY // 3-BIT EVEN GENERATOR',
    shortName: 'Even Parity Gen', title: '3-Bit Even Parity Generator',
    spec: 'P = A ⊕ B ⊕ C so that A, B, C, P always contain an even number of 1s',
    inputs: ins('A', 'B', 'C'), truth: (i) => ({ P: parity(i, ['A', 'B', 'C']) }),
    gates: [
      { id: 'U1A', type: 'XOR', in: ['A', 'B'], out: 'x', x: 220, y: 120, part: '7486', name: 'A⊕B' },
      { id: 'U1B', type: 'XOR', in: ['x', 'C'], out: 'p', x: 440, y: 180, part: '7486', name: 'P' }
    ],
    outs: [{ node: 'p', label: 'P' }],
    faults: [
      { comp: 'U1B', mode: 'floating', pin: 1, explanation: 'Input C of the second XOR is FLOATING (reads 1), so P is inverted whenever C = 0. That is odd parity, not even.' },
      { comp: 'U1A', mode: 'short', to: 0, explanation: 'The A⊕B XOR is SHORTED to ground, so P = C and ignores A and B.' }
    ]
  });
  gateLab({
    id: 'd-parity-gen-odd', category: 'Parity', code: 'PARITY // 3-BIT ODD GENERATOR',
    shortName: 'Odd Parity Gen', title: '3-Bit Odd Parity Generator',
    spec: 'P = (A ⊕ B ⊕ C)′ so that A, B, C, P always contain an odd number of 1s',
    inputs: ins('A', 'B', 'C'), truth: (i) => ({ P: 1 - parity(i, ['A', 'B', 'C']) }),
    gates: [
      { id: 'U1A', type: 'XOR', in: ['A', 'B'], out: 'x', x: 220, y: 120, part: '7486', name: 'A⊕B' },
      { id: 'U2A', type: 'XNOR', in: ['x', 'C'], out: 'p', x: 440, y: 180, part: '74266', name: 'P' }
    ],
    outs: [{ node: 'p', label: 'P' }],
    faults: [
      { comp: 'U1A', mode: 'floating', pin: 0, explanation: 'Input A of the first XOR is FLOATING (reads 1), so the A bit is ignored: the parity is wrong in every row where A = 0.' },
      { comp: 'U2A', mode: 'short', to: 1, explanation: 'The XNOR output is SHORTED to Vcc, so P is stuck at 1.' }
    ]
  });
  gateLab({
    id: 'd-parity-chk-even', category: 'Parity', code: 'PARITY // 4-BIT EVEN CHECKER',
    shortName: 'Even Parity Chk', title: '4-Bit Even Parity Checker',
    spec: 'PEC = A ⊕ B ⊕ C ⊕ P | PEC = 1 flags an error (odd number of 1s received)',
    inputs: ins('A', 'B', 'C', 'P'), truth: (i) => ({ PEC: parity(i, ['A', 'B', 'C', 'P']) }),
    gates: [
      { id: 'U1A', type: 'XOR', in: ['A', 'B'], out: 'x', x: 240, y: 100, part: '7486', name: 'A⊕B' },
      { id: 'U1B', type: 'XOR', in: ['C', 'P'], out: 'y', x: 240, y: 270, part: '7486', name: 'C⊕P' },
      { id: 'U1C', type: 'XOR', in: ['x', 'y'], out: 'e', x: 460, y: 185, part: '7486', name: 'PEC', via: [390, 410] }
    ],
    outs: [{ node: 'e', label: 'PEC' }],
    faults: [
      { comp: 'U1B', mode: 'floating', pin: 1, explanation: 'The parity-bit input P is FLOATING (reads 1), so the checker reports an error for every correct even word with P = 0.' },
      { comp: 'U1C', mode: 'short', to: 0, explanation: 'The final XOR is SHORTED to ground, so PEC never flags an error.' },
      { comp: 'U1A', mode: 'short', to: 1, explanation: 'The A⊕B XOR is SHORTED to Vcc, so the A, B half is always seen as odd and the error flag is inverted for many words.' }
    ]
  });
  gateLab({
    id: 'd-parity-chk-odd', category: 'Parity', code: 'PARITY // 4-BIT ODD CHECKER',
    shortName: 'Odd Parity Chk', title: '4-Bit Odd Parity Checker',
    spec: 'PEC = (A ⊕ B ⊕ C ⊕ P)′ | PEC = 1 flags an error (even number of 1s received)',
    inputs: ins('A', 'B', 'C', 'P'), truth: (i) => ({ PEC: 1 - parity(i, ['A', 'B', 'C', 'P']) }),
    gates: [
      { id: 'U1A', type: 'XOR', in: ['A', 'B'], out: 'x', x: 240, y: 100, part: '7486', name: 'A⊕B' },
      { id: 'U1B', type: 'XOR', in: ['C', 'P'], out: 'y', x: 240, y: 270, part: '7486', name: 'C⊕P' },
      { id: 'U2A', type: 'XNOR', in: ['x', 'y'], out: 'e', x: 460, y: 185, part: '74266', name: 'PEC', via: [390, 410] }
    ],
    outs: [{ node: 'e', label: 'PEC' }],
    faults: [
      { comp: 'U1A', mode: 'floating', pin: 1, explanation: 'Input B of U1A is FLOATING (reads 1), so the B bit is ignored and errors are missed or invented whenever B = 0.' },
      { comp: 'U2A', mode: 'short', to: 0, explanation: 'The XNOR output is SHORTED to ground, so PEC never flags an error.' }
    ]
  });

  // ===========================================================================
  // 4-BIT ARITHMETIC — IC-level schematics
  // ===========================================================================
  const A4 = ['A3', 'A2', 'A1', 'A0']; const B4 = ['B3', 'B2', 'B1', 'B0'];
  const bitsCol = (u, names, inp) => names.map((n) => {
    const [px, py] = u.pin(n);
    return S.bit(px - 70, py, n, inp[n]) + S.wire([[px - 36, py], [px, py]], S.COL.sig, 2);
  }).join('');
  const lampsCol = (u, names, x, vals, mapName = (n) => n) => names.map((n) => {
    const [px, py] = u.pin(n);
    return S.wire([[px, py], [x - 10, py]], S.COL.sig, 2) + S.lamp(x, py, mapName(n), vals[n] === 1);
  }).join('');
  const gndJumper = (id, [px, py], dir = -1, label = 'J1') => {
    const x2 = px + dir * 40;
    return S.group(id, [Math.min(px, x2) - 6, py - 12, 52, 44],
      S.line(px, py, x2, py, S.COL.part, 2.4) + S.txt((px + x2) / 2, py - 5, label, { cls: 'comp-label', fill: S.COL.lbl, size: 10 })) +
      S.gnd(x2, py);
  };

  // 7483 4-bit ripple-carry adder
  const P7483 = { L: [...A4, ...B4, 'C0'], R: ['S3', 'S2', 'S1', 'S0', 'C4'] };
  const u7483 = () => S.ic('U1', 300, 30, 150, 330, '7483', '4-bit adder', P7483);
  const pin7483 = (n, dx) => ({ x: u7483().pin(n)[0] + dx, y: u7483().pin(n)[1] });
  digitalLab({
    id: 'd-7483', category: '4-Bit Arithmetic', code: '4-BIT // 7483 ADDER',
    shortName: '7483 4-Bit Adder', title: '4-Bit Binary Adder (7483, Ripple Carry)',
    spec: 'C4 S3 S2 S1 S0 = A3..A0 + B3..B0 + C0 | C0 tied to GND through jumper J1',
    inputs: ins(...A4, ...B4),
    truth: (i) => { const s = num(i, A4) + num(i, B4); return { C4: s >> 4, S: bin(s, 4) }; },
    components: [{ id: 'U1', name: 'U1 (7483 4-bit adder IC)' }, { id: 'J1', name: 'J1 (C0 → GND jumper)' }],
    probes: [
      { id: 'TP1', node: 'C0', label: 'TP1 (U1 C0 pin)', ...pin7483('C0', -6) },
      { id: 'TP2', node: 'S0', label: 'TP2 (S0)', ...pin7483('S0', 60) },
      { id: 'TP3', node: 'S1', label: 'TP3 (S1)', ...pin7483('S1', 60) },
      { id: 'TP4', node: 'S2', label: 'TP4 (S2)', ...pin7483('S2', 60) },
      { id: 'TP5', node: 'S3', label: 'TP5 (S3)', ...pin7483('S3', 60) },
      { id: 'TP6', node: 'C4', label: 'TP6 (C4 carry out)', ...pin7483('C4', 60) }
    ],
    evaluate(f, i) {
      const b = { ...i }; if (is(f, 'U1', 'floating')) b.B2 = 1;
      const c0 = is(f, 'J1', 'open') ? 'Z' : 0;
      let s = num(i, A4) + num(b, B4) + (c0 === 'Z' ? 1 : 0);
      if (is(f, 'U1', 'short')) s &= ~2;
      const v = { C0: c0, C4: (s >> 4) & 1 };
      [0, 1, 2, 3].forEach((k) => { v[`S${k}`] = (s >> k) & 1; });
      v.S = bin(s, 4);
      return v;
    },
    outputs: [{ label: 'C4', get: (v) => v.C4 }, { label: 'S', get: (v) => v.S }],
    faults: [
      { comp: 'J1', mode: 'open', explanation: 'Jumper J1 tying C0 to ground is OPEN, so C0 FLOATS. TTL reads it as 1 and every sum comes out one too high (0 + 0 = 0001). TP1 shows ~1.5 V instead of 0 V.' },
      { comp: 'U1', mode: 'floating', explanation: 'The wire to U1\'s B2 pin is broken, leaving B2 FLOATING (reads 1). Whenever B2 should be 0, the sum is 4 too high.' },
      { comp: 'U1', mode: 'short', explanation: 'U1\'s S1 output pin is SHORTED to ground, so S1 is stuck at 0 and any sum with bit 1 set reads 2 low.' }
    ],
    render({ inp, vals, fault }) {
      const u = u7483();
      void fault;
      return u.svg + bitsCol(u, [...A4, ...B4], inp) + gndJumper('J1', u.pin('C0')) +
        lampsCol(u, ['S3', 'S2', 'S1', 'S0', 'C4'], 700, vals);
    }
  });

  // 4-bit carry look-ahead adder (block level: P/G generators, 74182-style CLA logic, sum XORs)
  (function cla() {
    const u1 = { x: 190, y: 30, w: 110, h: 150 }; const u2 = { x: 190, y: 215, w: 110, h: 150 };
    const u3 = { x: 400, y: 120, w: 120, h: 200 }; const u4 = { x: 600, y: 30, w: 90, h: 240 };
    const pins = {
      U1: { L: ['A,B'], R: ['P3', 'P2', 'P1', 'P0'] }, U2: { L: ['A,B'], R: ['G3', 'G2', 'G1', 'G0'] },
      U3: { L: ['P', 'G'], R: ['C1', 'C2', 'C3', 'C4'], B: ['C0'] }, U4: { L: ['P', 'C'], R: ['S3', 'S2', 'S1', 'S0'] }
    };
    const mk = (id, b, title, sub) => S.ic(id, b.x, b.y, b.w, b.h, title, sub, pins[id]);
    const boxes = () => ({ U1: mk('U1', u1, '7486', 'P = A⊕B'), U2: mk('U2', u2, '7408', 'G = A·B'), U3: mk('U3', u3, '74182', 'CLA logic'), U4: mk('U4', u4, '7486', 'S = P⊕C') });
    const B0 = boxes();
    digitalLab({
      id: 'd-cla', category: '4-Bit Arithmetic', code: '4-BIT // CARRY LOOK-AHEAD',
      shortName: 'CLA Adder', title: '4-Bit Carry Look-Ahead Adder',
      spec: 'Pi = Ai ⊕ Bi, Gi = Ai·Bi | C1 = G0 + P0C0, C2 = G1 + P1G0 + P1P0C0, … | Si = Pi ⊕ Ci | C0 = 0',
      inputs: ins(...A4, ...B4),
      truth: (i) => { const s = num(i, A4) + num(i, B4); return { C4: s >> 4, S: bin(s, 4) }; },
      components: [
        { id: 'U1', name: 'U1 (7486: propagate Pi = Ai⊕Bi)' }, { id: 'U2', name: 'U2 (7408: generate Gi = Ai·Bi)' },
        { id: 'U3', name: 'U3 (74182-style carry look-ahead logic)' }, { id: 'U4', name: 'U4 (7486: sum Si = Pi⊕Ci)' }
      ],
      probes: [
        { id: 'TP1', node: 'P2', label: 'TP1 (P2 propagate)', x: B0.U1.pin('P2')[0] + 12, y: B0.U1.pin('P2')[1] },
        { id: 'TP2', node: 'G1', label: 'TP2 (G1 generate)', x: B0.U2.pin('G1')[0] + 12, y: B0.U2.pin('G1')[1] },
        { id: 'TP3', node: 'C1', label: 'TP3 (C1)', x: B0.U3.pin('C1')[0] + 16, y: B0.U3.pin('C1')[1] },
        { id: 'TP4', node: 'C2', label: 'TP4 (C2)', x: B0.U3.pin('C2')[0] + 16, y: B0.U3.pin('C2')[1] },
        { id: 'TP5', node: 'C3', label: 'TP5 (C3)', x: B0.U3.pin('C3')[0] + 16, y: B0.U3.pin('C3')[1] },
        { id: 'TP6', node: 'C4', label: 'TP6 (C4 carry out)', x: B0.U3.pin('C4')[0] + 16, y: B0.U3.pin('C4')[1] }
      ],
      evaluate(f, i) {
        const v = { C0: 0 };
        [0, 1, 2, 3].forEach((k) => {
          const a = (is(f, 'U1', 'floating') && k === 2) ? 1 : i[`A${k}`];
          v[`P${k}`] = a ^ i[`B${k}`];
          v[`G${k}`] = i[`A${k}`] & i[`B${k}`];
        });
        if (is(f, 'U2', 'short')) v.G1 = 0;
        let c = 0;
        for (let k = 0; k < 4; k++) {
          c = v[`G${k}`] | (v[`P${k}`] & c);
          v[`C${k + 1}`] = c;
          if (is(f, 'U3', 'short') && k + 1 === 3) { v.C3 = 0; c = 0; }
        }
        let sBits = '';
        for (let k = 3; k >= 0; k--) { v[`S${k}`] = v[`P${k}`] ^ v[`C${k}`]; sBits += v[`S${k}`]; }
        v.S = sBits;
        return v;
      },
      outputs: [{ label: 'C4', get: (v) => v.C4 }, { label: 'S', get: (v) => v.S }],
      faults: [
        { comp: 'U3', mode: 'short', explanation: 'The CLA logic\'s C3 output is SHORTED to ground. Carries into bit 3 are lost, and because C4 = G3 + P3·C3, carries past bit 3 are lost too (e.g. 0100 + 0100 = 0000 with no carry-out instead of 1000).' },
        { comp: 'U2', mode: 'short', explanation: 'U2\'s G1 output is SHORTED low, so bit 1 can never generate a carry: 0010 + 0010 gives 0000 instead of 0100.' },
        { comp: 'U1', mode: 'floating', explanation: 'U1\'s A2 input pin is FLOATING (reads 1). P2 = 1 ⊕ B2 is wrong whenever A2 = 0, but G2 (made in U2) is still right, so only the sum and propagated carries are corrupted.' }
      ],
      render({ inp, vals }) {
        const B = boxes(); let s = '';
        const all = [...A4, ...B4];
        all.forEach((n, k) => { const y = 40 + k * 41; s += S.bit(60, y, n, inp[n]) + S.wire([[90, y], [120, y]], S.COL.sig, 2) + S.dot(120, y); });
        s += S.line(120, 40, 120, 327, S.COL.sig, 5);
        s += S.wire([[120, B.U1.pin('A,B')[1]], B.U1.pin('A,B')], S.COL.sig, 5) + S.wire([[120, B.U2.pin('A,B')[1]], B.U2.pin('A,B')], S.COL.sig, 5);
        s += B.U1.svg + B.U2.svg + B.U3.svg + B.U4.svg;
        // P bus & G bus into U3, P bus to U4, C bus to U4
        const pBus = 340; const gBus = 355;
        ['P3', 'P2', 'P1', 'P0'].forEach((n) => { const [x, y] = B.U1.pin(n); s += S.wire([[x, y], [pBus, y]], S.COL.sig, 2) + S.dot(pBus, y); });
        ['G3', 'G2', 'G1', 'G0'].forEach((n) => { const [x, y] = B.U2.pin(n); s += S.wire([[x, y], [gBus, y]], S.COL.sig, 2) + S.dot(gBus, y); });
        s += S.line(pBus, B.U1.pin('P3')[1], pBus, B.U3.pin('P')[1], S.COL.sig, 5) + S.wire([[pBus, B.U3.pin('P')[1]], B.U3.pin('P')], S.COL.sig, 5);
        s += S.line(gBus, B.U3.pin('G')[1], gBus, B.U2.pin('G0')[1], S.COL.sig, 5) + S.wire([[gBus, B.U3.pin('G')[1]], B.U3.pin('G')], S.COL.sig, 5);
        s += S.wire([[pBus, B.U1.pin('P3')[1]], [pBus, 16], [566, 16], [566, B.U4.pin('P')[1]], B.U4.pin('P')], S.COL.sig, 5);
        { const [x, y] = B.U3.pin('C0'); s += S.gnd(x, y) + S.txt(x + 26, y + 12, 'C0 = 0', { size: 9.5 }); }
        const cBus = 578;
        ['C1', 'C2', 'C3'].forEach((n) => { const [x, y] = B.U3.pin(n); s += S.wire([[x, y], [cBus, y]], S.COL.sig, 2) + S.dot(cBus, y); });
        s += S.line(cBus, B.U3.pin('C1')[1], cBus, B.U3.pin('C3')[1], S.COL.sig, 5) + S.wire([[cBus, B.U4.pin('C')[1]], B.U4.pin('C')], S.COL.sig, 5);
        ['S3', 'S2', 'S1', 'S0'].forEach((n) => { const [x, y] = B.U4.pin(n); s += S.wire([[x, y], [762, y]], S.COL.sig, 2) + S.lamp(772, y, n, vals[n] === 1); });
        const [cx, cy] = B.U3.pin('C4');
        s += S.wire([[cx, cy], [cx + 14, cy], [cx + 14, 360], [762, 360]], S.COL.sig, 2) + S.lamp(772, 360, 'C4', vals.C4 === 1);
        return s;
      }
    });
  })();

  // 7485 4-bit magnitude comparator
  (function cmp() {
    const box = [300, 30, 150, 270];
    const pins = { L: [...A4, ...B4], R: ['A>B', 'A=B', 'A<B'], B: ['I<', 'I=', 'I>'] };
    const U = () => S.ic('U1', box[0], box[1], box[2], box[3], '7485', 'comparator', pins);
    const u0 = U();
    digitalLab({
      id: 'd-7485', category: '4-Bit Arithmetic', code: '4-BIT // 7485 COMPARATOR',
      shortName: '7485 Comparator', title: '4-Bit Magnitude Comparator (7485)',
      spec: 'Outputs A>B, A=B, A<B | Cascade inputs for a single stage: I(A<B) = 0, I(A=B) = 1 (J3 to +5 V), I(A>B) = 0',
      inputs: ins(...A4, ...B4),
      truth: (i) => { const a = num(i, A4); const b = num(i, B4); return { 'A>B': +(a > b), 'A=B': +(a === b), 'A<B': +(a < b) }; },
      components: [
        { id: 'U1', name: 'U1 (7485 magnitude comparator)' }, { id: 'J1', name: 'J1 (I(A<B) → GND)' },
        { id: 'J2', name: 'J2 (I(A>B) → GND)' }, { id: 'J3', name: 'J3 (I(A=B) → +5 V)' }
      ],
      probes: [
        { id: 'TP1', node: 'Ieq', label: 'TP1 (Cascade input I(A=B))', x: u0.pin('I=')[0], y: u0.pin('I=')[1] + 14 },
        { id: 'TP2', node: 'gt', label: 'TP2 (A>B output)', x: u0.pin('A>B')[0] + 60, y: u0.pin('A>B')[1] },
        { id: 'TP3', node: 'eq', label: 'TP3 (A=B output)', x: u0.pin('A=B')[0] + 60, y: u0.pin('A=B')[1] },
        { id: 'TP4', node: 'lt', label: 'TP4 (A<B output)', x: u0.pin('A<B')[0] + 60, y: u0.pin('A<B')[1] }
      ],
      evaluate(f, i) {
        const b = { ...i }; if (is(f, 'U1', 'floating')) b.B1 = 1;
        const A = num(i, A4); const Bn = num(b, B4);
        const Ieq = is(f, 'J3', 'short') ? 0 : 1; const Igt = is(f, 'J2', 'open') ? 'Z' : 0; const Ilt = 0;
        let o;
        if (A > Bn) o = [1, 0, 0]; else if (A < Bn) o = [0, 0, 1];
        else if (Ieq) o = [0, 1, 0];
        else { const g = Igt === 'Z' ? 1 : Igt; o = g && !Ilt ? [1, 0, 0] : !g && Ilt ? [0, 0, 1] : g && Ilt ? [0, 0, 0] : [1, 0, 1]; }
        if (is(f, 'U1', 'short')) o[2] = 0;
        return { Ieq, Igt, gt: o[0], eq: o[1], lt: o[2] };
      },
      outputs: [{ label: 'A>B', get: (v) => v.gt }, { label: 'A=B', get: (v) => v.eq }, { label: 'A<B', get: (v) => v.lt }],
      faults: [
        { comp: 'J3', mode: 'short', explanation: 'Cascade input I(A=B) is wired (SHORTED) to GND instead of +5 V. With all three cascade inputs LOW, the 7485 truth table gives A>B = 1 AND A<B = 1 (and A=B = 0) whenever the words are equal.' },
        { comp: 'U1', mode: 'floating', explanation: 'U1\'s B1 input pin is FLOATING (reads 1), so B is compared 2 too high whenever B1 should be 0.' },
        { comp: 'U1', mode: 'short', explanation: 'U1\'s A<B output is SHORTED to ground, so A<B never lights.' }
      ],
      render({ inp, vals }) {
        const u = U();
        const [lx, ly] = u.pin('I<'); const [ex, ey] = u.pin('I='); const [gx, gy] = u.pin('I>');
        const lamp = (n, key) => { const [x, y] = u.pin(n); return S.wire([[x, y], [690, y]], S.COL.sig, 2) + S.lamp(700, y, n, vals[key] === 1); };
        return u.svg + bitsCol(u, [...A4, ...B4], inp) +
          S.group('J1', [lx - 8, ly, 16, 30], S.line(lx, ly, lx, ly + 18, S.COL.part, 2.4)) + S.gnd(lx, ly + 18) +
          S.group('J3', [ex - 8, ey, 16, 40], S.line(ex, ey, ex, ey + 32, S.COL.part, 2.4)) + S.txt(ex, ey + 44, '+5 V', { fill: S.COL.pwr, size: 10, bold: true }) +
          S.group('J2', [gx - 8, gy, 16, 30], S.line(gx, gy, gx, gy + 18, S.COL.part, 2.4)) + S.gnd(gx, gy + 18) +
          S.txt(lx - 22, ly + 14, 'J1', { size: 10 }) + S.txt(ex - 14, ey + 14, 'J3', { size: 10 }) + S.txt(gx + 18, gy + 14, 'J2', { size: 10 }) +
          lamp('A>B', 'gt') + lamp('A=B', 'eq') + lamp('A<B', 'lt');
      }
    });
  })();

  // 2×2 binary multiplier
  gateLab({
    id: 'd-mult-2x2', category: '4-Bit Arithmetic', code: '4-BIT // 2×2 MULTIPLIER',
    shortName: '2×2 Multiplier', title: '2-Bit × 2-Bit Binary Multiplier',
    spec: 'P3..P0 = (A1A0) × (B1B0) | 4 AND partial products + 2 half adders',
    inputs: ins('A1', 'A0', 'B1', 'B0'),
    truth: (i) => { const p = num(i, ['A1', 'A0']) * num(i, ['B1', 'B0']); return { P0: p & 1, P1: (p >> 1) & 1, P2: (p >> 2) & 1, P3: (p >> 3) & 1 }; },
    gates: [
      { id: 'U1A', type: 'AND', in: ['A0', 'B0'], out: 'p0', x: 200, y: 52, part: '7408', name: 'P0' },
      { id: 'U1B', type: 'AND', in: ['A1', 'B0'], out: 't1', x: 200, y: 130, part: '7408', name: 'A1B0' },
      { id: 'U1C', type: 'AND', in: ['A0', 'B1'], out: 't2', x: 200, y: 210, part: '7408', name: 'A0B1' },
      { id: 'U1D', type: 'AND', in: ['A1', 'B1'], out: 't3', x: 200, y: 300, part: '7408', name: 'A1B1' },
      { id: 'U2A', type: 'XOR', in: ['t1', 't2'], out: 'p1', x: 420, y: 150, part: '7486', name: 'P1', via: [340, 360] },
      { id: 'U3A', type: 'AND', in: ['t1', 't2'], out: 'c1', x: 420, y: 240, part: '7408', name: 'carry', via: [340, 360] },
      { id: 'U2B', type: 'XOR', in: ['t3', 'c1'], out: 'p2', x: 620, y: 255, part: '7486', name: 'P2', via: [580, 550] },
      { id: 'U3B', type: 'AND', in: ['t3', 'c1'], out: 'p3', x: 620, y: 340, part: '7408', name: 'P3', via: [580, 550] }
    ],
    lampX: 785,
    outs: [{ node: 'p3', label: 'P3', via: 750 }, { node: 'p2', label: 'P2', via: 750 }, { node: 'p1', label: 'P1' }, { node: 'p0', label: 'P0' }],
    faults: [
      { comp: 'U3A', mode: 'short', to: 0, explanation: 'The half-adder carry AND (U3A) is SHORTED low, so the carry from the P1 column is lost: 3 × 3 = 1001 shows as 0101.' },
      { comp: 'U1C', mode: 'floating', pin: 1, explanation: 'The B1 input of partial-product gate U1C is FLOATING (reads 1), so A0·B1 becomes A0 and products with B1 = 0 come out wrong.' },
      { comp: 'U2A', mode: 'short', to: 1, explanation: 'The P1 XOR is SHORTED to Vcc, so P1 is stuck at 1.' }
    ]
  });

  // 4-bit adder / subtractor with mode control M
  (function addSub() {
    const U1b = [230, 170, 100, 170]; const U2b = [430, 30, 140, 330];
    const p1 = { L: [...B4, 'M'], R: ['X3', 'X2', 'X1', 'X0'] };
    const p2 = { L: [...A4, 'X3', 'X2', 'X1', 'X0', 'C0'], R: ['S3', 'S2', 'S1', 'S0', 'C4'] };
    const mk = () => ({ u1: S.ic('U1', ...U1b, '7486', 'B ⊕ M', p1), u2: S.ic('U2', ...U2b, '7483', '4-bit adder', p2) });
    const m0 = mk();
    digitalLab({
      id: 'd-addsub', category: 'Adder/Subtractor & BCD', code: 'ARITH // ADDER-SUBTRACTOR',
      shortName: 'Adder/Subtractor', title: '4-Bit Adder / Subtractor (Mode M)',
      spec: 'M = 0: S = A + B | M = 1: S = A + B′ + 1 = A − B (C4 = 1 means no borrow) | M feeds the XORs and C0 (via J1)',
      inputs: [...ins(...A4, ...B4), { id: 'M', label: 'M', state: 0 }],
      truth: (i) => {
        const a = num(i, A4); const b = num(i, B4);
        const r = i.M ? a + ((~b) & 15) + 1 : a + b;
        return { C4: (r >> 4) & 1, S: bin(r, 4) };
      },
      components: [
        { id: 'U1', name: 'U1 (7486 quad XOR: B ⊕ M)' }, { id: 'U2', name: 'U2 (7483 4-bit adder)' },
        { id: 'J1', name: 'J1 (M → C0 wire)' }
      ],
      probes: [
        { id: 'TP1', node: 'C0', label: 'TP1 (U2 C0 pin)', x: m0.u2.pin('C0')[0] - 6, y: 372 },
        { id: 'TP2', node: 'X2', label: 'TP2 (U1 out X2 = B2⊕M)', x: m0.u1.pin('X2')[0] + 24, y: m0.u1.pin('X2')[1] },
        { id: 'TP3', node: 'S0', label: 'TP3 (S0)', x: m0.u2.pin('S0')[0] + 50, y: m0.u2.pin('S0')[1] },
        { id: 'TP4', node: 'S2', label: 'TP4 (S2)', x: m0.u2.pin('S2')[0] + 50, y: m0.u2.pin('S2')[1] },
        { id: 'TP5', node: 'C4', label: 'TP5 (C4)', x: m0.u2.pin('C4')[0] + 50, y: m0.u2.pin('C4')[1] }
      ],
      evaluate(f, i) {
        const v = {};
        [0, 1, 2, 3].forEach((k) => { const m = (is(f, 'U1', 'floating') && k === 2) ? 1 : i.M; v[`X${k}`] = i[`B${k}`] ^ m; });
        v.C0 = is(f, 'J1', 'open') ? 'Z' : i.M;
        let r = num(i, A4) + num(v, ['X3', 'X2', 'X1', 'X0']) + (v.C0 === 'Z' ? 1 : v.C0);
        if (is(f, 'U2', 'short')) r &= ~4;
        [0, 1, 2, 3].forEach((k) => { v[`S${k}`] = (r >> k) & 1; });
        v.C4 = (r >> 4) & 1; v.S = bin(r, 4);
        return v;
      },
      outputs: [{ label: 'C4', get: (v) => v.C4 }, { label: 'S', get: (v) => v.S }],
      faults: [
        { comp: 'J1', mode: 'open', explanation: 'Wire J1 from M to C0 is OPEN, so C0 FLOATS HIGH. Subtraction still works (M = 1 anyway), but every addition (M = 0) is one too high.' },
        { comp: 'U1', mode: 'floating', explanation: 'The M input of U1\'s third XOR is FLOATING (reads 1), so bit B2 is always inverted and additions come out wrong whenever M = 0.' },
        { comp: 'U2', mode: 'short', explanation: 'U2\'s S2 output is SHORTED to ground, so S2 is stuck at 0.' }
      ],
      render({ inp, vals }) {
        const { u1, u2 } = mk(); let s = u1.svg + u2.svg;
        A4.forEach((n, k) => { const [px, py] = u2.pin(n); const y = 46 + k * 30; s += S.bit(60, y, n, inp[n]) + S.wire([[90, y], [px - 40 - k * 6, y], [px - 40 - k * 6, py], [px, py]], S.COL.sig, 2); });
        B4.forEach((n) => { const [px, py] = u1.pin(n); s += S.bit(px - 120, py, n, inp[n]) + S.wire([[px - 90, py], [px, py]], S.COL.sig, 2); });
        const [mx, my] = u1.pin('M'); s += S.bit(mx - 120, my, 'M', inp.M) + S.wire([[mx - 90, my], [mx, my]], S.COL.sig, 2);
        s += S.dot(mx - 70, my) + S.wire([[mx - 70, my], [mx - 70, 378], [390, 378]], S.COL.sig, 2);
        const [cx, cy] = u2.pin('C0');
        s += S.group('J1', [386, 370, 30, 20], S.line(390, 378, 410, 378, S.COL.part, 2.4) + S.txt(400, 372, 'J1', { cls: 'comp-label', fill: S.COL.lbl, size: 10 })) +
          S.wire([[410, 378], [cx - 6, 378], [cx - 6, cy], [cx, cy]], S.COL.sig, 2);
        ['X3', 'X2', 'X1', 'X0'].forEach((n, k) => { const [ax, ay] = u1.pin(n); const [bx, by] = u2.pin(n); const jx = 370 + k * 8; s += S.wire([[ax, ay], [jx, ay], [jx, by], [bx, by]], S.COL.sig, 2); });
        ['S3', 'S2', 'S1', 'S0', 'C4'].forEach((n) => { const [x, y] = u2.pin(n); s += S.wire([[x, y], [740, y]], S.COL.sig, 2) + S.lamp(750, y, n, vals[n] === 1); });
        return s;
      }
    });
  })();

  // BCD adder: 7483 + correction logic (K + Z3Z2 + Z3Z1) + second 7483 adding 0110
  (function bcd() {
    const U1b = [150, 40, 110, 300]; const U2b = [600, 50, 110, 280];
    const p1 = { L: [...A4, ...B4], R: ['Z3', 'Z2', 'Z1', 'Z0', 'K'] };
    const p2 = { L: ['Z3', 'Z2', 'Z1', 'Z0', 'B2', 'B1'], R: ['S3', 'S2', 'S1', 'S0'] };
    const mk = () => ({ u1: S.ic('U1', ...U1b, '7483', 'binary sum', p1), u2: S.ic('U2', ...U2b, '7483', '+0110 fix', p2) });
    const m0 = mk();
    const g = { U3A: [360, 270], U3B: [360, 330], U4A: [470, 300] };
    const valid = (i) => num(i, A4) <= 9 && num(i, B4) <= 9;
    digitalLab({
      id: 'd-bcd', category: 'Adder/Subtractor & BCD', code: 'ARITH // BCD ADDER',
      shortName: 'BCD Adder', title: 'BCD Adder (2 × 7483 + Correction Logic)',
      spec: 'Z = A + B (binary) | Cout = K + Z3Z2 + Z3Z1 | if Cout = 1 add 0110 | inputs must be valid BCD (0–9)',
      inputs: ins(...A4, ...B4), validInput: valid,
      truth: (i) => { const s = num(i, A4) + num(i, B4); return { Cout: +(s > 9), S: bin(s > 9 ? s - 10 : s, 4) }; },
      components: [
        { id: 'U1', name: 'U1 (7483 binary adder)' }, { id: 'U3A', name: 'U3A (7408 AND: Z3·Z2)' },
        { id: 'U3B', name: 'U3B (7408 AND: Z3·Z1)' }, { id: 'U4A', name: 'U4A (3-input OR: Cout)' },
        { id: 'U2', name: 'U2 (7483 correction adder)' }
      ],
      probes: [
        { id: 'TP1', node: 'K', label: 'TP1 (U1 carry K)', x: m0.u1.pin('K')[0] + 4, y: m0.u1.pin('K')[1] },
        { id: 'TP2', node: 'z32', label: 'TP2 (U3A out Z3Z2)', x: g.U3A[0] + 84, y: g.U3A[1] },
        { id: 'TP3', node: 'z31', label: 'TP3 (U3B out Z3Z1)', x: g.U3B[0] + 84, y: g.U3B[1] },
        { id: 'TP4', node: 'cout', label: 'TP4 (Cout / correction)', x: g.U4A[0] + 84, y: g.U4A[1] }
      ],
      evaluate(f, i) {
        const z = num(i, A4) + num(i, B4);
        const Z = [0, 1, 2, 3].map((k) => (z >> k) & 1); const K = (z >> 4) & 1;
        let z32 = Z[3] & Z[2]; let z31 = Z[3] & Z[1];
        if (is(f, 'U3B', 'short')) z31 = 0;
        if (is(f, 'U3A', 'short')) z32 = 0;
        const kIn = is(f, 'U4A', 'floating') ? 1 : K;
        const cout = kIn | z32 | z31;
        const add = (cout ? 6 : 0) | (is(f, 'U2', 'floating') ? 2 : 0);
        const s = ((z & 15) + add) & 15;
        const v = { K, z32, z31, cout, S: bin(s, 4) };
        [0, 1, 2, 3].forEach((k) => { v[`S${k}`] = (s >> k) & 1; v[`Z${k}`] = Z[k]; });
        return v;
      },
      outputs: [{ label: 'Cout', get: (v) => v.cout }, { label: 'S', get: (v) => v.S }],
      faults: [
        { comp: 'U3B', mode: 'short', explanation: 'U3B (Z3·Z1) is SHORTED low, so binary sums of 10 and 11 (1010, 1011) are never corrected: 5 + 5 shows 1010 with Cout = 0 instead of 1 0000.' },
        { comp: 'U4A', mode: 'floating', explanation: 'The K input of the correction OR is FLOATING (reads 1), so Cout is always 1 and 0110 is added to every result: 2 + 3 shows 1 1011.' },
        { comp: 'U2', mode: 'floating', explanation: 'U2\'s B1 input is FLOATING (reads 1), so the correction adder always adds at least 0010 and results without correction come out 2 too high.' }
      ],
      render({ inp, vals }) {
        const { u1, u2 } = mk(); let s = u1.svg + u2.svg + bitsCol(u1, [...A4, ...B4], inp);
        const tapX = { Z3: 296, Z2: 311, Z1: 326 };
        ['Z3', 'Z2', 'Z1', 'Z0'].forEach((n, k) => {
          const [ax, ay] = u1.pin(n); const [bx, by] = u2.pin(n); const jx = 560 + k * 7;
          s += S.wire([[ax, ay], [jx, ay], [jx, by], [bx, by]], S.COL.sig, 2);
          if (tapX[n]) s += S.dot(tapX[n], ay);
        });
        const pin = (id, k, n) => S.gatePins(id === 'U4A' ? 'OR' : 'AND', g[id][0], g[id][1], n).ins[k];
        const zy = (n) => u1.pin(n)[1];
        s += S.wire([[tapX.Z3, zy('Z3')], [tapX.Z3, pin('U3B', 0, 2)[1]], pin('U3B', 0, 2)], S.COL.sig, 2) +
          S.wire([[tapX.Z3, pin('U3A', 0, 2)[1]], pin('U3A', 0, 2)], S.COL.sig, 2) + S.dot(tapX.Z3, pin('U3A', 0, 2)[1]) +
          S.wire([[tapX.Z2, zy('Z2')], [tapX.Z2, pin('U3A', 1, 2)[1]], pin('U3A', 1, 2)], S.COL.sig, 2) +
          S.wire([[tapX.Z1, zy('Z1')], [tapX.Z1, pin('U3B', 1, 2)[1]], pin('U3B', 1, 2)], S.COL.sig, 2);
        const [kx, ky] = u1.pin('K');
        s += S.wire([[kx, ky], [280, ky], [280, 378], [462, 378], [462, pin('U4A', 2, 3)[1]], pin('U4A', 2, 3)], S.COL.sig, 2);
        s += S.wire([[g.U3A[0] + 70, g.U3A[1]], [445, g.U3A[1]], [445, pin('U4A', 0, 3)[1]], pin('U4A', 0, 3)], S.COL.sig, 2);
        s += S.wire([[g.U3B[0] + 70, g.U3B[1]], [455, g.U3B[1]], [455, pin('U4A', 1, 3)[1]], pin('U4A', 1, 3)], S.COL.sig, 2);
        s += S.gate('U3A', 'AND', g.U3A[0], g.U3A[1], 2, '7408') + S.gate('U3B', 'AND', g.U3B[0], g.U3B[1], 2, '7408') +
          S.gate('U4A', 'OR', g.U4A[0], g.U4A[1], 3, '');
        const co = [g.U4A[0] + 70, g.U4A[1]];
        const [b2x, b2y] = u2.pin('B2'); const [b1x, b1y] = u2.pin('B1');
        s += S.wire([co, [575, co[1]], [575, b1y], [b1x, b1y]], S.COL.sig, 2) + S.dot(575, b1y) + S.wire([[575, b1y], [575, b2y], [b2x, b2y]], S.COL.sig, 2) +
          S.dot(575, co[1]) + S.wire([[575, co[1]], [575, 360], [762, 360]], S.COL.sig, 2) + S.lamp(772, 360, 'Cout', vals.cout === 1);
        ['S3', 'S2', 'S1', 'S0'].forEach((n) => { const [x, y] = u2.pin(n); s += S.wire([[x, y], [762, y]], S.COL.sig, 2) + S.lamp(772, y, n, vals[n] === 1); });
        return s;
      }
    });
  })();
})();
