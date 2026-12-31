// Chhat, the launch film. frame(n) is a pure function: two roofs, one blue sky, one of them knows.
import {makeTerrace, clamp, mix, mix3, ease, out, back} from '../chhat/terrace.js'; import {storyAt, PLAN} from '../chhat/story.js'; import {phoneHTML, PHONE_CSS} from '../chhat/phone.js';
export const FPS = 30, B = 0.6, LEN = 37.2;
const NBU = [11.4, -1.7, -14.1], $ = (i) => document.getElementById(i);
/** minutes left, keyed so every piece of washing leaves the line on a beat */
const K = [[10.8, 50.5], ...PLAN.slice(0, 7).map((p, i) => [12.0 + i * 1.2, p.at]), [19.55, 11.1], [20.35, 7.2]];
const key = (T, k) => { for (let i = 1; i < k.length; i++) if (T <= k[i][0]) return mix(k[i - 1][1], k[i][1], clamp((T - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); return k[k.length - 1][1]; };
const lp = (a, b, k) => ({pos: mix3(a.pos, b.pos, k), look: mix3(a.look, b.look, k), fov: mix(a.fov, b.fov, k)});
const uIdle = (T, hang) => { const s = Math.sin(T * 5.2); return {p: NBU, yaw: Math.PI, vis: true, L: hang ? [0.24, 1.62, 0.36] : [0.34, 0.9, 0.05], R: hang ? [-0.24, 1.5 + s * 0.06, 0.36] : [-0.34, 0.9, 0.05]}; };
const breathe = (T) => Math.sin(T * 2.1) * 0.012;
export function shotAt(T) {
  if (T < 4.8) { // nothing in the sky at all
    const k = T / 4.8, s = storyAt(58, T); s.front = -1500; s.puffs = 0; s.gloom = 0; s.wind = 0.42; s.cotClear = 0; s.phoneLit = T > 4.2 ? 1 : 0.1; s.buzz = T > 4.2 ? 1 : 0; const r = Math.sin(T * 5.2);
    s.d = {p: [3.15, 0, 1.15], yaw: Math.PI - 0.5, lean: 0.34, L: [0.2 + r * 0.07, 0.8, 0.54], R: [-0.24, 0.8, 0.5], head: [0.2, 0, 0]}; if (T > 4.25) { const e = ease((T - 4.25) / 0.35); s.d.lean = mix(0.34, 0.12, e); s.d.head = [mix(0.2, 0.42, e), mix(0, -0.5, e), 0]; }
    s.u = uIdle(T, true); s.basket.p = [1.2, 0, 1.5]; s.cam = lp({pos: [0.9, 1.95, 9.0], look: [0.6, 2.35, -6], fov: 44}, {pos: [1.1, 1.85, 7.9], look: [0.9, 2.2, -6], fov: 44}, k); return {s, line: ['Not a cloud<br>in the sky.', T - 0.6, 4.75 - T, 92, '#0e2a30', 760]};
  }
  if (T < 8.4) { // the phone knows
    const q = T - 4.8, s = storyAt(47.4, T); s.front = -1500; s.puffs = 0; s.gloom = 0; s.cotClear = 0; s.phoneLit = 1; s.buzz = q < 0.55 ? 1 : 0; s.d.vis = false; s.wind = 0.42; s.hang = s.hang.map(() => 1); s.basket.p = [1.2, 0, 1.5];
    s.cam = lp({pos: [4.75, 1.25, 1.55], look: [3.98, 0.52, 0.2], fov: 34}, {pos: [4.65, 1.4, 1.8], look: [3.85, 0.5, 0.15], fov: 36}, out(q / 3.6)); return {s, blur: ease((q - 0.6) / 0.4), ph: {min: 46.9, k: back((q - 0.6) / 0.5)}, line: ['Rain in<br>47 minutes?', q - 1.2, 3.6 - q, 340, '#fff']};
  }
  if (T < 10.8) { // she checks the sky, then trusts the phone
    const q = T - 8.4, s = storyAt(52, T); s.front = -1500; s.puffs = 0; s.gloom = 0; s.wind = 0.42; s.cotClear = 0; const up = ease(q / 0.35) * (1 - ease((q - 1.05) / 0.25)), sh = ease((q - 1.2) / 0.2) * (1 - ease((q - 1.75) / 0.25));
    s.d = {p: [1.9, 0, 1.5], yaw: 0.12, head: [mix(0.05, -0.5, up), 0.16 * Math.sin(q * 6) * up, sh * 0.14], brows: up + sh, L: mix3([0.3, 0.74, 0.1], [0.5, 1.0, 0.28], sh), R: mix3([-0.3, 0.74, 0.1], [-0.5, 1.0, 0.28], sh), blink: q > 1.12 && q < 1.22, hipY: 0.82 + breathe(T) - sh * 0.015};
    if (q > 1.95) { const e = ease((q - 1.95) / 0.45); s.d.yaw = mix(0.12, -2.2, e); } s.u = uIdle(T, true); s.basket.vis = false;
    s.cam = {pos: [2.0 - q * 0.05, 1.0, 4.3 - q * 0.1], look: [1.75, 1.45, -2], fov: 40}; return {s};
  }
  if (T < 20.4) { // fifty minutes in ten seconds
    const min = key(T, K), s = storyAt(min, T); s.u = uIdle(T, T < 16.4); { const e = ease((T - 10.8) / 3.9); s.puffs = 0; if (e < 1) { s.front = mix(-400, -4.2 - min * 4.1, e); s.gloom = mix(0, clamp(1 - (min - 1) / 42), e); } } const f = 0.5 + 0.5 * Math.sin(T); let cam;
    if (T < 14.7) cam = lp({pos: [4.9, 2.0, -0.7], look: [-2.6, 1.7, -3.4], fov: 47}, {pos: [4.4, 1.95, -0.75], look: [-2.6, 1.75, -3.9], fov: 47}, (T - 10.8) / 3.9);
    else if (T < 17.1) { cam = lp({pos: [-4.4, 2.15, 3.3], look: [6.2, 0.75, -9], fov: 42}, {pos: [-3.9, 2.05, 2.9], look: [6.2, 0.75, -9], fov: 42}, (T - 14.7) / 2.4); s.u = {...uIdle(T, false), yaw: -0.7, L: [0.24, 1.05, 0.2], R: [-0.24, 1.05, 0.2]}; }
    else if (T < 19.5) cam = lp({pos: [1.9, 0.8, 3.7], look: [-2.3, 1.95, -1.4], fov: 46}, {pos: [1.5, 0.75, 3.2], look: [-2.5, 1.95, -1.4], fov: 46}, (T - 17.1) / 2.4);
    else cam = lp({pos: [4.75, 1.75, 2.1], look: [3.45, 0.5, 0], fov: 40}, {pos: [4.7, 1.6, 1.8], look: [3.5, 0.5, 0], fov: 38}, (T - 19.5) / 0.9);
    if (T >= 19.5) s.d.vis = false; s.cam = cam; return {s, chip: Math.min(47, min)};
  }
  if (T < 22.8) { // the roof next door does not know
    const q = T - 20.4, min = mix(6.2, 1.55, clamp(q / 1.5)), hit = ease((q - 1.18) / 0.25), s = storyAt(4, T); s.min = min; s.front = -4.2 - min * 4.1; s.gloom = 0.93; s.rain = 0; s.d.vis = false; s.wind = 1.1;
    const j = Math.sin(T * 13) * 0.05 * hit; s.u = {p: [12.2, -1.7, -13.6], yaw: 0.1, vis: true, L: mix3([0.34, 0.9, 0.05], [0.46, 1.72 + j, 0.12], hit), R: mix3([-0.34, 0.9, 0.05], [-0.46, 1.72 - j, 0.12], hit), mouth: hit, brows: hit, head: [mix(0.05, -0.35, hit), 0, 0]};
    s.cam = lp({pos: [12.9, 1.75, -8.2], look: [11.7, -0.45, -15.8], fov: 40}, {pos: [12.8, 1.35, -9.3], look: [11.8, -0.5, -15.8], fov: 40}, ease(q / 2.4)); return {s};
  }
  if (T < 25.2) { // one red sock
    const q = T - 22.8, min = q < 1.2 ? 2.9 : 2.3, s = storyAt(min, T), r = ease((q - 0.55) / 0.5), pull = clamp((q - 1.2) / 0.5); s.front = -4.2 - 1.6 * 4.1; s.gloom = 0.96; s.hang = s.hang.map((h, i) => (i === 4 ? 1 - 0.9 * pull : 0)); s.cotClear = 1; s.wind = 1.3;
    s.d = {p: [mix(2.6, 1.32, r), 0, mix(0.7, 0.2, r)], yaw: mix(-2.0, -Math.PI - 0.1, r), walk: q < 1.05 ? q * 1.8 : null, L: mix3([0.3, 0.8, 0.2], [0.3, 1.56, 0.46], ease((q - 0.75) / 0.4)), R: mix3([-0.3, 0.76, 0.1], [-0.2, 1.12, 0.34], ease((q - 0.75) / 0.4)), head: [-0.15, 0, 0], brows: 0.6}; if (q > 1.35) { const e = ease((q - 1.35) / 0.4); s.d.L = mix3(s.d.L, [0.12, 1.0, 0.36], e); s.d.R = mix3(s.d.R, [-0.12, 1.0, 0.36], e); s.d.head = [-0.05, 0, 0]; }
    s.basket = {p: [1.32, 0.72, -0.2], vis: false}; s.cam = lp({pos: [-0.75, 1.5, -1.72], look: [1.05, 1.52, 0.1], fov: 40}, {pos: [-0.62, 1.5, -1.62], look: [1.08, 1.5, 0.1], fov: 37}, ease(q / 2.4)); return {s, chip: Math.min(2, min)};
  }
  if (T < 27.6) { // it follows her to the door
    const q = T - 25.2, min = key(T, [[25.2, 2.15], [26.4, 0.72], [26.7, 0], [27.6, -0.9]]), s = storyAt(min, T); s.cup = null; if (min < 0.9) { s.d.L = [0.3, 0.76, 0.1]; s.d.R = [-0.3, 0.76, 0.1]; s.d.yaw = 0.42; s.d.head = [-0.12, 0.1, 0]; } s.gloom = 0.97; s.rain = clamp((T - 26.65) / 0.35); s.hang = s.hang.map(() => 0);
    s.cam = lp({pos: [-0.6, 1.8, 5.2], look: [-1.6, 1.5, -2.6], fov: 42}, {pos: [-0.9, 1.7, 4.4], look: [-2.1, 1.45, -2.6], fov: 42}, ease(q / 2.4)); return {s};
  }
  if (T < 32.4) { // chai
    const q = T - 27.6, s = storyAt(-1, T), sip = ease((q - 1.0) / 0.5) * (1 - ease((q - 2.2) / 0.5)), w = 0.42, c = Math.cos(w), n = Math.sin(w), p = s.d.p, h = mix3([0.1, 1.12, 0.36], [0.03, 1.36, 0.3], sip);
    s.gloom = 0.97; s.d.L = h; s.d.yaw = w; s.d.head = [mix(0.02, -0.12, sip), mix(0.35, 0.05, sip), 0]; s.d.blink = sip > 0.6 || (q > 3.4 && q < 3.52); s.d.hipY = 0.82 + breathe(T); s.cup = [p[0] + h[0] * c + (h[2] + 0.05) * n, h[1] + 0.02, p[2] - h[0] * n + (h[2] + 0.05) * c];
    s.cam = lp({pos: [-1.35, 1.5, 1.75], look: [-2.15, 1.42, -1.7], fov: 42}, {pos: [-1.25, 1.52, 1.95], look: [-2.05, 1.44, -1.7], fov: 42}, q / 4.8); return {s, line: ['Know the minute rain<br>reaches your roof.', q - 0.6, 4.75 - q, 50, '#fff', 900]};
  }
  const q = T - 32.4, s = storyAt(-3, T), k = out(q / 1.6); s.gloom = 0.97; s.cup = null; s.d.head = [0.02, 0.3, 0]; s.cam = lp({pos: [0.2, 1.7, 5.4], look: [-0.6, 2.2, -5], fov: 44}, {pos: [0.6, 2.4, 9.4], look: [0.3, 5.0, -6], fov: 44}, k); return {s, end: q, ph: {min: -1, k: back((q - 0.9) / 0.5)}};
}
export async function boot() {
  const st = document.createElement('style'); st.textContent = PHONE_CSS + '.ph{--w:452px!important}.ph.wet .n{padding:calc(var(--w)*.012) 0!important}'; document.head.append(st); const A = makeTerrace($('c'), {preserve: true, shadow: 2048, rainCount: 5200}), w = +(new URLSearchParams(location.search).get('w') ?? 1600); A.size(w, Math.round(w * 9 / 16)); await Promise.all(['100px "Yatra One"', '600 40px Mukta', '700 40px Mukta', '40px Mukta'].map((f) => document.fonts.load(f)));
  const show = (e, k, y = 0) => { e.style.opacity = k <= 0.001 ? 0 : 1; e.style.transform = `translateY(${y.toFixed(2)}px)`; e.style.visibility = k <= 0.001 ? 'hidden' : 'visible'; };
  window.frame = (n) => {
    const T = n / FPS, r = shotAt(T); r.s.t = T + 20; A.draw(r.s); $('c').style.filter = r.blur ? `blur(${(r.blur * 16).toFixed(1)}px) saturate(${1 - r.blur * 0.15}) brightness(${1 - r.blur * 0.32})` : ''; $('c').style.transform = r.blur ? 'scale(1.05)' : '';
    const L = $('line'); if (r.line && r.line[1] > 0) { const [h, a, b, top, c, left] = r.line, k = out(a / 0.4); L.innerHTML = h; L.style.top = top + 'px'; L.style.left = (left ?? 110) + 'px'; L.style.color = c ?? '#0e2a30'; L.style.fontSize = top === 50 ? '92px' : '104px'; L.style.clipPath = `inset(-20% -5% ${(100 - 120 * k).toFixed(1)}% -5%)`; show(L, 1, (1 - k) * 46); } else show(L, 0);
    if (r.chip !== undefined) { const m = Math.max(0, Math.ceil(r.chip - 0.001)); $('chip').children[0].innerHTML = `${m}<small>min</small>`; $('chip').children[1].textContent = 'until the first drop'; show($('chip'), 1); } else show($('chip'), 0);
    if (r.ph && r.ph.k > 0) { $('ph').innerHTML = phoneHTML(r.ph.min); show($('ph'), 1, (1 - r.ph.k) * 1100); } else show($('ph'), 0);
    if (r.end !== undefined) { const k = out((r.end - 0.3) / 0.45), k2 = out((r.end - 0.75) / 0.4), [a, b] = $('end').children; show($('end'), k > 0 ? 1 : 0); a.style.transform = `translateY(${(1 - k) * 90}px)`; a.style.clipPath = `inset(-10% -5% ${(100 - 125 * k).toFixed(1)}% -5%)`; b.style.transform = `translateY(${(1 - k2) * 40}px)`; b.style.clipPath = `inset(-10% -5% ${(100 - 125 * k2).toFixed(1)}% -5%)`; } else show($('end'), 0);
  }; window.LEN = LEN; window.ready = 1;
}
