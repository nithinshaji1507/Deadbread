/* settings.js: theme, accent colour, ultra-dark background and cursor.
   Loaded in <head> (after style.css) so the saved choices are applied before the first paint.
   Saved in the browser only: cc_theme (light | dark | ultra), cc_accent (#RRGGBB), cc_bg (dots | print),
   cc_cursor (iron | wand | default). Same keys and maths as BreadboardBuddy.
   Ultra keeps data-theme="dark" (so every dark rule still applies) and adds the "ultra" class on <html>.
   Every theme change fires a "deadbread:theme" event on window so app.js can repaint the schematic. */
(function () {
  'use strict';
  const html = document.documentElement;
  const THEME_BG = { light: '#F7F7F5', dark: '#0B0D10', ultra: '#000000' };
  const DEFAULT_ACCENT = { light: '#9E5C00', dark: '#F5A524', ultra: '#F5A524' };
  const ACCENTS = [
    ['Amber', '#F5A524'], ['Cyan', '#22D3EE'], ['Green', '#22C55E'], ['Blue', '#60A5FA'],
    ['Violet', '#A78BFA'], ['Pink', '#F472B6'], ['Red', '#F87171'], ['Lime', '#A3E635'],
  ];

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (_) { /* storage blocked */ } },
  };
  const currentTheme = () => { const t = store.get('cc_theme'); return THEME_BG[t] ? t : 'dark'; };
  const currentBg = () => (store.get('cc_bg') === 'print' ? 'print' : 'dots');
  const currentCursor = () => { const c = store.get('cc_cursor'); return c === 'wand' || c === 'default' ? c : 'iron'; };

  /* ---------- colour maths (WCAG relative luminance) ---------- */
  const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgbHex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
  const lum = (h) => hexRgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const mixHex = (a, b, t) => { const p = hexRgb(a), q = hexRgb(b); return rgbHex(p.map((v, i) => v + (q[i] - v) * t)); };
  /* Push the colour toward white (dark themes) or black (light theme) until it reads at 4.5:1 on the page. */
  function readableAccent(hex, bg) {
    const toward = lum(bg) > 0.5 ? '#000000' : '#FFFFFF';
    let c = hex;
    for (let t = 0.05; contrast(c, bg) < 4.5 && t <= 1; t += 0.05) c = mixHex(hex, toward, t);
    return c;
  }
  function normHex(v) {
    v = (v || '').trim().replace(/^#?/, '#');
    if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + v.slice(1).split('').map((x) => x + x).join('');
    return /^#[0-9a-f]{6}$/i.test(v) ? v.toUpperCase() : null;
  }

  /* ---------- fingerprint background (ultra dark) ----------
     Concentric, slightly wobbly ridge loops with a few breaks, faded at the edges. Seeded, so it is the same on
     every visit. Drawn once into two still images: grey for the page, accent-coloured for the glass panels.
     Both are background-attachment: fixed in CSS so they line up; nothing runs while scrolling. */
  let fpRidges = '';
  function fingerprintSvg(stroke, opacity) {
    const cx = 960, cy = 500;
    if (!fpRidges) {
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
      for (let i = 0; i < 34; i++) {
        const base = 14 + i * 20;
        let d = '';
        for (let k = 0; k <= 180; k++) {
          const t = k / 180 * Math.PI * 2;
          const wob = 1 + 0.045 * Math.sin(3 * t + 0.6) + 0.025 * Math.sin(5 * t + 1.3) + 0.012 * Math.sin(9 * t + 2.1);
          const egg = Math.sin(t) > 0 ? 1 - 0.1 * Math.sin(t) ** 2 : 1;
          d += `${k ? 'L' : 'M'}${(cx + base * wob * Math.cos(t)).toFixed(0)} ${(cy + base * 1.28 * wob * egg * Math.sin(t)).toFixed(0)}`;
        }
        const gaps = [];
        for (let g = 0; g < 2 + Math.floor(rnd() * 3); g++) gaps.push(Math.round(160 + rnd() * 420), Math.round(14 + rnd() * 22));
        fpRidges += `<path d="${d}" stroke-dasharray="${gaps.join(' ')}" stroke-dashoffset="${Math.round(rnd() * 500)}"/>`;
      }
    }
    const paint = stroke === 'grey'
      ? '<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="300" y1="-100" x2="1300" y2="1000"><stop offset="0" stop-color="#9A9A9A"/><stop offset=".55" stop-color="#525252"/><stop offset="1" stop-color="#1E1E1E"/></linearGradient>'
      : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 1600 1100" width="1600" height="1100"><defs>${paint}`
      + `<radialGradient id="f" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="820"><stop offset=".4" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
      + '<mask id="m" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1600" height="1100"><rect x="-100" y="-100" width="1600" height="1100" fill="url(#f)"/></mask></defs>'
      + `<g fill="none" stroke="${stroke === 'grey' ? 'url(#g)' : stroke}" stroke-opacity="${opacity}" stroke-width="2.6" stroke-linecap="round" mask="url(#m)">${fpRidges}</g></svg>`;
  }
  const fpCache = {};
  function paintFingerprint(accent) {
    if (!html.classList.contains('bg-print')) return;
    const url = (k, svg) => fpCache[k] || (fpCache[k] = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
    // kept very dim: the print is a texture, not a feature
    html.style.setProperty('--fp-grey', url('grey', fingerprintSvg('grey', 0.16)));
    html.style.setProperty('--fp-accent', url(accent, fingerprintSvg(accent, 0.13)));
  }

  /* ---------- apply ---------- */
  function applyAccent() {
    const st = html.style, hex = normHex(store.get('cc_accent')), t = currentTheme();
    const props = ['--accent', '--accent-hover', '--accent-bg', '--on-accent', '--neon'];
    let acc = DEFAULT_ACCENT[t];
    if (!hex) props.forEach((p) => st.removeProperty(p));
    else {
      const light = t === 'light';
      acc = readableAccent(hex, THEME_BG[t]);
      const [r, g, b] = hexRgb(acc);
      st.setProperty('--accent', acc);
      st.setProperty('--accent-hover', mixHex(acc, light ? '#000000' : '#FFFFFF', 0.14));
      st.setProperty('--accent-bg', `rgba(${r},${g},${b},${light ? 0.1 : 0.14})`);
      st.setProperty('--on-accent', contrast(acc, '#000000') >= contrast(acc, '#FFFFFF') ? '#0B0D10' : '#FFFFFF');
      st.setProperty('--neon', acc);
    }
    paintFingerprint(acc);
    render();
  }

  function applyTheme(t, save) {
    if (!THEME_BG[t]) t = 'dark';
    if (save) store.set('cc_theme', t);
    const bg = currentBg();
    html.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
    html.classList.toggle('ultra', t === 'ultra');
    html.classList.toggle('bg-dots', t === 'ultra' && bg === 'dots');
    html.classList.toggle('bg-print', t === 'ultra' && bg === 'print');
    applyAccent();
    window.dispatchEvent(new CustomEvent('deadbread:theme', { detail: t }));
  }

  function applyCursor(c) {
    if (c) store.set('cc_cursor', c);
    c = currentCursor();
    ['iron', 'wand', 'default'].forEach((k) => html.classList.toggle('cur-' + k, k === c));
    render();
  }

  /* ---------- settings dialog ---------- */
  const $ = (id) => document.getElementById(id);
  function markPicks(attr, value) {
    document.querySelectorAll(`[${attr}]`).forEach((b) => {
      const on = b.getAttribute(attr) === value;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(on));
    });
  }
  function render() {
    const box = $('set-swatches');
    if (!box) return; // called before the dialog exists (first paint)
    const cur = normHex(store.get('cc_accent'));
    box.innerHTML = ACCENTS.map(([name, hex], i) => {
      const on = cur ? cur === hex : i === 0;
      return `<button type="button" class="swatch${on ? ' on' : ''}" role="radio" aria-checked="${on}" title="${name} ${hex}"`
        + ` data-accent="${i ? hex : ''}" style="--sw:${hex}"><span></span>${name}</button>`;
    }).join('');
    $('set-hex-prev').style.background = cur || 'var(--accent)';
    if (document.activeElement !== $('set-hex')) $('set-hex').value = cur && !ACCENTS.some((a) => a[1] === cur) ? cur : '';
    markPicks('data-theme-pick', currentTheme());
    markPicks('data-bg-pick', currentBg());
    markPicks('data-cursor-pick', currentCursor());
  }
  function setAccent(hex) { store.set('cc_accent', hex || null); applyAccent(); }

  function init() {
    document.querySelectorAll('[data-theme-pick]').forEach((b) => b.addEventListener('click', () => applyTheme(b.dataset.themePick, true)));
    document.querySelectorAll('[data-cursor-pick]').forEach((b) => b.addEventListener('click', () => applyCursor(b.dataset.cursorPick)));
    // Picking a background switches to ultra dark, where the backgrounds live.
    document.querySelectorAll('[data-bg-pick]').forEach((b) => b.addEventListener('click', () => {
      store.set('cc_bg', b.dataset.bgPick === 'print' ? 'print' : 'dots');
      applyTheme('ultra', true);
    }));
    $('set-swatches').addEventListener('click', (e) => {
      const b = e.target.closest('[data-accent]');
      if (!b) return;
      $('set-err').textContent = '';
      setAccent(b.dataset.accent || null);
    });
    $('set-hex').addEventListener('input', () => { const h = normHex($('set-hex').value); if (h) $('set-hex-prev').style.background = h; });
    $('set-hex-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const h = normHex($('set-hex').value);
      if (!h) { $('set-err').textContent = 'Enter a hex colour like #22D3EE or #2DE.'; return; }
      $('set-err').textContent = '';
      setAccent(h);
      const used = html.style.getPropertyValue('--accent').trim();
      if (used && used !== h) $('set-err').textContent = `Shown as ${used} here so text stays readable on this background.`;
    });
    $('set-reset').addEventListener('click', () => { $('set-hex').value = ''; $('set-err').textContent = ''; setAccent(null); });
    render();
  }

  // Before first paint: theme, accent and cursor.
  applyTheme(currentTheme(), false);
  applyCursor();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.DBSettings = {
    render,
    applyAccent,
    currentTheme,
    toggleTheme() { applyTheme(currentTheme() === 'light' ? 'dark' : 'light', true); },
  };
})();
