/*
 * DeadBread lab kit: schematic drawing primitives + lab builders.
 *
 * Every lab is built from a circuit MODEL (a function of the injected fault and
 * the switch inputs), so healthy and faulty readings are computed, not typed.
 * Labs register themselves into DB.labs.analog / DB.labs.digital.
 */
(function () {
  'use strict';

  const DB = (window.DB = window.DB || {});
  DB.labs = { analog: [], digital: [] };

  // ===========================================================================
  // 1. SVG PRIMITIVES  (viewBox 0 0 820 390)
  // ===========================================================================
  const COL = {
    sig: '#38bdf8', pwr: '#ef4444', gnd: '#64748b', part: '#f59e0b',
    lbl: '#e2e8f0', sub: '#94a3b8', body: '#0c121e', ic: '#a78bfa', on: '#fbbf24'
  };
  const FONT = 'JetBrains Mono';

  const esc = (s) => String(s).replace(/&(?!amp;|lt;|gt;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function txt(x, y, s, o = {}) {
    s = esc(s);
    return `<text${o.cls ? ` class="${o.cls}"` : ''} x="${x}" y="${y}" fill="${o.fill || COL.sub}" font-size="${o.size || 11}" font-family="${FONT}" text-anchor="${o.anchor || 'middle'}"${o.bold ? ' font-weight="bold"' : ''}>${s}</text>`;
  }
  function line(x1, y1, x2, y2, color = COL.sig, w = 2.5) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  }
  function wire(pts, color = COL.sig, w = 2.5) {
    return `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  function dot(x, y, color = COL.sig) {
    return `<circle cx="${x}" cy="${y}" r="3.6" fill="${color}"/>`;
  }
  function gnd(x, y) {
    return line(x, y, x, y + 10, COL.gnd) + line(x - 13, y + 10, x + 13, y + 10, '#94a3b8') +
      line(x - 8, y + 15, x + 8, y + 15, '#94a3b8', 2) + line(x - 3, y + 20, x + 3, y + 20, '#94a3b8', 1.6);
  }
  function rail(x, y, label, color = COL.pwr) {
    return line(x - 14, y, x + 14, y, color, 2.5) + txt(x, y - 7, label, { fill: color, size: 11, bold: true });
  }
  function group(id, box, inner) {
    return `<g class="comp-group" data-comp="${id}"><rect class="comp-hit-box" x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" rx="8" fill="transparent" stroke="transparent"/>${inner}</g>`;
  }
  function compLabel(lx, ly, label, anchor) {
    return String(label).split('|').map((s, i) => txt(lx, ly + i * 13, s, {
      anchor, cls: i === 0 ? 'comp-label' : '', fill: i === 0 ? COL.lbl : COL.sub, size: i === 0 ? 12 : 10.5
    })).join('');
  }

  // Generic two-terminal part drawn between p1 and p2 (body drawn along +x, rotated).
  function twoTerm(id, p1, p2, body, bodyLen, label, o = {}) {
    const [x1, y1] = p1; const [x2, y2] = p2;
    const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2;
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const ux = (x2 - x1) / len; const uy = (y2 - y1) / len; const h = bodyLen / 2;
    const a = [mx - ux * h, my - uy * h]; const b = [mx + ux * h, my + uy * h];
    const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    const horiz = Math.abs(uy) < 0.5;
    const side = o.side || (horiz ? 'top' : 'right');
    const nLines = String(label).split('|').length;
    let lx; let ly; let anchor;
    if (side === 'top') { lx = mx; ly = my - (o.gap || 17) - (nLines - 1) * 13; anchor = 'middle'; }
    else if (side === 'bottom') { lx = mx; ly = my + (o.gap || 28); anchor = 'middle'; }
    else if (side === 'left') { lx = mx - (o.gap || 20); ly = my + 4 - (nLines - 1) * 6; anchor = 'end'; }
    else { lx = mx + (o.gap || 20); ly = my + 4 - (nLines - 1) * 6; anchor = 'start'; }
    const box = horiz ? [mx - h - 6, my - 18, bodyLen + 12, 36] : [mx - 18, my - h - 6, 36, bodyLen + 12];
    const c = o.color || COL.sig;
    return group(id, box,
      wire([p1, a], c) + wire([b, p2], c) +
      `<g transform="translate(${mx} ${my}) rotate(${ang})">${body}</g>` +
      compLabel(lx, ly, label, anchor));
  }

  const BODY = {
    res: `<polyline points="-22,0 -18,-7 -11,7 -4,-7 3,7 10,-7 17,7 22,0" fill="none" stroke="${COL.part}" stroke-width="2.5" stroke-linejoin="round"/>`,
    cap: `<line x1="-4" y1="-14" x2="-4" y2="14" stroke="${COL.sig}" stroke-width="3"/><line x1="4" y1="-14" x2="4" y2="14" stroke="${COL.sig}" stroke-width="3"/>`,
    ecap: `<line x1="-4" y1="-14" x2="-4" y2="14" stroke="${COL.sig}" stroke-width="3"/><path d="M7 -14 Q2 0 7 14" fill="none" stroke="${COL.sig}" stroke-width="3"/><path d="M-13 -13 h6 M-10 -16 v6" stroke="${COL.lbl}" stroke-width="1.5"/>`,
    diode: (glow) => `<polygon points="-11,-11 -11,11 9,0" fill="${glow ? COL.on : COL.body}" stroke="${COL.part}" stroke-width="2.4" stroke-linejoin="round"/><line x1="10" y1="-11" x2="10" y2="11" stroke="${COL.part}" stroke-width="2.8"/>`,
    led: (glow) => BODY.diode(glow) +
      `<path d="M0 -14 l7 -9 M3 -24 l4 1 l-1 4 M8 -11 l7 -9 M11 -21 l4 1 l-1 4" fill="none" stroke="${glow ? COL.on : COL.sub}" stroke-width="1.6"/>` +
      (glow ? '<circle cx="0" cy="0" r="17" fill="rgba(251,191,36,0.18)"/>' : ''),
    bat: `<line x1="-5" y1="-15" x2="-5" y2="15" stroke="${COL.lbl}" stroke-width="2.4"/><line x1="5" y1="-8" x2="5" y2="8" stroke="${COL.lbl}" stroke-width="4.5"/><path d="M-15 -16 h7 M-11.5 -19.5 v7" stroke="${COL.pwr}" stroke-width="1.8"/>`,
    sw: (closed) => `<circle cx="-16" cy="0" r="3.2" fill="${COL.body}" stroke="${COL.lbl}" stroke-width="2"/><circle cx="16" cy="0" r="3.2" fill="${COL.body}" stroke="${COL.lbl}" stroke-width="2"/>` +
      (closed ? line(-13, 0, 13, 0, COL.on, 2.6) : line(-13, -1, 13, -14, COL.lbl, 2.6))
  };

  const S = {
    COL, txt, line, wire, dot, gnd, rail, group,
    res: (id, p1, p2, label, o) => twoTerm(id, p1, p2, BODY.res, 44, label, o),
    cap: (id, p1, p2, label, o = {}) => twoTerm(id, p1, p2, o.polar ? BODY.ecap : BODY.cap, 10, label, o),
    // diode: p1 = ANODE, p2 = CATHODE
    diode: (id, p1, p2, label, o = {}) => twoTerm(id, p1, p2, BODY.diode(o.glow), 24, label, o),
    led: (id, p1, p2, label, o = {}) => twoTerm(id, p1, p2, BODY.led(o.glow), 24, label, o),
    // battery: p1 = POSITIVE terminal
    bat: (id, p1, p2, label, o) => twoTerm(id, p1, p2, BODY.bat, 12, label, o),
    sw: (id, p1, p2, label, o = {}) => twoTerm(id, p1, p2, BODY.sw(o.closed), 36, label, o),

    // AC source centred at (x,y): terminals (x,y-24) top, (x,y+24) bottom.
    ac(id, x, y, label) {
      return group(id, [x - 30, y - 30, 60, 60],
        `<circle cx="${x}" cy="${y}" r="24" fill="${COL.body}" stroke="${COL.sig}" stroke-width="2.5"/>` +
        `<path d="M${x - 13} ${y} Q${x - 6.5} ${y - 14} ${x} ${y} T${x + 13} ${y}" fill="none" stroke="${COL.sig}" stroke-width="2.2"/>` +
        compLabel(x - 32, y - 2, label, 'end'));
    },
    // DC source: + terminal top (x,y-24)
    dc(id, x, y, label) {
      return group(id, [x - 30, y - 30, 60, 60],
        `<circle cx="${x}" cy="${y}" r="24" fill="${COL.body}" stroke="${COL.pwr}" stroke-width="2.5"/>` +
        txt(x, y - 4, '+', { fill: COL.pwr, size: 15, bold: true }) + txt(x, y + 15, '−', { fill: COL.sub, size: 15, bold: true }) +
        compLabel(x - 32, y - 2, label, 'end'));
    },
    // NPN transistor, circle centre (x,y). Pins: B (x-34,y)  C (x+12,y-34)  E (x+12,y+34)
    npn(id, x, y, label, o = {}) {
      const c = COL.part;
      return group(id, [x - 34, y - 30, 64, 60],
        `<circle cx="${x}" cy="${y}" r="22" fill="${COL.body}" stroke="${COL.sub}" stroke-width="1.6"/>` +
        line(x - 34, y, x - 8, y, COL.sig) + line(x - 8, y - 13, x - 8, y + 13, c, 3) +
        line(x - 8, y - 6, x + 12, y - 18, c, 2.4) + line(x + 12, y - 18, x + 12, y - 34, COL.sig) +
        line(x - 8, y + 6, x + 12, y + 18, c, 2.4) + line(x + 12, y + 18, x + 12, y + 34, COL.sig) +
        `<polygon points="${x + 12},${y + 18} ${x + 2},${y + 16} ${x + 7},${y + 9}" fill="${c}"/>` +
        compLabel(x + (o.labelLeft ? -28 : 28), y - 2, label, o.labelLeft ? 'end' : 'start'));
    },
    // Generic IC box. pins: { L:[names], R:[names], T:[names], B:[names] }. Returns { svg, pin(name) }.
    ic(id, x, y, w, h, title, sub, pins) {
      const pos = {}; let stubs = '';
      const place = (names, side) => (names || []).forEach((n, i) => {
        if (!n) return;
        const k = names.length;
        if (side === 'L' || side === 'R') {
          const py = y + ((i + 1) * h) / (k + 1);
          const px = side === 'L' ? x : x + w;
          const ox = side === 'L' ? x - 14 : x + w + 14;
          stubs += line(px, py, ox, py, COL.sig, 2) +
            txt(side === 'L' ? x + 6 : x + w - 6, py + 4, n, { anchor: side === 'L' ? 'start' : 'end', size: 10, fill: COL.lbl });
          pos[n] = [ox, py];
        } else {
          const px = x + ((i + 1) * w) / (k + 1);
          const py = side === 'T' ? y : y + h;
          const oy = side === 'T' ? y - 14 : y + h + 14;
          stubs += line(px, py, px, oy, COL.sig, 2) + txt(px, side === 'T' ? y + 14 : y + h - 6, n, { size: 10, fill: COL.lbl });
          pos[n] = [px, oy];
        }
      });
      place(pins.L, 'L'); place(pins.R, 'R'); place(pins.T, 'T'); place(pins.B, 'B');
      const svg = group(id, [x - 4, y - 4, w + 8, h + 8],
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${COL.body}" stroke="${COL.ic}" stroke-width="2.2"/>` +
        stubs + txt(x + w / 2, y + h / 2 - 2, id, { cls: 'comp-label', fill: COL.lbl, size: 12, bold: true }) +
        (title ? txt(x + w / 2, y + h / 2 + 12, title, { fill: COL.ic, size: 10.5 }) : '') +
        (sub ? txt(x + w / 2, y + h / 2 + 24, sub, { size: 9.5 }) : ''));
      return { svg, pin: (n) => pos[n] };
    },
    // Logic indicator lamp (visual only)
    lamp(x, y, label, on) {
      return `<circle cx="${x}" cy="${y}" r="10" fill="${on ? COL.on : COL.body}" stroke="${on ? COL.on : COL.sub}" stroke-width="2"/>` +
        (on ? `<circle cx="${x}" cy="${y}" r="17" fill="rgba(251,191,36,0.2)"/>` : '') +
        txt(x, y + 27, label, { fill: COL.lbl, size: 11, bold: true });
    },
    // Logic input toggle badge (visual only). Output point at (x+34, y).
    bit(x, y, name, val) {
      return `<rect x="${x - 30}" y="${y - 10}" width="60" height="20" rx="5" fill="${COL.body}" stroke="${val ? COL.on : '#334155'}" stroke-width="1.6"/>` +
        txt(x - 12, y + 4, name, { fill: COL.lbl, size: 10.5, bold: true }) +
        txt(x + 18, y + 4, val ? '1' : '0', { fill: val ? COL.on : COL.sig, size: 11, bold: true });
    }
  };

  // --- Logic gates -----------------------------------------------------------
  function gateInYs(n, y) {
    if (n === 1) return [y];
    const sp = n === 2 ? 20 : n === 3 ? 16 : 13;
    const off = ((n - 1) * sp) / 2;
    return Array.from({ length: n }, (_, i) => y - off + i * sp);
  }
  S.gatePins = (type, x, y, n) => ({
    ins: gateInYs(type === 'NOT' || type === 'BUF' ? 1 : n, y).map((py) => [x, py]),
    out: [x + 70, y]
  });
  S.gate = function gate(id, type, x, y, n, part) {
    const t = type.toUpperCase();
    if (t === 'NOT' || t === 'BUF') n = 1;
    const hh = n <= 2 ? 20 : Math.max(20, (n - 1) * 8 + 10);
    const inv = ['NAND', 'NOR', 'XNOR', 'NOT'].includes(t);
    const ys = gateInYs(n, y);
    const st = `fill="${COL.body}" stroke="${COL.part}" stroke-width="2.2" stroke-linejoin="round"`;
    const back = (bx, py) => { const s = (py - (y - hh)) / (2 * hh); return bx + 24 * s * (1 - s); };
    let body = ''; let leads = ''; let end;
    if (t === 'AND' || t === 'NAND') {
      body = `<path d="M${x + 12} ${y - hh} H${x + 30} A20 ${hh} 0 0 1 ${x + 30} ${y + hh} H${x + 12} Z" ${st}/>`;
      end = x + 50; ys.forEach((py) => { leads += line(x, py, x + 12, py, COL.sig, 2.2); });
    } else if (t === 'OR' || t === 'NOR') {
      body = `<path d="M${x + 8} ${y - hh} Q${x + 38} ${y - hh} ${x + 52} ${y} Q${x + 38} ${y + hh} ${x + 8} ${y + hh} Q${x + 20} ${y} ${x + 8} ${y - hh} Z" ${st}/>`;
      end = x + 52; ys.forEach((py) => { leads += line(x, py, back(x + 8, py), py, COL.sig, 2.2); });
    } else if (t === 'XOR' || t === 'XNOR') {
      body = `<path d="M${x + 14} ${y - hh} Q${x + 42} ${y - hh} ${x + 56} ${y} Q${x + 42} ${y + hh} ${x + 14} ${y + hh} Q${x + 26} ${y} ${x + 14} ${y - hh} Z" ${st}/>` +
        `<path d="M${x + 7} ${y - hh} Q${x + 19} ${y} ${x + 7} ${y + hh}" fill="none" stroke="${COL.part}" stroke-width="2.2"/>`;
      end = x + 56; ys.forEach((py) => { leads += line(x, py, back(x + 7, py), py, COL.sig, 2.2); });
    } else {
      body = `<path d="M${x + 12} ${y - 16} L${x + 46} ${y} L${x + 12} ${y + 16} Z" ${st}/>`;
      end = x + 46; leads += line(x, y, x + 12, y, COL.sig, 2.2);
    }
    let outStart = end;
    if (inv) { body += `<circle cx="${end + 4}" cy="${y}" r="4" ${st}/>`; outStart = end + 8; }
    leads += line(outStart, y, x + 70, y, COL.sig, 2.2);
    return group(id, [x + 2, y - hh - 4, 64, 2 * hh + 22],
      body + leads +
      `<text class="comp-label" x="${x + 33}" y="${y + hh + 13}" fill="${COL.lbl}" font-size="10.5" font-weight="bold" font-family="${FONT}" text-anchor="middle">${id}${part ? `<tspan fill="${COL.sub}" font-weight="normal"> ${part}</tspan>` : ''}</text>`);
  };
  const LOGIC = {
    AND: (a) => +a.every(Boolean), NAND: (a) => +!a.every(Boolean),
    OR: (a) => +a.some(Boolean), NOR: (a) => +!a.some(Boolean),
    XOR: (a) => a.reduce((s, v) => s ^ v, 0), XNOR: (a) => +!a.reduce((s, v) => s ^ v, 0),
    NOT: (a) => +!a[0], BUF: (a) => +a[0]
  };

  // ===========================================================================
  // 2. MEASUREMENT FORMATTING
  // ===========================================================================
  const V_HIGH = 3.6; const V_LOW = 0.15; const V_FLOAT = 1.55;

  function fmtV(v) {
    if (Math.abs(v) < 0.005) return '0.00 V';
    const a = Math.abs(v);
    return (v > 0 ? '+' : '-') + (a >= 10 ? a.toFixed(1) : a.toFixed(2)) + ' V';
  }
  function fmtVpp(v) {
    if (v < 0.005) return '0.00 V';
    if (v < 1) return `${(v * 1000).toFixed(0)} mV`;
    return (v >= 10 ? v.toFixed(1) : v.toFixed(2)) + ' V';
  }
  function fmtHz(f) { return f >= 1000 ? `${+(f / 1000).toFixed(2)} kHz` : `${f} Hz`; }
  const VDIVS = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20];
  function scopeScale(peak, freq) {
    const vd = VDIVS.find((d) => peak / d <= 2.8) || 20;
    const vds = vd < 1 ? `${+(vd * 1000).toFixed(0)}mV` : `${vd}V`;
    let td = '5ms';
    if (freq) {
      const per = 2 / freq / 10;
      td = per >= 1e-3 ? `${+(per * 1e3).toFixed(1)}ms` : `${+(per * 1e6).toFixed(0)}µs`;
    }
    return `CH1: ${vds}/div | ${td}/div`;
  }
  function levelText(v) {
    if (v >= 2.0) return 'LOGIC 1 (HIGH)';
    if (v <= 0.8) return 'LOGIC 0 (LOW)';
    return 'INDETERMINATE';
  }

  // Measure a node: number = DC volts, function(t) with t in [0,1) = one period.
  function measure(x, freq, opts = {}) {
    if (typeof x === 'number') {
      return {
        vdc: fmtV(x), vpp: '0.00 V', freq: opts.logic ? levelText(x) : 'DC', ac: false,
        mean: x, pp: 0, min: x, max: x,
        wave: { type: 'dc', offset: x, amp: 0.01, freq: 1 },
        scale: scopeScale(Math.max(Math.abs(x), 1), null)
      };
    }
    const N = 360; let sum = 0; let mn = Infinity; let mx = -Infinity;
    for (let i = 0; i < N; i++) { const v = x(i / N); sum += v; if (v < mn) mn = v; if (v > mx) mx = v; }
    const mean = sum / N; const pp = mx - mn;
    if (pp < 0.005) return measure(mean, freq, opts);
    return {
      vdc: fmtV(mean), vpp: fmtVpp(pp), freq: fmtHz(freq), ac: true, mean, pp, min: mn, max: mx,
      wave: { type: 'fn', fn: x, offset: mean, amp: Math.max(mx - mean, mean - mn), freq: 1 },
      scale: scopeScale(Math.max(Math.abs(mx), Math.abs(mn)), freq)
    };
  }
  const sameReading = (a, b) => a.vdc === b.vdc && a.vpp === b.vpp && a.freq === b.freq;

  // ===========================================================================
  // 3. LAB ASSEMBLY (shared by analog & digital)
  // ===========================================================================
  const MODE_HINT = {
    open: 'An <strong>OPEN</strong> part carries no current: everything past the break loses the signal, and a part that should drop voltage drops none.',
    short: 'A <strong>SHORTED</strong> part has ~0 V across it (or ties a node hard to GND / the rail): two nodes that should differ read the same.',
    reversed: 'A <strong>REVERSED</strong> part (diode, LED, battery) acts on the wrong polarity: look for a waveform or level that is mirror-imaged.',
    floating: 'A <strong>FLOATING</strong> TTL input is not tied to anything; it sits near 1.5 V and the chip treats it as logic 1 no matter what the switch says.',
    drifted: 'A <strong>DRIFTED</strong> part is still connected but has the wrong value: the shape is right but the level, ripple or attenuation is off.'
  };

  function combos(inputs) {
    if (!inputs || !inputs.length) return [{}];
    const base = {}; inputs.forEach((i) => { base[i.id] = i.state; });
    const out = [base];
    const n = inputs.length;
    for (let m = 0; m < (1 << n); m++) {
      const c = {}; inputs.forEach((inp, k) => { c[inp.id] = (m >> (n - 1 - k)) & 1; });
      if (inputs.some((inp) => c[inp.id] !== base[inp.id])) out.push(c);
    }
    return out;
  }
  const comboStr = (inputs, c) => inputs.map((i) => `${i.label}=${c[i.id]}`).join(', ');

  /*
   * spec: { id, category, code, shortName, title, spec, kind:'analog'|'digital',
   *         inputs?, components:[{id,name}], probes:[{id,label,x,y}],
   *         read(fault, inp) -> { probeId: measurement }, outputs(fault, inp) -> {label: value},
   *         render(fault, inp, ctx) -> svg, faults:[{comp, mode, explanation, symptom?}],
   *         symptomProbe? }
   */
  function assemble(spec, fault, withVariants) {
    const inputs = spec.inputs ? spec.inputs.map((i) => ({ ...i })) : null;
    const all = combos(inputs);

    // Find where the fault shows: first combo with an output mismatch, else any probe mismatch.
    let showCombo = all[0]; let badProbe = null; let outDiff = null; let wrongRows = 0;
    for (const c of all) {
      const h = spec.read(null, c); const f = spec.read(fault, c);
      const diffs = spec.probes.filter((p) => !sameReading(h[p.id], f[p.id]));
      const ho = spec.outputs ? spec.outputs(null, c) : null;
      const fo = spec.outputs ? spec.outputs(fault, c) : null;
      const od = ho ? Object.keys(ho).filter((k) => ho[k] !== fo[k]) : [];
      if (od.length) wrongRows += 1;
      if (!outDiff && od.length) { outDiff = { c, k: od[0], h: ho[od[0]], f: fo[od[0]] }; showCombo = c; }
      if (!badProbe && diffs.length) { badProbe = diffs[0]; if (!outDiff) showCombo = c; }
    }
    // First mismatching probe *at the symptomatic combo*, in probe order (source → output).
    {
      const h = spec.read(null, showCombo); const f = spec.read(fault, showCombo);
      const d = spec.probes.find((p) => !sameReading(h[p.id], f[p.id]));
      if (d) badProbe = d;
    }
    if (inputs) inputs.forEach((i) => { i.state = showCombo[i.id]; });

    // Symptom
    let symptom = fault.symptom;
    if (!symptom) {
      const pre = inputs ? `With ${comboStr(inputs, showCombo)}: ` : '';
      if (outDiff) {
        symptom = `${pre}${outDiff.k} = ${outDiff.f} but it should be ${outDiff.h}.` +
          (spec.kind === 'digital' && all.length > 1 ? ` The output is wrong in ${wrongRows} of ${all.length} truth-table rows.` : '');
      } else if (badProbe) {
        const p = spec.symptomProbe ? spec.probes.find((q) => q.id === spec.symptomProbe) : badProbe;
        const h = spec.read(null, showCombo)[p.id]; const f = spec.read(fault, showCombo)[p.id];
        const show = (m) => (m.ac ? `${m.vdc} DC / ${m.vpp} p-p` : m.vdc);
        symptom = `${pre}${p.label} measures ${show(f)}; the healthy circuit gives ${show(h)}.`;
      } else {
        symptom = 'No measurable difference.';
      }
    }

    const hints = [
      spec.kind === 'digital'
        ? 'Step the switches through the truth table and note which rows are wrong. Then probe from the inputs toward the output.'
        : 'Start at TP1 (the source) and move toward the output. The fault sits between the last test point that matches Healthy Expected and the first that doesn\'t.',
      MODE_HINT[fault.mode],
      badProbe ? `The first test point that disagrees with the healthy reference is <strong>${badProbe.id}</strong> (${badProbe.label}). Check the parts connected to that node.` : 'Compare every node with its healthy reference.'
    ];

    const lab = {
      id: spec.id, category: spec.category, code: spec.code, shortName: spec.shortName, title: spec.title,
      expectedSpec: spec.spec, symptom, hints, inputs,
      // Oscilloscope: signal frequency and the source test point shown as the Vi channel.
      signalFreq: spec.kind === 'analog' ? (spec.freq || null) : null,
      inputProbeId: spec.kind === 'analog' ? spec.probes[0].id : null,
      faultComponent: fault.comp, faultType: fault.mode, faultExplanation: fault.explanation,
      components: spec.components,
      probeMap(inp) {
        const h = spec.read(null, inp || {}); const f = spec.read(fault, inp || {});
        const out = {};
        spec.probes.forEach((p) => {
          const lv = f[p.id]; const hv = h[p.id];
          out[p.id] = {
            label: p.label, x: p.x, y: p.y,
            vdc: lv.vdc, vpp: lv.vpp, freq: lv.freq, wave: lv.wave,
            healthyVdc: hv.vdc, healthyVpp: hv.vpp, healthyFreq: hv.freq, healthyWave: hv.wave, healthyAC: hv.ac,
            scopeScale: (lv.pp >= hv.pp ? lv : hv).scale, _live: lv, _healthy: hv
          };
        });
        return out;
      },
      renderSvg: (inp) => spec.render(fault, inp || {}),
      expectedText(inp) {
        if (!spec.outputs) return '';
        const o = spec.outputs(null, inp || {});
        return Object.keys(o).map((k) => `${k} = ${o[k]}`).join(' · ');
      },
      _spec: spec, _fault: fault
    };
    if (withVariants) {
      lab.drillVariants = spec.faults.slice(1).map((f) => {
        let cached = null;
        return {
          comp: f.comp, mode: f.mode, explanation: f.explanation,
          get lab() { if (!cached) cached = assemble(spec, f, false); return cached; }
        };
      });
    }
    return lab;
  }

  // ===========================================================================
  // 4. ANALOG BUILDER
  // ===========================================================================
  /*
   * def.model(fault, inp) -> { nodeName: number | (t)=>volts }
   * def.probes: [{ id, node, label, x, y }]
   * def.freq: signal frequency in Hz (AC labs)
   * def.render(fault, inp, ctx): ctx.v(node) = mean live voltage, ctx.m(node) = model value
   * def.outputs?(vals, inp) -> { label: text } (e.g. LED ON/OFF)
   */
  function analogLab(def) {
    const read = (fault, inp) => {
      const vals = def.model(fault, inp || {});
      const out = {};
      def.probes.forEach((p) => {
        if (!(p.node in vals)) throw new Error(`${def.id}: model has no node "${p.node}" for ${p.id}`);
        out[p.id] = measure(vals[p.node], def.freq);
      });
      return out;
    };
    const spec = {
      ...def, kind: 'analog', read,
      outputs: def.outputs ? (fault, inp) => def.outputs(def.model(fault, inp || {}), inp || {}) : null,
      render: (fault, inp) => {
        const vals = def.model(fault, inp);
        const v = (n) => measure(vals[n], def.freq).mean;
        return def.render({ fault, inp, v, vals, S });
      }
    };
    const lab = assemble(spec, def.faults[0], true);
    DB.labs.analog.push(lab);
    return lab;
  }

  // ===========================================================================
  // 5. DIGITAL BUILDERS
  // ===========================================================================
  // Node value: 0 | 1 | 'Z' (floating TTL input) | { V: volts } (transistor/switch circuits)
  function toVolts(val) {
    if (val === 1) return V_HIGH;
    if (val === 0) return V_LOW;
    if (val === 'Z') return V_FLOAT;
    return val.V;
  }
  function toLogic(val) {
    if (val === 1 || val === 'Z') return 1;
    if (val === 0) return 0;
    const v = val.V; return v >= 2 ? 1 : v <= 0.8 ? 0 : 'X';
  }

  /*
   * def.evaluate(fault, inp) -> { node: value }
   * def.probes: [{ id, node, label, x, y }]
   * def.outputs: [{ label, node } | { label, get(vals) }]
   * def.render({ fault, inp, vals, healthy, S })
   */
  function digitalLab(def) {
    const read = (fault, inp) => {
      const vals = def.evaluate(fault, inp);
      const out = {};
      def.probes.forEach((p) => {
        if (!(p.node in vals)) throw new Error(`${def.id}: no node "${p.node}" for ${p.id}`);
        out[p.id] = measure(toVolts(vals[p.node]), null, { logic: true });
      });
      return out;
    };
    const outputs = (fault, inp) => {
      const vals = def.evaluate(fault, inp);
      const o = {};
      def.outputs.forEach((q) => { o[q.label] = q.get ? q.get(vals, inp) : toLogic(vals[q.node]); });
      return o;
    };
    const spec = {
      ...def, kind: 'digital', read, outputs,
      render: (fault, inp) => {
        const full = {}; def.inputs.forEach((i) => { full[i.id] = inp[i.id] ?? i.state; });
        return def.render({ fault, inp: full, vals: def.evaluate(fault, full), healthy: def.evaluate(null, full), S, toLogic });
      }
    };
    const lab = assemble(spec, def.faults[0], true);
    DB.labs.digital.push(lab);
    return lab;
  }

  /*
   * Gate-level netlist lab with automatic schematic.
   * def.gates: [{ id, type, in:[node...], out, x, y, part, name?, via?:[x per input] }]
   *   Inputs listed in def.inputs become vertical rails on the left.
   * def.outs: [{ node, label, y? , via? }]  -> output lamps on the right
   * Faults: { comp: gateId, mode:'short', to:0|1 }  output stuck
   *         { comp: gateId, mode:'floating', pin:i } input pin i open (reads HIGH)
   */
  function gateLab(def) {
    const railX = {}; def.inputs.forEach((inp, i) => { railX[inp.id] = (def.railX0 || 36) + i * (def.railGap || 30); });
    const gById = {}; def.gates.forEach((g) => { gById[g.id] = g; });
    const outOf = {}; def.gates.forEach((g) => { outOf[g.out] = g; });

    function evaluate(fault, inp) {
      const vals = {}; def.inputs.forEach((i) => { vals[i.id] = inp[i.id] ?? i.state; });
      def.gates.forEach((g) => {
        const ins = g.in.map((s, k) => {
          if (fault && fault.comp === g.id && fault.mode === 'floating' && fault.pin === k) return 1;
          const v = vals[s]; if (v === undefined) throw new Error(`${def.id}: ${g.id} reads undefined node ${s}`);
          return v === 'Z' ? 1 : v;
        });
        let o = LOGIC[g.type](ins);
        if (fault && fault.comp === g.id && fault.mode === 'short') o = fault.to ?? 0;
        vals[g.out] = o;
      });
      return vals;
    }

    const probes = def.gates.filter((g) => g.probe !== false).map((g, i) => ({
      id: `TP${i + 1}`, node: g.out,
      label: `TP${i + 1} (${g.id} out${g.name ? ` · ${g.name}` : ''})`,
      x: g.x + 82, y: g.y
    }));

    const lampX = def.lampX || 772;
    function render({ inp, vals }) {
      let s = '';
      // rails
      def.inputs.forEach((i, k) => {
        const x = railX[i.id]; const v = inp[i.id];
        s += S.line(x, 40, x, def.railBottom || 372, S.COL.sig, 2);
        s += `<rect x="${x - 13}" y="${6 + (k % 2) * 0}" width="26" height="28" rx="5" fill="${S.COL.body}" stroke="${v ? S.COL.on : '#334155'}" stroke-width="1.6"/>` +
          S.txt(x, 18, i.id, { fill: S.COL.lbl, size: 10, bold: true }) + S.txt(x, 30, v ? '1' : '0', { fill: v ? S.COL.on : S.COL.sig, size: 10, bold: true });
      });
      // connections
      def.gates.forEach((g) => {
        const pins = S.gatePins(g.type, g.x, g.y, g.in.length);
        g.in.forEach((src, k) => {
          const [px, py] = pins.ins[k];
          if (railX[src] !== undefined) {
            s += S.line(railX[src], py, px, py, S.COL.sig, 2) + S.dot(railX[src], py);
          } else {
            const sg = outOf[src]; const [ox, oy] = S.gatePins(sg.type, sg.x, sg.y, sg.in.length).out;
            const cx = (g.via && g.via[k] !== undefined) ? g.via[k] : Math.round((ox + px) / 2);
            s += S.wire([[ox, oy], [cx, oy], [cx, py], [px, py]], S.COL.sig, 2) + S.dot(ox + 12, oy);
          }
        });
      });
      // outputs
      def.outs.forEach((o) => {
        const g = outOf[o.node]; const [ox, oy] = S.gatePins(g.type, g.x, g.y, g.in.length).out;
        const ly = o.y ?? oy;
        const cx = o.via ?? lampX - 40;
        s += S.wire([[ox, oy], [cx, oy], [cx, ly], [lampX - 10, ly]], S.COL.sig, 2);
        s += S.lamp(lampX, ly, o.label, toLogic(vals[o.node]) === 1);
      });
      def.gates.forEach((g) => { s += S.gate(g.id, g.type, g.x, g.y, g.in.length, g.part); });
      return s;
    }

    return digitalLab({
      ...def,
      components: def.components || def.gates.map((g) => ({ id: g.id, name: `${g.id} (${g.part || ''} ${g.type}${g.name ? ` → ${g.name}` : ''})`.replace('( ', '(') })),
      probes: def.probes || probes,
      outputs: def.outs.map((o) => ({ label: o.label, node: o.node })),
      evaluate: def.evaluate || evaluate,
      render: def.render || render
    });
  }

  DB.kit = { S, COL, LOGIC, analogLab, digitalLab, gateLab, measure, toVolts, toLogic, V_HIGH, V_LOW, V_FLOAT, sameReading, combos };
})();
