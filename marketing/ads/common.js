// Deterministic animation helpers: render(t) sets every animated style from t alone.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const eo = x => 1 - Math.pow(1 - clamp(x), 3);           // ease out cubic
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = x => { x = clamp(x); const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const seg = (t, a, d, f = eo) => f((t - a) / d);           // 0..1 progress from a over d seconds
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
// in/out envelope: rises at a over d, falls at b over d2
const env = (t, a, b, d = .5, d2 = .4) => Math.min(seg(t, a, d), 1 - seg(t, b, d2, eio));
function show(el, p, dy = 40, extra = "") {
  if (typeof el === "string") el = $(el);
  el.style.opacity = p; el.style.transform = `translateY(${(1 - p) * dy}px) ${extra}`;
}
// bell swing: decaying oscillation after each strike time
function ring(t, strikes, base = -14) {
  let a = 0;
  for (const s of strikes) if (t >= s) { const k = t - s; a += 22 * Math.exp(-k * 2.2) * Math.sin(k * 15); }
  return base + a;
}
const MARK = `<svg viewBox="0 0 40 48" width="SIZEW" height="SIZE"><path d="M0 20 A20 20 0 0 1 40 20 V42 A6 6 0 0 1 34 48 H6 A6 6 0 0 1 0 42 Z" fill="#1B2B5B"/><g transform="rotate(-16 20 27)"><rect x="17.6" y="5.5" width="4.8" height="11" rx="2.4" fill="#C8402B"/><rect x="15.8" y="15.6" width="8.4" height="3" rx="1.2" fill="#C8922F"/><path d="M20 18 C13.6 18 13.2 23.8 12.7 28.4 C12.3 32.4 10.4 34.6 8 36.3 H32 C29.6 34.6 27.7 32.4 27.3 28.4 C26.8 23.8 26.4 18 20 18 Z" fill="#E7B24E"/><path d="M16.2 21.5 C15.2 24 15 28 14.6 31" stroke="#FFF1C9" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".75"/><rect x="6.6" y="35.2" width="26.8" height="3.4" rx="1.7" fill="#C8922F"/><circle cx="22.5" cy="41.2" r="2.6" fill="#FFD27A"/></g><path d="M31.5 10.5 q3 2.2 3.2 5.6 M34.2 7.6 q4.4 3.4 4.4 8.6" stroke="#FFD27A" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>`;
const mark = size => MARK.replace("SIZEW", Math.round(size * .84)).replace("SIZE", size);
function logo(size, color = "#1B2B5B") {
  return `<div class="logo" style="color:${color};font-size:${size * .85}px;gap:${size * .3}px">${mark(size * 1.25)}<span>shule</span></div>`;
}
document.addEventListener("DOMContentLoaded", () => $$("[data-logo]").forEach(el => el.innerHTML = logo(+el.dataset.logo, el.dataset.color)));
