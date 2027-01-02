// Die Lernuhr: Zifferblatt als SVG, Zeiger zum Ziehen, Hilfen (Felder, Weg, Minutenring).
// Rot und kurz = Stunden-Schnecke, blau und lang = Minuten-Maus. Beide Zeiger sind wie bei einer echten Uhr verbunden.
import { mod, hourOf, minOf, timeParts, timeText, digits, digitalText } from './zeit.js';
import { schneckeTip, mausTip } from './uhr-art.js';
import { sound } from './ui.js';

const INK = '#2E2A47'; const RED = '#E5484D'; const BLUE = '#3478F6';
const C = 200;
const at = (deg, r) => { const a = (deg * Math.PI) / 180; return [C + r * Math.sin(a), C - r * Math.cos(a)]; };
const f1 = (n) => Math.round(n * 10) / 10;
const pt = (deg, r) => at(deg, r).map(f1).join(' ');
const wedge = (a, b, r, attrs) => (b - a >= 359.9 ? `<circle cx="${C}" cy="${C}" r="${r}" ${attrs}/>` : `<path d="M${C} ${C} L${pt(a, r)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${pt(b, r)}Z" ${attrs}/>`);
const arc = (a, b, r, attrs) => `<path d="M${pt(a, r)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${pt(b, r)}" fill="none" ${attrs}/>`;

const R_NUM = 120; const R_HOUR = 75; const R_MIN = 160;

