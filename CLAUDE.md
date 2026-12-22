# DeadBread — Circuit Troubleshooting Simulator

Browser-based "Find the Fault" trainer for ECE students. Each lab shows a schematic with one hidden faulty component; the student probes test points with a simulated multimeter and oscilloscope, compares live readings to healthy references, then submits a diagnosis (component + fault mode). Includes random fault drills, hints, scoring/streaks, a Gemini-backed "Socratic mentor" chat with voice in/out, and a syllabus-notes modal.

DeadBread (formerly "ECE LabBench") is being integrated into a larger site, **BreadboardBuddy**, as one of its sections — keep naming, tone and styling compatible with that. The project folder is still named `ECE LABBENCH`. GitHub repo: `nithinshaji1507/Deadbread` (the local folder is not a git repo).

## Run

```
python app.py          # http://localhost:8000
```

- Python standard library only (no requirements.txt, no build step). `HOST` / `PORT` env vars (defaults `0.0.0.0` / `8000`).
- Render: `render.yaml` Blueprint (`python app.py`, health check `/health`, `GEMINI_API_KEY` entered in the Render dashboard — `sync: false`).
- AI mentor key: `.env` (git-ignored; there is no `.env.example`) holds `GEMINI_API_KEY` and optional `GEMINI_MODEL` (default `gemini-3.5-flash`, with automatic fallback to `gemini-2.5-flash` / `gemini-flash-latest` if Google reports the model as not found). A non-empty `.env` value **overrides** the process environment. Note: this machine has an old, invalid `GEMINI_API_KEY` Windows env var (HTTP 401), so the `.env` override matters locally.

## Layout

| File | Role |
|---|---|
| `app.py` | Stdlib `ThreadingHTTPServer`. Routes: `/health`, `/api/mentor/status` (GET → `{enabled, model}`), `/api/mentor` (POST → calls Gemini `generateContent`, key stays server-side), `/static/*` (traversal-guarded), else `templates/index.html`. A WSGI `application()` mirrors the routes — keep both in sync. |
| `templates/index.html` | Entire UI markup (Tailwind CDN; colours are theme tokens like `bg-card`, `text-ink`, `text-muted`, `bg-primary`, mapped to CSS variables). Served as raw bytes, loaded **once at startup** — restart after editing. Loads `labs/kit.js`, `labs/analog.js`, `labs/digital.js`, then `app.js`. |
| `static/js/labs/kit.js` | Schematic primitives (`S.res/cap/diode/led/bat/sw/ac/dc/npn/ic/gate/lamp/bit`…), measurement formatting, and the lab builders `analogLab`, `digitalLab`, `gateLab`. Exposes `window.DB.kit` and `window.DB.labs`. |
| `static/js/labs/analog.js` | 29 analog labs: Ohm's-law divider, Wheatstone bridge, 13 clippers, 6 clampers, doubler/tripler/quadrupler, 7805 regulator, RC LPF/HPF, CE amplifier, BJT switch. |
| `static/js/labs/digital.js` | 26 digital labs: switch AND/OR, RTL NOT/NOR/NAND, basic gate ICs, NAND/NOR universal (XOR, AND/OR, SOP, POS), half/full adders (+NAND-only, NOR-only), half/full subtractors, parity gen/check (even/odd), 7483 adder, CLA, 7485 comparator, 2×2 multiplier, adder/subtractor, BCD adder. K-maps / Boolean converter / Boolean laws were deliberately left out ("just circuits"). |
| `static/js/app.js` | UI engine (IIFE): state, rendering, oscilloscope, `loadLab`, random drills, diagnosis check, mentor chat (`askMentor` → `/api/mentor`, falls back to keyword-based `generateMentorReply`), voice, shortcuts. |
| `static/img/deadbread-mark.svg`, `deadbread-logo.svg` | Logo mark (toast-slice breadboard, X-eyes, flatlining scope trace; header + favicon) and horizontal lockup for BreadboardBuddy. |
| `tests/check.html` | **Circuit error checker** (see below). |
| `tests/gallery.html` | Renders every schematic with probes: `?track=analog&from=0&n=8`. |
| `static/css/style.css` | Theme variables (light in `:root`, dark in `html[data-theme="dark"]`) and component classes (`panel`, `btn-primary`, `btn-success`, `btn-outline`, `field`, `seg-tab`, `tp-btn`, `chip`, `lab-card`, tutor panel). |
| `tests/scope.html` | UI screenshot harness: `?track=analog&idx=2&probe=TP2&ref=1&tab=scope&view=top&open=tutor\|picker&theme=light\|dark&w=390` (needs an HTTP server at the project root). |
| `tests/smoke.html` | End-to-end UI test in an iframe (clicks every lab/probe/switch, submits the right answer, runs 40 drills). Needs an HTTP server at the project root. |

## How labs work

Labs are **models, not hand-typed readings**. Each lab definition supplies a `model(fault, inputs)` (analog: node → DC number or `f(t)` waveform over one period) or `evaluate(fault, inputs)` (digital: node → `0`/`1`/`'Z'` floating/`{V: volts}`), a `render(...)` schematic, `probes: [{id, node, label, x, y}]`, `components`, and `faults: [{comp, mode, explanation, symptom?}]`. `faults[0]` is the curated lab; the rest become random-drill variants (`drillVariants[i].lab`, built lazily). Symptom text (if omitted), the 3 hints and the first-bad-test-point hint are generated automatically by `assemble()` in kit.js, and switch inputs start in the combination that shows the fault.

