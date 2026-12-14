# DeadBread — Circuit Troubleshooting Simulator

Browser-based "Find the Fault" trainer for ECE students. Each lab shows a schematic with a hidden faulty component; the student probes test points (TP1–TP4) with a simulated multimeter and oscilloscope, compares live readings to healthy references, then submits a diagnosis (component + fault mode). Includes a random drill generator, hints, scoring/streaks, a rule-based "Socratic mentor" chat with voice in/out, and a syllabus-notes modal.

DeadBread (formerly "ECE LabBench") is being integrated into a larger site, **BreadboardBuddy**, as one of its sections — keep naming, tone and styling compatible with that. The name appears in `app.py` (docstring, `DeadBreadRequestHandler`, health JSON, log lines, startup banner) and in `templates/index.html` (`<title>`, header, guide-modal heading). The project folder is still named `ECE LABBENCH`.

## Run

```
python app.py          # serves on http://localhost:8000
```

- No dependencies beyond the Python standard library (no Flask, no requirements.txt, no build step).
- `HOST` / `PORT` env vars (defaults `0.0.0.0` / `8000`). Deployed on Render with start command `python app.py`.
- Not a git repo yet.

## Layout

| File | Role |
|---|---|
| `app.py` | Stdlib `ThreadingHTTPServer`. Routes: `/health` → JSON, `/static/*` → files from `static/` (path-traversal guarded), everything else → `templates/index.html`. Also exposes an optional WSGI `application()` with the same routing — keep the two in sync. |
| `templates/index.html` | Entire UI markup. Tailwind via CDN (config inline, custom `bench-*` dark palette), Inter + JetBrains Mono fonts. Not a Jinja template — served as raw bytes, loaded **once at startup** (restart the server after editing it). |
| `static/js/app.js` | All app logic in one IIFE (~2300 lines). |
| `static/css/style.css` | Small custom styles (e.g. `.hw-panel`, schematic hover). |
| `static/img/deadbread-mark.svg` | Logo mark: toast slice whose face is a breadboard (red/blue rails, holes), X-eyes, scope-trace mouth that flatlines sky→rose. Used as header icon and favicon. Colors: crust amber `#fbbf24→#b45309`, face `#0c121e`, trace `#38bdf8`/`#f43f5e`. |
| `static/img/deadbread-logo.svg` | Horizontal lockup: mark + "Dead**Bread**" (white/amber, Inter 800) + "FIND THE FAULT" (sky, mono). For BreadboardBuddy nav/cards. |

## app.js structure (numbered section banners)

1. **`LAB_DATABASE`** — `{ analog: [a1…a8], digital: [d1…d6] }`. Bulk of the file.
2. **`state`** object + **`el`** DOM reference map (by element id).
3. Helpers: `getCurrentLab()` (returns `state.drillLab` if active), `getCurrentProbes()`, `getCurrentProbeTelemetry()`.
4. Rendering: track/category/level tabs, `renderDigitalControls`, `renderSchematic`, `updateInstruments`, `updateHeaderStats`.
5. Oscilloscope canvas (`sampleWave`, `drawOscilloscope` via `requestAnimationFrame`).
6. `loadLab`, `generateRandomDrill`, `verifyDiagnosis`.
7. Mentor chat: `generateMentorReply` is **keyword/regex-based, no LLM or network calls**; TTS via `speechSynthesis`, STT via Web Speech API.
8. Event listeners, modals, keyboard shortcuts (`1–4` select probe, `H` hint, `R` random drill).

## Lab schema

Analog lab: `id, category, code, shortName, title, expectedSpec, symptom, faultComponent, faultType, faultExplanation, hints[], components[{id,name,x,y,w,h}], probes[], drillVariants[], renderSvg()`.

- Each probe: `id, label, x, y, vdc, vpp, freq, healthyVdc, healthyVpp, healthyFreq, wave, healthyWave, scopeScale`. `wave` = `{ type, offset, amp, freq }`.
- `drillVariants[]`: `{ comp, mode, symptom, explanation, nodes: { TPn: {vdc,vpp,freq,wave} } }` — overrides probe values for a random drill.
- `renderSvg()` returns SVG markup; clickable parts are `<g class="comp-group" data-comp="ID">` with a `.comp-hit-box` rect. `data-comp` must match a `components[].id`.

Digital lab: same metadata plus `inputs[{id,label,state}]`, `evalHealthy(inp)`, `evalFaulty(inp)`, and `probeMap(inp, healthy, faulty)` that returns probe readings computed from the toggle switches instead of a static `probes[]`. Digital labs currently have **no** `drillVariants`, so random drills only pick analog labs (`generateRandomDrill` uses `baseLab.probes`, which digital labs don't have).

`faultType` must be one of the `<select id="select-fault-type">` values in index.html: `open`, `short`, `reversed`, `floating`, `drifted`.

## Conventions / gotchas

- No persistence: score, streak, solved labs and syllabus notes live in memory and reset on reload.
- Scoring: correct diagnosis = `max(40, 100 − 15 × hintsRevealed)`; wrong answer resets streak.
- Schematic is drawn into `#schematic-svg` with a fixed `viewBox="0 0 820 390"`; probe/component `x,y` must line up with what `renderSvg()` draws.
- UI copy uses real units/symbols (Ω, µF, ±, —); keep the file UTF-8.
- When adding a lab, also check the header text "14 curated labs" (section 1 banner) and any counts in the UI.
