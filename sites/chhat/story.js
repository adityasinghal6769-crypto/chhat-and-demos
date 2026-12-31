// What happens on the roof in the hour before rain, as a pure function of the minutes left. Scrub it forwards or backwards.
import {clamp, mix, mix3, ease, out, CLOTH, LINES} from './terrace.js';
/** The order Dadi brings things in, and when Chhat tells her to. */
export const PLAN = [{id: 'sheet', at: 47}, {id: 'dupatta', at: 42}, {id: 'gamcha', at: 37}, {id: 'kurta', at: 30}, {id: 'towel', at: 26}, {id: 'shirt', at: 22}, {id: 'sari', at: 17}, {id: 'papad', at: 11}, {id: 'sock', at: 2.4}];
const A = Math.PI, door = [-3.15, 0, -1.5], spot = (id) => { const c = CLOTH.find((q) => q.id === id), L = LINES[c.line]; return [c.x + 0.05, 0, L.z + 0.52]; };
// [minute she arrives, minute she leaves, place, facing]
const ST = [[60, 53, [2.2, 0, 1.5], -0.5], ...PLAN.filter((p) => p.id !== 'papad' && p.id !== 'sock').map((p) => [p.at + 1.4, p.at - 0.6, spot(p.id), A]), [12.4, 7.4, [3.15, 0, 1.15], A], [6.4, 6.0, [1.9, 0, 1.45], A], [3.7, 3.3, door, 0.3], [2.6, 2.1, spot('sock'), A], [0.9, -99, door, 0.42]];
const PATH = (() => { let L = 0; const o = [0]; for (let i = 1; i < ST.length; i++) { const a = ST[i - 1][2], b = ST[i][2]; L += Math.hypot(b[0] - a[0], b[2] - a[2]); o.push(L); } return o; })();
const lerpA = (a, b, k) => { let d = ((b - a + A) % (2 * A) + 2 * A) % (2 * A) - A; return a + d * k; };
export function walkAt(min) {
  for (let i = 0; i < ST.length; i++) { const [a, l, p, y] = ST[i]; if (min <= a && min >= l) return {p, yaw: y, walk: null, i};
    const n = ST[i + 1]; if (n && min < l && min > n[0]) { const k = (l - min) / (l - n[0]), q = k * k * (3 - 2 * k), dir = Math.atan2(n[2][0] - p[0], n[2][2] - p[2]); return {p: mix3(p, n[2], q), yaw: k < 0.5 ? lerpA(y, dir, ease(k / 0.22)) : lerpA(dir, n[3], ease((k - 0.78) / 0.22)), walk: (PATH[i] + (PATH[i + 1] - PATH[i]) * q) * 0.95, i, k}; } }
  return {p: ST[0][2], yaw: ST[0][3], walk: null, i: 0};
}
export const hangAt = (min) => CLOTH.map((c) => clamp((min - PLAN.find((p) => p.id === c.id).at + 0.6) / 1.2));
export const REST = {L: [0.3, 0.74, 0.1], R: [-0.3, 0.74, 0.1]};
export function storyAt(min, t = 0) {
  const w = walkAt(min), hang = hangAt(min), done = PLAN.filter((p) => p.id !== 'papad' && min < p.at - 0.6).length, home = min < 0.9, carry = min < 6.0 && min > 3.5, d = {p: w.p, yaw: w.yaw, walk: w.walk, ...REST, blink: (t % 3.7) < 0.12};
  const sw = w.walk === null ? 0 : Math.sin(w.walk * 6.2832); d.L = [0.3, 0.76, 0.1 + sw * 0.16]; d.R = [-0.3, 0.76, 0.1 - sw * 0.16];
  const cur = PLAN.find((p) => p.id !== 'papad' && min < p.at + 1.4 && min > p.at - 0.6); if (cur && w.walk === null) { const k = ease((cur.at + 1.4 - min) / 0.6) * (1 - ease((cur.at - 0.2 - min) / 0.4)), h = 1.62; d.L = mix3(d.L, [0.24, h, 0.4], k); d.R = mix3(d.R, [-0.24, h, 0.4], k); d.head = [-0.25 * k, 0, 0]; d.lean = 0.05 * k; }
  if (min < 12.4 && min > 7.4) { d.lean = 0.42; const s = Math.sin(min * 9); d.L = [0.2 + s * 0.08, 0.78, 0.56]; d.R = [-0.2 + s * 0.08, 0.78, 0.56]; d.head = [0.25, 0, 0]; }
  let bp = [1.9, 0, 0.75]; if (carry || (min <= 6.4 && min > 6)) { const k = ease((6.4 - min) / 0.4); d.L = mix3(d.L, [0.3, 0.86, 0.34], k); d.R = mix3(d.R, [-0.3, 0.86, 0.34], k); const f = [w.p[0] + Math.sin(w.yaw) * 0.42, 0.68, w.p[2] + Math.cos(w.yaw) * 0.42]; bp = mix3(bp, f, k); } if (min <= 3.5) bp = [-3.75, 0, -1.45];
  let cup = null; if (home) { const k = ease((0.9 - min) / 0.5), sip = 0.06 * Math.sin(t * 0.8); d.L = mix3(d.L, [0.1, 1.12 + sip, 0.34], k); d.head = [0.02, 0.18, 0]; const c = Math.cos(w.yaw), s = Math.sin(w.yaw), h = [0.1, 1.14 + sip, 0.39]; if (k > 0.3) cup = [w.p[0] + h[0] * c + h[2] * s, h[1], w.p[2] - h[0] * s + h[2] * c]; }
  return {t, min, d, hang, papadIn: clamp((11 - min) / 3.4), basket: {p: bp, fill: clamp(done / 7 + 0.05)}, cup, rain: clamp(-min / 0.5 + 0.02 * (min < 0.2)), wind: mix(0.45, 1.15, clamp((26 - min) / 20)) * (min < 0 ? 0.7 : 1), glow: home ? 5 : 0, phoneLit: PLAN.some((p) => min < p.at + 3 && min > p.at - 0.2) ? 1 : 0.15, cotClear: min < 6.4 ? 1 : 0, u: {vis: false}};
}
