(function () {
  'use strict';

  // =========================================================================
  // 1. CURRICULUM & CIRCUIT FAULT DATABASE (14 CURATED LABS + DRILL VARIANTS)
  // =========================================================================
  const LAB_DATABASE = {
    analog: [
      {
        id: 'a1',
        category: 'DC & Diodes',
        code: 'LAB 01 // DC NETWORKS',
        shortName: '01. Voltage Divider',
        title: 'Loaded Resistive Voltage Divider',
        expectedSpec: 'Vin = +10.0V | R1 = 10 kΩ | R2 = 10 kΩ | V_TP2 = +5.00V',
        symptom: 'The reference voltage divider meant to provide +5.00V to an ADC input is outputting the full +10.0V supply rail at TP2.',
        faultComponent: 'R2',
        faultType: 'open',
        faultExplanation: 'Lower divider resistor R2 (10 kΩ) has failed OPEN (lifted ground pad). With zero current flowing through R1 into ground, there is zero voltage drop across R1, pulling TP2 all the way up to +10.0V.',
        hints: [
          'Check TP1 (+10.0V) and TP2 (+10.0V). Notice there is 0.00V drop across upper resistor R1.',
          'By Ohm’s Law (V = I × R1), 0V across R1 means I = 0 A through the divider chain.',
          'Probe TP3 at the bottom of R2: if R2’s ground return is open, no current can reach GND.'
        ],
        components: [
          { id: 'V1', name: 'V1 (+10.0V DC Source)', x: 85, y: 195, w: 64, h: 76 },
          { id: 'R1', name: 'R1 (10 kΩ Upper Resistor)', x: 310, y: 120, w: 54, h: 86 },
          { id: 'R2', name: 'R2 (10 kΩ Lower Resistor)', x: 310, y: 245, w: 54, h: 86 },
          { id: 'C1', name: 'C1 (100 nF Bypass Cap)', x: 520, y: 245, w: 64, h: 86 }
        ],
        probes: [
          {
            id: 'TP1', label: 'TP1 (Vin Rail)', x: 200, y: 70,
            vdc: '+10.0 V', vpp: '0.01 V', freq: 'DC',
            healthyVdc: '+10.0 V', healthyVpp: '0.01 V', healthyFreq: 'DC',
            wave: { type: 'dc', offset: 10.0, amp: 0.01, freq: 1 },
            healthyWave: { type: 'dc', offset: 10.0, amp: 0.01, freq: 1 },
            scopeScale: 'CH1: 5V/div | 5ms/div'
          },
          {
            id: 'TP2', label: 'TP2 (Divider Vout)', x: 420, y: 185,
            vdc: '+10.0 V', vpp: '0.02 V', freq: 'DC',
            healthyVdc: '+5.00 V', healthyVpp: '0.01 V', healthyFreq: 'DC',
            wave: { type: 'dc', offset: 10.0, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: 5.0, amp: 0.01, freq: 1 },
            scopeScale: 'CH1: 5V/div | 5ms/div'
          },
          {
            id: 'TP3', label: 'TP3 (R2 Bottom Pad)', x: 310, y: 298,
            vdc: '+10.0 V', vpp: '0.02 V', freq: 'DC',
            healthyVdc: '0.00 V', healthyVpp: '0.00 V', healthyFreq: 'DC',
            wave: { type: 'dc', offset: 10.0, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: 0.0, amp: 0.01, freq: 1 },
            scopeScale: 'CH1: 5V/div | 5ms/div'
          }
        ],
        drillVariants: [
          {
            comp: 'R2', mode: 'short',
            symptom: 'The +5.00V reference output at TP2 has collapsed completely to 0.00V, and R1 is running slightly warm.',
            explanation: 'Lower resistor R2 (10 kΩ) is SHORTED internally to ground, clamping TP2 directly to 0.00V.',
            nodes: {
              TP1: { vdc: '+10.0 V', vpp: '0.02 V', freq: 'DC', wave: { type: 'dc', offset: 10.0, amp: 0.02, freq: 1 } },
              TP2: { vdc: '0.00 V', vpp: '0.01 V', freq: 'DC', wave: { type: 'dc', offset: 0.0, amp: 0.01, freq: 1 } },
              TP3: { vdc: '0.00 V', vpp: '0.00 V', freq: 'DC', wave: { type: 'dc', offset: 0.0, amp: 0.01, freq: 1 } }
            }
          },
          {
            comp: 'R1', mode: 'drifted',
            symptom: 'Instead of +5.00V, the divider output at TP2 reads only +0.91V even though both resistors are marked 10 kΩ.',
            explanation: 'Upper resistor R1 has DRIFTED high from 10 kΩ to 100 kΩ due to thermal overstress, shifting the divider ratio Vout = 10V × (10k / 110k) = +0.91V.',
            nodes: {
              TP1: { vdc: '+10.0 V', vpp: '0.01 V', freq: 'DC', wave: { type: 'dc', offset: 10.0, amp: 0.01, freq: 1 } },
              TP2: { vdc: '+0.91 V', vpp: '0.01 V', freq: 'DC', wave: { type: 'dc', offset: 0.91, amp: 0.01, freq: 1 } },
              TP3: { vdc: '0.00 V', vpp: '0.00 V', freq: 'DC', wave: { type: 'dc', offset: 0.0, amp: 0.01, freq: 1 } }
            }
          }
        ],
        renderSvg: () => `
          <path d="M 85 158 L 85 70 L 310 70 L 310 85" stroke="#ef4444" stroke-width="2.5" fill="none"/>
          <line x1="310" y1="155" x2="310" y2="210" stroke="#38bdf8" stroke-width="2.5"/>
          <line x1="310" y1="185" x2="580" y2="185" stroke="#38bdf8" stroke-width="2.5"/>
          <line x1="520" y1="185" x2="520" y2="232" stroke="#38bdf8" stroke-width="2.5"/>
          <path d="M 310 280 L 310 325 M 520 256 L 520 325 L 85 325 L 85 232" stroke="#475569" stroke-width="2.5" fill="none"/>
          <line x1="310" y1="325" x2="310" y2="346" stroke="#94a3b8" stroke-width="2.5"/>
          <line x1="294" y1="346" x2="326" y2="346" stroke="#94a3b8" stroke-width="2.5"/>
          <line x1="300" y1="353" x2="320" y2="353" stroke="#94a3b8" stroke-width="2"/>
          <text x="310" y="370" fill="#64748b" font-size="11" font-family="JetBrains Mono" text-anchor="middle">GND (0V)</text>

          <g class="comp-group" data-comp="V1">
            <rect class="comp-hit-box" x="50" y="155" width="70" height="80" rx="10" fill="transparent" stroke="transparent"/>
            <circle cx="85" cy="195" r="26" fill="#0c121e" stroke="#38bdf8" stroke-width="2.5"/>
            <text x="85" y="188" fill="#38bdf8" font-size="14" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">+</text>
            <text x="85" y="210" fill="#94a3b8" font-size="14" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">−</text>
            <text class="comp-label" x="44" y="190" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="end">V1</text>
            <text x="44" y="206" fill="#38bdf8" font-size="11" font-family="JetBrains Mono" text-anchor="end">+10.0V</text>
          </g>

          <g class="comp-group" data-comp="R1">
            <rect class="comp-hit-box" x="284" y="82" width="52" height="76" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="310,85 310,93 298,99 322,109 298,119 322,129 298,139 310,145 310,155" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
            <text class="comp-label" x="275" y="122" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="end">R1 (10k)</text>
          </g>

          <g class="comp-group" data-comp="R2">
            <rect class="comp-hit-box" x="284" y="208" width="52" height="76" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="310,210 310,218 298,224 322,234 298,244 322,254 298,264 310,270 310,280" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
            <text class="comp-label" x="275" y="248" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="end">R2 (10k)</text>
          </g>

          <g class="comp-group" data-comp="C1">
            <rect class="comp-hit-box" x="490" y="220" width="60" height="50" rx="8" fill="transparent" stroke="transparent"/>
            <line x1="500" y1="234" x2="540" y2="234" stroke="#38bdf8" stroke-width="3"/>
            <line x1="500" y1="250" x2="540" y2="250" stroke="#38bdf8" stroke-width="3"/>
            <text class="comp-label" x="554" y="246" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono">C1 100nF</text>
          </g>
        `
      },
      {
        id: 'a2',
        category: 'DC & Diodes',
        code: 'LAB 02 // BASIC DC & LED',
        shortName: '02. Series LED',
        title: 'Series LED & Current-Limiting Resistor',
        expectedSpec: 'Vcc = +5.0V | V_TP2 = +2.05V | I_LED = 13.4 mA',
        symptom: 'Power supply is set to +5.0V DC, but the green indicator LED D1 remains completely dark. Measuring at the supply rail shows +5.00V.',
        faultComponent: 'R1',
        faultType: 'open',
        faultExplanation: 'Resistor R1 (220 Ω) has failed OPEN internally. Because current cannot pass through R1 (I = 0 A), TP1 sits at full +5.00 V while TP2 and TP3 collapse to 0.00 V, leaving LED D1 unpowered.',
        hints: [
          'Start by verifying power at TP1 (+5.0V), then move your red probe immediately after resistor R1 at TP2.',
          'If R1 were healthy and D1 were open, TP2 would float up to +5.00V. Instead, TP2 reads 0.00V!',
          'Zero voltage after R1 despite +5.00V before R1 proves no current is crossing R1 — indicating an open-circuit resistor.'
        ],
        components: [
          { id: 'V1', name: 'V1 (+5V DC Supply)', x: 80, y: 195, w: 64, h: 74 },
          { id: 'R1', name: 'R1 (220 Ω Current Limit)', x: 260, y: 95, w: 110, h: 48 },
          { id: 'D1', name: 'D1 (Green LED, Vf=2.0V)', x: 475, y: 95, w: 96, h: 54 },
          { id: 'R2', name: 'R2 (10 Ω Sense Shunt)', x: 640, y: 195, w: 54, h: 96 }
        ],
        probes: [
          {
            id: 'TP1', label: 'TP1 (Supply Out)', x: 165, y: 95,
            vdc: '+5.00 V', vpp: '0.02 V', freq: 'DC',
            healthyVdc: '+5.00 V', healthyVpp: '0.02 V', healthyFreq: 'DC',
            wave: { type: 'dc', offset: 5.0, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: 5.0, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 2V/div | 5ms/div'
          },
          {
            id: 'TP2', label: 'TP2 (LED Anode)', x: 405, y: 95,
            vdc: '0.00 V', vpp: '0.01 V', freq: 'DC',
            healthyVdc: '+2.05 V', healthyVpp: '0.02 V', healthyFreq: 'DC',
            wave: { type: 'dc', offset: 0.0, amp: 0.01, freq: 1 },
            healthyWave: { type: 'dc', offset: 2.05, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 2V/div | 5ms/div'
          },
          {
            id: 'TP3', label: 'TP3 (LED Cathode)', x: 585, y: 95,
            vdc: '0.00 V', vpp: '0.01 V', freq: 'DC',
            healthyVdc: '+0.13 V', healthyVpp: '0.01 V', healthyFreq: 'DC',
            wave: { type: 'dc', offset: 0.0, amp: 0.01, freq: 1 },
            healthyWave: { type: 'dc', offset: 0.13, amp: 0.01, freq: 1 },
            scopeScale: 'CH1: 2V/div | 5ms/div'
          }
        ],
        drillVariants: [
          {
            comp: 'D1', mode: 'reversed',
            symptom: 'LED D1 does not light up, and probing TP2 (Anode) measures the full +5.00V supply rail instead of +2.05V.',
            explanation: 'LED D1 was soldered in REVERSED polarity (cathode facing R1). A reverse-biased LED blocks all current flow (I = 0 mA), so TP2 floats up to +5.00V while TP3 sits at 0.00V.',
            nodes: {
              TP1: { vdc: '+5.00 V', vpp: '0.02 V', freq: 'DC', wave: { type: 'dc', offset: 5.0, amp: 0.02, freq: 1 } },
              TP2: { vdc: '+5.00 V', vpp: '0.02 V', freq: 'DC', wave: { type: 'dc', offset: 5.0, amp: 0.02, freq: 1 } },
              TP3: { vdc: '0.00 V', vpp: '0.01 V', freq: 'DC', wave: { type: 'dc', offset: 0.0, amp: 0.01, freq: 1 } }
            }
          },
          {
            comp: 'D1', mode: 'short',
            symptom: 'LED D1 is completely dark and current-limiting resistor R1 is running noticeably hot.',
            explanation: 'LED D1 has failed SHORTED internally, dropping 0V across its junction. TP2 and TP3 both read ~+0.22V across the 10 Ω sense resistor.',
            nodes: {
              TP1: { vdc: '+5.00 V', vpp: '0.02 V', freq: 'DC', wave: { type: 'dc', offset: 5.0, amp: 0.02, freq: 1 } },
              TP2: { vdc: '+0.22 V', vpp: '0.01 V', freq: 'DC', wave: { type: 'dc', offset: 0.22, amp: 0.01, freq: 1 } },
              TP3: { vdc: '+0.22 V', vpp: '0.01 V', freq: 'DC', wave: { type: 'dc', offset: 0.22, amp: 0.01, freq: 1 } }
            }
          }
        ],
        renderSvg: () => `
          <path d="M 80 158 L 80 95 L 205 95" stroke="#38bdf8" stroke-width="2.5" fill="none"/>
          <path d="M 315 95 L 427 95" stroke="#64748b" stroke-width="2.5" fill="none"/>
          <path d="M 523 95 L 640 95 L 640 147" stroke="#64748b" stroke-width="2.5" fill="none"/>
          <path d="M 640 243 L 640 315 L 80 315 L 80 232" stroke="#475569" stroke-width="2.5" fill="none"/>
          <line x1="360" y1="315" x2="360" y2="338" stroke="#94a3b8" stroke-width="2.5"/>
          <line x1="344" y1="338" x2="376" y2="338" stroke="#94a3b8" stroke-width="2.5"/>
          <line x1="350" y1="345" x2="370" y2="345" stroke="#94a3b8" stroke-width="2"/>
          <line x1="356" y1="352" x2="364" y2="352" stroke="#94a3b8" stroke-width="2"/>
          <text x="360" y="368" fill="#64748b" font-size="11" font-family="JetBrains Mono" text-anchor="middle">GND (0V)</text>

          <g class="comp-group" data-comp="V1">
            <rect class="comp-hit-box" x="48" y="155" width="64" height="80" rx="10" fill="transparent" stroke="transparent"/>
            <circle cx="80" cy="195" r="26" fill="#0c121e" stroke="#38bdf8" stroke-width="2.5"/>
            <text x="80" y="188" fill="#38bdf8" font-size="14" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">+</text>
            <text x="80" y="210" fill="#94a3b8" font-size="14" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">−</text>
            <text class="comp-label" x="38" y="192" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="end">V1</text>
            <text x="38" y="207" fill="#38bdf8" font-size="11" font-family="JetBrains Mono" text-anchor="end">+5.0V</text>
          </g>

          <g class="comp-group" data-comp="R1">
            <rect class="comp-hit-box" x="202" y="70" width="116" height="50" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="205,95 218,95 225,81 239,109 253,81 267,109 281,81 295,109 302,95 315,95" fill="none" stroke="#f59e0b" stroke-width="2.6" stroke-linejoin="round"/>
            <text class="comp-label" x="260" y="62" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="middle">R1 (220 Ω)</text>
          </g>

          <g class="comp-group" data-comp="D1">
            <rect class="comp-hit-box" x="425" y="65" width="100" height="60" rx="8" fill="transparent" stroke="transparent"/>
            <polygon points="455,78 455,112 490,95" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="2.5"/>
            <line x1="490" y1="78" x2="490" y2="112" stroke="#10b981" stroke-width="2.8"/>
            <line x1="427" y1="95" x2="455" y2="95" stroke="#10b981" stroke-width="2.5"/>
            <line x1="490" y1="95" x2="523" y2="95" stroke="#10b981" stroke-width="2.5"/>
            <path d="M 476 70 L 488 56 M 488 73 L 500 59" stroke="#34d399" stroke-width="1.8" stroke-linecap="round"/>
            <text class="comp-label" x="475" y="48" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="middle">D1 (LED)</text>
          </g>

          <g class="comp-group" data-comp="R2">
            <rect class="comp-hit-box" x="615" y="145" width="50" height="100" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="640,147 640,158 626,165 654,177 626,189 654,201 626,213 654,225 640,232 640,243" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-linejoin="round"/>
            <text class="comp-label" x="674" y="192" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono">R2</text>
            <text x="674" y="207" fill="#94a3b8" font-size="11" font-family="JetBrains Mono">10 Ω</text>
          </g>
        `
      },
      {
        id: 'a3',
        category: 'Passive Filters',
        code: 'LAB 03 // PASSIVE FILTERS',
        shortName: '03. RC Low-Pass',
        title: '1st-Order Passive RC Low-Pass Filter',
        expectedSpec: 'Vin = 4.0 Vpp @ 1 kHz | fc = 1.59 kHz | Vout = 2.12 Vpp',
        symptom: 'A 1 kHz, 4.0 Vpp sine wave is fed into the RC low-pass filter (R1 = 1 kΩ, C1 = 100 nF). Instead of attenuating high frequencies, Vout at TP2 equals the full unattenuated 4.0 Vpp input at all frequencies up to 50 kHz.',
        faultComponent: 'C1',
        faultType: 'open',
        faultExplanation: 'Shunt capacitor C1 (100 nF) is OPEN (or has a broken ground return leg). Without C1 forming a frequency-dependent capacitive reactance path to ground (Xc = 1 / 2πfC), no AC voltage divider forms across R1, so Vout = Vin at all frequencies.',
        hints: [
          'Compare the AC Peak-to-Peak voltage at TP1 (input) and TP2 (filter output).',
          'In a healthy RC low-pass filter, C1 shunts high-frequency AC energy to ground, reducing Vout.',
          'If C1 were shorted to ground, TP2 would read 0.00 Vpp. Because TP2 equals 4.00 Vpp (full Vin), C1 is not drawing any AC current — it is OPEN.'
        ],
        components: [
          { id: 'FG1', name: 'FG1 (4Vpp 1kHz Sine Gen)', x: 85, y: 195, w: 64, h: 74 },
          { id: 'R1', name: 'R1 (1.0 kΩ Series Resistor)', x: 295, y: 105, w: 120, h: 50 },
          { id: 'C1', name: 'C1 (100 nF Filter Capacitor)', x: 495, y: 205, w: 64, h: 86 },
          { id: 'RL', name: 'RL (100 kΩ Scope Load)', x: 655, y: 205, w: 54, h: 86 }
        ],
        probes: [
          {
            id: 'TP1', label: 'TP1 (Filter Input)', x: 185, y: 105,
            vdc: '0.00 V', vpp: '4.00 V', freq: '1.00 kHz',
            healthyVdc: '0.00 V', healthyVpp: '4.00 V', healthyFreq: '1.00 kHz',
            wave: { type: 'sine', offset: 0, amp: 2.0, freq: 2 },
            healthyWave: { type: 'sine', offset: 0, amp: 2.0, freq: 2 },
            scopeScale: 'CH1: 1V/div | 0.2ms/div'
          },
          {
            id: 'TP2', label: 'TP2 (Filter Vout)', x: 495, y: 105,
            vdc: '0.00 V', vpp: '3.96 V', freq: '1.00 kHz',
            healthyVdc: '0.00 V', healthyVpp: '2.12 V', healthyFreq: '1.00 kHz',
            wave: { type: 'sine', offset: 0, amp: 1.98, freq: 2 },
            healthyWave: { type: 'sine', offset: 0, amp: 1.06, freq: 2, phase: -0.56 },
            scopeScale: 'CH1: 1V/div | 0.2ms/div'
          },
          {
            id: 'TP3', label: 'TP3 (C1 Ground Leg)', x: 495, y: 280,
            vdc: '0.00 V', vpp: '0.00 V', freq: '0 Hz',
            healthyVdc: '0.00 V', healthyVpp: '0.00 V', healthyFreq: '0 Hz',
            wave: { type: 'dc', offset: 0, amp: 0.01, freq: 1 },
            healthyWave: { type: 'dc', offset: 0, amp: 0.01, freq: 1 },
            scopeScale: 'CH1: 1V/div | 0.2ms/div'
          }
        ],
        drillVariants: [
          {
            comp: 'C1', mode: 'short',
            symptom: 'The RC Low-Pass filter produces zero AC output signal (0.00 Vpp flatline) at TP2 even though TP1 has a clean 4.00 Vpp sine wave.',
            explanation: 'Filter capacitor C1 (100 nF) has failed SHORTED internally, shunting TP2 directly to ground (0.00 Vpp).',
            nodes: {
              TP1: { vdc: '0.00 V', vpp: '4.00 V', freq: '1.00 kHz', wave: { type: 'sine', offset: 0, amp: 2.0, freq: 2 } },
              TP2: { vdc: '0.00 V', vpp: '0.00 V', freq: '0 Hz', wave: { type: 'dc', offset: 0, amp: 0.01, freq: 1 } },
              TP3: { vdc: '0.00 V', vpp: '0.00 V', freq: '0 Hz', wave: { type: 'dc', offset: 0, amp: 0.01, freq: 1 } }
            }
          },
          {
            comp: 'R1', mode: 'open',
            symptom: 'No signal reaches TP2 (0.00 Vpp), even though FG1 is outputting 4.00 Vpp at TP1.',
            explanation: 'Series resistor R1 (1.0 kΩ) is OPEN, breaking the signal path between TP1 and TP2.',
            nodes: {
              TP1: { vdc: '0.00 V', vpp: '4.00 V', freq: '1.00 kHz', wave: { type: 'sine', offset: 0, amp: 2.0, freq: 2 } },
              TP2: { vdc: '0.00 V', vpp: '0.00 V', freq: '0 Hz', wave: { type: 'dc', offset: 0, amp: 0.01, freq: 1 } },
              TP3: { vdc: '0.00 V', vpp: '0.00 V', freq: '0 Hz', wave: { type: 'dc', offset: 0, amp: 0.01, freq: 1 } }
            }
          }
        ],
        renderSvg: () => `
          <path d="M 85 158 L 85 105 L 235 105" stroke="#38bdf8" stroke-width="2.5" fill="none"/>
          <path d="M 355 105 L 655 105 L 655 162" stroke="#38bdf8" stroke-width="2.5" fill="none"/>
          <line x1="495" y1="105" x2="495" y2="185" stroke="#38bdf8" stroke-width="2.5"/>
          <path d="M 495 225 L 495 315 M 655 248 L 655 315 L 85 315 L 85 232" stroke="#475569" stroke-width="2.5" fill="none"/>
          <line x1="380" y1="315" x2="380" y2="338" stroke="#94a3b8" stroke-width="2.5"/>
          <line x1="364" y1="338" x2="396" y2="338" stroke="#94a3b8" stroke-width="2.5"/>
          <line x1="370" y1="345" x2="390" y2="345" stroke="#94a3b8" stroke-width="2"/>
          <text x="380" y="365" fill="#64748b" font-size="11" font-family="JetBrains Mono" text-anchor="middle">GND</text>

          <g class="comp-group" data-comp="FG1">
            <rect class="comp-hit-box" x="50" y="155" width="70" height="80" rx="10" fill="transparent" stroke="transparent"/>
            <circle cx="85" cy="195" r="27" fill="#0c121e" stroke="#38bdf8" stroke-width="2.5"/>
            <path d="M 71 195 Q 78 181 85 195 T 99 195" fill="none" stroke="#38bdf8" stroke-width="2.2"/>
            <text class="comp-label" x="45" y="190" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="end">FG1</text>
            <text x="45" y="206" fill="#38bdf8" font-size="11" font-family="JetBrains Mono" text-anchor="end">4Vpp 1kHz</text>
          </g>

          <g class="comp-group" data-comp="R1">
            <rect class="comp-hit-box" x="232" y="80" width="126" height="50" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="235,105 248,105 255,91 269,119 283,91 297,119 311,91 325,119 332,105 355,105" fill="none" stroke="#f59e0b" stroke-width="2.6" stroke-linejoin="round"/>
            <text class="comp-label" x="295" y="72" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="middle">R1 (1.0 kΩ)</text>
          </g>

          <g class="comp-group" data-comp="C1">
            <rect class="comp-hit-box" x="462" y="165" width="66" height="80" rx="8" fill="transparent" stroke="transparent"/>
            <line x1="472" y1="196" x2="518" y2="196" stroke="#38bdf8" stroke-width="3"/>
            <line x1="472" y1="212" x2="518" y2="212" stroke="#38bdf8" stroke-width="3"/>
            <line x1="495" y1="185" x2="495" y2="196" stroke="#38bdf8" stroke-width="2.5"/>
            <line x1="495" y1="212" x2="495" y2="225" stroke="#38bdf8" stroke-width="2.5"/>
            <text class="comp-label" x="530" y="200" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono">C1</text>
            <text x="530" y="216" fill="#38bdf8" font-size="11" font-family="JetBrains Mono">100 nF</text>
          </g>

          <g class="comp-group" data-comp="RL">
            <rect class="comp-hit-box" x="630" y="160" width="50" height="90" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="655,162 655,172 643,178 667,188 643,198 667,208 643,218 667,228 655,234 655,248" fill="none" stroke="#94a3b8" stroke-width="2.4" stroke-linejoin="round"/>
            <text class="comp-label" x="686" y="202" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono">RL</text>
            <text x="686" y="217" fill="#94a3b8" font-size="11" font-family="JetBrains Mono">100 kΩ</text>
          </g>
        `
      },
      {
        id: 'a4',
        category: 'Passive Filters',
        code: 'LAB 04 // HIGH-PASS COUPLING',
        shortName: '04. CR High-Pass',
        title: '1st-Order CR High-Pass AC Coupling Filter',
        expectedSpec: 'Vin = 4.0 Vpp @ 2 kHz + 3.0V DC | fc = 1.59 kHz | Vout = 3.13 Vpp (0.0V DC)',
        symptom: 'The AC coupling stage is supposed to block the +3.0V DC offset while passing the 2 kHz AC audio signal, but TP2 outputs a flat 0.00V DC / 0.00 Vpp dead signal!',
        faultComponent: 'C1',
        faultType: 'open',
        faultExplanation: 'Series coupling capacitor C1 (100 nF) has failed OPEN (cracked ceramic body). Because AC signal current cannot cross the open gap in C1, resistor R1 pulls TP2 down to 0.00V.',
        hints: [
          'Check TP1 before capacitor C1: both the +3.0V DC offset and 4.00 Vpp 2 kHz signal are present.',
          'Probe TP2 after C1: both the DC offset AND the 2 kHz AC waveform have vanished (0.00 Vpp).',
          'A healthy capacitor blocks DC while passing AC; an OPEN capacitor blocks both DC and AC.'
        ],
        components: [
          { id: 'FG1', name: 'FG1 (4Vpp 2kHz + 3V DC)', x: 85, y: 195, w: 64, h: 74 },
          { id: 'C1', name: 'C1 (100 nF Coupling Capacitor)', x: 295, y: 105, w: 96, h: 54 },
          { id: 'R1', name: 'R1 (1.0 kΩ Shunt Resistor)', x: 495, y: 205, w: 54, h: 86 }
        ],
        probes: [
          {
            id: 'TP1', label: 'TP1 (Input w/ DC Offset)', x: 185, y: 105,
            vdc: '+3.00 V', vpp: '4.00 V', freq: '2.00 kHz',
            healthyVdc: '+3.00 V', healthyVpp: '4.00 V', healthyFreq: '2.00 kHz',
            wave: { type: 'sine', offset: 3.0, amp: 2.0, freq: 3 },
            healthyWave: { type: 'sine', offset: 3.0, amp: 2.0, freq: 3 },
            scopeScale: 'CH1: 2V/div | 0.2ms/div'
          },
          {
            id: 'TP2', label: 'TP2 (AC Coupled Vout)', x: 495, y: 105,
            vdc: '0.00 V', vpp: '0.00 V', freq: '0 Hz',
            healthyVdc: '0.00 V', healthyVpp: '3.13 V', healthyFreq: '2.00 kHz',
            wave: { type: 'dc', offset: 0, amp: 0.01, freq: 1 },
            healthyWave: { type: 'sine', offset: 0, amp: 1.56, freq: 3, phase: 0.67 },
            scopeScale: 'CH1: 2V/div | 0.2ms/div'
          }
        ],
        drillVariants: [
          {
            comp: 'C1', mode: 'short',
            symptom: 'The +3.0V DC bias from FG1 is leaking straight through to TP2 (+3.00V DC), failing to AC-couple the stage.',
            explanation: 'Coupling capacitor C1 has failed SHORTED internally, passing both the +3.0V DC offset and the full 4.00 Vpp AC signal unattenuated to TP2.',
            nodes: {
              TP1: { vdc: '+3.00 V', vpp: '4.00 V', freq: '2.00 kHz', wave: { type: 'sine', offset: 3.0, amp: 2.0, freq: 3 } },
              TP2: { vdc: '+3.00 V', vpp: '4.00 V', freq: '2.00 kHz', wave: { type: 'sine', offset: 3.0, amp: 2.0, freq: 3 } }
            }
          }
        ],
        renderSvg: () => `
          <path d="M 85 158 L 85 105 L 285 105" stroke="#38bdf8" stroke-width="2.5" fill="none"/>
          <path d="M 305 105 L 620 105" stroke="#38bdf8" stroke-width="2.5" fill="none"/>
          <line x1="495" y1="105" x2="495" y2="162" stroke="#38bdf8" stroke-width="2.5"/>
          <path d="M 495 248 L 495 315 L 85 315 L 85 232" stroke="#475569" stroke-width="2.5" fill="none"/>
          <line x1="360" y1="315" x2="360" y2="338" stroke="#94a3b8" stroke-width="2.5"/>
          <line x1="344" y1="338" x2="376" y2="338" stroke="#94a3b8" stroke-width="2.5"/>
          <text x="360" y="362" fill="#64748b" font-size="11" font-family="JetBrains Mono" text-anchor="middle">GND</text>

          <g class="comp-group" data-comp="FG1">
            <rect class="comp-hit-box" x="50" y="155" width="70" height="80" rx="10" fill="transparent" stroke="transparent"/>
            <circle cx="85" cy="195" r="27" fill="#0c121e" stroke="#38bdf8" stroke-width="2.5"/>
            <path d="M 71 195 Q 78 181 85 195 T 99 195" fill="none" stroke="#38bdf8" stroke-width="2.2"/>
            <text class="comp-label" x="45" y="190" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="end">FG1</text>
            <text x="45" y="206" fill="#38bdf8" font-size="11" font-family="JetBrains Mono" text-anchor="end">2kHz+3V</text>
          </g>

          <g class="comp-group" data-comp="C1">
            <rect class="comp-hit-box" x="265" y="75" width="60" height="60" rx="8" fill="transparent" stroke="transparent"/>
            <line x1="285" y1="82" x2="285" y2="128" stroke="#38bdf8" stroke-width="3.2"/>
            <line x1="305" y1="82" x2="305" y2="128" stroke="#38bdf8" stroke-width="3.2"/>
            <text class="comp-label" x="295" y="65" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="middle">C1 (100 nF)</text>
          </g>

          <g class="comp-group" data-comp="R1">
            <rect class="comp-hit-box" x="470" y="160" width="50" height="90" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="495,162 495,172 483,178 507,188 483,198 507,208 483,218 507,228 495,234 495,248" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
            <text class="comp-label" x="526" y="202" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono">R1</text>
            <text x="526" y="217" fill="#f59e0b" font-size="11" font-family="JetBrains Mono">1.0 kΩ</text>
          </g>
        `
      },
      {
        id: 'a5',
        category: 'DC & Diodes',
        code: 'LAB 05 // POWER RECTIFIERS',
        shortName: '05. Half-Wave Rectifier',
        title: 'Half-Wave Rectifier & Capacitor Filter',
        expectedSpec: 'Vin = 12 Vrms (33.9 Vpp, 50 Hz) | V_DC(out) = +15.8 V | Ripple < 0.8 Vpp',
        symptom: 'The DC power supply output at TP2 shows severe 50 Hz half-wave pulsing between 0V and +16.2V instead of a smooth +15.8V DC rail, causing the connected microcontroller board to reboot 50 times per second.',
        faultComponent: 'C1',
        faultType: 'open',
        faultExplanation: 'Electrolytic reservoir capacitor C1 (470 µF) has dried out and failed OPEN. Diode D1 is rectifying the positive half-cycles properly (+16.2V peak), but without C1 to hold charge between peaks, the output drops back to 0V during every negative half-cycle.',
        hints: [
          'Check TP2 on the oscilloscope: is D1 passing the positive half-cycles (0V to +16.2V)?',
          'Since peak rectified voltage reaches +16.2V, Transformer T1 and Diode D1 are conducting normally.',
          'What component is responsible for filling the valleys between positive half-wave pulses?'
        ],
        components: [
          { id: 'T1', name: 'T1 (12Vrms 50Hz Transformer)', x: 90, y: 195, w: 68, h: 76 },
          { id: 'D1', name: 'D1 (1N4007 Silicon Diode)', x: 280, y: 105, w: 100, h: 52 },
          { id: 'C1', name: 'C1 (470 µF Electrolytic Filter)', x: 485, y: 205, w: 68, h: 86 },
          { id: 'RL', name: 'RL (1.0 kΩ Load Resistor)', x: 655, y: 205, w: 54, h: 86 }
        ],
        probes: [
          {
            id: 'TP1', label: 'TP1 (Secondary AC)', x: 185, y: 105,
            vdc: '0.00 V', vpp: '33.9 V', freq: '50.0 Hz',
            healthyVdc: '0.00 V', healthyVpp: '33.9 V', healthyFreq: '50.0 Hz',
            wave: { type: 'sine', offset: 0, amp: 16.97, freq: 2 },
            healthyWave: { type: 'sine', offset: 0, amp: 16.97, freq: 2 },
            scopeScale: 'CH1: 10V/div | 5ms/div'
          },
          {
            id: 'TP2', label: 'TP2 (Rectified DC Out)', x: 485, y: 105,
            vdc: '+5.16 V', vpp: '16.2 V', freq: '50.0 Hz',
            healthyVdc: '+15.8 V', healthyVpp: '0.68 V', healthyFreq: '50.0 Hz',
            wave: { type: 'halfwave', offset: 0, amp: 16.2, freq: 2 },
            healthyWave: { type: 'ripple', offset: 15.8, amp: 0.68, freq: 2 },
            scopeScale: 'CH1: 5V/div | 5ms/div'
          }
        ],
        drillVariants: [
          {
            comp: 'D1', mode: 'open',
            symptom: 'The rectifier output at TP2 is completely dead at 0.00 V DC and 0.00 Vpp, even though the transformer secondary at TP1 measures 33.9 Vpp.',
            explanation: 'Rectifier diode D1 (1N4007) has failed OPEN, blocking both positive and negative half-cycles from reaching C1 and RL.',
            nodes: {
              TP1: { vdc: '0.00 V', vpp: '33.9 V', freq: '50.0 Hz', wave: { type: 'sine', offset: 0, amp: 16.97, freq: 2 } },
              TP2: { vdc: '0.00 V', vpp: '0.00 V', freq: '0 Hz', wave: { type: 'dc', offset: 0, amp: 0.01, freq: 1 } }
            }
          },
          {
            comp: 'D1', mode: 'reversed',
            symptom: 'The power supply output at TP2 is reading -15.8 V negative DC instead of +15.8 V positive DC!',
            explanation: 'Diode D1 was installed in REVERSED polarity, conducting only on negative half-cycles and charging C1 to -15.8 V.',
            nodes: {
              TP1: { vdc: '0.00 V', vpp: '33.9 V', freq: '50.0 Hz', wave: { type: 'sine', offset: 0, amp: 16.97, freq: 2 } },
              TP2: { vdc: '-15.8 V', vpp: '0.68 V', freq: '50.0 Hz', wave: { type: 'ripple', offset: -15.8, amp: 0.68, freq: 2 } }
            }
          }
        ],
        renderSvg: () => `
          <path d="M 90 158 L 90 105 L 245 105" stroke="#38bdf8" stroke-width="2.5" fill="none"/>
          <path d="M 315 105 L 655 105 L 655 162" stroke="#38bdf8" stroke-width="2.5" fill="none"/>
          <line x1="485" y1="105" x2="485" y2="185" stroke="#38bdf8" stroke-width="2.5"/>
          <path d="M 485 225 L 485 315 M 655 248 L 655 315 L 90 315 L 90 232" stroke="#475569" stroke-width="2.5" fill="none"/>
          <line x1="380" y1="315" x2="380" y2="338" stroke="#94a3b8" stroke-width="2.5"/>
          <line x1="364" y1="338" x2="396" y2="338" stroke="#94a3b8" stroke-width="2.5"/>
          <text x="380" y="362" fill="#64748b" font-size="11" font-family="JetBrains Mono" text-anchor="middle">GND</text>

          <g class="comp-group" data-comp="T1">
            <rect class="comp-hit-box" x="52" y="155" width="76" height="80" rx="10" fill="transparent" stroke="transparent"/>
            <circle cx="90" cy="195" r="27" fill="#0c121e" stroke="#38bdf8" stroke-width="2.5"/>
            <path d="M 76 195 Q 83 181 90 195 T 104 195" fill="none" stroke="#38bdf8" stroke-width="2.2"/>
            <text class="comp-label" x="48" y="190" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="end">T1</text>
            <text x="48" y="206" fill="#38bdf8" font-size="11" font-family="JetBrains Mono" text-anchor="end">12Vrms</text>
          </g>

          <g class="comp-group" data-comp="D1">
            <rect class="comp-hit-box" x="235" y="75" width="90" height="60" rx="8" fill="transparent" stroke="transparent"/>
            <polygon points="262,86 262,124 298,105" fill="#f59e0b" fill-opacity="0.22" stroke="#f59e0b" stroke-width="2.5"/>
            <line x1="298" y1="86" x2="298" y2="124" stroke="#f59e0b" stroke-width="3"/>
            <line x1="245" y1="105" x2="262" y2="105" stroke="#f59e0b" stroke-width="2.5"/>
            <line x1="298" y1="105" x2="315" y2="105" stroke="#f59e0b" stroke-width="2.5"/>
            <text class="comp-label" x="280" y="65" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="middle">D1 (1N4007)</text>
          </g>

          <g class="comp-group" data-comp="C1">
            <rect class="comp-hit-box" x="452" y="165" width="66" height="80" rx="8" fill="transparent" stroke="transparent"/>
            <line x1="462" y1="196" x2="508" y2="196" stroke="#38bdf8" stroke-width="3"/>
            <path d="M 462 216 Q 485 204 508 216" fill="none" stroke="#38bdf8" stroke-width="3"/>
            <text x="466" y="188" fill="#38bdf8" font-size="12" font-weight="bold" font-family="JetBrains Mono">+</text>
            <text class="comp-label" x="520" y="200" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono">C1</text>
            <text x="520" y="216" fill="#38bdf8" font-size="11" font-family="JetBrains Mono">470 µF</text>
          </g>

          <g class="comp-group" data-comp="RL">
            <rect class="comp-hit-box" x="630" y="160" width="50" height="90" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="655,162 655,172 643,178 667,188 643,198 667,208 643,218 667,228 655,234 655,248" fill="none" stroke="#94a3b8" stroke-width="2.4"/>
            <text class="comp-label" x="686" y="202" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono">RL</text>
            <text x="686" y="217" fill="#94a3b8" font-size="11" font-family="JetBrains Mono">1.0 kΩ</text>
          </g>
        `
      },
      {
        id: 'a6',
        category: 'DC & Diodes',
        code: 'LAB 06 // ZENER REGULATORS',
        shortName: '06. Zener Regulator',
        title: '5.1V Zener Diode Shunt Voltage Regulator',
        expectedSpec: 'Vin = +12.0V | Rs = 220 Ω | RL = 1.0 kΩ | Vz(out) = +5.10V',
        symptom: 'The 5.1V Zener reference rail at TP2 has risen to +9.84V, exceeding the +5.5V maximum input rating of the downstream sensor.',
        faultComponent: 'DZ1',
        faultType: 'open',
        faultExplanation: '5.1V Zener diode DZ1 has failed OPEN. Without DZ1 clamping the node in reverse breakdown at 5.10V, Rs (220 Ω) and RL (1.0 kΩ) form an unregulated voltage divider: Vout = 12V × (1000 / 1220) = +9.84V.',
        hints: [
          'Calculate what voltage Rs (220 Ω) and RL (1.0 kΩ) divide +12.0V down to if the Zener diode were removed.',
          '12V × (1000 / 1220) = +9.84V — which matches TP2’s live reading!',
          'Because DZ1 is failing to clamp TP2 at +5.10V, DZ1 is OPEN.'
        ],
        components: [
          { id: 'V1', name: 'V1 (+12.0V Unregulated DC)', x: 85, y: 195, w: 64, h: 76 },
          { id: 'Rs', name: 'Rs (220 Ω Series Resistor)', x: 275, y: 105, w: 110, h: 48 },
          { id: 'DZ1', name: 'DZ1 (1N4733A 5.1V Zener)', x: 470, y: 205, w: 64, h: 86 },
          { id: 'RL', name: 'RL (1.0 kΩ Load Resistor)', x: 640, y: 205, w: 54, h: 86 }
        ],
        probes: [
          {
            id: 'TP1', label: 'TP1 (Unregulated Vin)', x: 175, y: 105,
            vdc: '+12.0 V', vpp: '0.02 V', freq: 'DC',
            healthyVdc: '+12.0 V', healthyVpp: '0.02 V', healthyFreq: 'DC',
            wave: { type: 'dc', offset: 12.0, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: 12.0, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 5V/div | 5ms/div'
          },
          {
            id: 'TP2', label: 'TP2 (Zener Regulated Out)', x: 470, y: 105,
            vdc: '+9.84 V', vpp: '0.02 V', freq: 'DC',
            healthyVdc: '+5.10 V', healthyVpp: '0.01 V', healthyFreq: 'DC',
            wave: { type: 'dc', offset: 9.84, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: 5.10, amp: 0.01, freq: 1 },
            scopeScale: 'CH1: 5V/div | 5ms/div'
          }
        ],
        drillVariants: [
          {
            comp: 'DZ1', mode: 'reversed',
            symptom: 'Instead of regulating at +5.10V, TP2 is clamped at only +0.72V DC while Rs is dropping over 11V!',
            explanation: 'Zener diode DZ1 was installed in REVERSED orientation (forward-biased instead of reverse-biased), clamping TP2 to a standard silicon forward drop of +0.72V.',
            nodes: {
              TP1: { vdc: '+12.0 V', vpp: '0.02 V', freq: 'DC', wave: { type: 'dc', offset: 12.0, amp: 0.02, freq: 1 } },
              TP2: { vdc: '+0.72 V', vpp: '0.01 V', freq: 'DC', wave: { type: 'dc', offset: 0.72, amp: 0.01, freq: 1 } }
            }
          }
        ],
        renderSvg: () => `
          <path d="M 85 158 L 85 105 L 220 105" stroke="#ef4444" stroke-width="2.5" fill="none"/>
          <path d="M 330 105 L 640 105 L 640 162" stroke="#38bdf8" stroke-width="2.5" fill="none"/>
          <line x1="470" y1="105" x2="470" y2="185" stroke="#38bdf8" stroke-width="2.5"/>
          <path d="M 470 225 L 470 315 M 640 248 L 640 315 L 85 315 L 85 232" stroke="#475569" stroke-width="2.5" fill="none"/>
          <line x1="360" y1="315" x2="360" y2="338" stroke="#94a3b8" stroke-width="2.5"/>
          <line x1="344" y1="338" x2="376" y2="338" stroke="#94a3b8" stroke-width="2.5"/>
          <text x="360" y="362" fill="#64748b" font-size="11" font-family="JetBrains Mono" text-anchor="middle">GND</text>

          <g class="comp-group" data-comp="V1">
            <rect class="comp-hit-box" x="50" y="155" width="70" height="80" rx="10" fill="transparent" stroke="transparent"/>
            <circle cx="85" cy="195" r="26" fill="#0c121e" stroke="#38bdf8" stroke-width="2.5"/>
            <text x="85" y="188" fill="#38bdf8" font-size="14" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">+</text>
            <text x="85" y="210" fill="#94a3b8" font-size="14" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">−</text>
            <text class="comp-label" x="45" y="190" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="end">V1</text>
            <text x="45" y="206" fill="#38bdf8" font-size="11" font-family="JetBrains Mono" text-anchor="end">+12.0V</text>
          </g>

          <g class="comp-group" data-comp="Rs">
            <rect class="comp-hit-box" x="218" y="80" width="115" height="50" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="220,105 232,105 239,91 253,119 267,91 281,119 295,91 309,119 316,105 330,105" fill="none" stroke="#f59e0b" stroke-width="2.6"/>
            <text class="comp-label" x="275" y="72" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="middle">Rs (220 Ω)</text>
          </g>

          <g class="comp-group" data-comp="DZ1">
            <rect class="comp-hit-box" x="440" y="168" width="60" height="74" rx="8" fill="transparent" stroke="transparent"/>
            <polygon points="454,220 486,220 470,190" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="2.5"/>
            <polyline points="448,184 454,190 486,190 492,196" fill="none" stroke="#10b981" stroke-width="2.8"/>
            <text class="comp-label" x="506" y="202" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono">DZ1</text>
            <text x="506" y="217" fill="#34d399" font-size="11" font-family="JetBrains Mono">5.1V</text>
          </g>

          <g class="comp-group" data-comp="RL">
            <rect class="comp-hit-box" x="615" y="160" width="50" height="90" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="640,162 640,172 628,178 652,188 628,198 652,208 628,218 652,228 640,234 640,248" fill="none" stroke="#94a3b8" stroke-width="2.4"/>
            <text class="comp-label" x="672" y="202" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono">RL</text>
            <text x="672" y="217" fill="#94a3b8" font-size="11" font-family="JetBrains Mono">1.0 kΩ</text>
          </g>
        `
      },
      {
        id: 'a7',
        category: 'Amplifiers & Op-Amps',
        code: 'LAB 07 // BJT AMPLIFIERS',
        shortName: '07. CE BJT Amp',
        title: 'Common-Emitter Voltage-Divider BJT Amplifier',
        expectedSpec: 'Vcc = +12V | V_B = +2.10V | V_E = +1.40V | V_C = +6.80V | Av = -45',
        symptom: 'The small-signal audio preamplifier produces zero AC output at TP4 (flat +12.0V DC rail) and has lost its DC base bias voltage.',
        faultComponent: 'R2',
        faultType: 'short',
        faultExplanation: 'Lower base-bias resistor R2 (10 kΩ) has developed an internal SHORT to ground, pulling Q1’s Base (TP2) to 0.00V. With V_BE = 0V, NPN transistor Q1 is forced into cutoff (Ic = 0 mA), so Collector TP3 sits at the full +12.0V Vcc supply rail.',
        hints: [
          'Start by checking Q1’s DC operating point (Q-point) at Base (TP2) and Collector (TP3).',
          'TP3 is sitting at +12.0V (Vcc), which means zero collector current (Ic = 0) is flowing through Rc — Q1 is in cutoff.',
          'Probe TP2 (Base): why has the +2.10V voltage divider collapsed to 0.00V?'
        ],
        components: [
          { id: 'R1', name: 'R1 (47 kΩ Upper Bias)', x: 245, y: 115, w: 48, h: 74 },
          { id: 'R2', name: 'R2 (10 kΩ Lower Bias)', x: 245, y: 265, w: 48, h: 74 },
          { id: 'Q1', name: 'Q1 (2N3904 NPN BJT)', x: 430, y: 195, w: 72, h: 74 },
          { id: 'Rc', name: 'Rc (3.3 kΩ Collector Load)', x: 455, y: 105, w: 48, h: 72 },
          { id: 'Re', name: 'Re (1.0 kΩ Emitter Deg.)', x: 455, y: 280, w: 48, h: 72 },
          { id: 'Cout', name: 'Cout (10 µF Coupling Cap)', x: 565, y: 155, w: 66, h: 48 }
        ],
        probes: [
          {
            id: 'TP1', label: 'TP1 (AC Audio In)', x: 110, y: 195,
            vdc: '0.00 V', vpp: '100 mV', freq: '1.00 kHz',
            healthyVdc: '0.00 V', healthyVpp: '100 mV', healthyFreq: '1.00 kHz',
            wave: { type: 'sine', offset: 0, amp: 0.05, freq: 2 },
            healthyWave: { type: 'sine', offset: 0, amp: 0.05, freq: 2 },
            scopeScale: 'CH1: 50mV/div | 0.2ms/div'
          },
          {
            id: 'TP2', label: 'TP2 (Q1 Base)', x: 345, y: 195,
            vdc: '0.00 V', vpp: '2.0 mV', freq: '1.00 kHz',
            healthyVdc: '+2.10 V', healthyVpp: '98 mV', healthyFreq: '1.00 kHz',
            wave: { type: 'dc', offset: 0, amp: 0.01, freq: 1 },
            healthyWave: { type: 'sine', offset: 2.1, amp: 0.05, freq: 2 },
            scopeScale: 'CH1: 1V/div | 0.2ms/div'
          },
          {
            id: 'TP3', label: 'TP3 (Q1 Collector)', x: 500, y: 155,
            vdc: '+12.0 V', vpp: '0.01 V', freq: 'DC',
            healthyVdc: '+6.80 V', healthyVpp: '4.50 V', healthyFreq: '1.00 kHz',
            wave: { type: 'dc', offset: 12.0, amp: 0.01, freq: 1 },
            healthyWave: { type: 'sine', offset: 6.8, amp: 2.25, freq: 2, phase: Math.PI },
            scopeScale: 'CH1: 2V/div | 0.2ms/div'
          },
          {
            id: 'TP4', label: 'TP4 (AC Coupled Out)', x: 650, y: 155,
            vdc: '0.00 V', vpp: '0.00 V', freq: '0 Hz',
            healthyVdc: '0.00 V', healthyVpp: '4.50 V', healthyFreq: '1.00 kHz',
            wave: { type: 'dc', offset: 0, amp: 0.01, freq: 1 },
            healthyWave: { type: 'sine', offset: 0, amp: 2.25, freq: 2, phase: Math.PI },
            scopeScale: 'CH1: 2V/div | 0.2ms/div'
          }
        ],
        drillVariants: [
          {
            comp: 'R2', mode: 'open',
            symptom: 'The BJT amplifier output at TP4 is heavily distorted and clipped flat near 0V, while Collector TP3 has dropped down to +2.85V DC.',
            explanation: 'Lower divider resistor R2 (10 kΩ) failed OPEN, allowing R1 to drive Q1’s Base up to +3.45V and forcing the transistor into heavy saturation.',
            nodes: {
              TP1: { vdc: '0.00 V', vpp: '100 mV', freq: '1.00 kHz', wave: { type: 'sine', offset: 0, amp: 0.05, freq: 2 } },
              TP2: { vdc: '+3.45 V', vpp: '95 mV', freq: '1.00 kHz', wave: { type: 'sine', offset: 3.45, amp: 0.05, freq: 2 } },
              TP3: { vdc: '+2.85 V', vpp: '0.18 V', freq: '1.00 kHz', wave: { type: 'dc', offset: 2.85, amp: 0.09, freq: 2 } },
              TP4: { vdc: '0.00 V', vpp: '0.18 V', freq: '1.00 kHz', wave: { type: 'dc', offset: 0, amp: 0.09, freq: 2 } }
            }
          }
        ],
        renderSvg: () => `
          <line x1="200" y1="45" x2="520" y2="45" stroke="#ef4444" stroke-width="3"/>
          <text x="360" y="34" fill="#f87171" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">+12.0V Vcc RAIL</text>
          <line x1="200" y1="340" x2="520" y2="340" stroke="#475569" stroke-width="2.5"/>
          <line x1="360" y1="340" x2="360" y2="358" stroke="#94a3b8" stroke-width="2.5"/>
          <line x1="346" y1="358" x2="374" y2="358" stroke="#94a3b8" stroke-width="2"/>
          <text x="360" y="375" fill="#64748b" font-size="11" font-family="JetBrains Mono" text-anchor="middle">GND</text>

          <line x1="90" y1="195" x2="155" y2="195" stroke="#38bdf8" stroke-width="2.2"/>
          <line x1="155" y1="178" x2="155" y2="212" stroke="#38bdf8" stroke-width="2.8"/>
          <line x1="167" y1="178" x2="167" y2="212" stroke="#38bdf8" stroke-width="2.8"/>
          <line x1="167" y1="195" x2="412" y2="195" stroke="#38bdf8" stroke-width="2.2"/>
          <text x="161" y="168" fill="#94a3b8" font-size="11" font-family="JetBrains Mono" text-anchor="middle">Cin</text>

          <line x1="245" y1="45" x2="245" y2="80" stroke="#ef4444" stroke-width="2.2"/>
          <line x1="245" y1="150" x2="245" y2="230" stroke="#38bdf8" stroke-width="2.2"/>
          <line x1="245" y1="300" x2="245" y2="340" stroke="#475569" stroke-width="2.2"/>

          <line x1="455" y1="45" x2="455" y2="72" stroke="#ef4444" stroke-width="2.2"/>
          <line x1="455" y1="138" x2="455" y2="173" stroke="#38bdf8" stroke-width="2.2"/>
          <line x1="455" y1="217" x2="455" y2="246" stroke="#38bdf8" stroke-width="2.2"/>
          <line x1="455" y1="312" x2="455" y2="340" stroke="#475569" stroke-width="2.2"/>
          <line x1="455" y1="155" x2="555" y2="155" stroke="#38bdf8" stroke-width="2.2"/>
          <line x1="570" y1="155" x2="680" y2="155" stroke="#38bdf8" stroke-width="2.2"/>

          <g class="comp-group" data-comp="R1">
            <rect class="comp-hit-box" x="223" y="78" width="44" height="74" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="245,80 245,88 234,94 256,104 234,114 256,124 234,134 245,140 245,150" fill="none" stroke="#f59e0b" stroke-width="2.4"/>
            <text class="comp-label" x="216" y="118" fill="#e2e8f0" font-size="11" font-family="JetBrains Mono" text-anchor="end">R1 (47k)</text>
          </g>

          <g class="comp-group" data-comp="R2">
            <rect class="comp-hit-box" x="223" y="228" width="44" height="74" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="245,230 245,238 234,244 256,254 234,264 256,274 234,284 245,290 245,300" fill="none" stroke="#f59e0b" stroke-width="2.4"/>
            <text class="comp-label" x="216" y="268" fill="#e2e8f0" font-size="11" font-family="JetBrains Mono" text-anchor="end">R2 (10k)</text>
          </g>

          <g class="comp-group" data-comp="Q1">
            <rect class="comp-hit-box" x="398" y="160" width="76" height="70" rx="10" fill="transparent" stroke="transparent"/>
            <circle cx="436" cy="195" r="26" fill="#0c121e" stroke="#38bdf8" stroke-width="2.2"/>
            <line x1="426" y1="178" x2="426" y2="212" stroke="#38bdf8" stroke-width="3"/>
            <line x1="412" y1="195" x2="426" y2="195" stroke="#38bdf8" stroke-width="2.2"/>
            <line x1="426" y1="186" x2="455" y2="173" stroke="#38bdf8" stroke-width="2.2"/>
            <line x1="426" y1="204" x2="455" y2="217" stroke="#38bdf8" stroke-width="2.2"/>
            <polygon points="445,213 455,217 449,207" fill="#38bdf8"/>
            <text class="comp-label" x="392" y="172" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="end">Q1 (2N3904)</text>
          </g>

          <g class="comp-group" data-comp="Rc">
            <rect class="comp-hit-box" x="433" y="70" width="44" height="70" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="455,72 455,80 444,86 466,95 444,104 466,113 444,122 455,128 455,138" fill="none" stroke="#f59e0b" stroke-width="2.4"/>
            <text class="comp-label" x="484" y="108" fill="#e2e8f0" font-size="11" font-family="JetBrains Mono">Rc (3.3k)</text>
          </g>

          <g class="comp-group" data-comp="Re">
            <rect class="comp-hit-box" x="433" y="244" width="44" height="70" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="455,246 455,254 444,260 466,269 444,278 466,287 444,296 455,302 455,312" fill="none" stroke="#f59e0b" stroke-width="2.4"/>
            <text class="comp-label" x="484" y="282" fill="#e2e8f0" font-size="11" font-family="JetBrains Mono">Re (1.0k)</text>
          </g>

          <g class="comp-group" data-comp="Cout">
            <rect class="comp-hit-box" x="542" y="132" width="44" height="46" rx="8" fill="transparent" stroke="transparent"/>
            <line x1="555" y1="138" x2="555" y2="172" stroke="#38bdf8" stroke-width="2.8"/>
            <line x1="570" y1="138" x2="570" y2="172" stroke="#38bdf8" stroke-width="2.8"/>
            <text class="comp-label" x="562" y="124" fill="#e2e8f0" font-size="11" font-family="JetBrains Mono" text-anchor="middle">Cout</text>
          </g>
        `
      },
      {
        id: 'a8',
        category: 'Amplifiers & Op-Amps',
        code: 'LAB 08 // OP-AMP CIRCUITS',
        shortName: '08. Inverting Op-Amp',
        title: 'Inverting Op-Amp Amplifier (Av = -10)',
        expectedSpec: 'Vin = 0.50 Vpp @ 1 kHz | Rin = 10 kΩ | Rf = 100 kΩ | Vout = 5.00 Vpp (180°)',
        symptom: 'With a 0.50 Vpp sine wave applied at TP1, the op-amp output at TP3 is clipped completely into the ±13.5V supply rails (27.0 Vpp square-like saturation), and the inverting input TP2 is no longer held at 0.00V virtual ground.',
        faultComponent: 'Rf',
        faultType: 'open',
        faultExplanation: 'Feedback resistor Rf (100 kΩ) has failed OPEN. Without negative feedback connecting Vout back to the inverting input (-), op-amp U1 operates in open-loop comparator mode (A_OL ≈ 100,000), slamming TP3 between +13.5V and -13.5V.',
        hints: [
          'In a healthy negative-feedback inverting op-amp, TP2 (inverting input -) is held at 0.00 V (Virtual Ground).',
          'Probe TP2: notice that it now follows the 0.50 Vpp input signal instead of staying at 0.00 V!',
          'Loss of virtual ground combined with full ±13.5V rail-to-rail clipping means the negative feedback loop is broken.'
        ],
        components: [
          { id: 'Rin', name: 'Rin (10 kΩ Input Resistor)', x: 245, y: 185, w: 100, h: 48 },
          { id: 'Rf', name: 'Rf (100 kΩ Feedback Resistor)', x: 430, y: 85, w: 110, h: 48 },
          { id: 'U1', name: 'U1 (TL071 Op-Amp, ±15V)', x: 430, y: 205, w: 100, h: 86 },
          { id: 'Rcomp', name: 'Rcomp (9.1 kΩ Bias Comp.)', x: 345, y: 295, w: 48, h: 66 }
        ],
        probes: [
          {
            id: 'TP1', label: 'TP1 (Signal Vin)', x: 130, y: 185,
            vdc: '0.00 V', vpp: '0.50 V', freq: '1.00 kHz',
            healthyVdc: '0.00 V', healthyVpp: '0.50 V', healthyFreq: '1.00 kHz',
            wave: { type: 'sine', offset: 0, amp: 0.25, freq: 2 },
            healthyWave: { type: 'sine', offset: 0, amp: 0.25, freq: 2 },
            scopeScale: 'CH1: 5V/div | 0.2ms/div'
          },
          {
            id: 'TP2', label: 'TP2 (Inverting Input -)', x: 335, y: 185,
            vdc: '0.00 V', vpp: '0.50 V', freq: '1.00 kHz',
            healthyVdc: '0.00 V', healthyVpp: '0.00 V', healthyFreq: '0 Hz',
            wave: { type: 'sine', offset: 0, amp: 0.25, freq: 2 },
            healthyWave: { type: 'dc', offset: 0, amp: 0.01, freq: 1 },
            scopeScale: 'CH1: 5V/div | 0.2ms/div'
          },
          {
            id: 'TP3', label: 'TP3 (Op-Amp Vout)', x: 635, y: 205,
            vdc: '0.00 V', vpp: '27.0 V', freq: '1.00 kHz',
            healthyVdc: '0.00 V', healthyVpp: '5.00 V', healthyFreq: '1.00 kHz',
            wave: { type: 'square', offset: 0, amp: 13.5, freq: 2, phase: Math.PI },
            healthyWave: { type: 'sine', offset: 0, amp: 2.5, freq: 2, phase: Math.PI },
            scopeScale: 'CH1: 5V/div | 0.2ms/div'
          }
        ],
        drillVariants: [
          {
            comp: 'Rf', mode: 'short',
            symptom: 'The op-amp output at TP3 has dropped to 0.00 Vpp (unity/zero gain), even though TP1 has a clean 0.50 Vpp input.',
            explanation: 'Feedback resistor Rf (100 kΩ) has failed SHORTED, tying Vout directly to the 0.00V virtual ground at TP2 (Gain = -0 / 10k = 0).',
            nodes: {
              TP1: { vdc: '0.00 V', vpp: '0.50 V', freq: '1.00 kHz', wave: { type: 'sine', offset: 0, amp: 0.25, freq: 2 } },
              TP2: { vdc: '0.00 V', vpp: '0.00 V', freq: '0 Hz', wave: { type: 'dc', offset: 0, amp: 0.01, freq: 1 } },
              TP3: { vdc: '0.00 V', vpp: '0.00 V', freq: '0 Hz', wave: { type: 'dc', offset: 0, amp: 0.01, freq: 1 } }
            }
          }
        ],
        renderSvg: () => `
          <line x1="110" y1="185" x2="195" y2="185" stroke="#38bdf8" stroke-width="2.5"/>
          <line x1="295" y1="185" x2="385" y2="185" stroke="#38bdf8" stroke-width="2.5"/>
          <path d="M 335 185 L 335 85 L 380 85" stroke="#38bdf8" stroke-width="2.5" fill="none"/>
          <path d="M 480 85 L 575 85 L 575 205" stroke="#38bdf8" stroke-width="2.5" fill="none"/>
          <line x1="485" y1="205" x2="670" y2="205" stroke="#38bdf8" stroke-width="2.5"/>
          <path d="M 385 225 L 345 225 L 345 262" stroke="#64748b" stroke-width="2.5" fill="none"/>
          <line x1="345" y1="328" x2="345" y2="348" stroke="#94a3b8" stroke-width="2.5"/>
          <line x1="330" y1="348" x2="360" y2="348" stroke="#94a3b8" stroke-width="2.5"/>
          <text x="345" y="366" fill="#64748b" font-size="11" font-family="JetBrains Mono" text-anchor="middle">GND</text>

          <g class="comp-group" data-comp="Rin">
            <rect class="comp-hit-box" x="192" y="160" width="106" height="50" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="195,185 207,185 214,171 228,199 242,171 256,199 270,171 284,199 291,185 295,185" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
            <text class="comp-label" x="245" y="152" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="middle">Rin (10 kΩ)</text>
          </g>

          <g class="comp-group" data-comp="Rf">
            <rect class="comp-hit-box" x="378" y="60" width="106" height="50" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="380,85 392,85 399,71 413,99 427,71 441,99 455,71 469,99 476,85 480,85" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
            <text class="comp-label" x="430" y="52" fill="#e2e8f0" font-size="12" font-family="JetBrains Mono" text-anchor="middle">Rf (100 kΩ)</text>
          </g>

          <g class="comp-group" data-comp="U1">
            <rect class="comp-hit-box" x="380" y="155" width="110" height="100" rx="10" fill="transparent" stroke="transparent"/>
            <polygon points="385,160 385,250 485,205" fill="#0c121e" stroke="#38bdf8" stroke-width="2.8"/>
            <text x="398" y="190" fill="#f87171" font-size="16" font-weight="bold" font-family="JetBrains Mono">−</text>
            <text x="398" y="230" fill="#34d399" font-size="16" font-weight="bold" font-family="JetBrains Mono">+</text>
            <text class="comp-label" x="425" y="209" fill="#e2e8f0" font-size="12" font-weight="bold" font-family="JetBrains Mono">U1</text>
            <text x="435" y="148" fill="#94a3b8" font-size="10" font-family="JetBrains Mono" text-anchor="middle">±15V</text>
          </g>

          <g class="comp-group" data-comp="Rcomp">
            <rect class="comp-hit-box" x="322" y="260" width="46" height="70" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="345,262 345,270 335,276 355,285 335,294 355,303 335,312 345,318 345,328" fill="none" stroke="#94a3b8" stroke-width="2.2"/>
            <text class="comp-label" x="374" y="298" fill="#94a3b8" font-size="11" font-family="JetBrains Mono">Rcomp</text>
          </g>
        `
      }
    ],

    digital: [
      {
        id: 'd1',
        category: 'Basic Gates',
        code: 'LAB 01 // TTL LOGIC GATES',
        shortName: '01. NAND Gate',
        title: '2-Input TTL NAND Gate (74LS00) Logic Verification',
        expectedSpec: 'Vcc = +5.0V | Truth Table: Y = (A · B)\' | LOW < 0.8V, HIGH > 2.4V',
        symptom: 'Even when both switches A = 1 and B = 1 are pressed, output Y at TP3 stays stuck at Logic HIGH (+4.85V) instead of switching LOW (0.15V).',
        faultComponent: 'J1',
        faultType: 'open',
        faultExplanation: 'Input jumper wire J1 between Switch B and Gate U1 Pin 2 has an OPEN break. In 74LS TTL logic, an unconnected/open input floats internally HIGH (+3.8V), or if stuck/open trace prevents LOW/HIGH transitions properly—here J1 is open so Pin 2 is disconnected from Switch B.',
        inputs: [
          { id: 'A', label: 'SW-A', state: 1 },
          { id: 'B', label: 'SW-B', state: 1 }
        ],
        evalHealthy: (inp) => (!(inp.A && inp.B)) ? 1 : 0,
        evalFaulty: (inp) => {
          const effectiveB = 0;
          return (!(inp.A && effectiveB)) ? 1 : 0;
        },
        probeMap: (inp, healthy, faulty) => ({
          TP1: {
            label: 'TP1 (Input A)', x: 245, y: 155,
            vdc: inp.A ? '+4.95 V' : '0.05 V',
            vpp: '0.02 V',
            freq: inp.A ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            healthyVdc: inp.A ? '+4.95 V' : '0.05 V',
            healthyFreq: inp.A ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            wave: { type: 'dc', offset: inp.A ? 4.95 : 0.05, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: inp.A ? 4.95 : 0.05, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 2V/div | 1ms/div'
          },
          TP2: {
            label: 'TP2 (U1 Pin 2 / In B)', x: 345, y: 215,
            vdc: '0.00 V',
            vpp: '0.02 V',
            freq: 'LOGIC 0 (OPEN TRACE)',
            healthyVdc: inp.B ? '+4.95 V' : '0.05 V',
            healthyFreq: inp.B ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            wave: { type: 'dc', offset: 0.0, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: inp.B ? 4.95 : 0.05, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 2V/div | 1ms/div'
          },
          TP3: {
            label: 'TP3 (NAND Output Y)', x: 615, y: 185,
            vdc: faulty ? '+4.85 V' : '0.15 V',
            vpp: '0.02 V',
            freq: faulty ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            healthyVdc: healthy ? '+4.85 V' : '0.15 V',
            healthyFreq: healthy ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            wave: { type: 'dc', offset: faulty ? 4.85 : 0.15, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: healthy ? 4.85 : 0.15, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 2V/div | 1ms/div'
          }
        }),
        hints: [
          'Toggle SW-A and SW-B above the schematic while probing TP1, TP2, and TP3.',
          'With SW-B set to 1 (+5.0V), probe TP2 right at U1 Pin 2: why does TP2 still read 0.00V?',
          'Because Switch B outputs +4.95V but TP2 reads 0.00V, jumper J1 between Switch B and U1 is OPEN.'
        ],
        components: [
          { id: 'SW_A', name: 'SW-A (Input A Switch)', x: 120, y: 155, w: 66, h: 48 },
          { id: 'SW_B', name: 'SW-B (Input B Switch)', x: 120, y: 215, w: 66, h: 48 },
          { id: 'J1', name: 'J1 (Input B Breadboard Jumper)', x: 255, y: 215, w: 96, h: 40 },
          { id: 'U1', name: 'U1 (74LS00 2-Input NAND)', x: 430, y: 185, w: 110, h: 86 },
          { id: 'LED_Y', name: 'LED-Y (Logic Output Indicator)', x: 685, y: 245, w: 54, h: 74 }
        ],
        renderSvg: (inp) => `
          <line x1="160" y1="155" x2="380" y2="155" stroke="${inp.A ? '#10b981' : '#38bdf8'}" stroke-width="2.6"/>
          <line x1="160" y1="215" x2="215" y2="215" stroke="${inp.B ? '#10b981' : '#38bdf8'}" stroke-width="2.6"/>
          <line x1="305" y1="215" x2="380" y2="215" stroke="#64748b" stroke-width="2.6"/>
          <line x1="482" y1="185" x2="685" y2="185" stroke="#10b981" stroke-width="2.6"/>
          <line x1="685" y1="185" x2="685" y2="225" stroke="#10b981" stroke-width="2.4"/>
          <line x1="685" y1="275" x2="685" y2="320" stroke="#475569" stroke-width="2.4"/>
          <line x1="670" y1="320" x2="700" y2="320" stroke="#94a3b8" stroke-width="2.4"/>
          <text x="685" y="338" fill="#64748b" font-size="11" font-family="JetBrains Mono" text-anchor="middle">GND</text>

          <g class="comp-group" data-comp="SW_A">
            <rect class="comp-hit-box" x="75" y="133" width="90" height="44" rx="8" fill="transparent" stroke="transparent"/>
            <rect x="82" y="138" width="76" height="34" rx="8" fill="#0c121e" stroke="${inp.A ? '#10b981' : '#38bdf8'}" stroke-width="2.2"/>
            <text class="comp-label" x="120" y="159" fill="${inp.A ? '#34d399' : '#38bdf8'}" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">IN A = ${inp.A}</text>
          </g>

          <g class="comp-group" data-comp="SW_B">
            <rect class="comp-hit-box" x="75" y="193" width="90" height="44" rx="8" fill="transparent" stroke="transparent"/>
            <rect x="82" y="198" width="76" height="34" rx="8" fill="#0c121e" stroke="${inp.B ? '#10b981' : '#38bdf8'}" stroke-width="2.2"/>
            <text class="comp-label" x="120" y="219" fill="${inp.B ? '#34d399' : '#38bdf8'}" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">IN B = ${inp.B}</text>
          </g>

          <g class="comp-group" data-comp="J1">
            <rect class="comp-hit-box" x="212" y="196" width="96" height="38" rx="8" fill="transparent" stroke="transparent"/>
            <line x1="215" y1="215" x2="305" y2="215" stroke="#f59e0b" stroke-width="3.2" stroke-dasharray="6 3"/>
            <circle cx="215" cy="215" r="4" fill="#f59e0b"/>
            <circle cx="305" cy="215" r="4" fill="#f59e0b"/>
            <text class="comp-label" x="260" y="246" fill="#e2e8f0" font-size="11" font-family="JetBrains Mono" text-anchor="middle">J1 (Jumper)</text>
          </g>

          <g class="comp-group" data-comp="U1">
            <rect class="comp-hit-box" x="372" y="132" width="120" height="106" rx="10" fill="transparent" stroke="transparent"/>
            <path d="M 380 140 L 425 140 A 45 45 0 0 1 425 230 L 380 230 Z" fill="#0c121e" stroke="#38bdf8" stroke-width="2.8"/>
            <circle cx="477" cy="185" r="6.5" fill="#0c121e" stroke="#38bdf8" stroke-width="2.5"/>
            <text class="comp-label" x="422" y="182" fill="#e2e8f0" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">74LS00</text>
            <text x="422" y="198" fill="#38bdf8" font-size="11" font-family="JetBrains Mono" text-anchor="middle">NAND</text>
          </g>

          <g class="comp-group" data-comp="LED_Y">
            <rect class="comp-hit-box" x="660" y="220" width="50" height="60" rx="8" fill="transparent" stroke="transparent"/>
            <polygon points="670,232 700,232 685,260" fill="#10b981" fill-opacity="0.3" stroke="#10b981" stroke-width="2.4"/>
            <line x1="670" y1="260" x2="700" y2="260" stroke="#10b981" stroke-width="2.6"/>
            <text class="comp-label" x="712" y="250" fill="#e2e8f0" font-size="11" font-family="JetBrains Mono">LED-Y</text>
          </g>
        `
      },
      {
        id: 'd2',
        category: 'Basic Gates',
        code: 'LAB 02 // NOR GATE FAULT',
        shortName: '02. NOR Gate',
        title: '2-Input NOR Gate (74LS02) Output Stage',
        expectedSpec: 'Truth Table: Y = (A + B)\' | Y = 1 ONLY when A = 0 and B = 0',
        symptom: 'When both inputs A = 0 and B = 0 are set LOW, output Y at TP3 remains stuck at Logic LOW (0.00V) instead of going HIGH (+4.85V).',
        faultComponent: 'C_BYP',
        faultType: 'short',
        faultExplanation: 'Output decoupling capacitor C_BYP (100 nF) at TP3 has failed SHORTED to ground, clamping the NOR gate output Y permanently to 0.00V regardless of input states.',
        inputs: [
          { id: 'A', label: 'SW-A', state: 0 },
          { id: 'B', label: 'SW-B', state: 0 }
        ],
        evalHealthy: (inp) => (!(inp.A || inp.B)) ? 1 : 0,
        evalFaulty: () => 0,
        probeMap: (inp, healthy, faulty) => ({
          TP1: {
            label: 'TP1 (Input A)', x: 245, y: 155,
            vdc: inp.A ? '+4.95 V' : '0.05 V', vpp: '0.02 V',
            freq: inp.A ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            healthyVdc: inp.A ? '+4.95 V' : '0.05 V', healthyFreq: inp.A ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            wave: { type: 'dc', offset: inp.A ? 4.95 : 0.05, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: inp.A ? 4.95 : 0.05, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 2V/div | 1ms/div'
          },
          TP2: {
            label: 'TP2 (Input B)', x: 245, y: 215,
            vdc: inp.B ? '+4.95 V' : '0.05 V', vpp: '0.02 V',
            freq: inp.B ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            healthyVdc: inp.B ? '+4.95 V' : '0.05 V', healthyFreq: inp.B ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            wave: { type: 'dc', offset: inp.B ? 4.95 : 0.05, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: inp.B ? 4.95 : 0.05, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 2V/div | 1ms/div'
          },
          TP3: {
            label: 'TP3 (NOR Output Y)', x: 585, y: 185,
            vdc: '0.00 V', vpp: '0.00 V',
            freq: 'STUCK LOW (0V)',
            healthyVdc: healthy ? '+4.85 V' : '0.15 V',
            healthyFreq: healthy ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            wave: { type: 'dc', offset: 0.0, amp: 0.01, freq: 1 },
            healthyWave: { type: 'dc', offset: healthy ? 4.85 : 0.15, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 2V/div | 1ms/div'
          }
        }),
        hints: [
          'Verify inputs A and B at TP1 and TP2 — both respond properly to the switches.',
          'With A = 0 and B = 0, a healthy NOR gate outputs +4.85V (Logic 1). Instead, TP3 reads a dead 0.00V.',
          'Notice capacitor C_BYP connected directly from output node TP3 to GND.'
        ],
        components: [
          { id: 'SW_A', name: 'SW-A (Input A Switch)', x: 120, y: 155, w: 66, h: 48 },
          { id: 'SW_B', name: 'SW-B (Input B Switch)', x: 120, y: 215, w: 66, h: 48 },
          { id: 'U1', name: 'U1 (74LS02 2-Input NOR)', x: 430, y: 185, w: 110, h: 86 },
          { id: 'C_BYP', name: 'C_BYP (100 nF Output Cap)', x: 645, y: 245, w: 60, h: 74 }
        ],
        renderSvg: (inp) => `
          <line x1="160" y1="155" x2="392" y2="155" stroke="${inp.A ? '#10b981' : '#38bdf8'}" stroke-width="2.6"/>
          <line x1="160" y1="215" x2="392" y2="215" stroke="${inp.B ? '#10b981' : '#38bdf8'}" stroke-width="2.6"/>
          <line x1="486" y1="185" x2="680" y2="185" stroke="#64748b" stroke-width="2.6"/>
          <line x1="645" y1="185" x2="645" y2="230" stroke="#64748b" stroke-width="2.4"/>
          <line x1="645" y1="248" x2="645" y2="310" stroke="#475569" stroke-width="2.4"/>
          <line x1="630" y1="310" x2="660" y2="310" stroke="#94a3b8" stroke-width="2.4"/>
          <text x="645" y="328" fill="#64748b" font-size="11" font-family="JetBrains Mono" text-anchor="middle">GND</text>

          <g class="comp-group" data-comp="SW_A">
            <rect class="comp-hit-box" x="75" y="133" width="90" height="44" rx="8" fill="transparent" stroke="transparent"/>
            <rect x="82" y="138" width="76" height="34" rx="8" fill="#0c121e" stroke="${inp.A ? '#10b981' : '#38bdf8'}" stroke-width="2.2"/>
            <text class="comp-label" x="120" y="159" fill="${inp.A ? '#34d399' : '#38bdf8'}" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">IN A = ${inp.A}</text>
          </g>

          <g class="comp-group" data-comp="SW_B">
            <rect class="comp-hit-box" x="75" y="193" width="90" height="44" rx="8" fill="transparent" stroke="transparent"/>
            <rect x="82" y="198" width="76" height="34" rx="8" fill="#0c121e" stroke="${inp.B ? '#10b981' : '#38bdf8'}" stroke-width="2.2"/>
            <text class="comp-label" x="120" y="219" fill="${inp.B ? '#34d399' : '#38bdf8'}" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">IN B = ${inp.B}</text>
          </g>

          <g class="comp-group" data-comp="U1">
            <rect class="comp-hit-box" x="372" y="132" width="120" height="106" rx="10" fill="transparent" stroke="transparent"/>
            <path d="M 380 140 Q 402 185 380 230 Q 435 230 472 185 Q 435 140 380 140 Z" fill="#0c121e" stroke="#38bdf8" stroke-width="2.8"/>
            <circle cx="479" cy="185" r="6.5" fill="#0c121e" stroke="#38bdf8" stroke-width="2.5"/>
            <text class="comp-label" x="425" y="182" fill="#e2e8f0" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">74LS02</text>
            <text x="425" y="198" fill="#38bdf8" font-size="11" font-family="JetBrains Mono" text-anchor="middle">NOR</text>
          </g>

          <g class="comp-group" data-comp="C_BYP">
            <rect class="comp-hit-box" x="615" y="215" width="60" height="50" rx="8" fill="transparent" stroke="transparent"/>
            <line x1="625" y1="230" x2="665" y2="230" stroke="#38bdf8" stroke-width="3"/>
            <line x1="625" y1="248" x2="665" y2="248" stroke="#38bdf8" stroke-width="3"/>
            <text class="comp-label" x="672" y="242" fill="#e2e8f0" font-size="11" font-family="JetBrains Mono">C_BYP</text>
          </g>
        `
      },
      {
        id: 'd3',
        category: 'Basic Gates',
        code: 'LAB 03 // PARITY & XOR',
        shortName: '03. XOR Parity',
        title: '2-Input XOR Gate (74LS86) Odd-Parity Checker',
        expectedSpec: 'Truth Table: Y = A ⊕ B | Y = 1 when A ≠ B',
        symptom: 'The XOR parity checker gives erratic output when Input B is toggled, and probing TP2 shows an illegal floating voltage of ~1.65V with 50 Hz mains hum.',
        faultComponent: 'R_PD',
        faultType: 'floating',
        faultExplanation: 'Pull-down resistor R_PD (4.7 kΩ) on Input B is OPEN/disconnected, leaving Input B floating in the invalid TTL threshold zone (~1.65V) whenever SW-B is open.',
        inputs: [
          { id: 'A', label: 'SW-A', state: 0 },
          { id: 'B', label: 'SW-B', state: 0 }
        ],
        evalHealthy: (inp) => (inp.A ^ inp.B) ? 1 : 0,
        evalFaulty: (inp) => (inp.A ^ 1) ? 1 : 0,
        probeMap: (inp, healthy, faulty) => ({
          TP1: {
            label: 'TP1 (XOR Input A)', x: 245, y: 155,
            vdc: inp.A ? '+4.95 V' : '0.05 V', vpp: '0.02 V',
            freq: inp.A ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            healthyVdc: inp.A ? '+4.95 V' : '0.05 V', healthyFreq: inp.A ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            wave: { type: 'dc', offset: inp.A ? 4.95 : 0.05, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: inp.A ? 4.95 : 0.05, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 2V/div | 5ms/div'
          },
          TP2: {
            label: 'TP2 (XOR Input B)', x: 325, y: 215,
            vdc: inp.B ? '+4.95 V' : '+1.65 V',
            vpp: inp.B ? '0.02 V' : '0.85 V',
            freq: inp.B ? 'LOGIC 1 (HIGH)' : 'FLOATING (50Hz HUM)',
            healthyVdc: inp.B ? '+4.95 V' : '0.05 V',
            healthyFreq: inp.B ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            wave: inp.B ? { type: 'dc', offset: 4.95, amp: 0.02, freq: 1 } : { type: 'sine', offset: 1.65, amp: 0.42, freq: 2 },
            healthyWave: { type: 'dc', offset: inp.B ? 4.95 : 0.05, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 2V/div | 5ms/div'
          },
          TP3: {
            label: 'TP3 (XOR Parity Out Y)', x: 585, y: 185,
            vdc: faulty ? '+4.85 V' : '0.15 V', vpp: '0.02 V',
            freq: faulty ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            healthyVdc: healthy ? '+4.85 V' : '0.15 V',
            healthyFreq: healthy ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            wave: { type: 'dc', offset: faulty ? 4.85 : 0.15, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: healthy ? 4.85 : 0.15, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 2V/div | 5ms/div'
          }
        }),
        hints: [
          'Set SW-B = 0 and probe TP2: notice the voltage is neither Logic 0 (<0.8V) nor Logic 1 (>2.4V)!',
          'A reading of +1.65V with 50 Hz ripple indicates a floating digital input.',
          'Check pull-down resistor R_PD on Input B: without a ground return path, the pin floats.'
        ],
        components: [
          { id: 'SW_A', name: 'SW-A (Input A Switch)', x: 120, y: 155, w: 66, h: 48 },
          { id: 'SW_B', name: 'SW-B (Input B Switch)', x: 120, y: 215, w: 66, h: 48 },
          { id: 'R_PD', name: 'R_PD (4.7 kΩ Pull-Down)', x: 270, y: 275, w: 48, h: 72 },
          { id: 'U1', name: 'U1 (74LS86 2-Input XOR)', x: 430, y: 185, w: 110, h: 86 }
        ],
        renderSvg: (inp) => `
          <line x1="160" y1="155" x2="395" y2="155" stroke="${inp.A ? '#10b981' : '#38bdf8'}" stroke-width="2.6"/>
          <line x1="160" y1="215" x2="395" y2="215" stroke="${inp.B ? '#10b981' : '#f59e0b'}" stroke-width="2.6"/>
          <line x1="270" y1="215" x2="270" y2="245" stroke="#f59e0b" stroke-width="2.2"/>
          <line x1="270" y1="305" x2="270" y2="335" stroke="#475569" stroke-width="2.2"/>
          <line x1="256" y1="335" x2="284" y2="335" stroke="#94a3b8" stroke-width="2.2"/>
          <text x="270" y="352" fill="#64748b" font-size="11" font-family="JetBrains Mono" text-anchor="middle">GND</text>
          <line x1="478" y1="185" x2="650" y2="185" stroke="#10b981" stroke-width="2.6"/>

          <g class="comp-group" data-comp="SW_A">
            <rect class="comp-hit-box" x="75" y="133" width="90" height="44" rx="8" fill="transparent" stroke="transparent"/>
            <rect x="82" y="138" width="76" height="34" rx="8" fill="#0c121e" stroke="${inp.A ? '#10b981' : '#38bdf8'}" stroke-width="2.2"/>
            <text class="comp-label" x="120" y="159" fill="${inp.A ? '#34d399' : '#38bdf8'}" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">IN A = ${inp.A}</text>
          </g>

          <g class="comp-group" data-comp="SW_B">
            <rect class="comp-hit-box" x="75" y="193" width="90" height="44" rx="8" fill="transparent" stroke="transparent"/>
            <rect x="82" y="198" width="76" height="34" rx="8" fill="#0c121e" stroke="${inp.B ? '#10b981' : '#38bdf8'}" stroke-width="2.2"/>
            <text class="comp-label" x="120" y="219" fill="${inp.B ? '#34d399' : '#38bdf8'}" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">IN B = ${inp.B}</text>
          </g>

          <g class="comp-group" data-comp="R_PD">
            <rect class="comp-hit-box" x="248" y="242" width="44" height="66" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="270,245 270,252 260,257 280,265 260,273 280,281 260,289 270,294 270,305" fill="none" stroke="#f59e0b" stroke-width="2.3"/>
            <text class="comp-label" x="296" y="278" fill="#e2e8f0" font-size="11" font-family="JetBrains Mono">R_PD (4.7k)</text>
          </g>

          <g class="comp-group" data-comp="U1">
            <rect class="comp-hit-box" x="372" y="132" width="120" height="106" rx="10" fill="transparent" stroke="transparent"/>
            <path d="M 374 140 Q 396 185 374 230" fill="none" stroke="#38bdf8" stroke-width="2.8"/>
            <path d="M 384 140 Q 406 185 384 230 Q 438 230 478 185 Q 438 140 384 140 Z" fill="#0c121e" stroke="#38bdf8" stroke-width="2.8"/>
            <text class="comp-label" x="428" y="182" fill="#e2e8f0" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">74LS86</text>
            <text x="428" y="198" fill="#38bdf8" font-size="11" font-family="JetBrains Mono" text-anchor="middle">XOR</text>
          </g>
        `
      },
      {
        id: 'd4',
        category: 'Combinational Logic',
        code: 'LAB 04 // COMBINATIONAL ARITHMETIC',
        shortName: '04. Half-Adder',
        title: '1-Bit Binary Half-Adder (XOR Sum + AND Carry)',
        expectedSpec: 'Sum (S) = A ⊕ B | Carry (Cout) = A · B | For A=1, B=1 → S=0, Cout=1',
        symptom: 'When adding A = 1 and B = 1, the Sum output (TP1) goes LOW (0.15V) properly, but the Carry-Out bit (TP2) stays stuck at 0.00V instead of generating a carry!',
        faultComponent: 'U2',
        faultType: 'short',
        faultExplanation: 'AND Gate U2 (74LS08) has an internal output stage SHORT to ground (stuck-at-0 fault), clamping Carry-Out (Cout) to 0.00V even when both inputs A = 1 and B = 1.',
        inputs: [
          { id: 'A', label: 'Bit A', state: 1 },
          { id: 'B', label: 'Bit B', state: 1 }
        ],
        evalHealthy: (inp) => (inp.A && inp.B) ? 1 : 0,
        evalFaulty: () => 0,
        probeMap: (inp, healthy, faulty) => {
          const sumVal = inp.A ^ inp.B;
          return {
            TP1: {
              label: 'TP1 (Sum Out S = A⊕B)', x: 560, y: 135,
              vdc: sumVal ? '+4.85 V' : '0.15 V', vpp: '0.02 V',
              freq: sumVal ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
              healthyVdc: sumVal ? '+4.85 V' : '0.15 V', healthyFreq: sumVal ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
              wave: { type: 'dc', offset: sumVal ? 4.85 : 0.15, amp: 0.02, freq: 1 },
              healthyWave: { type: 'dc', offset: sumVal ? 4.85 : 0.15, amp: 0.02, freq: 1 },
              scopeScale: 'CH1: 2V/div | 1ms/div'
            },
            TP2: {
              label: 'TP2 (Carry Out Cout = A·B)', x: 560, y: 265,
              vdc: '0.00 V', vpp: '0.01 V',
              freq: 'STUCK AT 0 (0.00V)',
              healthyVdc: healthy ? '+4.85 V' : '0.15 V',
              healthyFreq: healthy ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
              wave: { type: 'dc', offset: 0.0, amp: 0.01, freq: 1 },
              healthyWave: { type: 'dc', offset: healthy ? 4.85 : 0.15, amp: 0.02, freq: 1 },
              scopeScale: 'CH1: 2V/div | 1ms/div'
            },
            TP3: {
              label: 'TP3 (U2 Input B)', x: 335, y: 280,
              vdc: inp.B ? '+4.95 V' : '0.05 V', vpp: '0.02 V',
              freq: inp.B ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
              healthyVdc: inp.B ? '+4.95 V' : '0.05 V',
              healthyFreq: inp.B ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
              wave: { type: 'dc', offset: inp.B ? 4.95 : 0.05, amp: 0.02, freq: 1 },
              healthyWave: { type: 'dc', offset: inp.B ? 4.95 : 0.05, amp: 0.02, freq: 1 },
              scopeScale: 'CH1: 2V/div | 1ms/div'
            }
          };
        },
        hints: [
          'Toggle Bit A and Bit B through all 4 combinations (00, 01, 10, 11) and check Sum (TP1) vs Carry (TP2).',
          'Sum (U1 XOR) works for every combination, proving inputs A and B are healthy.',
          'Probe TP3 at U2’s input (+4.95V) vs TP2 at U2’s output (0.00V): U2 receives both HIGH inputs but outputs 0.00V.'
        ],
        components: [
          { id: 'SW_A', name: 'SW-A (Bit A Input)', x: 115, y: 135, w: 66, h: 46 },
          { id: 'SW_B', name: 'SW-B (Bit B Input)', x: 115, y: 265, w: 66, h: 46 },
          { id: 'U1', name: 'U1 (74LS86 XOR — Sum)', x: 430, y: 135, w: 105, h: 74 },
          { id: 'U2', name: 'U2 (74LS08 AND — Carry)', x: 430, y: 265, w: 105, h: 74 }
        ],
        renderSvg: (inp) => `
          <path d="M 155 120 L 385 120" stroke="${inp.A ? '#10b981' : '#38bdf8'}" stroke-width="2.4" fill="none"/>
          <path d="M 245 120 L 245 250 L 385 250" stroke="${inp.A ? '#10b981' : '#38bdf8'}" stroke-width="2.4" fill="none"/>
          <circle cx="245" cy="120" r="4" fill="${inp.A ? '#10b981' : '#38bdf8'}"/>

          <path d="M 155 280 L 385 280" stroke="${inp.B ? '#10b981' : '#38bdf8'}" stroke-width="2.4" fill="none"/>
          <path d="M 285 280 L 285 150 L 385 150" stroke="${inp.B ? '#10b981' : '#38bdf8'}" stroke-width="2.4" fill="none"/>
          <circle cx="285" cy="280" r="4" fill="${inp.B ? '#10b981' : '#38bdf8'}"/>

          <line x1="478" y1="135" x2="640" y2="135" stroke="#10b981" stroke-width="2.5"/>
          <text x="650" y="139" fill="#34d399" font-size="12" font-weight="bold" font-family="JetBrains Mono">SUM (S)</text>
          <line x1="478" y1="265" x2="640" y2="265" stroke="#f87171" stroke-width="2.5"/>
          <text x="650" y="269" fill="#f87171" font-size="12" font-weight="bold" font-family="JetBrains Mono">CARRY (Cout)</text>

          <g class="comp-group" data-comp="SW_A">
            <rect class="comp-hit-box" x="72" y="98" width="88" height="44" rx="8" fill="transparent" stroke="transparent"/>
            <rect x="78" y="102" width="76" height="36" rx="8" fill="#0c121e" stroke="${inp.A ? '#10b981' : '#38bdf8'}" stroke-width="2.2"/>
            <text class="comp-label" x="116" y="124" fill="${inp.A ? '#34d399' : '#38bdf8'}" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">BIT A=${inp.A}</text>
          </g>

          <g class="comp-group" data-comp="SW_B">
            <rect class="comp-hit-box" x="72" y="258" width="88" height="44" rx="8" fill="transparent" stroke="transparent"/>
            <rect x="78" y="262" width="76" height="36" rx="8" fill="#0c121e" stroke="${inp.B ? '#10b981' : '#38bdf8'}" stroke-width="2.2"/>
            <text class="comp-label" x="116" y="284" fill="${inp.B ? '#34d399' : '#38bdf8'}" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">BIT B=${inp.B}</text>
          </g>

          <g class="comp-group" data-comp="U1">
            <rect class="comp-hit-box" x="372" y="96" width="115" height="78" rx="10" fill="transparent" stroke="transparent"/>
            <path d="M 378 102 Q 396 135 378 168" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
            <path d="M 386 102 Q 404 135 386 168 Q 436 168 478 135 Q 436 102 386 102 Z" fill="#0c121e" stroke="#38bdf8" stroke-width="2.5"/>
            <text class="comp-label" x="428" y="139" fill="#e2e8f0" font-size="11" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">U1 XOR</text>
          </g>

          <g class="comp-group" data-comp="U2">
            <rect class="comp-hit-box" x="378" y="226" width="110" height="78" rx="10" fill="transparent" stroke="transparent"/>
            <path d="M 385 232 L 432 232 A 33 33 0 0 1 432 298 L 385 298 Z" fill="#0c121e" stroke="#f59e0b" stroke-width="2.5"/>
            <text class="comp-label" x="426" y="269" fill="#e2e8f0" font-size="11" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">U2 AND</text>
          </g>
        `
      },
      {
        id: 'd5',
        category: 'Combinational Logic',
        code: 'LAB 05 // MULTIPLEXERS',
        shortName: '05. 2:1 Multiplexer',
        title: '2:1 Digital Data Multiplexer (MUX)',
        expectedSpec: 'Y = (S\' · I0) + (S · I1) | S=0 routes I0, S=1 routes I1',
        symptom: 'When Select line S = 0, the MUX routes I0 properly. However, setting S = 1 fails to switch to channel I1 — output Y continues following I0 instead of I1!',
        faultComponent: 'U_INV',
        faultType: 'open',
        faultExplanation: 'Select line S trace/inverter input connection is OPEN, leaving the Select line floating/pulled LOW (S = 0 internally). Because the MUX always sees S = 0, channel I0 remains permanently selected.',
        inputs: [
          { id: 'I0', label: 'Data I0', state: 0 },
          { id: 'I1', label: 'Data I1', state: 1 },
          { id: 'S', label: 'Select S', state: 1 }
        ],
        evalHealthy: (inp) => inp.S ? inp.I1 : inp.I0,
        evalFaulty: (inp) => inp.I0,
        probeMap: (inp, healthy, faulty) => ({
          TP1: {
            label: 'TP1 (Select Pin S)', x: 380, y: 315,
            vdc: '0.00 V', vpp: '0.02 V',
            freq: 'LOGIC 0 (OPEN TRACE)',
            healthyVdc: inp.S ? '+4.95 V' : '0.05 V',
            healthyFreq: inp.S ? 'LOGIC 1 (SEL I1)' : 'LOGIC 0 (SEL I0)',
            wave: { type: 'dc', offset: 0.0, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: inp.S ? 4.95 : 0.05, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 2V/div | 1ms/div'
          },
          TP2: {
            label: 'TP2 (Data Input I1)', x: 245, y: 225,
            vdc: inp.I1 ? '+4.95 V' : '0.05 V', vpp: '0.02 V',
            freq: inp.I1 ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            healthyVdc: inp.I1 ? '+4.95 V' : '0.05 V',
            healthyFreq: inp.I1 ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            wave: { type: 'dc', offset: inp.I1 ? 4.95 : 0.05, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: inp.I1 ? 4.95 : 0.05, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 2V/div | 1ms/div'
          },
          TP3: {
            label: 'TP3 (MUX Output Y)', x: 585, y: 185,
            vdc: faulty ? '+4.85 V' : '0.15 V', vpp: '0.02 V',
            freq: faulty ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            healthyVdc: healthy ? '+4.85 V' : '0.15 V',
            healthyFreq: healthy ? 'LOGIC 1 (HIGH)' : 'LOGIC 0 (LOW)',
            wave: { type: 'dc', offset: faulty ? 4.85 : 0.15, amp: 0.02, freq: 1 },
            healthyWave: { type: 'dc', offset: healthy ? 4.85 : 0.15, amp: 0.02, freq: 1 },
            scopeScale: 'CH1: 2V/div | 1ms/div'
          }
        }),
        hints: [
          'Toggle Data I0 and Data I1 while Select S = 1: notice output TP3 tracks Data I0 instead of Data I1!',
          'Probe TP1 at the Select pin of the MUX while Select S = 1 is turned ON.',
          'TP1 reads 0.00V even when Select S is switched ON — the Select trace / driver U_INV is OPEN.'
        ],
        components: [
          { id: 'SW_I0', name: 'SW-I0 (Data Input 0)', x: 120, y: 145, w: 66, h: 46 },
          { id: 'SW_I1', name: 'SW-I1 (Data Input 1)', x: 120, y: 225, w: 66, h: 46 },
          { id: 'U_INV', name: 'U_INV (Select Line Driver)', x: 250, y: 315, w: 72, h: 46 },
          { id: 'U1', name: 'U1 (74LS157 2:1 MUX IC)', x: 430, y: 185, w: 110, h: 120 }
        ],
        renderSvg: (inp) => `
          <line x1="160" y1="145" x2="380" y2="145" stroke="${inp.I0 ? '#10b981' : '#38bdf8'}" stroke-width="2.5"/>
          <line x1="160" y1="225" x2="380" y2="225" stroke="${inp.I1 ? '#10b981' : '#38bdf8'}" stroke-width="2.5"/>
          <path d="M 160 315 L 220 315 M 280 315 L 430 315 L 430 245" stroke="${inp.S ? '#f59e0b' : '#38bdf8'}" stroke-width="2.5" fill="none"/>
          <line x1="480" y1="185" x2="650" y2="185" stroke="#10b981" stroke-width="2.6"/>

          <g class="comp-group" data-comp="SW_I0">
            <rect class="comp-hit-box" x="72" y="123" width="90" height="44" rx="8" fill="transparent" stroke="transparent"/>
            <rect x="78" y="127" width="78" height="36" rx="8" fill="#0c121e" stroke="${inp.I0 ? '#10b981' : '#38bdf8'}" stroke-width="2.2"/>
            <text class="comp-label" x="117" y="149" fill="${inp.I0 ? '#34d399' : '#38bdf8'}" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">I0 = ${inp.I0}</text>
          </g>

          <g class="comp-group" data-comp="SW_I1">
            <rect class="comp-hit-box" x="72" y="203" width="90" height="44" rx="8" fill="transparent" stroke="transparent"/>
            <rect x="78" y="207" width="78" height="36" rx="8" fill="#0c121e" stroke="${inp.I1 ? '#10b981' : '#38bdf8'}" stroke-width="2.2"/>
            <text class="comp-label" x="117" y="229" fill="${inp.I1 ? '#34d399' : '#38bdf8'}" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">I1 = ${inp.I1}</text>
          </g>

          <rect x="78" y="297" width="78" height="36" rx="8" fill="#0c121e" stroke="${inp.S ? '#a855f7' : '#38bdf8'}" stroke-width="2.2"/>
          <text x="117" y="319" fill="${inp.S ? '#d8b4fe' : '#38bdf8'}" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">SEL = ${inp.S}</text>

          <g class="comp-group" data-comp="U_INV">
            <rect class="comp-hit-box" x="216" y="293" width="68" height="44" rx="8" fill="transparent" stroke="transparent"/>
            <polygon points="225,300 225,330 265,315" fill="#0c121e" stroke="#f59e0b" stroke-width="2.4"/>
            <text class="comp-label" x="248" y="348" fill="#e2e8f0" font-size="11" font-family="JetBrains Mono" text-anchor="middle">U_INV</text>
          </g>

          <g class="comp-group" data-comp="U1">
            <rect class="comp-hit-box" x="372" y="118" width="116" height="134" rx="10" fill="transparent" stroke="transparent"/>
            <polygon points="380,124 480,148 480,222 380,246" fill="#0c121e" stroke="#38bdf8" stroke-width="2.8"/>
            <text x="394" y="150" fill="#94a3b8" font-size="11" font-family="JetBrains Mono">I0</text>
            <text x="394" y="228" fill="#94a3b8" font-size="11" font-family="JetBrains Mono">I1</text>
            <text class="comp-label" x="432" y="189" fill="#e2e8f0" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">2:1 MUX</text>
          </g>
        `
      },
      {
        id: 'd6',
        category: 'Combinational Logic',
        code: 'LAB 06 // BINARY DECODERS',
        shortName: '06. 2-to-4 Decoder',
        title: '2-to-4 Line Active-HIGH Binary Address Decoder',
        expectedSpec: 'Active-HIGH Output Y[A1,A0] = 1 when EN = 1 | All Y = 0 when EN = 0',
        symptom: 'Even when Chip Enable EN = 1 and address inputs A1, A0 are toggled, all four decoder outputs (Y0–Y3) remain completely dead at 0.00V!',
        faultComponent: 'R_EN',
        faultType: 'open',
        faultExplanation: 'Enable pull-up/series resistor R_EN (1.0 kΩ) on the EN pin is OPEN, leaving the Enable pin at 0.00V (disabled) and keeping all four decoder outputs forced LOW.',
        inputs: [
          { id: 'A1', label: 'Addr A1', state: 1 },
          { id: 'A0', label: 'Addr A0', state: 0 },
          { id: 'EN', label: 'Enable EN', state: 1 }
        ],
        evalHealthy: (inp) => inp.EN ? 1 : 0,
        evalFaulty: () => 0,
        probeMap: (inp, healthy, faulty) => {
          const addr = (inp.A1 << 1) | inp.A0;
          const y2Active = inp.EN && (addr === 2);
          return {
            TP1: {
              label: 'TP1 (Decoder EN Pin)', x: 350, y: 295,
              vdc: '0.00 V', vpp: '0.01 V',
              freq: 'DISABLED (0.00V)',
              healthyVdc: inp.EN ? '+4.95 V' : '0.05 V',
              healthyFreq: inp.EN ? 'ENABLED (LOGIC 1)' : 'DISABLED (LOGIC 0)',
              wave: { type: 'dc', offset: 0.0, amp: 0.01, freq: 1 },
              healthyWave: { type: 'dc', offset: inp.EN ? 4.95 : 0.05, amp: 0.02, freq: 1 },
              scopeScale: 'CH1: 2V/div | 1ms/div'
            },
            TP2: {
              label: 'TP2 (Output Y2 [Addr 10])', x: 585, y: 205,
              vdc: '0.00 V', vpp: '0.01 V',
              freq: 'LOGIC 0 (LOW)',
              healthyVdc: y2Active ? '+4.85 V' : '0.15 V',
              healthyFreq: y2Active ? 'LOGIC 1 (ACTIVE)' : 'LOGIC 0 (LOW)',
              wave: { type: 'dc', offset: 0.0, amp: 0.01, freq: 1 },
              healthyWave: { type: 'dc', offset: y2Active ? 4.85 : 0.15, amp: 0.02, freq: 1 },
              scopeScale: 'CH1: 2V/div | 1ms/div'
            }
          };
        },
        hints: [
          'In a 2-to-4 decoder, the Chip Enable (EN) pin must be HIGH (+5V) for any output Y0–Y3 to activate.',
          'Probe TP1 right at the decoder’s EN pin while Enable EN = 1 is turned ON.',
          'TP1 reads 0.00V because series resistor R_EN between the Enable switch and the decoder is OPEN.'
        ],
        components: [
          { id: 'SW_ADDR', name: 'SW-ADDR (A1/A0 Address Bus)', x: 120, y: 175, w: 74, h: 74 },
          { id: 'R_EN', name: 'R_EN (1.0 kΩ Enable Resistor)', x: 250, y: 295, w: 96, h: 46 },
          { id: 'U1', name: 'U1 (2-to-4 Binary Decoder IC)', x: 440, y: 195, w: 120, h: 150 }
        ],
        renderSvg: (inp) => `
          <line x1="160" y1="150" x2="380" y2="150" stroke="${inp.A1 ? '#10b981' : '#38bdf8'}" stroke-width="2.5"/>
          <line x1="160" y1="200" x2="380" y2="200" stroke="${inp.A0 ? '#10b981' : '#38bdf8'}" stroke-width="2.5"/>
          <path d="M 160 295 L 205 295 M 295 295 L 440 295 L 440 270" stroke="${inp.EN ? '#a855f7' : '#38bdf8'}" stroke-width="2.5" fill="none"/>

          <line x1="500" y1="145" x2="640" y2="145" stroke="#475569" stroke-width="2.2"/>
          <text x="648" y="149" fill="#94a3b8" font-size="11" font-family="JetBrains Mono">Y0 (00)</text>
          <line x1="500" y1="175" x2="640" y2="175" stroke="#475569" stroke-width="2.2"/>
          <text x="648" y="179" fill="#94a3b8" font-size="11" font-family="JetBrains Mono">Y1 (01)</text>
          <line x1="500" y1="205" x2="640" y2="205" stroke="#38bdf8" stroke-width="2.4"/>
          <text x="648" y="209" fill="#38bdf8" font-size="11" font-weight="bold" font-family="JetBrains Mono">Y2 (10)</text>
          <line x1="500" y1="235" x2="640" y2="235" stroke="#475569" stroke-width="2.2"/>
          <text x="648" y="239" fill="#94a3b8" font-size="11" font-family="JetBrains Mono">Y3 (11)</text>

          <g class="comp-group" data-comp="SW_ADDR">
            <rect class="comp-hit-box" x="72" y="128" width="92" height="94" rx="8" fill="transparent" stroke="transparent"/>
            <rect x="78" y="132" width="80" height="36" rx="8" fill="#0c121e" stroke="${inp.A1 ? '#10b981' : '#38bdf8'}" stroke-width="2.2"/>
            <text class="comp-label" x="118" y="154" fill="${inp.A1 ? '#34d399' : '#38bdf8'}" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">A1 = ${inp.A1}</text>
            <rect x="78" y="182" width="80" height="36" rx="8" fill="#0c121e" stroke="${inp.A0 ? '#10b981' : '#38bdf8'}" stroke-width="2.2"/>
            <text x="118" y="204" fill="${inp.A0 ? '#34d399' : '#38bdf8'}" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">A0 = ${inp.A0}</text>
          </g>

          <rect x="78" y="277" width="80" height="36" rx="8" fill="#0c121e" stroke="${inp.EN ? '#a855f7' : '#38bdf8'}" stroke-width="2.2"/>
          <text x="118" y="299" fill="${inp.EN ? '#d8b4fe' : '#38bdf8'}" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">EN = ${inp.EN}</text>

          <g class="comp-group" data-comp="R_EN">
            <rect class="comp-hit-box" x="202" y="272" width="96" height="46" rx="8" fill="transparent" stroke="transparent"/>
            <polyline points="205,295 216,295 223,283 235,307 247,283 259,307 271,283 283,307 290,295 295,295" fill="none" stroke="#f59e0b" stroke-width="2.4"/>
            <text class="comp-label" x="250" y="328" fill="#e2e8f0" font-size="11" font-family="JetBrains Mono" text-anchor="middle">R_EN (1.0k)</text>
          </g>

          <g class="comp-group" data-comp="U1">
            <rect class="comp-hit-box" x="374" y="114" width="132" height="162" rx="10" fill="transparent" stroke="transparent"/>
            <rect x="380" y="120" width="120" height="150" rx="10" fill="#0c121e" stroke="#38bdf8" stroke-width="2.8"/>
            <text class="comp-label" x="440" y="186" fill="#e2e8f0" font-size="12" font-weight="bold" font-family="JetBrains Mono" text-anchor="middle">2-TO-4</text>
            <text x="440" y="204" fill="#38bdf8" font-size="11" font-family="JetBrains Mono" text-anchor="middle">DECODER</text>
          </g>
        `
      }
    ]
  };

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
    ttsEnabled: true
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
  function getCurrentLab() {
    if (state.drillLab) return state.drillLab;
    const labs = LAB_DATABASE[state.track];
    return labs[state.labIndex] || labs[0];
  }

  function getCurrentProbes(lab) {
    if (state.track === 'digital' && typeof lab.probeMap === 'function') {
      const healthy = lab.evalHealthy(state.digitalInputs);
      const faulty = lab.evalFaulty(state.digitalInputs);
      const map = lab.probeMap(state.digitalInputs, healthy, faulty);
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
      ? `Analog, Diodes & Passive Filters (${count} Labs)`
      : `Digital Logic & Combinational Circuits (${count} Labs)`;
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
    if (state.track !== 'digital' || !lab.inputs) {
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

    const healthyOut = lab.evalHealthy(state.digitalInputs);
    el.digitalExpectedOut.textContent = `Y = ${healthyOut} (${healthyOut ? '+4.85V' : '0.15V'})`;
  }

  function renderSchematic() {
    const lab = getCurrentLab();
    const probes = getCurrentProbes(lab);

    const baseSvg = state.track === 'digital'
      ? lab.renderSvg(state.digitalInputs)
      : lab.renderSvg();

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

    const healthyStr = probe.healthyVpp && probe.healthyVpp !== '0.01 V' && probe.healthyVpp !== '0.02 V' && probe.healthyVpp !== '0.00 V'
      ? `${probe.healthyVdc} | ${probe.healthyVpp}`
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

    if (state.track === 'digital' && lab.inputs) {
      state.digitalInputs = {};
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
      lab.components.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');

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

    const clonedProbes = (baseLab.probes || []).map((p) => {
      const override = variant.nodes[p.id] || {};
      return { ...p, ...override };
    });

    state.drillLab = {
      ...baseLab,
      id: `${baseLab.id}_drill_${Date.now()}`,
      code: `DRILL // ${baseLab.category.toUpperCase()}`,
      title: `${baseLab.title} (Fault Variant)`,
      symptom: variant.symptom,
      faultComponent: variant.comp,
      faultType: variant.mode,
      faultExplanation: variant.explanation,
      probes: clonedProbes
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

  // AI Chat & Quick Prompts
  el.aiChatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = el.aiChatInput.value.trim();
    if (!msg) return;
    el.aiChatInput.value = '';
    appendChatMessage('user', msg, false);
    const reply = generateMentorReply(msg);
    setTimeout(() => appendChatMessage('ai', reply, true), 180);
  });

  el.quickPrompts.querySelectorAll('button[data-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const msg = btn.dataset.prompt;
      appendChatMessage('user', msg, false);
      const reply = generateMentorReply(msg);
      setTimeout(() => appendChatMessage('ai', reply, true), 180);
    });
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
