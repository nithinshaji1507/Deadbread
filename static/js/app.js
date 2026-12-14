(function () {
  'use strict';

  // =========================================================================
  // 1. LAB DATABASE (built by static/js/labs/*.js from circuit models)
  // =========================================================================
  const LAB_DATABASE = window.DB.labs;

  // =========================================================================
  // 2. APPLICATION STATE & DOM REFERENCES
  // =========================================================================
  const state = {
    track: 'analog',
    categoryFilter: 'All',
    labIndex: 0,
    activeProbeId: 'TP1',
    selectedComponentId: '',
    solvedIds: new Set(),
    practiceSolvedTotal: 0,
    score: 0,
    streak: 0,
    hintsRevealed: 0,
    showReferenceWave: false,
    scopeTimeDiv: 'auto',
    digitalInputs: {},
    drillLab: null,
    syllabusNotes: '',
    ttsEnabled: true,
    chatHistory: [],
    geminiEnabled: false
  };

  const el = {
    trackSelector: document.getElementById('track-selector'),
    categoryFilters: document.getElementById('category-filters'),
    levelTabs: document.getElementById('level-tabs'),
    trackInfoPill: document.getElementById('track-info-pill'),
    solvedCount: document.getElementById('solved-count'),
    practiceTotalDisplay: document.getElementById('practice-total-display'),
    streakDisplay: document.getElementById('streak-display'),
    scoreDisplay: document.getElementById('score-display'),
    levelBadge: document.getElementById('level-badge'),
    drillModeBadge: document.getElementById('drill-mode-badge'),
    levelStatusBadge: document.getElementById('level-status-badge'),
    circuitTitle: document.getElementById('circuit-title'),
    expectedSpec: document.getElementById('expected-spec'),
    circuitSymptom: document.getElementById('circuit-symptom'),
    digitalControlsBar: document.getElementById('digital-controls-bar'),
    digitalSwitchButtons: document.getElementById('digital-switch-buttons'),
    digitalExpectedOut: document.getElementById('digital-expected-out'),
    schematicSvg: document.getElementById('schematic-svg'),
    activeProbeLabel: document.getElementById('active-probe-label'),
    probeButtons: document.getElementById('probe-buttons'),
    dmmNodeDesc: document.getElementById('dmm-node-desc'),
    dmmVdc: document.getElementById('dmm-vdc'),
    dmmVpp: document.getElementById('dmm-vpp'),
    dmmFreq: document.getElementById('dmm-freq'),
    beginnerRefValue: document.getElementById('beginner-ref-value'),
    scopeCanvas: document.getElementById('scope-canvas'),
    scopeScale: document.getElementById('scope-scale'),
    toggleRefWave: document.getElementById('toggle-ref-wave'),
    scopeInfo: document.getElementById('scope-info'),
    scopeTimeDiv: document.getElementById('scope-timediv'),
    scopeTrigger: document.getElementById('scope-trigger'),
    hintBtn: document.getElementById('hint-btn'),
    hintCounter: document.getElementById('hint-counter'),
    hintBox: document.getElementById('hint-box'),
    selectComponent: document.getElementById('select-component'),
    selectFaultType: document.getElementById('select-fault-type'),
    diagnosisFeedback: document.getElementById('diagnosis-feedback'),
    submitDiagnosisBtn: document.getElementById('submit-diagnosis-btn'),
    nextLevelBtn: document.getElementById('next-level-btn'),
    aiSyncNode: document.getElementById('ai-sync-node'),
    aiSyncReading: document.getElementById('ai-sync-reading'),
    aiChatMessages: document.getElementById('ai-chat-messages'),
    aiChatForm: document.getElementById('ai-chat-form'),
    aiChatInput: document.getElementById('ai-chat-input'),
    quickPrompts: document.getElementById('quick-prompts'),
    clearChatBtn: document.getElementById('clear-chat-btn'),
    ttsToggleBtn: document.getElementById('tts-toggle-btn'),
    ttsIconOn: document.getElementById('tts-icon-on'),
    ttsIconOff: document.getElementById('tts-icon-off'),
    ttsLabel: document.getElementById('tts-label'),
    stopSpeechBtn: document.getElementById('stop-speech-btn'),
    micBtn: document.getElementById('mic-btn'),
    voiceStatusBar: document.getElementById('voice-status-bar'),
    voiceInterimText: document.getElementById('voice-interim-text'),
    cancelVoiceBtn: document.getElementById('cancel-voice-btn'),
    randomDrillBtn: document.getElementById('random-drill-btn'),
    resetLevelBtn: document.getElementById('reset-level-btn'),
    syllabusModalBtn: document.getElementById('syllabus-modal-btn'),
    syllabusModal: document.getElementById('syllabus-modal'),
    syllabusTextarea: document.getElementById('syllabus-textarea'),
    saveSyllabusBtn: document.getElementById('save-syllabus-btn'),
    clearSyllabusBtn: document.getElementById('clear-syllabus-btn'),
    syllabusSavedMsg: document.getElementById('syllabus-saved-msg'),
    guideModalBtn: document.getElementById('guide-modal-btn'),
    guideModal: document.getElementById('guide-modal')
  };

  // =========================================================================
  // 3. HELPERS: CURRENT LAB & LIVE PROBE TELEMETRY
  // =========================================================================
  function escapeHtml(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getCurrentLab() {
    if (state.drillLab) return state.drillLab;
    const labs = LAB_DATABASE[state.track];
    return labs[state.labIndex] || labs[0];
  }

  function getCurrentProbes(lab) {
    if (typeof lab.probeMap === 'function') {
      const map = lab.probeMap(state.digitalInputs);
      return Object.keys(map).map((id) => ({ id, ...map[id] }));
    }
    return lab.probes || [];
  }

  function getCurrentProbeTelemetry() {
    const lab = getCurrentLab();
    const probes = getCurrentProbes(lab);
    return probes.find((p) => p.id === state.activeProbeId) || probes[0];
  }

  // =========================================================================
  // 4. UI RENDERING: TRACKS, CATEGORIES, TABS, SCHEMATIC & INSTRUMENTS
  // =========================================================================
  function renderTrackButtons() {
    const buttons = el.trackSelector.querySelectorAll('button[data-track]');
    buttons.forEach((btn) => {
      const isActive = btn.dataset.track === state.track;
      btn.className = isActive
        ? 'px-3.5 py-1.5 rounded-lg text-[11px] font-mono font-bold transition cursor-pointer bg-sky-500/20 text-sky-300 border border-sky-500/45 shadow-sm'
        : 'px-3.5 py-1.5 rounded-lg text-[11px] font-mono font-bold transition cursor-pointer text-slate-400 hover:text-slate-200 border border-transparent';
    });

    const count = LAB_DATABASE[state.track].length;
    el.trackInfoPill.textContent = state.track === 'analog'
      ? `Analog Electronics (${count} Labs)`
      : `Digital Electronics (${count} Labs)`;
  }

  function renderCategoryFilters() {
    const labs = LAB_DATABASE[state.track];
    const categories = ['All', ...new Set(labs.map((l) => l.category))];
    if (!categories.includes(state.categoryFilter)) {
      state.categoryFilter = 'All';
    }

    el.categoryFilters.innerHTML = categories.map((cat) => {
      const active = state.categoryFilter === cat;
      return `
        <button type="button" data-cat="${cat}" class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold transition cursor-pointer ${
          active
            ? 'bg-sky-500/20 text-sky-300 border border-sky-500/45'
            : 'bg-bench-900/90 text-slate-400 hover:text-slate-200 border border-slate-800'
        }">${cat}</button>
      `;
    }).join('');

    el.categoryFilters.querySelectorAll('button[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.categoryFilter = btn.dataset.cat;
        renderCategoryFilters();
        renderLevelTabs();
      });
    });
  }

  function renderLevelTabs() {
    const labs = LAB_DATABASE[state.track];
    el.levelTabs.innerHTML = labs.map((lab, idx) => {
      if (state.categoryFilter !== 'All' && lab.category !== state.categoryFilter) {
        return '';
      }
      const isCurrent = !state.drillLab && idx === state.labIndex;
      const isSolved = state.solvedIds.has(lab.id);
      return `
        <button type="button" data-idx="${idx}" class="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer border ${
          isCurrent
            ? 'bg-sky-500/20 text-sky-200 border-sky-400/50 shadow-sm'
            : 'bg-bench-900/90 text-slate-400 hover:text-slate-200 border-slate-800/90'
        }">
          <span>${lab.shortName}</span>
          ${isSolved ? '<span class="text-emerald-400 font-bold">✓</span>' : ''}
        </button>
      `;
    }).join('');

    el.levelTabs.querySelectorAll('button[data-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.drillLab = null;
        loadLab(parseInt(btn.dataset.idx, 10));
      });
    });
  }

  function renderDigitalControls(lab) {
    if (!lab.inputs) {
      el.digitalControlsBar.classList.add('hidden');
      return;
    }
    el.digitalControlsBar.classList.remove('hidden');

    el.digitalSwitchButtons.innerHTML = lab.inputs.map((inp) => {
      const val = state.digitalInputs[inp.id] ?? inp.state;
      return `
        <button type="button" data-sw="${inp.id}" class="px-3 py-1 rounded-lg font-mono text-xs font-bold transition cursor-pointer border ${
          val
            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50 shadow-sm'
            : 'bg-bench-950 text-slate-300 border-slate-700 hover:border-slate-500'
        }">
          ${inp.label}: <span class="${val ? 'text-emerald-300' : 'text-sky-400'}">${val}</span>
        </button>
      `;
    }).join('');

    el.digitalSwitchButtons.querySelectorAll('button[data-sw]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.sw;
        state.digitalInputs[id] = state.digitalInputs[id] ? 0 : 1;
        renderDigitalControls(lab);
        renderSchematic();
        updateInstruments();
      });
    });

    el.digitalExpectedOut.textContent = lab.expectedText ? lab.expectedText(state.digitalInputs) : '';
  }

  function renderSchematic() {
    const lab = getCurrentLab();
    const probes = getCurrentProbes(lab);

    const baseSvg = lab.renderSvg(state.digitalInputs);

    const probesSvg = probes.map((p) => {
      const isActive = p.id === state.activeProbeId;
      return `
        <g class="probe-node" data-probe="${p.id}">
          ${isActive ? `<circle cx="${p.x}" cy="${p.y}" r="14" fill="none" stroke="#ef4444" stroke-width="2" class="active-probe-pulse"/>` : ''}
          <circle class="probe-outer" cx="${p.x}" cy="${p.y}" r="10" fill="#060a11" stroke="${isActive ? '#ef4444' : '#38bdf8'}" stroke-width="2.2"/>
          <circle cx="${p.x}" cy="${p.y}" r="4" fill="${isActive ? '#ef4444' : '#38bdf8'}"/>
          <rect x="${p.x - 22}" y="${p.y - 29}" width="44" height="16" rx="4" fill="#060a11" fill-opacity="0.9" stroke="${isActive ? '#ef4444' : '#1e293b'}" stroke-width="1"/>
          <text x="${p.x}" y="${p.y - 18}" fill="${isActive ? '#fca5a5' : '#7dd3fc'}" font-size="10" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">${p.id}</text>
        </g>
      `;
    }).join('');

    el.schematicSvg.innerHTML = baseSvg + probesSvg;

    el.schematicSvg.querySelectorAll('.comp-group').forEach((g) => {
      const compId = g.dataset.comp;
      if (compId === state.selectedComponentId) {
        g.classList.add('comp-selected');
      }
      g.addEventListener('click', () => {
        state.selectedComponentId = compId;
        el.selectComponent.value = compId;
        renderSchematic();
      });
    });

    el.schematicSvg.querySelectorAll('.probe-node').forEach((g) => {
      g.addEventListener('click', () => {
        selectProbe(g.dataset.probe);
      });
    });

    el.probeButtons.innerHTML = probes.map((p) => {
      const isActive = p.id === state.activeProbeId;
      return `
        <button type="button" data-probe-btn="${p.id}" class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition cursor-pointer border ${
          isActive
            ? 'bg-red-500/20 text-red-300 border-red-400/60 shadow-sm'
            : 'bg-bench-950 text-slate-300 border-slate-800 hover:border-sky-500/40'
        }">${p.id}</button>
      `;
    }).join('');

    el.probeButtons.querySelectorAll('button[data-probe-btn]').forEach((btn) => {
      btn.addEventListener('click', () => selectProbe(btn.dataset.probeBtn));
    });
  }

  function selectProbe(probeId) {
    state.activeProbeId = probeId;
    renderSchematic();
    updateInstruments();
  }

  function updateInstruments() {
    const probe = getCurrentProbeTelemetry();
    if (!probe) return;

    el.activeProbeLabel.textContent = probe.label || probe.id;
    el.dmmNodeDesc.textContent = `Node: ${probe.id}`;
    el.dmmVdc.textContent = probe.vdc;
    el.dmmVpp.textContent = probe.vpp;
    el.dmmFreq.textContent = probe.freq;

    const healthyStr = probe.healthyAC
      ? `${probe.healthyVdc} DC | ${probe.healthyVpp} p-p`
      : `${probe.healthyVdc} (${probe.healthyFreq})`;
    el.beginnerRefValue.textContent = healthyStr;

    el.aiSyncNode.textContent = probe.id;
    el.aiSyncReading.textContent = `${probe.vdc} | ${probe.vpp} | ${probe.freq}`;
  }

  function updateHeaderStats() {
    const totalCurated = LAB_DATABASE.analog.length + LAB_DATABASE.digital.length;
    el.solvedCount.textContent = `${state.solvedIds.size}/${totalCurated}`;
    el.practiceTotalDisplay.textContent = state.practiceSolvedTotal;
    el.streakDisplay.textContent = state.streak;
    el.scoreDisplay.textContent = state.score;
  }

  // =========================================================================
  // 5. LIVE DIGITAL STORAGE OSCILLOSCOPE (DSO-200)
  // =========================================================================
  const SCOPE_COL = {
    live: '#34d399', vi: '#a78bfa', ref: '#fbbf24', peak: '#f87171',
    grid: 'rgba(51, 65, 85, 0.45)', axis: 'rgba(148, 163, 184, 0.55)', text: '#94a3b8'
  };
  let scopeSignature = '';

  function sampleWave(wave, t) {
    if (!wave) return 0;
    const omega = 2 * Math.PI * (wave.freq || 1) * t + (wave.phase || 0);
    switch (wave.type) {
      case 'sine':
        return wave.offset + wave.amp * Math.sin(omega);
      case 'square':
        return wave.offset + (Math.sin(omega) >= 0 ? wave.amp : -wave.amp);
      case 'halfwave': {
        const s = Math.sin(omega);
        return wave.offset + (s > 0 ? wave.amp * s : 0);
      }
      case 'fn':
        return wave.fn(((t % 1) + 1) % 1);
      case 'dc':
      default:
        return wave.offset || 0;
    }
  }

  // Voltage / time formatting for the scope readouts.
  function scopeV(v, digits = 2) {
    if (Math.abs(v) < 0.005) return '0 V';
    const a = Math.abs(v);
    const txt = a < 1 ? `${+(a * 1000).toFixed(0)} mV` : `${+a.toFixed(a >= 10 ? 1 : digits)} V`;
    return (v > 0 ? '+' : '−') + txt;
  }
  function scopeAxisV(v) {
    if (Math.abs(v) < 1e-9) return '0 V';
    const a = Math.abs(v);
    const txt = a < 1 ? `${+(a * 1000).toFixed(0)} mV` : `${+a.toFixed(2)} V`;
    return (v > 0 ? '+' : '−') + txt;
  }
  function scopeT(sec) {
    if (sec === 0) return '0';
    if (sec >= 1e-4 - 1e-12) return `${+(sec * 1e3).toFixed(2)} ms`;
    return `${+(sec * 1e6).toFixed(0)} µs`;
  }
  function scopeHz(f) { return f >= 1000 ? `${+(f / 1000).toFixed(2)} kHz` : `${f} Hz`; }
  function niceStep(span, maxTicks) {
    const raw = span / maxTicks;
    const p = 10 ** Math.floor(Math.log10(raw));
    for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= raw - 1e-12) return m * p;
    return 10 * p;
  }

  function drawPill(ctx, text, x, y, color, above) {
    ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    const tw = ctx.measureText(text).width;
    const bh = 16;
    const by = above ? y - bh - 3 : y + 3;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
    ctx.fillRect(x, by, tw + 10, bh);
    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(text, x + 5, by + bh / 2 + 0.5);
  }

  function drawOscilloscope() {
    requestAnimationFrame(drawOscilloscope);
    const canvas = el.scopeCanvas;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = window.devicePixelRatio || 1;
    const lab = getCurrentLab();
    const sig = [lab && lab.id, lab && lab.faultComponent, lab && lab.faultType, state.activeProbeId,
      JSON.stringify(state.digitalInputs), state.showReferenceWave, state.scopeTimeDiv,
      rect.width, rect.height, dpr].join('|');
    if (sig === scopeSignature) return; // nothing changed: keep the last frame
    scopeSignature = sig;

    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = rect.width;
    const H = rect.height;
    ctx.clearRect(0, 0, W, H);

    const probes = lab ? getCurrentProbes(lab) : [];
    const probe = probes.find((p) => p.id === state.activeProbeId) || probes[0];
    if (!probe) return;

    // --- What to draw -------------------------------------------------------
    const freq = lab.signalFreq || null;
    const live = probe._live || { ac: false, mean: 0, min: 0, max: 0, pp: 0 };
    const healthy = probe._healthy || live;
    const inputProbe = lab.inputProbeId ? probes.find((p) => p.id === lab.inputProbeId) : null;
    const showVi = !!(freq && inputProbe && inputProbe.id !== probe.id && inputProbe._live && inputProbe._live.ac);
    const showRef = state.showReferenceWave && !!probe.healthyWave;
    const vi = showVi ? inputProbe._live : null;

    const autoDiv = freq ? 2 / freq / 10 : 1e-3;
    const tDiv = state.scopeTimeDiv === 'auto' ? autoDiv : parseFloat(state.scopeTimeDiv);
    const tSpan = tDiv * 10;
    const wavesAt = (wave, tSec) => sampleWave(wave, freq ? tSec * freq : 0);

    // --- Vertical range: always include 0 V and every visible trace ---------
    let lo = Math.min(0, live.min);
    let hi = Math.max(0, live.max);
    if (vi) { lo = Math.min(lo, vi.min); hi = Math.max(hi, vi.max); }
    if (showRef) { lo = Math.min(lo, healthy.min); hi = Math.max(hi, healthy.max); }
    if (hi - lo < 0.02) { hi += 1; lo -= 1; }
    const pad = (hi - lo) * 0.18;
    const step = niceStep(hi - lo + 2 * pad, 6);
    const yMax = Math.ceil((hi + pad) / step) * step;
    const yMin = Math.floor((lo - pad) / step) * step;

    // --- Plot frame -----------------------------------------------------------
    const L = 52; const R = 14; const T = 30; const B = 24;
    const pw = W - L - R; const ph = H - T - B;
    const X = (tSec) => L + (tSec / tSpan) * pw;
    const Y = (v) => T + ((yMax - v) / (yMax - yMin)) * ph;

    ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
    ctx.fillRect(L, T, pw, ph);

    ctx.font = '11px ui-sans-serif, system-ui, sans-serif';
    ctx.lineWidth = 1;
    // horizontal grid + volt labels
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let v = yMin; v <= yMax + step / 2; v += step) {
      const y = Math.round(Y(v)) + 0.5;
      const zero = Math.abs(v) < step / 1000;
      ctx.strokeStyle = zero ? SCOPE_COL.axis : SCOPE_COL.grid;
      ctx.lineWidth = zero ? 1.4 : 1;
      ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L + pw, y); ctx.stroke();
      ctx.fillStyle = SCOPE_COL.text;
      ctx.fillText(scopeAxisV(zero ? 0 : v), L - 6, y);
    }
    // vertical grid (10 divisions) + time labels every 2 divisions
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (let d = 0; d <= 10; d++) {
      const x = Math.round(L + (pw * d) / 10) + 0.5;
      ctx.strokeStyle = d === 5 ? SCOPE_COL.axis : SCOPE_COL.grid;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, T + ph); ctx.stroke();
      if (d % 2 === 0) {
        ctx.fillStyle = SCOPE_COL.text;
        ctx.fillText(scopeT(tDiv * d), x, T + ph + 6);
      }
    }

    ctx.save();
    ctx.beginPath(); ctx.rect(L, T, pw, ph); ctx.clip();

    const trace = (wave, color, width, dash) => {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash || []);
      ctx.beginPath();
      const n = Math.max(200, Math.round(pw * 1.5));
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * tSpan;
        const x = X(t); const y = Y(wavesAt(wave, t));
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.setLineDash([]);
    };
    const hLine = (v, color, dash) => {
      const y = Math.round(Y(v)) + 0.5;
      ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.setLineDash(dash);
      ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L + pw, y); ctx.stroke(); ctx.setLineDash([]);
    };

    // input peak guides (±Vm)
    if (vi) {
      hLine(vi.max, 'rgba(248, 113, 113, 0.7)', [6, 4]);
      if (vi.min < -0.005) hLine(vi.min, 'rgba(248, 113, 113, 0.7)', [6, 4]);
    }
    // measured max / min of the probed node
    hLine(live.max, 'rgba(52, 211, 153, 0.55)', [2, 3]);
    if (live.ac) hLine(live.min, 'rgba(52, 211, 153, 0.55)', [2, 3]);

    if (vi) trace(inputProbe.wave, SCOPE_COL.vi, 1.8, [6, 5]);
    if (showRef) trace(probe.healthyWave, SCOPE_COL.ref, 1.6, [3, 4]);
    ctx.shadowColor = 'rgba(52, 211, 153, 0.55)'; ctx.shadowBlur = 6;
    trace(probe.wave, SCOPE_COL.live, 2.6);
    ctx.shadowBlur = 0;
    ctx.restore();

    // value pills
    if (vi) {
      ctx.font = '600 11px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'right'; ctx.fillStyle = SCOPE_COL.peak;
      ctx.textBaseline = 'bottom';
      ctx.fillText(`+Vm ${scopeV(vi.max, 1)}`, L + pw - 6, Y(vi.max) - 3);
      if (vi.min < -0.005) { ctx.textBaseline = 'top'; ctx.fillText(`−Vm ${scopeV(vi.min, 1)}`, L + pw - 6, Y(vi.min) + 3); }
    }
    const tag = probe.id;
    if (live.ac) {
      drawPill(ctx, `${tag} max ${scopeV(live.max)}`, L + 10, Y(live.max), SCOPE_COL.live, true);
      drawPill(ctx, `${tag} min ${scopeV(live.min)}`, L + 10, Y(live.min), SCOPE_COL.live, false);
    } else {
      drawPill(ctx, `${tag} DC ${scopeV(live.mean)}`, L + 10, Y(live.mean), SCOPE_COL.live, live.mean >= (yMax + yMin) / 2 ? false : true);
    }

    // legend
    const legend = [];
    if (vi) legend.push({ label: `Vi (${inputProbe.id} input)`, color: SCOPE_COL.vi, dash: [5, 4] });
    legend.push({ label: `${probe.id} (${probe.id === lab.inputProbeId ? 'input' : 'probe'})`, color: SCOPE_COL.live, dash: [] });
    if (showRef) legend.push({ label: `${probe.id} healthy ref`, color: SCOPE_COL.ref, dash: [3, 3] });
    ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif';
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    let lx = L + 8; const ly = 15;
    legend.forEach((item) => {
      ctx.strokeStyle = item.color; ctx.lineWidth = 2.4; ctx.setLineDash(item.dash);
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 24, ly); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(item.label, lx + 30, ly);
      lx += 30 + ctx.measureText(item.label).width + 22;
    });

    // --- Text readouts ----------------------------------------------------
    const parts = [];
    if (freq) parts.push(`f = ${scopeHz(freq)}`, `T = ${scopeT(1 / freq)}`);
    else parts.push('DC circuit');
    parts.push(live.ac
      ? `${probe.id}: max ${scopeV(live.max)}, min ${scopeV(live.min)}, ${scopeV(live.pp).replace('+', '')} p-p`
      : `${probe.id}: ${scopeV(live.mean)}`);
    if (vi) parts.push(`Vi ±${scopeV(Math.max(vi.max, -vi.min), 1).replace(/^[+−]/, '')}`);
    el.scopeInfo.textContent = parts.join(' | ');
    el.scopeTrigger.textContent = freq ? 'Trigger: rising edge, Vi' : 'Trigger: auto (DC)';
    el.scopeScale.textContent = `CH1: ${scopeAxisV(step).replace('+', '')}/div | ${scopeT(tDiv)}/div`;
    const autoOpt = el.scopeTimeDiv && el.scopeTimeDiv.querySelector('option[value="auto"]');
    if (autoOpt) autoOpt.textContent = `Auto (${scopeT(autoDiv)})`;
  }

  // =========================================================================
  // 6. LOAD LAB, RANDOM DRILL GENERATOR & FAULT VERIFICATION
  // =========================================================================
  function loadLab(index) {
    const labs = LAB_DATABASE[state.track];
    state.labIndex = ((index % labs.length) + labs.length) % labs.length;
    const lab = getCurrentLab();

    state.hintsRevealed = 0;
    state.selectedComponentId = '';
    el.hintBox.classList.add('hidden');
    el.hintBox.textContent = '';
    el.hintCounter.textContent = `0/${(lab.hints || []).length}`;
    el.diagnosisFeedback.classList.add('hidden');
    el.nextLevelBtn.classList.add('hidden');
    el.selectFaultType.value = '';

    state.digitalInputs = {};
    if (lab.inputs) {
      lab.inputs.forEach((inp) => {
        state.digitalInputs[inp.id] = inp.state;
      });
    }

    const probes = getCurrentProbes(lab);
    state.activeProbeId = probes[0] ? probes[0].id : 'TP1';

    el.levelBadge.textContent = lab.code;
    el.circuitTitle.textContent = lab.title;
    el.expectedSpec.textContent = lab.expectedSpec;
    el.circuitSymptom.textContent = lab.symptom;

    if (state.drillLab) {
      el.drillModeBadge.classList.remove('hidden');
    } else {
      el.drillModeBadge.classList.add('hidden');
    }

    if (!state.drillLab && state.solvedIds.has(lab.id)) {
      el.levelStatusBadge.classList.remove('hidden');
    } else {
      el.levelStatusBadge.classList.add('hidden');
    }

    el.selectComponent.innerHTML = `<option value="">-- Select component --</option>` +
      lab.components.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join('');

    renderTrackButtons();
    renderCategoryFilters();
    renderLevelTabs();
    renderDigitalControls(lab);
    renderSchematic();
    updateInstruments();
    updateHeaderStats();
    initMentorWelcome();
  }

  function generateRandomDrill() {
    const allLabs = [...LAB_DATABASE.analog, ...LAB_DATABASE.digital];
    const candidates = allLabs.filter((l) => l.drillVariants && l.drillVariants.length > 0);
    const baseLab = candidates[Math.floor(Math.random() * candidates.length)];
    const variant = baseLab.drillVariants[Math.floor(Math.random() * baseLab.drillVariants.length)];

    state.track = LAB_DATABASE.analog.some((l) => l.id === baseLab.id) ? 'analog' : 'digital';
    state.categoryFilter = 'All';

    const v = variant.lab;
    state.drillLab = {
      ...v,
      id: `${baseLab.id}_drill_${Date.now()}`,
      code: `DRILL // ${baseLab.category.toUpperCase()}`,
      title: `${baseLab.title} (Fault Variant)`
    };

    loadLab(0);
  }

  function verifyDiagnosis() {
    const lab = getCurrentLab();
    const chosenComp = el.selectComponent.value;
    const chosenFault = el.selectFaultType.value;

    if (!chosenComp || !chosenFault) {
      el.diagnosisFeedback.className = 'mt-3 p-3 rounded-xl border border-amber-500/40 bg-amber-950/35 text-xs text-amber-200 leading-relaxed';
      el.diagnosisFeedback.innerHTML = '<strong>Incomplete Diagnosis:</strong> Select both a suspect component (or click it on the schematic) and a fault mode.';
      el.diagnosisFeedback.classList.remove('hidden');
      return;
    }

    const isCorrect = chosenComp === lab.faultComponent && chosenFault === lab.faultType;
    if (isCorrect) {
      const isNewClear = state.drillLab || !state.solvedIds.has(lab.id);
      if (isNewClear) {
        if (!state.drillLab) state.solvedIds.add(lab.id);
        state.practiceSolvedTotal += 1;
        state.streak += 1;
        const bonus = Math.max(40, 100 - state.hintsRevealed * 15);
        state.score += bonus;
      }
      updateHeaderStats();
      renderLevelTabs();

      if (!state.drillLab) {
        el.levelStatusBadge.classList.remove('hidden');
      }
      el.nextLevelBtn.classList.remove('hidden');

      el.diagnosisFeedback.className = 'mt-3 p-3 rounded-xl border border-emerald-500/45 bg-emerald-950/40 text-xs text-emerald-100 leading-relaxed';
      el.diagnosisFeedback.innerHTML = `
        <div class="font-bold text-emerald-300 mb-1">✓ Fault Confirmed: ${lab.faultComponent} (${lab.faultType.toUpperCase()})</div>
        <p>${lab.faultExplanation}</p>
      `;
      el.diagnosisFeedback.classList.remove('hidden');
      appendChatMessage('ai', `Spot on! You verified the **${lab.faultComponent} (${lab.faultType})** fault. ${lab.faultExplanation}`);
    } else {
      state.streak = 0;
      updateHeaderStats();

      let mismatchHint = '';
      if (chosenComp === lab.faultComponent) {
        mismatchHint = `You pinpointed the right component (<strong>${chosenComp}</strong>), but check whether the node voltages indicate an <em>open</em>, <em>short</em>, <em>reversed</em>, <em>floating</em>, or <em>drifted</em> failure.`;
      } else if (chosenFault === lab.faultType) {
        mismatchHint = `The fault mode (<strong>${chosenFault}</strong>) is on the right track, but trace the node voltages across <strong>${chosenComp}</strong> vs neighboring parts.`;
      } else {
        mismatchHint = `Compare your live DMM reading at <strong>${state.activeProbeId}</strong> against the <em>Healthy Expected</em> reference to see where the signal breaks down.`;
      }

      el.diagnosisFeedback.className = 'mt-3 p-3 rounded-xl border border-rose-500/45 bg-rose-950/40 text-xs text-rose-100 leading-relaxed';
      el.diagnosisFeedback.innerHTML = `
        <div class="font-bold text-rose-300 mb-1">✕ Mismatch Detected</div>
        <p>${mismatchHint}</p>
      `;
      el.diagnosisFeedback.classList.remove('hidden');
    }
  }

  // =========================================================================
  // 7. SOCRATIC AI LAB MENTOR & VOICE ASSISTANT (TTS + STT)
  // =========================================================================
  function formatMarkdownLite(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
      .replace(/`(.+?)`/g, '<code class="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 font-mono text-[11px] text-sky-300">$1</code>')
      .replace(/\n/g, '<br/>');
  }

  function speakText(rawText) {
    if (!state.ttsEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const clean = rawText.replace(/\*\*/g, '').replace(/`/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.rate = 1.03;
    utter.onstart = () => {
      el.stopSpeechBtn.classList.remove('hidden');
      el.stopSpeechBtn.classList.add('flex');
    };
    utter.onend = utter.onerror = () => {
      el.stopSpeechBtn.classList.add('hidden');
      el.stopSpeechBtn.classList.remove('flex');
    };
    window.speechSynthesis.speak(utter);
  }

  function appendChatMessage(role, text, shouldSpeak = false) {
    const wrapper = document.createElement('div');
    wrapper.className = role === 'user'
      ? 'flex justify-end'
      : 'flex justify-start';

    const bubble = document.createElement('div');
    bubble.className = role === 'user'
      ? 'max-w-[86%] rounded-2xl rounded-br-sm px-3.5 py-2.5 bg-sky-500/20 border border-sky-400/35 text-slate-100'
      : 'max-w-[92%] rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-bench-950/95 border border-slate-800 text-slate-200';

    bubble.innerHTML = formatMarkdownLite(text);
    wrapper.appendChild(bubble);
    el.aiChatMessages.appendChild(wrapper);
    el.aiChatMessages.scrollTop = el.aiChatMessages.scrollHeight;

    if (role === 'ai' && shouldSpeak) {
      speakText(text);
    }
  }

  function initMentorWelcome() {
    const lab = getCurrentLab();
    el.aiChatMessages.innerHTML = '';
    state.chatHistory = [];
    appendChatMessage(
      'ai',
      `Welcome to **${lab.title}**. Click any test point (\`TP1\`, \`TP2\`, etc.) to measure live voltages, or ask me for guidance—or request the direct answer anytime.`
    );
  }

  function generateMentorReply(userMsg) {
    const lab = getCurrentLab();
    const probe = getCurrentProbeTelemetry();
    const q = userMsg.toLowerCase();

    // Direct answer / reveal check
    const asksForAnswer = /\b(answer|solution|direct|tell me the fault|what is the fault|which component|reveal|spoil)\b/.test(q);
    if (asksForAnswer) {
      const compObj = lab.components.find((c) => c.id === lab.faultComponent);
      const compLabel = compObj ? compObj.name : lab.faultComponent;
      return `**Direct Fault Solution:**\n• **Faulty Component:** \`${compLabel}\`\n• **Fault Mode:** **${lab.faultType.toUpperCase()}**\n\n**Root-Cause Explanation:** ${lab.faultExplanation}`;
    }

    let syllabusNote = '';
    if (state.syllabusNotes.trim()) {
      syllabusNote = `\n\n*From your synced course notes:* Keep your key formulas in mind while checking node relationships.`;
    }

    if (q.includes('probe') || q.includes('next') || q.includes('where')) {
      const probes = getCurrentProbes(lab);
      const unprobed = probes.find((p) => p.id !== state.activeProbeId) || probes[0];
      const hint = lab.hints[Math.min(state.hintsRevealed, lab.hints.length - 1)] || '';
      return `You are currently probing **${probe.id}** (\`${probe.vdc}\`, \`${probe.vpp}\`). Try moving your red lead to **${unprobed.id}** (${unprobed.label}) next.\n\n**Tip:** ${hint}${syllabusNote}`;
    }

    if (q.includes('explain') || q.includes('reading') || q.includes('mean') || q.includes('voltage') || q.includes('wave')) {
      return `At **${probe.id}** (${probe.label}):\n• **Live Reading:** \`${probe.vdc}\` DC | \`${probe.vpp}\` Vpp | \`${probe.freq}\`\n• **Healthy Expected:** \`${probe.healthyVdc}\` DC | \`${probe.healthyFreq}\`\n\nCompare the difference between the live value and healthy reference—ask yourself whether current is blocked (**open**), shunted to ground (**short**), or **floating**.${syllabusNote}`;
    }

    const fallbackHint = lab.hints[0] || 'Check the voltage drop across each series element.';
    return `Let’s trace **${lab.title}** step by step. Right now at **${probe.id}**, you measure \`${probe.vdc}\` (expected \`${probe.healthyVdc}\`). ${fallbackHint}${syllabusNote}`;
  }

  // =========================================================================
  // 8. EVENT LISTENERS & INITIALIZATION
  // =========================================================================
  el.trackSelector.querySelectorAll('button[data-track]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.track = btn.dataset.track;
      state.categoryFilter = 'All';
      state.drillLab = null;
      loadLab(0);
    });
  });

  el.toggleRefWave.addEventListener('change', (e) => {
    state.showReferenceWave = e.target.checked;
  });

  el.scopeTimeDiv.addEventListener('change', (e) => {
    state.scopeTimeDiv = e.target.value;
  });

  el.selectComponent.addEventListener('change', (e) => {
    state.selectedComponentId = e.target.value;
    renderSchematic();
  });

  el.hintBtn.addEventListener('click', () => {
    const lab = getCurrentLab();
    if (!lab.hints || lab.hints.length === 0) return;
    if (state.hintsRevealed < lab.hints.length) {
      state.hintsRevealed += 1;
    }
    el.hintCounter.textContent = `${state.hintsRevealed}/${lab.hints.length}`;
    el.hintBox.innerHTML = lab.hints
      .slice(0, state.hintsRevealed)
      .map((h, i) => `<div class="${i > 0 ? 'mt-1.5 pt-1.5 border-t border-amber-500/20' : ''}"><strong>Hint ${i + 1}:</strong> ${h}</div>`)
      .join('');
    el.hintBox.classList.remove('hidden');
  });

  el.submitDiagnosisBtn.addEventListener('click', verifyDiagnosis);

  el.nextLevelBtn.addEventListener('click', () => {
    if (state.drillLab) {
      generateRandomDrill();
    } else {
      loadLab(state.labIndex + 1);
    }
  });

  el.randomDrillBtn.addEventListener('click', generateRandomDrill);

  el.resetLevelBtn.addEventListener('click', () => {
    loadLab(state.labIndex);
  });

  // AI Chat & Quick Prompts (Gemini via the server's /api/mentor, offline rules as fallback)
  function labSnapshot() {
    const lab = getCurrentLab();
    const probes = getCurrentProbes(lab).map((p) => ({
      label: p.label || p.id,
      live: `${p.vdc} DC, ${p.vpp} p-p, ${p.freq}`,
      healthy: `${p.healthyVdc} DC, ${p.healthyVpp || '0.00 V'} p-p, ${p.healthyFreq}`
    }));
    return {
      title: lab.title, track: state.track, spec: lab.expectedSpec, symptom: lab.symptom,
      components: lab.components.map((c) => c.name),
      inputs: lab.inputs ? lab.inputs.map((i) => `${i.label}=${state.digitalInputs[i.id] ?? i.state}`).join(', ') : '',
      expected: lab.expectedText ? lab.expectedText(state.digitalInputs) : '',
      activeProbe: state.activeProbeId, probes,
      hintsShown: (lab.hints || []).slice(0, state.hintsRevealed).map((h) => h.replace(/<[^>]+>/g, '')),
      faultComponent: lab.faultComponent, faultType: lab.faultType, faultExplanation: lab.faultExplanation
    };
  }

  function showTyping() {
    const wrapper = document.createElement('div');
    wrapper.className = 'flex justify-start';
    wrapper.innerHTML = '<div class="rounded-2xl rounded-bl-sm px-3.5 py-3 bg-bench-950/95 border border-slate-800 flex gap-1">' +
      '<span class="typing-dot w-1.5 h-1.5 rounded-full bg-sky-400"></span><span class="typing-dot w-1.5 h-1.5 rounded-full bg-sky-400"></span><span class="typing-dot w-1.5 h-1.5 rounded-full bg-sky-400"></span></div>';
    el.aiChatMessages.appendChild(wrapper);
    el.aiChatMessages.scrollTop = el.aiChatMessages.scrollHeight;
    return wrapper;
  }

  async function askMentor(msg) {
    appendChatMessage('user', msg, false);
    const history = state.chatHistory.slice(-8);
    state.chatHistory.push({ role: 'user', text: msg });
    let reply = null;
    let geminiError = '';
    if (state.geminiEnabled) {
      const typing = showTyping();
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 60000);
        const res = await fetch('/api/mentor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: msg, history, lab: labSnapshot(), syllabusNotes: state.syllabusNotes }),
          signal: ctrl.signal
        });
        clearTimeout(timer);
        const data = await res.json();
        if (res.ok && data.reply) reply = data.reply;
        else geminiError = data.error || `HTTP ${res.status}`;
      } catch (err) {
        reply = null;
        geminiError = err.name === 'AbortError' ? 'request timed out' : 'network error';
      }
      typing.remove();
    }
    if (!reply) {
      reply = generateMentorReply(msg);
      if (state.geminiEnabled) reply += `\n\n(Gemini is unavailable right now, so this is the offline mentor. Reason: ${geminiError || 'unknown'})`;
    }
    state.chatHistory.push({ role: 'ai', text: reply });
    appendChatMessage('ai', reply, true);
  }

  fetch('/api/mentor/status').then((r) => r.json()).then((s) => { state.geminiEnabled = !!s.enabled; }).catch(() => {});

  el.aiChatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = el.aiChatInput.value.trim();
    if (!msg) return;
    el.aiChatInput.value = '';
    askMentor(msg);
  });

  el.quickPrompts.querySelectorAll('button[data-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => askMentor(btn.dataset.prompt));
  });

  el.clearChatBtn.addEventListener('click', initMentorWelcome);

  // TTS Toggle & Stop
  el.ttsToggleBtn.addEventListener('click', () => {
    state.ttsEnabled = !state.ttsEnabled;
    el.ttsIconOn.classList.toggle('hidden', !state.ttsEnabled);
    el.ttsIconOff.classList.toggle('hidden', state.ttsEnabled);
    el.ttsLabel.textContent = state.ttsEnabled ? 'Voice On' : 'Voice Off';
    if (!state.ttsEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  });

  el.stopSpeechBtn.addEventListener('click', () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    el.stopSpeechBtn.classList.add('hidden');
    el.stopSpeechBtn.classList.remove('flex');
  });

  // Web Speech API (Voice Recognition)
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;

    recognition.onstart = () => {
      el.micBtn.classList.add('mic-listening', 'bg-rose-500/25', 'border-rose-400');
      el.voiceStatusBar.classList.remove('hidden');
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      el.voiceInterimText.textContent = transcript || 'Listening...';
      if (event.results[event.results.length - 1].isFinal && transcript.trim()) {
        el.aiChatInput.value = transcript.trim();
        el.aiChatForm.dispatchEvent(new Event('submit'));
      }
    };

    recognition.onend = recognition.onerror = () => {
      el.micBtn.classList.remove('mic-listening', 'bg-rose-500/25', 'border-rose-400');
      el.voiceStatusBar.classList.add('hidden');
    };

    el.micBtn.addEventListener('click', () => {
      try {
        recognition.start();
      } catch (_) {
        recognition.stop();
      }
    });

    el.cancelVoiceBtn.addEventListener('click', () => recognition.stop());
  } else {
    el.micBtn.title = 'Voice input not supported in this browser';
    el.micBtn.classList.add('opacity-50');
  }

  // Modals
  el.syllabusModalBtn.addEventListener('click', () => {
    el.syllabusModal.classList.remove('hidden');
    el.syllabusModal.classList.add('flex');
  });

  el.guideModalBtn.addEventListener('click', () => {
    el.guideModal.classList.remove('hidden');
    el.guideModal.classList.add('flex');
  });

  document.querySelectorAll('.close-modal').forEach((btn) => {
    btn.addEventListener('click', () => {
      el.syllabusModal.classList.add('hidden');
      el.syllabusModal.classList.remove('flex');
      el.guideModal.classList.add('hidden');
      el.guideModal.classList.remove('flex');
    });
  });

  el.saveSyllabusBtn.addEventListener('click', () => {
    state.syllabusNotes = el.syllabusTextarea.value;
    el.syllabusSavedMsg.classList.remove('hidden');
    setTimeout(() => el.syllabusSavedMsg.classList.add('hidden'), 2500);
  });

  el.clearSyllabusBtn.addEventListener('click', () => {
    el.syllabusTextarea.value = '';
    state.syllabusNotes = '';
  });

  // Keyboard Shortcuts (1-4 Probes, H Hint, R Random Drill)
  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    const key = e.key.toLowerCase();
    if (['1', '2', '3', '4'].includes(key)) {
      const probes = getCurrentProbes(getCurrentLab());
      const target = probes[parseInt(key, 10) - 1];
      if (target) selectProbe(target.id);
    } else if (key === 'h') {
      el.hintBtn.click();
    } else if (key === 'r') {
      generateRandomDrill();
    }
  });

  // Start Application
  window.addEventListener('load', () => {
    loadLab(0);
    requestAnimationFrame(drawOscilloscope);
  });
})();
