// The Chhat app screen. One function draws it for the website and for the film.
import {PLAN} from './story.js';
export const NAMES = {sheet: 'Bedsheet', dupatta: 'Dupatta', gamcha: 'Gamcha', kurta: 'Blue kurta', towel: 'Towel', shirt: 'School shirt', sari: 'Pink sari', papad: 'Papad', sock: 'One red sock'};
export const PHONE_CSS = `
.ph{--w:270px;width:var(--w);aspect-ratio:9/18.6;border-radius:calc(var(--w)*.14);background:#0c1a1d;padding:calc(var(--w)*.032);font-family:Mukta,sans-serif;box-shadow:0 calc(var(--w)*.1) calc(var(--w)*.2) calc(var(--w)*-.06) rgba(6,24,28,.55)}
.ph *{box-sizing:border-box}.ph .sc{height:100%;border-radius:calc(var(--w)*.11);overflow:hidden;background:#fff;color:#0e2a30;display:flex;flex-direction:column;font-size:calc(var(--w)*.056);line-height:1.3}
.ph .top{background:var(--sky,#1b6f6b);color:#fff;padding:calc(var(--w)*.09) calc(var(--w)*.075) calc(var(--w)*.07);position:relative;flex:none}
.ph.now .top{background:#f7b733;color:#0e2a30}.ph.wet .top{background:#24434d}
.ph .pl{font-weight:600}.ph .n{font-family:"Yatra One",serif;font-size:calc(var(--w)*.36);line-height:.98;margin-top:calc(var(--w)*.03);font-variant-numeric:tabular-nums;white-space:nowrap}.ph .n small{font-size:.36em;margin-left:.16em}.ph.wet .n{font-size:calc(var(--w)*.2);padding:calc(var(--w)*.075) 0;white-space:normal;line-height:1.05}
.ph .gauge{height:calc(var(--w)*.026);background:rgba(255,255,255,.3);border-radius:9px;margin-top:calc(var(--w)*.05);overflow:hidden}.ph.now .gauge{background:rgba(14,42,48,.2)}.ph .gauge i{display:block;height:100%;background:currentColor;border-radius:9px}
.ph .do{padding:calc(var(--w)*.05) calc(var(--w)*.075) calc(var(--w)*.02);font-weight:700;font-size:calc(var(--w)*.066);flex:none}
.ph ul{list-style:none;margin:0;padding:0 calc(var(--w)*.075);flex:1;overflow:hidden}.ph li{display:flex;align-items:center;gap:calc(var(--w)*.036);padding:calc(var(--w)*.0165) 0}.ph li b{margin-left:auto;font-weight:400;font-variant-numeric:tabular-nums;opacity:.72}
.ph li svg{width:calc(var(--w)*.075);height:calc(var(--w)*.075);flex:none}.ph li.done{opacity:.5}.ph li.cur{font-weight:700}.ph li.cur b{font-weight:700;opacity:1}`;
const tick = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#1b6f6b"/><path d="M5.6 10.4l3 3 5.8-6.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>', ring = (c) => `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="${c}" stroke="#0e2a30" stroke-opacity=".45" stroke-width="1.6"/></svg>`;
const gone = (p) => (p.id === 'papad' ? 7.6 : p.at - 0.6);
export function phoneHTML(min, place = 'Your roof') {
  const m = Math.max(0, Math.ceil(min - 0.001)), wet = min <= 0.05, cur = PLAN.find((p) => min < p.at + 3 && min > gone(p)), left = PLAN.filter((p) => min >= gone(p));
  const head = wet ? 'It is raining' : `${m}<small>min</small>`, todo = wet ? (left.length ? 'Still outside' : 'Everything is in') : cur ? `Bring in now: ${NAMES[cur.id].toLowerCase()}` : left.length ? `${left.length} thing${left.length > 1 ? 's' : ''} still out` : 'Everything is in';
  return `<div class="ph ${wet ? 'wet' : cur ? 'now' : ''}"><div class="sc"><div class="top"><div class="pl">${place}</div><div class="n">${head}</div><div>${wet ? '' : 'until the first drop'}</div><div class="gauge"><i style="width:${wet ? 100 : Math.max(3, 100 - (min / 60) * 100).toFixed(1)}%"></i></div></div><div class="do">${todo}</div><ul>${PLAN.map((p) => { const done = min < gone(p), c = p === cur; return `<li class="${done ? 'done' : c ? 'cur' : ''}">${done ? tick : ring(c ? '#f7b733' : 'transparent')}${NAMES[p.id]}<b>${done ? 'in' : c ? 'now' : Math.round(p.at + 2) + ' min'}</b></li>`; }).join('')}</ul></div></div>`;
}
