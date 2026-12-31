import {makeTerrace, clamp, mix, ease} from './terrace.js';
import {storyAt} from './story.js';
import {phoneHTML, PHONE_CSS} from './phone.js';
const $ = (id) => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)');
document.head.append(Object.assign(document.createElement('style'), {textContent: PHONE_CSS}));

/* ---------- the roof and its slider ---------- */
const S = $('min'), hero = $('top'), stage = hero.querySelector('.stage'), SPAN = 620, toMin = (v) => 60 - v / 10;
$('marks').innerHTML = [[60, '60 min'], [45, '45'], [30, '30'], [15, '15'], [0, 'Rain']].map(([m, t]) => `<span style="left:${((60 - m) * 10 / SPAN) * 100}%">${t}</span>`).join('');
let goal = +S.value, shown = goal, playing = false, terrace = null, seen = true, last = 0, clock = 0, lastPhone = '';
function words(min) { const m = Math.max(0, Math.ceil(min)); return min <= 0.05 ? 'It is raining' : m === 1 ? '1 minute to rain' : `${m} minutes to rain`; }
function ui(v) {
  const min = toMin(v), key = min <= 0.05 ? 'wet' : (Math.ceil(min * 2) / 2).toFixed(1); S.style.setProperty('--v', `${(v / SPAN) * 100}%`); $('said').textContent = words(min); S.setAttribute('aria-valuetext', words(min));
  if (key !== lastPhone) { lastPhone = key; $('phone').innerHTML = phoneHTML(min); $('phone').classList.toggle('wetp', min <= 0.05); } hero.classList.toggle('dark', min < 36);
}
function shot() { // the framing leaves sky for the headline and floor for the phone
  const w = stage.clientWidth, h = stage.clientHeight, a = w / h; if (a > 1.25) return {pos: [2.0, 2.7, 10.2], look: [1.7, 4.35, -6], fov: 44}; if (a > 0.8) return {pos: [0, 2.8, 11.4], look: [0, 5.0, -6], fov: 52}; return {pos: [-0.2, 3.0, 13.4], look: [-0.2, 5.4, -6], fov: 56};
}
function paint() { if (!terrace) return; terrace.size(stage.clientWidth, stage.clientHeight); terrace.draw({...storyAt(toMin(shown), clock), cam: shot()}); }
function loop(now) {
  requestAnimationFrame(loop); if (!seen || document.hidden) { last = now; return; } if (now - last < 30) return; const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (playing) { goal = Math.min(SPAN, goal + dt * 24); S.value = goal; if (goal >= SPAN) setPlay(false); }
  const before = shown; shown += (goal - shown) * (1 - Math.exp(-dt * 9)); if (Math.abs(goal - shown) < 0.05) shown = goal; if (!still.matches) clock += dt; if (before !== shown) ui(shown); if (!still.matches || before !== shown) paint();
}
const play = $('play'); function setPlay(on) { playing = on; play.textContent = on ? 'Pause' : 'Play the hour'; }
play.onclick = () => { if (!playing && goal >= SPAN) { goal = shown = 0; S.value = 0; } setPlay(!playing); };
S.oninput = () => { setPlay(false); goal = +S.value; if (!terrace) { shown = goal; ui(shown); } };
ui(shown);
try {
  const phoneSize = Math.min(innerWidth, innerHeight) < 600; terrace = makeTerrace($('roof'), {shadow: phoneSize ? 1024 : 2048, dpr: Math.min(devicePixelRatio || 1, phoneSize ? 1.5 : 1.6), rainCount: phoneSize ? 1300 : 2600}); paint(); hero.classList.add('live');
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(hero); addEventListener('resize', paint); requestAnimationFrame(loop);
} catch { terrace = null; play.hidden = true; }

