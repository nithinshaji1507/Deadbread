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
    refLegend: document.getElementById('ref-legend'),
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

    el.scopeScale.textContent = probe.scopeScale || 'CH1: 5V/div | 5ms/div';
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
  let scopePhase = 0;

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
      case 'ripple': {
        const saw = ((t * (wave.freq || 1)) % 1);
        const sign = wave.offset >= 0 ? 1 : -1;
        return wave.offset + sign * (0.5 - saw) * wave.amp;
      }
      case 'fn':
        return wave.fn(((t % 1) + 1) % 1);
      case 'dc':
      default:
        return wave.offset + (Math.random() - 0.5) * (wave.amp || 0.01);
    }
  }

  function drawOscilloscope() {
    const canvas = el.scopeCanvas;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
    }

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Graticule grid
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.65)';
    ctx.lineWidth = 1;
    const cols = 10;
    const rows = 6;
    for (let c = 1; c < cols; c++) {
      const x = (w / cols) * c;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const y = (h / rows) * r;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Center 0V axis
    const midY = h * 0.55;
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.5)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();
    ctx.setLineDash([]);

    const probe = getCurrentProbeTelemetry();
    if (!probe) {
      requestAnimationFrame(drawOscilloscope);
      return;
    }

    const liveWave = probe.wave || { type: 'dc', offset: 0, amp: 0.01, freq: 1 };
    const refWave = probe.healthyWave || liveWave;
    const peakEst = Math.max(
      Math.abs(liveWave.offset || 0) + Math.abs(liveWave.amp || 0),
      Math.abs(refWave.offset || 0) + Math.abs(refWave.amp || 0),
      5
    );
    const yScale = (h * 0.38) / peakEst;

    // Healthy Reference Trace (if enabled)
    if (state.showReferenceWave && probe.healthyWave) {
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (let px = 0; px <= w; px += 3) {
        const t = (px / w) * 2 + scopePhase;
        const val = sampleWave(refWave, t);
        const py = midY - val * yScale;
        if (px === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Live Trace
    ctx.strokeStyle = '#38bdf8';
    ctx.shadowColor = 'rgba(56, 189, 248, 0.6)';
    ctx.shadowBlur = 8;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 2) {
      const t = (px / w) * 2 + scopePhase;
      const val = sampleWave(liveWave, t);
      const py = midY - val * yScale;
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    scopePhase += 0.012;
    requestAnimationFrame(drawOscilloscope);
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
    el.refLegend.classList.toggle('hidden', !state.showReferenceWave);
    el.refLegend.classList.toggle('flex', state.showReferenceWave);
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
