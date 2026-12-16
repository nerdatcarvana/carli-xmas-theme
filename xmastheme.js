/* ============================================================
 * Parts Portal — Christmas theme (dark)  ·  DevTools snippet
 * ------------------------------------------------------------
 * Run once  → theme on.   Run again → theme off.
 * Console:  ppXmas.off()   ppXmas.snow(true|false)
 *
 * How it works: Oracle JET's "stable" theme derives nearly every
 * surface, text, border and divider from one neutral palette
 * (--oj-palette-neutral-rgb-0 … -200). Flipping that ramp to an
 * evergreen dark ramp re-colours all JET components at once;
 * Carli's own --carli-color-* tokens and a few hardcoded app
 * rules are then patched individually. Everything sits inside
 * @media screen, so printing (review/estimate dialogs) is untouched.
 * ============================================================ */
(() => {
  'use strict';

  if (window.ppXmas && window.ppXmas.active) {
    window.ppXmas.off();
    console.log('%c🎄 Parts Portal Christmas theme removed', 'color:#e8c25d');
    return;
  }

  const ROOT_CLASS = 'pp-xmas';
  const STYLE_ID = 'pp-xmas-style';
  const SNOW_KEY = 'ppXmas.snow';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- palette ----------------------------------------------------
  const C = {
    body: '#0e1b15',
    surface: '#16261e',
    field: '#0f1d16',
    pine: '#1f3d2c',
    pineSoft: '#183326',
    line: '#2b4435',
    text: '#eef3ee',
    muted: '#8fa596',
    gold: '#e8c25d',
    goldSoft: '#f3dc96',
    cranberry: '#8e1b2a',
    cranberryDeep: '#6c1220',
    red: '#ff5468',     // red as text on dark
    redBg: '#c8102e',   // red as a fill behind white text
    green: '#45c973',   // green as text on dark
    greenBg: '#1a7f45', // green as a fill behind white text (5:1 vs white)
    ink: '#1b1b1b',     // dark text for yellow/orange fills
  };

  const lightSvg = (fill) =>
    `radial-gradient(3.5px 4.5px at 8px 9px, ${fill} 92%, transparent 100%),` +
    `radial-gradient(9px 8px at 8px 9px, ${fill}66, transparent 100%)`;

  const css = `
@media screen {

/* ---- 1. JET neutral palette, inverted to evergreen ------------------ */
html.${ROOT_CLASS} {
  color-scheme: dark;
  --oj-palette-neutral-rgb-0:   22, 38, 30;
  --oj-palette-neutral-rgb-10:  14, 27, 21;
  --oj-palette-neutral-rgb-20:  28, 46, 37;
  --oj-palette-neutral-rgb-30:  34, 54, 44;
  --oj-palette-neutral-rgb-40:  44, 66, 54;
  --oj-palette-neutral-rgb-50:  58, 82, 69;
  --oj-palette-neutral-rgb-60:  76, 101, 87;
  --oj-palette-neutral-rgb-70:  92, 117, 103;
  --oj-palette-neutral-rgb-80:  108, 133, 119;
  --oj-palette-neutral-rgb-90:  127, 150, 137;
  --oj-palette-neutral-rgb-100: 144, 165, 153;
  --oj-palette-neutral-rgb-110: 157, 177, 165;
  --oj-palette-neutral-rgb-120: 166, 185, 174;
  --oj-palette-neutral-rgb-130: 178, 195, 185;
  --oj-palette-neutral-rgb-140: 190, 205, 196;
  --oj-palette-neutral-rgb-150: 200, 213, 205;
  --oj-palette-neutral-rgb-160: 212, 223, 216;
  --oj-palette-neutral-rgb-170: 222, 231, 225;
  --oj-palette-neutral-rgb-180: 233, 239, 235;
  --oj-palette-neutral-rgb-190: 238, 243, 238;
  --oj-palette-neutral-rgb-200: 0, 0, 0;

  /* brand ramp (focus rings, selected rows, tab underline) → gold, flipped for dark */
  --oj-palette-brand-rgb-10:  40, 36, 20;
  --oj-palette-brand-rgb-20:  50, 44, 22;
  --oj-palette-brand-rgb-30:  62, 54, 24;
  --oj-palette-brand-rgb-40:  78, 67, 28;
  --oj-palette-brand-rgb-50:  98, 83, 33;
  --oj-palette-brand-rgb-60:  128, 106, 40;
  --oj-palette-brand-rgb-70:  160, 132, 48;
  --oj-palette-brand-rgb-80:  190, 156, 58;
  --oj-palette-brand-rgb-90:  214, 176, 70;
  --oj-palette-brand-rgb-100: 232, 194, 93;
  --oj-palette-brand-rgb-110: 240, 206, 115;
  --oj-palette-brand-rgb-120: 245, 216, 140;
  --oj-palette-brand-rgb-130: 248, 226, 165;
  --oj-palette-brand-rgb-140: 250, 234, 190;
  --oj-palette-brand-rgb-150: 252, 241, 210;
  --oj-palette-brand-rgb-160: 253, 246, 228;
  --oj-palette-brand-rgb-170: 254, 250, 240;

  /* text on coloured fills stays white (would follow neutral-0 otherwise) */
  --oj-core-brand-contrast: #fff;
  --oj-core-neutral-contrast: #fff;
  --oj-core-danger-contrast: #fff;
  --oj-core-success-contrast: #fff;
  --oj-core-warning-contrast: #fff;
  --oj-core-info-contrast: #fff;

  /* status text: use JET's own light (-70) shades, as its .oj-color-invert does */
  --oj-core-text-color-danger:  rgb(var(--oj-palette-danger-rgb-70));
  --oj-core-text-color-warning: rgb(var(--oj-palette-warning-rgb-70));
  --oj-core-text-color-success: rgb(var(--oj-palette-success-rgb-70));
  --oj-link-text-color: ${C.goldSoft};
  --oj-link-text-color-visited: ${C.goldSoft};
  --oj-link-text-color-active: ${C.gold};

  --oj-text-field-bg-color: ${C.field};
  --oj-text-field-text-color: ${C.text};
  --oj-text-field-text-color-disabled: rgba(238, 243, 238, .75);
  --oj-collection-header-text-color: ${C.goldSoft};
  --oj-core-bg-color-selected: rgb(62, 54, 24);

  /* ---- 2. Carli tokens ---- */
  --carli-color-1:  ${C.cranberry};
  --carli-color-2:  ${C.gold};
  --carli-color-3:  ${C.pine};
  --carli-color-4:  #e6ede8;
  --carli-color-6:  ${C.pineSoft};
  --carli-color-7:  ${C.red};
  --carli-color-8:  ${C.line};
  --carli-color-9:  ${C.muted};
  --carli-color-10: ${C.green};
  --carli-color-14: #3a3419;

  /* Carli's :root wires buttons to --carli-color-2; buttons get evergreen instead */
  --oj-button-solid-chrome-bg-color: ${C.greenBg};
  --oj-button-solid-chrome-bg-color-hover: ${C.cranberry};
  --oj-button-solid-chrome-text-color: #fff;
  --oj-button-solid-chrome-text-color-hover: #fff;
  --oj-switch-track-bg-color-selected: ${C.greenBg};
  --oj-switch-track-bg-color-selected-hover: ${C.cranberry};
  --oj-train-button-bg-color-selected: ${C.greenBg};
  --oj-progress-bar-value-bg-color: ${C.gold};
}

/* ---- 3. Carli classes whose token doubles as text AND fill ---------- */
html.${ROOT_CLASS} .carli-color-primary    { color: #ff9b9b; }
html.${ROOT_CLASS} .carli-color-tertiary,
html.${ROOT_CLASS} .carli-color-quaternary { color: #b9d7c4; }
html.${ROOT_CLASS} .carli-color-light-gray { color: #c5d3ca; }

html.${ROOT_CLASS} .carli-background-color-primary {
  background-image: linear-gradient(180deg, ${C.cranberry}, ${C.cranberryDeep});
}
html.${ROOT_CLASS} .carli-background-color-secondary { background-color: ${C.greenBg} !important; }
html.${ROOT_CLASS} .carli-background-color-red       { background-color: ${C.redBg} !important; }
html.${ROOT_CLASS} .carli-background-color-green     { background-color: ${C.greenBg} !important; }
html.${ROOT_CLASS} .carli-background-color-white     { background-color: var(--oj-core-bg-color-content) !important; }
html.${ROOT_CLASS} .carli-background-color-yellow,
html.${ROOT_CLASS} .carli-background-color-orange,
html.${ROOT_CLASS} .carli-background-color-dark-orange {
  color: ${C.ink}; --oj-core-text-color-primary: ${C.ink}; --oj-label-color: ${C.ink};
}
html.${ROOT_CLASS} .carli-solid-button-red   { --oj-button-solid-chrome-bg-color: ${C.redBg}; }
html.${ROOT_CLASS} .carli-solid-button-green { --oj-button-solid-chrome-bg-color: ${C.greenBg}; }

/* yellow "attention" fields keep yellow, but need dark text */
html.${ROOT_CLASS} .carli-text-field-bg-color-yellow { --oj-text-field-text-color: ${C.ink}; --oj-core-text-color-primary: ${C.ink}; }
html.${ROOT_CLASS} .iss-color-yellow input,
html.${ROOT_CLASS} .iss-color-yellow .oj-text-field-readonly { color: ${C.ink} !important; }
html.${ROOT_CLASS} .iss-color-red input { color: #fff !important; }

/* legend-style labels sit on the page/dialog colour */
html.${ROOT_CLASS} .carli-inborder-div-label,
html.${ROOT_CLASS} .iss-inborder-div-label { background-color: var(--oj-body-bg-color); }
html.${ROOT_CLASS} .oj-dialog .carli-inborder-div-label,
html.${ROOT_CLASS} .oj-dialog .iss-inborder-div-label,
html.${ROOT_CLASS} .oj-dialog .carli-body-background-color { background-color: var(--oj-dialog-bg-color); }

/* ---- 4. hardcoded app colours ---- */
html.${ROOT_CLASS} .carli-loader { background: rgba(14, 27, 21, .78); }
html.${ROOT_CLASS} .cmnt-comment { background-color: var(--oj-core-bg-color-content); border-color: ${C.line}; }
html.${ROOT_CLASS} .vp-dialog .oj-dialog-header { background-color: var(--oj-dialog-bg-color) !important; }
html.${ROOT_CLASS} .ps-banner { border-color: ${C.gold}; }
html.${ROOT_CLASS} .pp-hr-line-black { border-color: ${C.line}; }
html.${ROOT_CLASS} .pp-info-tile { border-bottom-color: ${C.gold}; }

/* ---- 5. festive touches ---- */
/* logo is artwork for a light page — give it a soft snowy plate */
html.${ROOT_CLASS} #carliLogo {
  background: rgba(255, 255, 255, .94);
  border-radius: 8px;
  padding: 2px 6px;
  box-shadow: 0 0 0 2px ${C.gold}55, 0 2px 10px rgba(0, 0, 0, .45);
}
html.${ROOT_CLASS} header[role=banner] .pp-header h5::after { content: " 🎄"; }

html.${ROOT_CLASS} .oj-dialog-header-decoration,
html.${ROOT_CLASS} .pp-popup-header { box-shadow: inset 0 -2px 0 ${C.gold}; }
html.${ROOT_CLASS} .pp-header-bar { box-shadow: inset 0 -2px 0 ${C.gold}99; }
html.${ROOT_CLASS} .oj-table-column-header-cell.carli-background-color-tertiary { box-shadow: inset 0 -1px 0 ${C.gold}55; }

/* string of chasing lights hanging under the header */
html.${ROOT_CLASS} header[role=banner]::after {
  content: "";
  display: block;
  height: 16px;
  pointer-events: none;
  background:
    ${lightSvg('#ff3b4e')}, ${lightSvg('#ffd24a')}, ${lightSvg('#3ee07a')}, ${lightSvg('#4fb6ff')},
    linear-gradient(90deg, transparent 6.5px, #46574b 6.5px 9.5px, transparent 9.5px),
    linear-gradient(#46574b, #46574b);
  background-size: 64px 16px, 64px 16px, 64px 16px, 64px 16px,
                   64px 16px, 64px 16px, 64px 16px, 64px 16px,
                   16px 4px, 100% 1.5px;
  background-position: 0 0, 0 0, 16px 0, 16px 0, 32px 0, 32px 0, 48px 0, 48px 0,
                       0 3px, 0 2px;
  background-repeat: repeat-x;
  ${reduceMotion ? '' : 'animation: ppx-chase 2.4s steps(4) infinite;'}
}
@keyframes ppx-chase {
  to {
    background-position: 64px 0, 64px 0, 80px 0, 80px 0, 96px 0, 96px 0, 112px 0, 112px 0,
                         0 3px, 0 2px;
  }
}

/* hat on the logo */
.ppx-hat-anchor { position: relative; display: inline-block; width: 0; height: 0; align-self: flex-start; }
.ppx-hat {
  position: absolute; left: -9px; top: 1px; width: 30px; height: 26px;
  transform: rotate(-18deg); pointer-events: none; z-index: 2;
  filter: drop-shadow(0 1px 2px rgba(0,0,0,.5));
}

/* snow + control chip */
#ppx-snow { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 900; }
#ppx-chip {
  position: fixed; left: 10px; bottom: 10px; z-index: 990;
  display: flex; gap: 4px; padding: 4px; border-radius: 999px;
  background: rgba(22, 38, 30, .85); border: 1px solid ${C.gold}66;
  opacity: .45; transition: opacity .2s;
  font: 600 12px/1 -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
}
#ppx-chip:hover, #ppx-chip:focus-within { opacity: 1; }
#ppx-chip button {
  all: unset; cursor: pointer; padding: 5px 9px; border-radius: 999px; color: ${C.text};
}
#ppx-chip button:hover { background: rgba(232, 194, 93, .18); }
#ppx-chip button:focus-visible { outline: 2px solid ${C.gold}; }
#ppx-chip button[aria-pressed="false"] { color: ${C.muted}; text-decoration: line-through; }

} /* end @media screen */

@media print { #ppx-snow, #ppx-chip, .ppx-hat-anchor { display: none !important; } }
`;

  // ---------- apply styles ----------------------------------------------
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = css;
  document.head.appendChild(style);
  document.documentElement.classList.add(ROOT_CLASS);

  // ---------- hat on the logo (re-attached if VBCS re-renders the header) -
  const HAT_SVG = `
<svg class="ppx-hat" viewBox="0 0 64 56" aria-hidden="true">
  <path d="M6 44 C 14 20, 30 6, 50 10 C 56 12, 58 20, 56 30 L 52 26 C 46 20, 40 30, 40 44 Z" fill="#c8102e"/>
  <path d="M14 40 C 20 24, 32 14, 46 14" stroke="#ff5a6e" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>
  <rect x="2" y="40" width="44" height="12" rx="6" fill="#fbfbf7"/>
  <circle cx="56" cy="32" r="7" fill="#fbfbf7"/>
</svg>`;
  const ensureHat = () => {
    const logo = document.getElementById('carliLogo');
    if (!logo) return;
    const prev = logo.previousElementSibling;
    if (prev && prev.classList.contains('ppx-hat-anchor')) return;
    const anchor = document.createElement('span');
    anchor.className = 'ppx-hat-anchor';
    anchor.innerHTML = HAT_SVG;
    logo.parentNode.insertBefore(anchor, logo);
  };
  ensureHat();
  const hatTimer = setInterval(ensureHat, 2000);

  // ---------- snow -------------------------------------------------------
  let canvas = null, ctx = null, flakes = [], raf = 0, W = 0, H = 0, dpr = 1;

  const makeFlake = (anyY) => ({
    x: Math.random() * W,
    y: anyY ? Math.random() * H : -10,
    r: 0.8 + Math.random() * 2.4,
    vy: 0.25 + Math.random() * 0.9,
    sway: Math.random() * Math.PI * 2,
    swaySpeed: 0.004 + Math.random() * 0.012,
    a: 0.35 + Math.random() * 0.5,
  });

  const resize = () => {
    if (!canvas) return;
    dpr = window.devicePixelRatio || 1;
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = Math.min(140, Math.round((W * H) / 11000));
    while (flakes.length < target) flakes.push(makeFlake(true));
    flakes.length = target;
  };

  const tick = () => {
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.sway += f.swaySpeed;
      f.y += f.vy;
      f.x += Math.sin(f.sway) * 0.35;
      if (f.y > H + 5) Object.assign(f, makeFlake(false));
      if (f.x > W + 5) f.x = -5; else if (f.x < -5) f.x = W + 5;
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  };

  const startSnow = () => {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.id = 'ppx-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    resize();
    ctx.fillStyle = '#fff';
    addEventListener('resize', resize);
    raf = requestAnimationFrame(tick);
  };

  const stopSnow = () => {
    if (!canvas) return;
    cancelAnimationFrame(raf);
    removeEventListener('resize', resize);
    canvas.remove();
    canvas = ctx = null;
    flakes = [];
  };

  const savedPref = (() => { try { return localStorage.getItem(SNOW_KEY); } catch { return null; } })();
  let snowOn = savedPref === null ? !reduceMotion : savedPref === '1';

  const setSnow = (on) => {
    snowOn = !!on;
    snowOn ? startSnow() : stopSnow();
    try { localStorage.setItem(SNOW_KEY, snowOn ? '1' : '0'); } catch {}
    const btn = document.getElementById('ppx-snow-btn');
    if (btn) btn.setAttribute('aria-pressed', String(snowOn));
  };

  // ---------- control chip ----------------------------------------------
  const chip = document.createElement('div');
  chip.id = 'ppx-chip';
  chip.innerHTML = `
    <button id="ppx-snow-btn" type="button" title="Toggle snow">❄ Snow</button>
    <button id="ppx-off-btn" type="button" title="Turn the Christmas theme off">🎄 Off</button>`;
  document.body.appendChild(chip);
  chip.querySelector('#ppx-snow-btn').addEventListener('click', () => setSnow(!snowOn));
  chip.querySelector('#ppx-off-btn').addEventListener('click', () => window.ppXmas.off());

  setSnow(snowOn);

  // ---------- teardown ---------------------------------------------------
  window.ppXmas = {
    active: true,
    snow: setSnow,
    off() {
      stopSnow();
      clearInterval(hatTimer);
      document.querySelectorAll('.ppx-hat-anchor').forEach((n) => n.remove());
      chip.remove();
      style.remove();
      document.documentElement.classList.remove(ROOT_CLASS);
      window.ppXmas.active = false;
    },
  };

  console.log('%c🎄 Parts Portal Christmas theme on — run again or ppXmas.off() to remove', 'color:#e8c25d;font-weight:600');
})();
