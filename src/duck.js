import { COLORS } from './config.js';

// ---- colour helpers ----
function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}
function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
}
export const lighten = (c, t) => mix(c, '#ffffff', t);
export const darken = (c, t) => mix(c, '#000000', t);

/**
 * Realistic-ish rubber duck, side profile, facing RIGHT (flip=true faces left).
 * Returned as an SVG string so it can be used both in the DOM and drawn onto a canvas (selfie).
 * If PNG art exists at /ducks/duck-<id>.png (generated with Codex, see CODEX_DUCK_PROMPTS.md)
 * the <Duck> component uses it instead – this vector is the fallback.
 */
export function duckSvg(colorId, { flip = false, uid = 'd', silhouette = false } = {}) {
  const c = COLORS[colorId] || COLORS[0];
  const base = silhouette ? '#C9D2E3' : c.base;
  const isDark = colorId === 8;
  const isWhite = colorId === 9;
  const top = lighten(base, isDark ? 0.28 : 0.45);
  const bottom = darken(base, isWhite ? 0.16 : 0.32);
  const wing = darken(base, isWhite ? 0.1 : 0.18);
  const beak = silhouette ? '#B7C1D6' : c.beak;
  const beakLow = darken(beak, 0.18);
  const g = `g${uid}`;
  const stroke = isWhite && !silhouette ? 'stroke="rgba(0,0,0,.14)" stroke-width="1.2"' : '';
  const flipT = flip ? 'transform="translate(128 0) scale(-1 1)"' : '';
  const details = silhouette
    ? `<circle cx="88" cy="27" r="3.2" fill="#AEB8CC"/>`
    : `
    <path d="M38 63 C50 55 70 56 81 64 C75 77 56 81 41 73 C36 70 35 66 38 63 Z" fill="${wing}" opacity=".9"/>
    <path d="M46 67 C56 63 66 64 74 68" stroke="${darken(base, 0.28)}" stroke-width="1.4" fill="none" opacity=".35" stroke-linecap="round"/>
    <ellipse cx="71" cy="21" rx="8" ry="4.6" transform="rotate(-28 71 21)" fill="#fff" opacity="${isDark ? 0.28 : 0.55}"/>
    <ellipse cx="30" cy="60" rx="10" ry="3.6" transform="rotate(-12 30 60)" fill="#fff" opacity="${isDark ? 0.18 : 0.35}"/>
    <circle cx="88" cy="27" r="3.6" fill="#141414"/>
    <circle cx="89.3" cy="25.7" r="1.2" fill="#fff"/>
    <ellipse cx="85" cy="38" rx="4" ry="2.4" fill="#FF7A7A" opacity="${isDark ? 0 : 0.22}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 100" width="100%" height="100%">
  <defs>
    <linearGradient id="${g}b" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${top}"/>
      <stop offset=".45" stop-color="${base}"/>
      <stop offset="1" stop-color="${bottom}"/>
    </linearGradient>
    <radialGradient id="${g}h" cx=".38" cy=".3" r=".8">
      <stop offset="0" stop-color="${top}"/>
      <stop offset=".55" stop-color="${base}"/>
      <stop offset="1" stop-color="${bottom}"/>
    </radialGradient>
    <linearGradient id="${g}k" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${lighten(beak, 0.25)}"/>
      <stop offset="1" stop-color="${beak}"/>
    </linearGradient>
  </defs>
  ${silhouette ? '' : '<ellipse cx="60" cy="95.5" rx="42" ry="3.6" fill="#000" opacity=".13"/>'}
  <g ${flipT}>
    <path d="M11 38 C19 43 27 52 40 52 C52 52 60 50 68 50 C92 46 106 62 102 75 C98 88 80 94 60 94 C38 94 20 88 14 75 C10 64 9 50 11 38 Z" fill="url(#${g}b)" ${stroke}/>
    <circle cx="80" cy="34" r="21" fill="url(#${g}h)" ${stroke}/>
    <path d="M98 29.5 C106 26.5 116 28.5 121 33.5 C116 37.5 106 38.5 98 37.5 Z" fill="url(#${g}k)"/>
    <path d="M98 37.5 C106 38.5 113 38.5 117 40.5 C111 45 102 45 97 42 Z" fill="${beakLow}"/>
    ${details}
  </g>
</svg>`;
}

export function duckDataUrl(colorId, opts) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(duckSvg(colorId, opts));
}