/* ---------- the map: roofs from above ---------- */
const C = $('city'), X = C.getContext('2d'), GX = 14, GY = 10, tones = ['#e9b9a2', '#f0c66b', '#9cc9be', '#a9c7de', '#ede3cf', '#d98c86', '#c9d3a6'], hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const roofs = Array.from({length: GX * GY}, (_, i) => { const x = i % GX, y = (i / GX) | 0; return {x, y, tone: tones[(hash(i, 3) * 7) | 0], w: 0.72 + hash(i, 1) * 0.16, h: 0.7 + hash(i, 2) * 0.18, tank: hash(i, 5), line: hash(i, 6)}; });
const reach = (x, y) => 6 + (x * 0.5 + (GY - 1 - y) * 0.16) * 6.1 + Math.sin(y * 0.9 + 1) * 5 + Math.sin(y * 2.3 + x * 0.6) * 2.6; // minutes until the edge gets here
let pick = 5 * GX + 8, storm = 0, target = 0, cs = 0;
function mapSize() { const w = C.clientWidth, d = Math.min(2, devicePixelRatio || 1); C.width = w * d; C.height = C.clientHeight * d; cs = C.width / (GX + 0.4); drawMap(); }
function drawMap() {
  const W = C.width, H = C.height, cy = H / (GY + 0.4); X.fillStyle = '#c9b895'; X.fillRect(0, 0, W, H);
  for (const r of roofs) { const px = (r.x + 0.2 + (1 - r.w) / 2) * cs, py = (r.y + 0.2 + (1 - r.h) / 2) * cy, w = r.w * cs, h = r.h * cy; X.fillStyle = 'rgba(40,30,20,.28)'; X.fillRect(px + cs * 0.06, py + cy * 0.08, w, h); X.fillStyle = r.tone; X.fillRect(px, py, w, h); X.strokeStyle = 'rgba(255,255,255,.7)'; X.lineWidth = cs * 0.035; X.strokeRect(px, py, w, h);
    if (r.tank > 0.35) { X.fillStyle = '#20262b'; X.beginPath(); X.arc(px + w * 0.24, py + h * 0.28, cs * 0.1, 0, 7); X.fill(); }
    if (r.line > 0.4 && reach(r.x, r.y) - storm > 0) for (let k = 0; k < 4; k++) { X.fillStyle = ['#d81e5b', '#ffffff', '#2b59a8', '#f7b733'][(k + ((r.line * 9) | 0)) % 4]; X.fillRect(px + w * (0.2 + k * 0.17), py + h * 0.62, w * 0.13, h * 0.1); } }
  const edge = (y) => { let lo = -4, hi = GX + 4; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (reach(m, y) > storm) hi = m; else lo = m; } return lo; };
  for (const [off, a] of [[0, 0.5], [-0.7, 0.35], [-1.6, 0.4]]) { X.fillStyle = `rgba(28,58,70,${a})`; X.beginPath(); X.moveTo(-9, -9); for (let i = 0; i <= 60; i++) { const y = (i / 60) * (GY + 0.4) - 0.2; X.lineTo((edge(y) + 0.5 + off + Math.sin(i * 1.7 + off * 9) * 0.13) * cs, (y + 0.2) * cy); } X.lineTo(-9, H + 9); X.fill(); }
  const p = roofs[pick], px = (p.x + 0.2) * cs, py = (p.y + 0.2) * cy; X.lineWidth = cs * 0.11; X.strokeStyle = '#0e2a30'; X.strokeRect(px + 1, py + 1, cs - 2, cy - 2); X.lineWidth = cs * 0.055; X.strokeStyle = '#f7b733'; X.strokeRect(px + 1, py + 1, cs - 2, cy - 2);
}
function tell() { const p = roofs[pick], m = Math.round(reach(p.x, p.y) - storm), near = roofs.filter((r) => Math.abs(r.x - p.x) <= 2 && Math.abs(r.y - p.y) <= 2).map((r) => Math.round(reach(r.x, r.y) - storm)), gap = Math.max(...near) - Math.min(...near); $('res').innerHTML = m <= 0 ? 'Raining on this roof<small>The alert went out before the first drop.</small>' : `Rain here in ${m} minute${m === 1 ? '' : 's'}<small>The roofs around it differ by up to ${gap} minutes.</small>`; }
const choose = (i) => { pick = i; drawMap(); tell(); };
C.onclick = (e) => { const b = C.getBoundingClientRect(), x = clamp(((e.clientX - b.left) / b.width) * (GX + 0.4) - 0.2, 0, GX - 0.01) | 0, y = clamp(((e.clientY - b.top) / b.height) * (GY + 0.4) - 0.2, 0, GY - 0.01) | 0; choose(y * GX + x); };
C.onkeydown = (e) => { const d = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key]; if (!d) return; e.preventDefault(); const p = roofs[pick]; choose(clamp(p.y + d[1], 0, GY - 1) * GX + clamp(p.x + d[0], 0, GX - 1)); };
let mapRun = 0; $('come').onclick = () => { const p = roofs[pick], all = reach(p.x, p.y); cancelAnimationFrame(mapRun); if (storm > 0.5) { storm = 0; $('come').textContent = 'Let the rain come'; drawMap(); tell(); return; } const end = all + 1; if (still.matches) { storm = end; drawMap(); tell(); $('come').textContent = 'Clear the sky'; return; } let t0 = performance.now(); const go = (n) => { const k = clamp((n - t0) / 3600); storm = end * k; drawMap(); tell(); if (k < 1) mapRun = requestAnimationFrame(go); }; mapRun = requestAnimationFrame(go); $('come').textContent = 'Clear the sky'; };
new ResizeObserver(mapSize).observe(C); tell();