// Hilfen, die sich mit der Zeit mitbewegen
function helpers(t, o) {
  const h = hourOf(t) % 12; const m = minOf(t); let s = '';
  if (o.zones) for (let i = 0; i < 12; i += 1) s += wedge(i * 30, i * 30 + 30, 100, `fill="${i % 2 ? '#FFEDED' : '#FFF8F2'}"`);
  if (o.zone) s += wedge(h * 30, h * 30 + 30, 100, 'fill="#FFC9C9"');
  if (o.pie && m > 0) s += wedge(0, m * 6, 146, `fill="${BLUE}" opacity=".16"`) + arc(0, m * 6, 146, `stroke="${BLUE}" stroke-width="6" stroke-linecap="round" opacity=".55"`);
  if (o.before && m > 0) s += wedge(m * 6, 360, 146, 'fill="#FF9F1C" opacity=".25"') + arc(m * 6, 360, 146, 'stroke="#FF9F1C" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 13"');
  if (o.way) s += arc(h * 30 + 3, h * 30 + 27, 102, `stroke="#FFC9C9" stroke-width="11" stroke-linecap="round"`) + (m > 4 ? arc(h * 30 + 3, h * 30 + 3 + (24 * m) / 60, 102, `stroke="${RED}" stroke-width="11" stroke-linecap="round"`) : '');
  return s;
}
function ticks(o) {
  let s = '';
  for (let i = 0; i < 60; i += 1) {
    const big = i % 5 === 0;
    if (o.ring && big) { const [x, y] = at(i * 6, 170); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="14" fill="#E3EDFF"/><text x="${f1(x)}" y="${f1(y + 6)}" class="uhr-m">${i}</text>`; continue; }
    const [x1, y1] = at(i * 6, 180); const [x2, y2] = at(i * 6, big ? 164 : 172);
    s += `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${big ? INK : '#B9B2CC'}" stroke-width="${big ? 5 : 2.5}" stroke-linecap="round"/>`;
  }
  return s;
}
// Zahlen liegen mit weissem Rand über den Zeigern, damit man sie immer lesen kann
function numbers(o) {
  let s = ''; const gone = o.missing || [];
  for (let i = 1; i <= 12; i += 1) {
    const [x, y] = at(i * 30, R_NUM);
    if (gone.includes(i)) s += `<g class="uhr-gap" data-n="${i}"><circle cx="${f1(x)}" cy="${f1(y)}" r="20" fill="#FAF7FF" stroke="#B49DF0" stroke-width="4" stroke-dasharray="7 6"/></g>`;
    else s += `<text x="${f1(x)}" y="${f1(y + 12)}" class="uhr-n ${o.mark === i ? 'mark' : ''} ${o.pop ? 'pop' : ''}" data-n="${i}" style="--i:${i}">${i}</text>`;
  }
  return s;
}
// Zeiger zeigen im Grundzustand nach oben und werden gedreht. Die Tierchen bleiben aufrecht.
function hand(kind, mini) {
  const hour = kind === 'h'; const len = hour ? R_HOUR : R_MIN; const col = hour ? RED : BLUE; const w = hour ? 15 : 9;
  const end = mini ? len : len - 14;
  return `<g class="uhr-hand uhr-${kind}"><line x1="${C}" y1="${C + 22}" x2="${C}" y2="${C - end}" stroke="${hour ? '#B9292E' : '#1F57C4'}" stroke-width="${w + 5}" stroke-linecap="round" opacity=".25" transform="translate(2 4)"/>
    <line x1="${C}" y1="${C + 22}" x2="${C}" y2="${C - end}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>
    ${mini ? '' : `<g class="uhr-tip" transform="translate(${C} ${C - len})"><circle class="uhr-glow" r="27" fill="${col}"/><g class="uhr-pet">${hour ? schneckeTip : mausTip}</g></g>`}</g>`;
}

let uid = 0;
/* Optionen: only 'h'|'m'|'x' (nur ein Zeiger, kein Zeiger), zones, zone, way, pie, before, ring, missing [n], mark n, pop, mini */
export function clockHtml(t, o = {}) {
  uid += 1;
  const label = o.label === undefined ? 'Uhr' : o.label;
  return `<svg class="uhr ${o.mini ? 'mini' : ''}" data-uhr="${uid}" viewBox="0 0 400 400" role="img" aria-label="${label}">
    <circle cx="200" cy="204" r="196" fill="#2E2A47" opacity=".12"/><circle cx="200" cy="200" r="196" fill="${o.rim || '#FFC531'}"/><circle cx="200" cy="200" r="185" fill="#fff"/>
    <g class="uhr-help">${helpers(t, o)}</g>${ticks(o)}
    ${o.only && o.only !== 'm' ? '' : rot(hand('m', o.mini), mod(t, 60) * 6)}<g class="uhr-face">${numbers(o)}</g>${o.only && o.only !== 'h' ? '' : rot(hand('h', o.mini), t / 2)}
    <circle cx="200" cy="200" r="14" fill="${INK}"/><circle cx="200" cy="200" r="5" fill="#fff"/></svg>`;
}
const petTurn = (deg) => { const d = mod(deg, 360); return `rotate(${f1(-d)}) scale(${d > 95 && d < 265 ? -1 : 1} 1)`; };
function rot(html, deg) {
  const d = f1(mod(deg, 360));
  return html.replace('class="uhr-hand', `transform="rotate(${d} ${C} ${C})" class="uhr-hand`).replace('class="uhr-pet"', `class="uhr-pet" transform="${petTurn(d)}"`);
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Lebendige Uhr in einem Element. day: 24-Stunden-Zeit weiterführen (Spieluhr)
export class Dial {
  constructor(el, t, opts = {}, { drag = false, snap = 5, day = false, onChange = null, onDrop = null } = {}) {
    Object.assign(this, { el, t, opts, drag, snap, onChange, onDrop });
    this.span = day ? 1440 : 720;
    this.render();
  }

  get value() { return mod(Math.round(this.t), this.span); }

  render() {
    this.el.innerHTML = clockHtml(this.t, this.opts);
    this.svg = this.el.querySelector('.uhr');
    this.h = this.svg.querySelector('.uhr-h'); this.m = this.svg.querySelector('.uhr-m.uhr-hand');
    this.svg.classList.toggle('draggable', this.drag);
    if (this.drag) this.bind();
  }

  setOpts(o) { this.opts = { ...this.opts, ...o }; this.render(); }

  show(t) {
    this.t = t;
    const put = (g, deg) => { if (!g) return; g.setAttribute('transform', `rotate(${f1(mod(deg, 360))} ${C} ${C})`); const p = g.querySelector('.uhr-pet'); if (p) p.setAttribute('transform', petTurn(deg)); };
    put(this.h, t / 2); put(this.m, mod(t, 60) * 6);
    const o = this.opts;
    if (o.zone || o.pie || o.way || o.before) this.svg.querySelector('.uhr-help').innerHTML = helpers(t, o);
    if (this.onChange) this.onChange(mod(t, this.span));
  }

  stop() { this.run = null; }

  linearTo(target, ms) { return this.animateTo(target, ms, true); }

  animateTo(target, ms = 1200, linear = false) {
    const from = this.t; const token = {}; this.run = token;
    if (still() || ms <= 0) { this.show(target); return Promise.resolve(); }
    return new Promise((done) => {
      const t0 = performance.now();
      const step = (now) => {
        if (this.run !== token || !this.el.isConnected) { done(); return; }
        const k = Math.min(1, Math.max(0, (now - t0) / ms)); const e = linear ? k : k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2;
        this.show(from + (target - from) * e);
        if (k < 1) requestAnimationFrame(step); else { this.run = null; done(); }
      };
      requestAnimationFrame(step);
    });
  }

  // Kürzester Weg auf dem Zifferblatt zur Zeit target
  turnTo(target, ms = 1200) { const d = mod(target - this.t + 360, 720) - 360; return this.animateTo(this.t + d, ms); }

  bind() {
    const svg = this.svg; let grab = null;
    const pos = (e) => { const r = svg.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 400 - C, ((e.clientY - r.top) / r.height) * 400 - C]; };
    const angle = ([x, y]) => mod((Math.atan2(x, -y) * 180) / Math.PI, 360);
    const dist = ([x, y], deg, len) => { const a = (deg * Math.PI) / 180; const ux = Math.sin(a); const uy = -Math.cos(a); const k = Math.max(0, Math.min(len, x * ux + y * uy)); return Math.hypot(x - ux * k, y - uy * k); };
    svg.addEventListener('pointerdown', (e) => {
      if (!this.drag) return;
      const p = pos(e);
      const dh = this.h ? dist(p, this.t / 2, R_HOUR + 14) : 999; const dm = this.m ? dist(p, mod(this.t, 60) * 6, R_MIN + 14) : 999;
      if (Math.min(dh, dm) > 55) return;
      grab = dh <= dm ? 'h' : 'm';
      this.stop(); e.preventDefault(); svg.classList.add('grab', `grab-${grab}`); this.el.classList.add('touched');
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ältere Browser */ }
    });
    svg.addEventListener('pointermove', (e) => {
      if (!grab || !this.drag) return;
      const a = angle(pos(e)); const old = Math.round(this.t); let d;
      if (grab === 'm') d = mod(Math.round(a / 6 / this.snap) * this.snap - mod(old, 60) + 30, 60) - 30;
      else {
        const unit = this.m ? 60 : this.snap; const rest = this.m ? mod(old, 60) : 0;
        const goal = Math.round((a * 2 - rest) / unit) * unit + rest; d = mod(goal - old + 360, 720) - 360;
      }
      if (!d) return;
      sound.tick(grab === 'h'); this.show(mod(old + d, this.span));
    });
    const end = () => { if (!grab) return; grab = null; svg.classList.remove('grab', 'grab-h', 'grab-m'); if (this.onDrop) this.onDrop(this.value); };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => svg.addEventListener(ev, end));
  }
}

// ---------- Uhrzeit als Kärtchen ----------
// Kuchen-Symbol: wie weit die Maus schon gelaufen ist
const pieIcon = (t) => {
  const m = minOf(t); const before = m > 30;
  return `<svg class="pie" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="176" fill="#fff" stroke="${INK}" stroke-width="26"/>${m ? wedge(before ? m * 6 : 0, before ? 360 : m * 6, 150, `fill="${before ? '#FF9F1C' : BLUE}"`) : `<circle cx="200" cy="200" r="58" fill="${RED}"/>`}</svg>`;
};
export const timeChip = (t) => { const p = timeParts(t); return `<span class="tchip" aria-label="${timeText(t)}">${pieIcon(t)}<span class="tw">${p.pre ? `<small>${p.pre}</small>` : ''}<b>${p.h}</b>${p.post ? `<small>${p.post}</small>` : ''}</span></span>`; };
export const digitalHtml = (t) => { const [h, m] = digits(t); return `<span class="led" aria-label="${digitalText(t)}"><b class="lh">${h}</b><i>:</i><b class="lm">${m}</b></span>`; };
