/*
 * christmas-theme.js  --  Parts Portal (Carli) Christmas theme
 *
 * One self-contained file: CSS + behaviour. No dependencies, no network calls.
 * Works as a DevTools Snippet, a Tampermonkey userscript, or an extension content script
 * (see build.js). Re-running it is safe: it tears down the previous instance first.
 *
 * Layers (edit in this order):
 *   1. CONFIG         - toggles (snow, lights, banner, ...)
 *   2. PALETTE        - the colour variables everything else uses
 *   3. CSS_BASE       - portal-agnostic touches (selection, scrollbar, focus ring, trim)
 *   4. CSS_SITE       - SELECTORS FOR THE PORTAL (fill in after css-dump / pick-element)
 *   5. Behaviour      - snow canvas, light string, toggle button, SPA re-attach
 *
 * Console API:  __xmas.toggleDark() (Ctrl+Alt+D)  __xmas.toggle()  __xmas.off()  __xmas.on()  __xmas.setCSS('...live css...')
 *               __xmas.config.snow = false; __xmas.refresh()
 */
(function () {
  'use strict';

  // Tear down any previous instance (hot reload / re-paste).
  if (window.__xmas && window.__xmas.destroy) window.__xmas.destroy();

  /* ───────────────────────── 1. CONFIG ───────────────────────── */
  const config = {
    enabled: true,          // master switch (overridden by the saved user choice)
    dark: true,             // dark-mode Christmas (Ctrl+Alt+D toggles; saved per browser)
    snow: true,             // falling snow canvas
    snowCount: 90,          // flakes (auto-halved on small screens)
    lights: true,           // string of lights
    lightsAnchor: 'header[role=banner]', // hang the lights off the bottom edge of this element (falls back to top of viewport)
    banner: false,          // small "Happy Holidays" ribbon under the header
    bannerText: 'Happy Holidays from Parts',
    toggleButton: true,     // little tree button bottom-left to switch the theme on/off
    hotkey: 'KeyX',         // Ctrl+Alt+X toggles
    respectReducedMotion: true,
    pierceShadowRoots: true // also inject the CSS into open shadow roots (web components)
  };

  const STORE_KEY = 'xmas-theme:enabled';
  const DARK_KEY = 'xmas-theme:dark';
  const ID = 'xmas-theme';

  /* ───────────────────────── 2. PALETTE ───────────────────────── */
  const palette = {
    red: '#c0392b',
    redDark: '#8e1c12',
    green: '#165b33',
    greenDark: '#0b3d21',
    greenLight: '#2e8b57',
    gold: '#f4c542',
    cream: '#fff8ec',
    snow: '#ffffff',
    ink: '#1d2b24',
    bg: '#f6f1e7'
  };

  /* ───────────────────────── 3. CSS_BASE ───────────────────────── */
  // Portal-agnostic. Safe to leave on while you do discovery.
  const CSS_BASE = `
:root {
  --xmas-red: ${palette.red};
  --xmas-red-dark: ${palette.redDark};
  --xmas-green: ${palette.green};
  --xmas-green-dark: ${palette.greenDark};
  --xmas-green-light: ${palette.greenLight};
  --xmas-gold: ${palette.gold};
  --xmas-cream: ${palette.cream};
  --xmas-snow: ${palette.snow};
  --xmas-ink: ${palette.ink};
  --xmas-bg: ${palette.bg};
}

::selection { background: var(--xmas-red); color: #fff; }

/* candy-cane focus ring */
:focus-visible {
  outline: 2px solid var(--xmas-gold) !important;
  outline-offset: 2px !important;
  box-shadow: 0 0 0 4px rgba(192,57,43,.35) !important;
}

/* scrollbars */
* { scrollbar-color: var(--xmas-green-light) var(--xmas-cream); }
::-webkit-scrollbar { width: 12px; height: 12px; }
::-webkit-scrollbar-track { background: var(--xmas-cream); }
::-webkit-scrollbar-thumb {
  background: repeating-linear-gradient(45deg, var(--xmas-red) 0 8px, #fff 8px 16px);
  border: 2px solid var(--xmas-cream); border-radius: 8px;
}

/* ---- injected widgets (our own elements; namespaced so they can't collide) ---- */
#xmas-snow { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 2147483000; }

#xmas-lights {
  position: fixed; top: 0; left: 0; right: 0; height: 26px; pointer-events: none; z-index: 2147482999;
  display: flex; justify-content: space-around; overflow: hidden;
}
#xmas-lights.anchored i { transform: scale(.8); transform-origin: top center; }
#xmas-lights.anchored { position: absolute; top: calc(100% - 3px); left: 0; right: 0; z-index: 50; }
#xmas-lights::before { /* the wire */
  content: ''; position: absolute; left: 0; right: 0; top: 4px; height: 8px;
  border-bottom: 2px solid #1b1b1b; border-radius: 0 0 50% 50% / 0 0 100% 100%; opacity: .75;
}
#xmas-lights i {
  position: relative; display: block; width: 10px; height: 15px; margin-top: 9px;
  border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
  background: var(--c); box-shadow: 0 0 10px 3px var(--c);
  animation: xmas-twinkle 1.6s infinite ease-in-out; animation-delay: var(--d);
}
#xmas-lights i::before { content:''; position:absolute; top:-4px; left:2px; width:6px; height:5px; background:#333; border-radius:2px; }
@keyframes xmas-twinkle { 0%,100% { opacity: 1; filter: brightness(1.2); } 50% { opacity: .45; filter: brightness(.8); } }

#xmas-banner {
  position: relative; z-index: 2147482990; text-align: center; font: 600 13px/1 system-ui, sans-serif;
  letter-spacing: .08em; text-transform: uppercase; color: #fff; padding: 6px 10px;
  background: repeating-linear-gradient(45deg, var(--xmas-red) 0 14px, var(--xmas-green) 14px 28px);
  text-shadow: 0 1px 2px rgba(0,0,0,.6);
}

#xmas-toggle {
  position: fixed; left: 14px; bottom: 14px; z-index: 2147483001; width: 40px; height: 40px;
  border-radius: 50%; border: 2px solid var(--xmas-gold); background: var(--xmas-green); color: #fff;
  font-size: 20px; line-height: 1; cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,.35);
  display: grid; place-items: center; padding: 0; opacity: .85; transition: transform .15s, opacity .15s;
}
#xmas-toggle:hover { transform: scale(1.12); opacity: 1; }
#xmas-toggle[data-off="true"] { filter: grayscale(1); background: #666; border-color: #999; }

@media (prefers-reduced-motion: reduce) {
  #xmas-lights i { animation: none; }
}
@media print { #xmas-snow, #xmas-lights, #xmas-banner, #xmas-toggle { display: none !important; } }
`;

  /* ───────────────────────── 4. CSS_SITE ─────────────────────────
   * PORTAL-SPECIFIC OVERRIDES — fill in from css-dump / pick-element output.
   * Tips:
   *  - Prefer overriding the portal's own CSS variables if it has them (see "cssVariables" in the dump):
   *        :root { --primary: var(--xmas-red) !important; }
   *  - Otherwise target real selectors and use !important (the portal's CSS loads first/last unpredictably).
   *  - Scope everything under a selector you know is stable (the app root), not generic tags.
   * Everything below is a PLACEHOLDER skeleton. It matches nothing harmful until selectors are real.
   */
  const CSS_SITE = `
/* ===== Carli Parts Portal (Oracle JET / Visual Builder) =====
 * The app themes itself through :root variables (--carli-color-N feeding --oj-* tokens), so overriding
 * the variables recolours buttons, dialog headers, table headers, switches, progress bars, trains...
 * "html:root" + !important beats the app's own ":root" rule even though VBCS injects its <style>
 * blocks after ours.
 *
 *  --carli-color-1  navy  #183558  header bar, dialog headers, button hover   -> deep holly green
 *  --carli-color-2  cyan  #00aed9  primary buttons, links, accents            -> Christmas red
 *  --carli-color-3  pale blue #c9daf8  table header background               -> pale mint
 *  --carli-color-6  pale blue #e7f2fe  info tiles, selected tab, banners     -> warm cream
 *  Left alone on purpose: 7 (error red), 10 (success green), 11/13 (orange warnings), 8/9 greys.
 */
html:root {
  --carli-color-1: #0b3d21 !important;
  --carli-color-2: #b5232d !important;
  --carli-color-3: #cfe6d4 !important;
  --carli-color-6: #fff4e2 !important;
}

/* gold trim under dialog headers and the table header row */
.oj-dialog .oj-dialog-header { border-bottom: 3px solid var(--xmas-gold) !important; }
.oj-table-header-row, .oj-table-column-header-cell { border-bottom-color: var(--xmas-gold) !important; }

/* selected / hovered tab: success-green outline -> festive red */
.oj-tabbar-item.oj-selected,
.oj-tabbar-item.oj-hover:not(.oj-selected) {
  border-top-color: var(--xmas-red) !important;
  border-left-color: var(--xmas-red) !important;
  border-right-color: var(--xmas-red) !important;
}

/* hovered table rows: a soft warm glow */
.oj-table-body-row.oj-hover > td, .oj-table-body-row:hover > td { background-color: #fff1cf !important; }

/* ---- header ---- */
header[role=banner] { position: relative; }
/* candy-cane strip along the bottom of the white top bar */
header[role=banner] .pp-header {
  border-bottom: 5px solid transparent !important;
  border-image: repeating-linear-gradient(45deg, var(--xmas-red) 0 10px, #fff 10px 20px) 5 !important;
}
/* Santa hat on the logo */
header[role=banner] .pp-header > .oj-flex-bar-start { position: relative; }
header[role=banner] .pp-header > .oj-flex-bar-start::before {
  content: '\\1F385'; position: absolute; top: -7px; left: -1px; font-size: 20px; line-height: 1;
  transform: rotate(-22deg); z-index: 3; pointer-events: none; filter: drop-shadow(0 1px 1px rgba(0,0,0,.35));
}
/* frosty sparkle on the dark green bars (title bar under the header, vehicle summary bar) */
header[role=banner] .carli-background-color-primary,
.pp-header-bar.carli-background-color-primary {
  background-image: radial-gradient(circle, rgba(255,255,255,.22) 1.2px, transparent 1.8px), radial-gradient(circle, rgba(255,255,255,.12) 1px, transparent 1.6px) !important;
  background-size: 22px 22px, 13px 13px !important;
  background-position: 0 0, 7px 9px !important;
}

/* ---- search / inputs: red focus glow ---- */
.oj-text-field.oj-focus .oj-text-field-container,
.oj-inputtext.oj-focus .oj-text-field-container {
  border-color: var(--xmas-red) !important; box-shadow: 0 0 0 2px rgba(181,35,45,.25) !important;
}

/* ---- table rows (selected after hover so it wins) ---- */
/* Selected / current row: background AND text colour set together, with high specificity, so the
   row you are on is always readable (the app's own selected-row styling can't leave dark-on-dark). */
html body .oj-table-body-row.oj-selected > td.oj-table-data-cell,
html body .oj-table-body-row.oj-table-body-current-row > td.oj-table-data-cell,
html body td.oj-table-data-cell.oj-selected { background-color: #fbe3df !important; color: #1d1d1d !important; }
html body .oj-table-body-row.oj-selected > td.oj-table-data-cell *,
html body .oj-table-body-row.oj-table-body-current-row > td.oj-table-data-cell *,
html body td.oj-table-data-cell.oj-selected * { color: #1d1d1d !important; }
`;

  /* ───────────────────────── 4b. CSS_DARK ─────────────────────────
   * Night-time variant, appended after CSS_SITE when config.dark is true. Same approach: tokens first
   * (the app's --oj-* variables), then direct overrides for the surfaces the tokens don't reach.
   */
  const CSS_DARK = `
html { color-scheme: dark; }
html:root {
  --xmas-night: #0f1519;      /* page */
  --xmas-surface: #172227;    /* cards, dialogs, table cells, menus */
  --xmas-surface-2: #1e2d31;  /* inputs, raised bits */
  --xmas-text: #f2ecdf;
  --xmas-muted: #b4beb6;
  --xmas-line: rgba(255,255,255,.18);

  --carli-color-1: #12502c !important;   /* header bars / dialog headers: brighter holly so it reads on dark */
  --carli-color-2: #d64550 !important;   /* accent red, light enough to work as TEXT on dark too */
  --carli-color-3: #1d4a30 !important;   /* table header */
  --carli-color-6: #2b2418 !important;   /* info tiles, banners, selected tab */
  --carli-color-14: #3a3418 !important;  /* "light yellow" highlight */

  --oj-body-bg-color: var(--xmas-night) !important;
  --oj-core-text-color-primary: var(--xmas-text) !important;
  --oj-core-text-color-secondary: var(--xmas-muted) !important;
  --oj-core-divider-color: var(--xmas-line) !important;
  --oj-text-field-bg-color: var(--xmas-surface-2) !important;
  --oj-text-field-text-color: var(--xmas-text) !important;
  --oj-text-field-text-color-disabled: var(--xmas-muted) !important;
  --oj-text-field-border-color: rgba(242,236,223,.45) !important;
  --oj-button-borderless-chrome-text-color: var(--xmas-text) !important;
  --oj-button-borderless-chrome-text-color-hover: #fff !important;
  --oj-private-icon-color-default: var(--xmas-text) !important;
  --oj-private-icon-color-hover: #fff !important;
  --oj-avatar-bg-color: #3a4a44 !important;
}

html, body, #shell, oj-vb-content, oj-module { background-color: var(--xmas-night) !important; }
body, #shell { color: var(--xmas-text) !important; }

/* generic text (labels that carry a carli-color-* class keep their own colour) */
.oj-label:not([class*="carli-color-"]), .oj-label:not([class*="carli-color-"]) label,
.oj-table-data-cell, .oj-table-element, .oj-dialog-body, .oj-panel, .oj-menu-item a,
.oj-listbox-result-label, .oj-select-chosen, .oj-checkbox-label, .oj-radio-label,
.oj-pagingcontrol, .oj-pagingcontrol-nav-label, .oj-pagingcontrol-nav-input-max,
.oj-pagingcontrol-nav-page, h1, h2, h3, h4, h6 { color: var(--xmas-text) !important; }

/* surfaces */
.oj-table-body-row > td, .oj-table-data-cell, .oj-table-scroller, .oj-table-element { background-color: var(--xmas-surface) !important; }
.oj-table-body-row > td, .oj-table-column-header-cell { border-color: var(--xmas-line) !important; }
.oj-table-column-header-cell, .oj-table-column-header-cell .oj-table-column-header-text { color: #eaf5ec !important; }
.oj-table-body-row.oj-hover > td, .oj-table-body-row:hover > td { background-color: #26332b !important; }
/* selected / current row: strong red-tinted bar with white text (bg + text always paired) */
html body .oj-table-body-row.oj-selected > td.oj-table-data-cell,
html body .oj-table-body-row.oj-table-body-current-row > td.oj-table-data-cell,
html body td.oj-table-data-cell.oj-selected { background-color: #5a2630 !important; color: #ffffff !important; }
html body .oj-table-body-row.oj-selected > td.oj-table-data-cell *,
html body .oj-table-body-row.oj-table-body-current-row > td.oj-table-data-cell *,
html body td.oj-table-data-cell.oj-selected * { color: #ffffff !important; }

.oj-dialog, .oj-dialog-content, .oj-dialog-body-wrapper, .oj-dialog-body, .oj-dialog-footer,
.oj-popup, .oj-popup-content, .oj-panel, .oj-listbox-drop, .oj-menu, .oj-menu-dropdown, .oj-messaging-popup,
.oj-listbox-results, .oj-collapsible, .oj-tabbar { background-color: var(--xmas-surface) !important; color: var(--xmas-text) !important; }
.oj-dialog { border: 1px solid var(--xmas-line) !important; box-shadow: 0 10px 40px rgba(0,0,0,.6) !important; }
.oj-listbox-result.oj-hover, .oj-listbox-result.oj-focus, .oj-menu-item.oj-focus > a, .oj-menu-item.oj-hover > a { background-color: #26332b !important; }
.oj-tabbar-item { background-color: var(--xmas-surface-2) !important; color: var(--xmas-text) !important; }
.oj-tabbar-item.oj-selected { background-color: var(--carli-color-6) !important; }
.oj-tabbar-item.oj-hover:not(.oj-selected) { background-color: #26332b !important; }

/* inputs */
.oj-text-field-container, .oj-select-choice, .oj-select-choices, .oj-inputnumber .oj-text-field-container,
.oj-textarea .oj-text-field-container, .oj-text-field-readonly-div { background-color: var(--xmas-surface-2) !important; }
input, textarea, select, .oj-text-field-input, .oj-inputtext-input, .oj-textarea-input, .oj-listbox-input, .oj-inputnumber-input {
  color: var(--xmas-text) !important; background-color: transparent !important; caret-color: var(--xmas-gold);
}
.oj-text-field-container input::placeholder, textarea::placeholder { color: var(--xmas-muted) !important; opacity: .8; }
.oj-text-field.oj-read-only .oj-text-field-container, .oj-text-field.oj-disabled .oj-text-field-container { background-color: #121b1f !important; }

/* in-border floating labels and other hard-coded white patches */
.carli-background-color-white, .carli-inborder-div-label, .iss-inborder-div-label, .carli-body-background-color,
.cmnt-comment, .vp-dialog .oj-dialog-header { background-color: var(--xmas-surface) !important; }
.pp-info-tile, .ps-banner { background: var(--carli-color-6) !important; color: var(--xmas-text) !important; border-color: var(--xmas-line) !important; }
.pp-info-hist-table, .panels-table-header .oj-table-header { color: #eaf5ec !important; }
.iss-div-border, .iss-destination-border, .panels-editable-table-field, .pp-editable-table-field { border-color: var(--xmas-line) !important; }

/* header: the "white" top bar becomes midnight; candy-cane edge stays */
header[role=banner] .pp-header { background-color: #0b1013 !important; }
header[role=banner] .pp-header h5 { color: var(--xmas-gold) !important; }

/* links */
a:not(.oj-pagingcontrol-nav-arrow):not([class*="oj-button"]) { color: #ff8a93; }

/* scrollbar track */
* { scrollbar-color: var(--xmas-green-light) #0f1519; }
::-webkit-scrollbar-track { background: #0f1519 !important; }
::-webkit-scrollbar-thumb { border-color: #0f1519 !important; }
`;

  /* ───────────────────────── 5. Behaviour ───────────────────────── */
  const state = { on: false, raf: 0, mo: null, styleEls: new Set(), nodes: [], liveCSS: '', onResize: null, onKey: null, shadowMO: null };

  const store = {
    get() { try { const v = localStorage.getItem(STORE_KEY); return v === null ? null : v === '1'; } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(STORE_KEY, v ? '1' : '0'); } catch (e) { /* storage blocked: fine */ } }
  };

  const reduced = () => config.respectReducedMotion && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isDark() {
    try { const v = localStorage.getItem(DARK_KEY); if (v !== null) return v === '1'; } catch (e) { /* ignore */ }
    return !!config.dark;
  }

  const fullCSS = () => CSS_BASE + '\n' + CSS_SITE + '\n' + (isDark() ? CSS_DARK : '') + '\n' + state.liveCSS;

  /* --- stylesheet injection (document + open shadow roots) --- */
  function ensureStyle(root) {
    const host = root === document ? (document.head || document.documentElement) : root;
    let el = root === document ? document.getElementById(ID + '-css') : root.querySelector('style[data-' + ID + ']');
    if (!el) {
      el = document.createElement('style');
      el.setAttribute('data-' + ID, '');
      if (root === document) el.id = ID + '-css';
      host.appendChild(el);
      state.styleEls.add(el);
    }
    if (el.textContent !== fullCSS()) el.textContent = fullCSS();
    // keep our sheet LAST so equal-specificity rules win
    if (root === document && host.lastElementChild !== el) host.appendChild(el);
    return el;
  }

  function injectShadow() {
    if (!config.pierceShadowRoots) return;
    const walk = (root) => {
      root.querySelectorAll('*').forEach(el => {
        if (el.shadowRoot) { ensureStyle(el.shadowRoot); walk(el.shadowRoot); }
      });
    };
    walk(document);
  }

  /* --- widgets --- */
  function mk(tag, id, parent) {
    let el = document.getElementById(id);
    if (!el) { el = document.createElement(tag); el.id = id; (parent || document.body).appendChild(el); state.nodes.push(el); }
    return el;
  }

  function lightsParent() {
    const a = config.lightsAnchor && document.querySelector(config.lightsAnchor);
    return a || null;
  }

  function buildLights() {
    const anchor = lightsParent();
    const parent = anchor || document.documentElement;
    let wrap = document.getElementById('xmas-lights');
    if (wrap && wrap.parentNode !== parent) { wrap.remove(); wrap = null; }
    if (wrap) return;
    wrap = document.createElement('div'); wrap.id = 'xmas-lights';
    if (anchor) wrap.className = 'anchored';
    parent.appendChild(wrap);
    const colors = [palette.red, palette.gold, palette.greenLight, '#3da5ff', '#ff7a1a'];
    const width = anchor ? anchor.getBoundingClientRect().width || innerWidth : innerWidth;
    const n = Math.max(12, Math.floor(width / 46));
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i');
      b.style.setProperty('--c', colors[i % colors.length]);
      b.style.setProperty('--d', ((i * 0.37) % 1.6).toFixed(2) + 's');
      b.style.marginTop = (9 + Math.sin(i * Math.PI / (n / 4)) * 3).toFixed(1) + 'px';
      wrap.appendChild(b);
    }
  }

  function buildBanner() {
    const b = mk('div', 'xmas-banner', document.body);
    b.textContent = config.bannerText;
    if (document.body.firstChild !== b) document.body.insertBefore(b, document.body.firstChild);
  }

  function buildToggle() {
    const b = mk('button', 'xmas-toggle', document.documentElement);
    b.type = 'button'; b.textContent = '🎄'; b.title = 'Toggle Christmas theme (Ctrl+Alt+X)';
    b.setAttribute('aria-label', 'Toggle Christmas theme'); b.setAttribute('aria-pressed', 'true');
    b.onclick = () => api.toggle();
  }

  /* --- snow --- */
  function startSnow() {
    if (!config.snow || reduced()) return;
    const cv = mk('canvas', 'xmas-snow', document.documentElement);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, flakes = [];
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const count = () => Math.round(config.snowCount * (W < 700 ? 0.5 : 1));
    const flake = (fromTop) => ({
      x: Math.random() * W, y: fromTop ? -10 : Math.random() * H, r: 1 + Math.random() * 3,
      vy: 0.4 + Math.random() * 1.1, ph: Math.random() * Math.PI * 2, sw: 0.4 + Math.random() * 0.9
    });
    size();
    flakes = Array.from({ length: count() }, () => flake(false));
    state.onResize = () => { size(); flakes = Array.from({ length: count() }, () => flake(false)); };
    addEventListener('resize', state.onResize);
    let last = performance.now();
    const tick = (t) => {
      const dt = Math.min(2, (t - last) / 16.7); last = t;
      if (document.hidden) { state.raf = requestAnimationFrame(tick); return; }
      ctx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        f.ph += 0.01 * dt; f.y += f.vy * dt; f.x += Math.sin(f.ph) * f.sw * dt;
        if (f.y > H + 10) Object.assign(f, flake(true));
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.55 + f.r / 8) + ')';
        ctx.shadowColor = 'rgba(120,150,190,.6)'; ctx.shadowBlur = 2; // faint edge so snow shows on white pages
        ctx.fill();
      }
      state.raf = requestAnimationFrame(tick);
    };
    state.raf = requestAnimationFrame(tick);
  }

  /* --- selected-row enforcer ---
   * CSS alone can't guarantee this one: the app paints the selected row with a rule we can't see (and may
   * out-rank). So: force our colours as INLINE !important styles on the selected row's cells (stylesheets can't
   * beat those), and for every element inside choose black/white text from the colour actually behind it. */
  const SELROW = '.oj-table-body-row.oj-selected > td, .oj-table-body-row.oj-table-body-current-row > td, td.oj-table-data-cell.oj-selected';
  const PAINT_ATTR = 'data-xmas-p';

  function parseRGBA(c) {
    const hx = /^#([0-9a-f]{6})$/i.exec(c || '');
    if (hx) { const n = parseInt(hx[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1]; }
    const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return [0, 0, 0, 0];
    const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat);
    return [p[0] || 0, p[1] || 0, p[2] || 0, p.length > 3 ? p[3] : 1];
  }
  function relLum(r, g, b) {
    const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }
  const selScheme = () => isDark() ? { bg: '#5a2630', fg: '#ffffff', dk: '#1d1d1d' } : { bg: '#fbe3df', fg: '#1d1d1d', dk: '#1d1d1d' };

  function unpaintRows(all) {
    const keep = all ? new Set() : new Set(document.querySelectorAll(SELROW));
    document.querySelectorAll('[' + PAINT_ATTR + ']').forEach(el => {
      const td = el.closest('td');
      if (!all && td && keep.has(td)) return;
      el.style.removeProperty('color'); el.style.removeProperty('background-color'); el.removeAttribute(PAINT_ATTR);
    });
  }

  function paintRows() {
    if (!state.on) return;
    const sc = selScheme();
    unpaintRows(false);
    document.querySelectorAll(SELROW).forEach(td => {
      td.style.setProperty('background-color', sc.bg, 'important');
      td.style.setProperty('color', sc.fg, 'important');
      td.setAttribute(PAINT_ATTR, '1');
      const bgLum = relLum.apply(null, parseRGBA(sc.bg));
      td.querySelectorAll('*').forEach(el => {
        if (el.closest('svg') && el.tagName !== 'svg') return;
        const cs = getComputedStyle(el);
        const [r, g, b, a] = parseRGBA(cs.backgroundColor);
        // text colour from whatever is really behind this element: its own opaque bg, else our row colour
        const lum = a > 0.5 ? relLum(r, g, b) : bgLum;
        el.style.setProperty('color', lum > 0.4 ? sc.dk : '#ffffff', 'important');
        el.setAttribute(PAINT_ATTR, '1');
      });
    });
  }

  /* --- SPA resilience: if the app wipes <head>/<body> children or swaps roots, put our bits back --- */
  function watch() {
    let pending = false;
    const fix = () => {
      pending = false;
      if (!state.on) return;
      ensureStyle(document);
      if (config.lights) { const L = document.getElementById('xmas-lights'); const an = lightsParent(); if (!L || (an && L.parentNode !== an) || (!an && L.classList.contains('anchored'))) buildLights(); }
      if (config.banner && !document.getElementById('xmas-banner') && document.body) buildBanner();
      if (config.toggleButton && !document.getElementById('xmas-toggle')) buildToggle();
      if (config.snow && !reduced() && !document.getElementById('xmas-snow')) { cancelAnimationFrame(state.raf); startSnow(); }
      injectShadow();
      paintRows();
    };
    state.mo = new MutationObserver(() => { if (!pending) { pending = true; setTimeout(fix, 150); } });
    state.mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  /* --- public API --- */
  function on(persist) {
    if (state.on) return;
    state.on = true;
    ensureStyle(document);
    injectShadow();
    if (config.lights) buildLights();
    if (config.banner && document.body) buildBanner();
    startSnow();
    if (config.toggleButton) buildToggle();
    const t = document.getElementById('xmas-toggle'); if (t) { t.dataset.off = 'false'; t.setAttribute('aria-pressed', 'true'); }
    if (!state.mo) watch();
    paintRows();
    if (persist) store.set(true);
  }

  function off(persist) {
    state.on = false;
    unpaintRows(true);
    cancelAnimationFrame(state.raf);
    if (state.onResize) { removeEventListener('resize', state.onResize); state.onResize = null; }
    state.styleEls.forEach(el => el.remove()); state.styleEls.clear();
    ['xmas-snow', 'xmas-lights', 'xmas-banner'].forEach(id => { const e = document.getElementById(id); if (e) e.remove(); });
    const t = document.getElementById('xmas-toggle'); if (t) { t.dataset.off = 'true'; t.setAttribute('aria-pressed', 'false'); }
    if (persist) store.set(false);
  }

  function destroy() {
    off(false);
    if (state.mo) { state.mo.disconnect(); state.mo = null; }
    if (state.onKey) { removeEventListener('keydown', state.onKey, true); state.onKey = null; }
    const t = document.getElementById('xmas-toggle'); if (t) t.remove();
    state.nodes = [];
  }

  const api = {
    config, palette,
    on: () => on(true),
    off: () => off(true),
    toggle() { state.on ? off(true) : on(true); },
    refresh() { if (state.on) { off(false); on(false); } },
    setDark(v, persist) { try { if (persist !== false) localStorage.setItem(DARK_KEY, v ? '1' : '0'); } catch (e) { } config.dark = !!v; if (state.on) { ensureStyle(document); injectShadow(); paintRows(); } },
    toggleDark() { api.setDark(!isDark()); },
    setCSS(css) { state.liveCSS = String(css || ''); if (state.on) { ensureStyle(document); injectShadow(); } },
    destroy,
    get isOn() { return state.on; }
  };
  window.__xmas = api;

  state.onKey = (e) => {
    if (!(e.ctrlKey && e.altKey)) return;
    if (e.code === config.hotkey) { e.preventDefault(); api.toggle(); }
    else if (e.code === 'KeyD') { e.preventDefault(); api.toggleDark(); }
  };
  addEventListener('keydown', state.onKey, true);

  const start = () => {
    const saved = store.get();
    const want = saved === null ? config.enabled : saved;
    if (want) on(false);
    else if (config.toggleButton) { buildToggle(); const t = document.getElementById('xmas-toggle'); if (t) t.dataset.off = 'true'; if (!state.mo) watch(); }
  };

  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start, { once: true });
})();