/* ---------- what is drying ---------- */
const THINGS = [{n: 'Papad', m: 4, c: '#f3d58c', k: '#0e2a30', on: 1}, {n: 'Pickle jars', m: 3, c: '#c2551f', on: 0}, {n: 'Mattress', m: 6, c: '#2b59a8', on: 1}, {n: 'Red chillies', m: 4, c: '#c1272d', on: 0}, {n: 'Bedsheets', m: 3, c: '#bfe0da', k: '#0e2a30', on: 1}, {n: 'Clothes', m: 5, c: '#c81850', on: 1}, {n: 'Books', m: 3, c: '#7a3e22', on: 0}], store = (v) => { try { if (v) localStorage.setItem('chhat', v); else return localStorage.getItem('chhat'); } catch { return null; } };
try { const s = JSON.parse(store()); if (s) { THINGS.forEach((t, i) => (t.on = s.on[i] ? 1 : 0)); THINGS.who = s.who; } } catch {}
let who = THINGS.who || 1;
$('items').innerHTML = THINGS.map((t, i) => `<label><input type="checkbox" id="it${i}" ${t.on ? 'checked' : ''}>${t.n}</label>`).join(''); $('who').innerHTML = ['Just me', 'Two of us', 'Three or more'].map((t, i) => `<label><input type="radio" name="who" id="w${i}" ${who === i + 1 ? 'checked' : ''}>${t}</label>`).join('');
function plan() { const on = THINGS.filter((t) => t.on), time = (t) => Math.max(1, Math.round((t.m / who) * 2) / 2), sum = Math.ceil(on.reduce((a, t) => a + time(t), 0)), ring = sum + 3; $('lead').textContent = on.length ? `Your phone will ring ${ring} minutes before the first drop. ${on.length === 1 ? on[0].n : on[0].n + ' first'}, and three minutes to spare.` : 'Nothing is drying, so your phone stays quiet.';
  $('run').innerHTML = on.length ? on.map((t) => `<li style="--m:${time(t)};--c:${t.c};--k:${t.k || '#fff'}">${t.n}<small>${time(t)} min</small></li>`).join('') + '<li style="--m:3;--c:#dcecea;--k:#0e2a30">Spare<small>3 min</small></li>' : '<li style="--m:1;--c:#dcecea;--k:#0e2a30">Roof is clear</li>'; store(JSON.stringify({on: THINGS.map((t) => t.on), who})); }
$('list').onchange = (e) => { const id = e.target.id; if (id.startsWith('it')) THINGS[+id.slice(2)].on = e.target.checked ? 1 : 0; else who = +id.slice(1) + 1; plan(); }; plan();