- `gateLab` builds gate-level circuits from a netlist (`gates: [{id, type, in, out, x, y, part, via?}]`) with auto-drawn input rails, orthogonal wires (`via` = x of the vertical jog per input), output lamps, and a TP on every gate output. Gate faults: `{mode:'short', to:0|1}` (output stuck) and `{mode:'floating', pin:i}` (input reads 1).
- Every digital lab has `truth(inputs)` (textbook function); analog labs have `expect: {TPn: {mean|min|max|pp, tol?}}` (hand-computed textbook values). The checker compares the healthy model against these.
- `faultType` must be one of the UI's modes: `open`, `short`, `reversed`, `floating`, `drifted`.
- Schematic canvas is `viewBox="0 0 820 390"`; clickable parts are `<g class="comp-group" data-comp="ID">` and `data-comp` must be a component id. Text passed through `S.txt` is XML-escaped; raw template strings are not (a bare `<` broke the 7485 lab once).

## Verify after any lab change

```
msedge --headless --disable-gpu --allow-file-access-from-files --virtual-time-budget=30000 --dump-dom file:///<project>/tests/check.html
```

The JSON report flags: healthy circuit ≠ textbook (all truth-table rows / analog values), faults that are undetectable or indistinguishable from another fault in the same lab, faults on unknown components or modes, SVG that doesn't parse, NaN readings, off-canvas probes, schematic parts missing from the component list. Last run: 55 labs, 188 faults, 1609 value checks, 0 errors. For visuals, screenshot `tests/gallery.html`; for the UI, serve the root (`python -m http.server`) and dump `tests/smoke.html`.

## Conventions / gotchas

- No persistence: score, streak, solved labs, syllabus notes and chat reset on reload.
- Scoring: correct diagnosis = `max(40, 100 − 15 × hintsRevealed)`; wrong answer resets streak.
- The mentor sends the hidden fault to Gemini with instructions not to reveal it unless the student explicitly asks; replies support only `**bold**` and `` `code` `` formatting.
- Oscilloscope (`drawOscilloscope` in app.js) is trigger-locked and redraws only when lab/probe/inputs/toggles/size change. It shows the probed node plus Vi (the lab's first test point, `lab.inputProbeId`) at `lab.signalFreq`; Auto time/div = 2 periods across 10 divisions.
- UI layout (beginner-first): slim header (lab picker, score, Random fault, How it works, theme toggle, Settings gear) → problem card → ① Probe the circuit → ② Compare (Multimeter/Oscilloscope tabs, reading vs healthy + ✓/✗ verdict) → ③ Diagnose (sticky right column). The AI Lab Tutor is a floating bottom-right button + chat panel. "How it works" opens on first visit (`localStorage deadbread.seenIntro`).
- Theme: same design system as BreadboardBuddy (`static/theme-lab.css` there): dark `#0B0D10` (default), light `#F7F7F5`, ultra dark (`data-theme="dark"` + `html.ultra` + `bg-dots`/`bg-print`, glass panels whose accent-coloured pattern is `background-attachment: fixed`; no backdrop-filter or animation loops). One amber accent for actions only (`#F5A524` dark / `#9E5C00` light); fonts Space Grotesk / Inter / JetBrains Mono; 1.5px-stroke icons, no emoji, gradients or shadows. `static/js/settings.js` (loaded in `<head>`, before first paint) owns theme, accent (contrast-pushed to 4.5:1, set as `--accent`, `--accent-hover`, `--accent-bg`, `--on-accent`, `--neon` on `<html>`), ultra background (fingerprint generated once as `--fp-grey`/`--fp-accent`) and cursor (iron / wand / normal, `(pointer: fine)` only); saved in localStorage `cc_theme`, `cc_accent`, `cc_bg`, `cc_cursor`. It fires `deadbread:theme`, on which app.js repaints the schematic. kit.js draws schematics in the dark palette; `themeSvg()` in app.js swaps colours for light mode. DMM/scope screens stay `#07090B` with `#FACC15` readings. Phone (<=760px): hamburger nav. Screenshot with `tests/scope.html?theme=dark|light|ultra&bg=dots|print&open=settings|menu&w=375`.
- Easter eggs: `static/js/magic.js` (loaded after app.js), ported from BreadboardBuddy, styles at the end of style.css. With the
  Elder Wand cursor, type `lumos` / `nox` (wand light, hidden notes, glowing snitch) or a colour spell (`expelliarmus`,
  `vermillious`, `avadakedavra` (shakes the page), `aguamenti`, `incendio`; `finite` undoes). Phones type the word in
  the Custom hex box. The soldering iron's tip glows red while the left button is held. Letters that carry on a spell
  word are kept from app.js's one-key shortcuts (R, H), and magic.js uses `DBSettings.applyAccent`.
- UI copy uses real units/symbols (Ω, µF, ±, ′, ⊕); keep files UTF-8.