/* ---------- sounds, made in the browser when tapped ---------- */
let ac = null; const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
const tone = (t, f, d, v, type = 'sine', bend) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (bend) o.frequency.exponentialRampToValueAtTime(bend, t + d * 0.8); env(g, t, 0.012, v, d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.1); };
const noise = (t, d, v, f, q) => { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.25); g.gain.setValueAtTime(v, t + d * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + d); s.connect(l).connect(g).connect(ac.destination); s.start(t); };
const PADS = [
  {n: 'Cooker whistle', d: 'Three whistles, like lunch is ready.', len: 2.6, svg: '<path d="M12 40h60v24a10 10 0 0 1-10 10H22a10 10 0 0 1-10-10z" fill="#d5dcdc"/><path d="M8 32h68v9H8z" fill="#f7b733"/><path d="M37 20h10v12H37z" fill="#c81850"/><path d="M42 14V4M32 14l-6-7M52 14l6-7" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M76 48h10" stroke="#c81850" stroke-width="8" stroke-linecap="round"/>', go: (t) => [0, 0.85, 1.7].forEach((d) => { noise(t + d, 0.62, 0.5, 2900, 7); tone(t + d, 1900, 0.6, 0.05, 'triangle', 2350); })},
  {n: 'Temple bell', d: 'One strike and a long ring.', len: 3, svg: '<path d="M42 10c17 0 20 16 21 32 1 11 7 15 7 20H14c0-5 6-9 7-20 1-16 4-32 21-32z" fill="#f7b733"/><circle cx="42" cy="70" r="7" fill="#c81850"/><path d="M42 10V2" stroke="#fff" stroke-width="5" stroke-linecap="round"/>', go: (t) => [[523, 0.2, 3], [1047, 0.12, 2.2], [1240, 0.1, 1.7], [1571, 0.08, 1.3], [2093, 0.05, 0.9]].forEach(([f, v, d]) => tone(t, f, d, v))},
  {n: 'Steel plate', d: 'Someone banging a thali. Hard to sleep through.', len: 1.7, svg: '<ellipse cx="38" cy="46" rx="34" ry="30" fill="#d5dcdc"/><ellipse cx="38" cy="46" rx="24" ry="21" fill="#aebcbd"/><path d="M52 30L80 4" stroke="#f7b733" stroke-width="7" stroke-linecap="round"/><ellipse cx="50" cy="32" rx="10" ry="7" transform="rotate(-43 50 32)" fill="#f7b733"/>', go: (t) => [0, 0.28, 0.56, 0.98, 1.26].forEach((d) => { [830, 1370, 2210, 3180, 4400].forEach((f, i) => tone(t + d, f, 0.45 - i * 0.05, 0.1 - i * 0.014, 'triangle')); noise(t + d, 0.06, 0.4, 3600, 1); })},
  {n: 'Koel', d: 'The gentle one, for early mornings.', len: 2.7, svg: '<path d="M16 50c0-20 13-34 30-34 14 0 22 9 22 21 0 18-14 31-34 31H8c5-3 8-9 8-18z" fill="#1f6f8b"/><circle cx="54" cy="32" r="5" fill="#f7b733"/><path d="M66 32l14 5-13 6z" fill="#f7b733"/><path d="M34 68v12M44 66v14" stroke="#c81850" stroke-width="5" stroke-linecap="round"/>', go: (t) => [0, 0.9, 1.8].forEach((d, i) => { tone(t + d, 720 + i * 60, 0.2, 0.16, 'sine', 860 + i * 60); tone(t + d + 0.24, 980 + i * 70, 0.5, 0.2, 'sine', 1420 + i * 90); })}];
$('pads').innerHTML = PADS.map((p, i) => `<button type="button" data-i="${i}"><svg viewBox="0 0 88 84" aria-hidden="true">${p.svg}</svg><span><strong>${p.n}</strong><span>${p.d}</span></span></button>`).join('');
$('pads').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const p = PADS[+b.dataset.i]; p.go(ac.currentTime + 0.03); b.classList.add('on'); clearTimeout(b.t); b.t = setTimeout(() => b.classList.remove('on'), p.len * 1000); };

/* ---------- the form ---------- */
$('f').onsubmit = (e) => { e.preventDefault(); const a = $('area'), m = $('mail'), ea = a.value.trim() ? '' : 'Write your area or colony.', em = /^\S+@\S+\.\S+$/.test(m.value.trim()) ? '' : 'Write an email like name@site.com.'; $('e1').textContent = ea; $('e2').textContent = em; a.setAttribute('aria-invalid', !!ea); m.setAttribute('aria-invalid', !!em); if (ea || em) return (ea ? a : m).focus(); $('ok').textContent = `This is a demo, so nothing was sent. In the real app, ${a.value.trim()} would now be on the list.`; };
