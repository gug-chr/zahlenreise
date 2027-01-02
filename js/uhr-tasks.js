// Uhrenland: Darstellung der Uhr-Aufgaben und der Erklärfilme. Gleiche Schnittstelle wie TaskView in tasks.js.
import { esc, $, $$, speech, sound } from './ui.js';
import { ICON } from './art.js';
import { AVATAR_SVG } from './avatars.js';
import { SCENES, UHR_ART, kuckuck } from './uhr-art.js';
import { Dial, clockHtml, timeChip, digitalHtml } from './uhr.js';
import { mod, noon, timeSay, digitalSay, minOf, PARTS } from './zeit.js';
import { LESSONS, ORDER, sceneSay } from './uhr-skills.js';
import { SKILL_BY_ID } from './curriculum.js';

export const scene = (id, kid) => SCENES[id](AVATAR_SVG[kid.avatar]);
const led = (t) => digitalHtml(noon(t));
// Kleiner Himmel: Sonne auf ihrem Bogen oder Mond
const ARC = { morgen: [30, 62], mittag: [80, 24], nachmittag: [122, 46], abend: [140, 78] };
const SKY = { morgen: ['#FFE3B8', '#FFC98A'], mittag: ['#7CCBF7', '#BFE8FF'], nachmittag: ['#9AD6F5', '#FFE9B0'], abend: ['#F58A5B', '#FFC26B'], nacht: ['#2C2F6E', '#4A4C96'] };
export function skyBadge(part) {
  const [a, b] = SKY[part]; const p = ARC[part];
  return `<svg class="sky" viewBox="0 0 160 100" aria-hidden="true"><rect width="160" height="100" fill="${a}"/><rect y="50" width="160" height="50" fill="${b}"/>
    ${p ? `<path d="M20 84 Q80 -36 140 84" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round" opacity=".9"/><circle cx="${p[0]}" cy="${p[1]}" r="24" fill="#FFD94D" opacity=".35"/><circle cx="${p[0]}" cy="${p[1]}" r="16" fill="${part === 'abend' ? '#FF6B3D' : '#FFC531'}"/>`
    : '<path d="M88 18a24 24 0 1018 38 20 20 0 01-18-38z" fill="#FFF3C4"/><g fill="#fff"><circle cx="34" cy="26" r="2.5"/><circle cx="54" cy="48" r="2"/><circle cx="132" cy="24" r="2.5"/><circle cx="26" cy="58" r="2"/></g>'}
    <path d="M0 84 Q40 68 80 82 T160 78 V100 H0Z" fill="${part === 'nacht' ? '#2D5A5A' : '#7CC66A'}"/></svg>`;
}
const partOfDay = (t) => { const h = Math.floor(mod(t, 1440) / 60); return h < 6 || h >= 21 ? 'nacht' : h < 11 ? 'morgen' : h < 14 ? 'mittag' : h < 18 ? 'nachmittag' : 'abend'; };
const speakerBtn = (i) => `<button class="mini-say" data-say="${i}" aria-label="Vorlesen">${ICON.speaker}</button>`;

export class ClockTaskView {
  constructor(stage, side, task, { onSubmit, onHint, kid }) {
    Object.assign(this, { stage, side, task, onSubmit, onHint, kid, locked: false, picked: [], born: performance.now(), tries: 0 });
    this.render();
    if (task.showHelp) this.showHint(false);
  }

  // ---------- Aufbau ----------
  render() {
    const t = this.task; const k = t.kind; const wide = ['order', 'hear', 'daypart', 'longer', 'duration'].includes(k);
    const main = this.stage.closest('.play-main'); if (main) main.classList.toggle('wide', wide);
    this.stage.classList.remove('tapped');
    this.stage.innerHTML = `<div class="task utask u-${k}">${this.body()}</div><div class="feedback" aria-live="polite"></div>`;
    this.side.innerHTML = this.controls();
    const box = $('.dial', this.stage);
    if (box) {
      const o = { ...(t.only ? { only: t.only } : {}), ...(t.missing ? { only: 'x', missing: [...t.missing] } : {}) };
      this.dial = new Dial(box, k === 'set' ? t.start : k === 'fill' ? 0 : t.t, o, {
        drag: k === 'set', snap: t.snap || 5, onChange: () => { this.moved = true; },
        onDrop: () => { const ok = $('.key-ok', this.side); if (ok) ok.classList.toggle('ready', this.moved && !this.locked); if (this.moved && t.hours) this.keepHops(); },
      });
      if (k === 'fill') this.markGap();
    }
    if (k === 'set') box.classList.add('teach');
    if (k === 'duration') this.dial = new Dial($('.stop', this.stage), t.from);
    this.bind();
  }

  body() {
    const t = this.task;
    switch (t.kind) {
      case 'set': return `${this.prompt()}<div class="dial"></div>`;
      case 'hear': return `${this.prompt()}<div class="clock-row">${t.choices.map((c, i) => `<button class="pick clock-pick" data-c="${i}" style="--i:${i}" aria-label="Uhr ${i + 1}">${clockHtml(c.value, { label: '' })}</button>`).join('')}</div>`;
      case 'order': {
        const n = t.items.length;
        return `<div class="day-arc n${n}"><svg viewBox="0 0 800 190" preserveAspectRatio="none" aria-hidden="true"><path d="M40 180 Q400 -110 760 180" fill="none" stroke="#FFD27A" stroke-width="6" stroke-dasharray="2 16" stroke-linecap="round"/></svg>
          <span class="arc-ic sun">${skyBadge('morgen')}</span><span class="arc-ic moon">${skyBadge('nacht')}</span>
          ${t.items.map((_, i) => `<span class="slot" data-s="${i}" style="--x:${((i + 0.5) / n) * 100}%;--y:${[0, 1][Number(i === 0 || i === n - 1)] * 34}px"><b>${i + 1}</b></span>`).join('')}</div>
          <div class="scene-row">${t.items.map((id, i) => `<button class="pick scene-pick" data-id="${id}" style="--i:${i}" aria-label="${esc(sceneSay(id))}">${scene(id, this.kid)}</button>`).join('')}</div>`;
      }
      case 'daypart': return `<div class="scene-big">${scene(t.scene, this.kid)}</div><div class="sky-row">${t.choices.map((c, i) => `<div class="with-say"><button class="pick sky-pick" data-c="${i}" style="--i:${i}">${skyBadge(c.value)}<b>${PARTS[c.value].name}</b></button>${speakerBtn(i)}</div>`).join('')}</div>`;
      case 'longer': return `<div class="cmp-ic">${UHR_ART.sand}<span class="lens"><i class="long ${t.longer ? 'on' : ''}"></i><i class="short ${t.longer ? '' : 'on'}"></i></span></div><div class="scene-row two">${t.choices.map((c, i) => `<div class="with-say"><button class="pick scene-pick" data-c="${i}" style="--i:${i}" aria-label="${esc(sceneSay(c.value))}">${scene(c.value, this.kid)}</button>${speakerBtn(i)}</div>`).join('')}</div>`;
      case 'duration': return `<div class="train-line"><div class="stop"></div><div class="rails">${this.hops(0)}<span class="train">${UHR_ART.dauer}</span></div><div class="stop">${clockHtml(t.to, { label: 'Ankunft' })}</div></div><div class="keyrow">${t.keys.map((n) => `<button class="key" data-n="${n}">${n}</button>`).join('')}</div>`;
      case 'fill': return '<div class="dial"></div>';
      default: return `${t.sky ? `<div class="sky-chip">${skyBadge(partOfDay(t.t))}</div>` : ''}<div class="dial"></div>${t.kind === 'hours' || t.kind === 'minutes' ? `<div class="answer-line"><span class="blank"></span><span class="unit">${t.kind === 'minutes' ? 'Minuten' : minOf(t.t) ? `<i class="snail">${UHR_ART.stunde}</i>` : 'Uhr'}</span></div>` : ''}`;
    }
  }

  prompt() {
    const t = this.task; const sky = t.sky ? skyBadge(partOfDay(t.t)) : '';
    if (t.prompt === 'digital') return `<div class="prompt">${sky}${led(t.t)}</div>`;
    if (t.prompt === 'scene') return `<div class="prompt scene-prompt">${scene(t.scene, this.kid)}${timeChip(t.t)}</div>`;
    if (t.prompt === 'later') return `<div class="prompt later"><span class="now">${clockHtml(t.from, { mini: true, label: 'Jetzt' })}</span><span class="jump">${Array.from({ length: t.hours }, () => `<i>${ICON.hop}</i>`).join('')}<b>+ ${t.hours} ${t.hours === 1 ? 'Stunde' : 'Stunden'}</b></span><span class="q">?</span></div>`;
    return `<div class="prompt">${timeChip(t.t)}</div>`;
  }

  controls() {
    const t = this.task;
    if (t.kind === 'set') return `<div class="side-actions"><button class="key key-ok big-ok" data-ok="1" aria-label="Fertig">${ICON.check}</button></div>`;
    if (t.input === 'keys' && t.kind !== 'duration') return `<div class="hourpad n${t.keys.length} ${t.kind}">${t.keys.map((n) => `<button class="key" data-n="${n}">${n}</button>`).join('')}</div>`;
    if (t.kind === 'fill') return `<div class="tiles">${t.tiles.map((n, i) => `<button class="key tile" data-n="${n}" style="--i:${i}">${n}</button>`).join('')}</div>`;
    if (t.kind === 'read') return `<div class="choices time-choices">${t.choices.map((c, i) => `<div class="with-say"><button class="choice pick" data-c="${i}">${t.digital ? led(c.value) : timeChip(c.value)}</button>${speakerBtn(i)}</div>`).join('')}</div>`;
    return '';
  }

  bind() {
    const t = this.task;
    // Ein Doppeltipp auf «Weiter» darf nicht gleich die neue Aufgabe beantworten
    const on = (sel, fn) => $$(sel, this.stage).concat($$(sel, this.side)).forEach((b) => b.addEventListener('click', () => { if (performance.now() - this.born > 350) fn(b); }));
    on('.mini-say', (b) => { const c = t.choices[Number(b.dataset.say)].value; speech.speak(t.kind === 'longer' ? sceneSay(c) : t.kind === 'daypart' ? PARTS[c].name : t.digital ? digitalSay(noon(c)) : timeSay(c)); });
    if (t.kind === 'order') { on('.scene-pick', (b) => this.placeScene(b)); on('.slot', (s) => { const i = Number(s.dataset.s); if (!this.locked && i < this.picked.length) { sound.tap(); this.picked.splice(i); this.drawOrder(); } }); }
    else on('.pick', (b) => { if (this.locked) return; sound.tap(); this.last = b; this.onSubmit(t.choices[Number(b.dataset.c)].value); });
    if (t.kind === 'fill') on('.tile', (b) => this.placeNumber(b));
    else on('.key[data-n]', (b) => { if (this.locked) return; sound.tap(); this.last = b; const bl = $('.blank', this.stage); if (bl) { bl.textContent = b.dataset.n; bl.className = 'blank has'; } this.onSubmit(Number(b.dataset.n)); });
    on('.key-ok', () => { if (!this.locked && this.dial) { if (!this.moved) { this.say(); return; } this.onSubmit(mod(this.dial.value, 720)); } });
  }

  // Frage vorlesen. Bei Kärtchen werden auch die Antworten vorgelesen und dabei hervorgehoben
  say() {
    const t = this.task; const opts = t.kind === 'read' && !t.digital ? t.choices.map((c) => timeSay(c.value)) : t.kind === 'daypart' ? t.choices.map((c) => PARTS[c.value].name) : t.kind === 'longer' ? t.choices.map((c) => sceneSay(c.value)) : [];
    if (!opts.length) { speech.speak(t.speak); return; }
    const btns = $$('.pick', t.kind === 'read' ? this.side : this.stage);
    speech.sequence([t.speak, ...opts.map((o, i) => (i === opts.length - 1 ? `oder ${o}?` : `${o},`))], (i) => btns.forEach((b, j) => b.classList.toggle('spoken', j === i - 1)));
  }

  // ---------- Reihenfolge ----------
  placeScene(b) {
    if (this.locked || this.picked.includes(b.dataset.id)) return;
    sound.tap(); this.picked.push(b.dataset.id); this.drawOrder();
    speech.speak(sceneSay(b.dataset.id));
    if (this.picked.length === this.task.items.length) { this.locked = true; setTimeout(() => { if (!this.stage.isConnected) return; this.locked = false; this.onSubmit(this.picked.join(',')); }, 650); }
  }

  drawOrder(cls = '') {
    $$('.slot', this.stage).forEach((s, i) => { const id = this.picked[i]; s.innerHTML = id ? scene(id, this.kid) : `<b>${i + 1}</b>`; s.className = `slot ${id ? 'full' : ''} ${cls}`; });
    $$('.scene-pick', this.stage).forEach((b) => { const i = this.picked.indexOf(b.dataset.id); b.classList.toggle('used', i >= 0); });
  }

  // ---------- Heruntergefallene Zahlen ----------
  markGap() {
    const n = this.task.missing[this.picked.length];
    $$('.uhr-gap', this.stage).forEach((g) => g.classList.toggle('now', Number(g.dataset.n) === n));
  }

  placeNumber(b) {
    if (this.locked || b.classList.contains('used')) return;
    const want = this.task.missing[this.picked.length]; const n = Number(b.dataset.n);
    sound.tap();
    b.classList.add('used');
    this.picked.push(n); this.last = b;
    const g = $(`.uhr-gap[data-n="${want}"]`, this.stage); const c = $('circle', g);
    g.insertAdjacentHTML('beforeend', `<text class="uhr-n put" x="${c.getAttribute('cx')}" y="${Number(c.getAttribute('cy')) + 12}">${n}</text>`);
    // Eine falsche Zahl zählt sofort als Versuch, damit das Kind nicht auf einem Fehler weiterbaut
    if (n !== want) { this.onSubmit([...this.picked].join(',')); return; }
    if (this.picked.length === this.task.missing.length) this.onSubmit(this.picked.join(','));
    else { this.markGap(); speech.speak(String(n)); }
  }

  // ---------- Zeitleiste mit Stundensprüngen ----------
  hops(n) { const t = this.task; const all = t.kind === 'duration' ? t.answer : t.hours; return `<span class="hops ${n ? 'on' : ''}">${Array.from({ length: n ? all : 0 }, (_, i) => `<i style="--i:${i}">${ICON.hop}<b>${i + 1}</b></i>`).join('')}</span>`; }

  keepHops() { const j = $('.jump', this.stage); if (!j) return; const gone = mod(this.dial.value - this.task.from, 720); const done = gone > this.task.hours * 60 + 60 ? 0 : Math.floor(gone / 60); $$('i', j).forEach((x, i) => x.classList.toggle('done', i < done)); }

  // ---------- Hilfe ----------
  showHint(talk = true) {
    const t = this.task; const h = t.hint || {};
    if (t.kind === 'set') this.showGoals();
    else if (this.dial && h.opts) this.dial.setOpts(h.opts);
    if (t.kind === 'hear') $$('.clock-pick', this.stage).forEach((b, i) => { const v = t.choices[i].value; const m = minOf(v); b.innerHTML = clockHtml(v, { ...(h.h24 ? { ring24: h.h24 } : m ? { zones: true, zone: true, pie: m < 40, before: m >= 40, ring: m % 15 > 0 } : { mark: Math.floor(v / 60) || 12 }), label: '' }); });
    if (h.first) { const b = $(`.scene-pick[data-id="${h.first}"]`, this.stage); if (b) b.classList.add('tipp'); }
    if (t.kind === 'duration') this.showHops();
    if (t.kind === 'fill') this.countNumbers();
    if (talk && h.text) speech.speak(h.text);
  }

  // Beim Einstellen: gestricheltes Ziel nur für den Zeiger, der noch nicht stimmt
  showGoals() {
    const t = this.task; const v = this.dial.value; const o = {};
    const mOk = minOf(v) === minOf(t.answer); const hOk = mod(Math.floor(v / 60), 12) === Math.floor(t.answer / 60);
    if (t.hours) { // Zeitreise: eine Runde der Maus vormachen
      if (this.dial.drag) { const from = t.from; this.dial.show(from); this.keepHops(); this.dial.animateTo(from + 60, 1800).then(() => this.keepHops()); this.moved = true; }
      return;
    }
    if (!mOk && t.only !== 'h') o.goalM = t.answer;
    if (t.only === 'h' ? v !== t.answer : !hOk) o.goalH = t.answer;
    if (t.hint && t.hint.h24) o.ring24 = t.hint.h24; else if (minOf(t.answer) % 15) o.ring = true;
    this.dial.setOpts({ goalM: undefined, goalH: undefined, ...o });
    const box = $('.dial', this.stage); box.dataset.hand = o.goalM !== undefined && o.goalH === undefined ? 'm' : o.goalH !== undefined && o.goalM === undefined ? 'h' : ''; box.classList.remove('touched');
  }

  countNumbers() { $$('.uhr-n', this.stage).forEach((x) => { x.classList.remove('pop'); void x.getBoundingClientRect(); x.classList.add('pop'); }); }

  // Der Zug fährt Stunde um Stunde, die Abfahrtsuhr läuft mit
  async showHops() {
    const t = this.task; const run = {}; this.trip = run; const tr = $('.train', this.stage); const n = t.answer;
    const old = $('.hops', this.stage); old.outerHTML = this.hops(1); const arcs = $$('.hops i', this.stage);
    tr.style.left = '0'; this.dial.show(t.from);
    for (let i = 1; i <= n; i += 1) {
      if (this.trip !== run || !tr.isConnected) return;
      arcs[i - 1].classList.add('on'); tr.style.left = `calc((100% - 120px) * ${i / n})`; sound.tick(true);
      await this.dial.animateTo(t.from + i * 60, 620);
    }
  }

  // Zeitreise geschafft: Zielzeit statt Fragezeichen
  showArrival() { const q = $('.later .q', this.stage); if (!q) return; q.outerHTML = `<span class="arrived">${timeChip(this.task.answer)}</span>`; $$('.jump i', this.stage).forEach((x) => x.classList.add('done')); }

  // ---------- Rückmeldung ----------
  feedback(kind, message) {
    const f = $('.feedback', this.stage); f.className = `feedback ${kind}`; f.textContent = message || '';
    const t = this.task; const last = this.last;
    if (kind === 'retry') {
      // Kurz sperren: Ein Doppeltipp soll nicht auch den zweiten Versuch verbrauchen
      if (t.kind !== 'order' && t.kind !== 'fill') { this.locked = true; setTimeout(() => { if (!this.over) this.locked = false; }, 750); }
      if (last) { last.classList.add('wrong-choice'); setTimeout(() => last.classList.remove('wrong-choice'), 900); }
      const bl = $('.blank', this.stage); if (bl) { bl.classList.add('wrong'); setTimeout(() => { if (!this.locked) { bl.textContent = ''; bl.className = 'blank'; } }, 900); }
      if (t.kind === 'order') { this.locked = true; this.drawOrder('wrong'); setTimeout(() => { this.locked = false; this.picked = this.rightStart(); this.drawOrder(); }, 1000); }
      if (t.kind === 'fill') { this.locked = true; setTimeout(() => this.dropWrong(), 900); }
      if (t.kind === 'set') { this.moved = false; $('.key-ok', this.side).classList.remove('ready'); }
      if ((t.kind === 'hear' || t.kind === 'read') && last) { const wrong = last; setTimeout(() => { if (!this.over) wrong.classList.add('out'); }, 900); } // falsche Karte ist weg
      if (t.hint && (this.dial || t.kind === 'hear')) this.showHint(false); // Uhr zeigt beim zweiten Versuch die Hilfe
    } else if (kind === 'right') {
      this.locked = true; this.over = true; if (last) last.classList.add('right-choice');
      const bl = $('.blank', this.stage); if (bl) bl.className = 'blank right';
      if (this.dial) { this.dial.drag = false; this.dial.el.classList.add('won'); }
      if (t.kind === 'order') this.drawOrder('right');
      if (t.kind === 'duration') { this.showHops(); this.hold = t.answer * 640 + 900; }
      if (t.hours) this.showArrival();
    }
  }

  // Richtig gelegte Bilder am Anfang bleiben liegen
  rightStart() { const want = this.task.answer.split(','); const n = this.picked.findIndex((x, i) => x !== want[i]); return this.picked.slice(0, n < 0 ? this.picked.length : n); }

  dropWrong() {
    const want = this.task.missing[this.picked.length - 1]; const g = $(`.uhr-gap[data-n="${want}"] .put`, this.stage); if (g) g.remove();
    this.picked.pop(); if (this.last) this.last.classList.remove('used');
    this.locked = false; this.markGap();
  }

  showSolution() {
    const t = this.task; this.locked = true; this.over = true;
    const f = $('.feedback', this.stage); f.className = 'feedback solution'; f.textContent = t.explain || '';
    $$('.pick', this.stage).concat($$('.pick', this.side)).forEach((b) => { if (b.dataset.c === undefined) return; b.classList.add(t.choices[Number(b.dataset.c)].value === t.answer ? 'right-choice' : 'dim'); });
    const key = $(`.key[data-n="${t.answer}"]`, this.side); if (key && t.kind !== 'fill') key.classList.add('hit');
    const bl = $('.blank', this.stage); if (bl) { bl.textContent = t.answer; bl.className = 'blank solution'; }
    if (t.kind === 'order') { this.picked = t.answer.split(','); this.drawOrder('right'); }
    if (t.kind === 'fill') { this.dial.setOpts({ missing: [], pop: true }); return; }
    if (t.kind === 'duration') { this.showHops(); return; }
    if (t.kind !== 'set') this.showHint(false);
    if (t.hours) this.showArrival();
    if (this.dial && t.kind === 'set') {
      this.dial.drag = false;
      if (t.hours) { this.dial.show(t.from); this.dial.animateTo(t.from + t.hours * 60, 1400 * t.hours); } else this.dial.turnTo(t.answer).then((ok) => { if (ok) this.dial.setOpts({ goalM: undefined, goalH: undefined, ...(t.hint.opts || {}) }); });
    }
  }
}

// ---------- Erklärfilm ----------
export const lessonKey = (task) => `${task.skill}:${task.level}`;
export const lessonFor = (skill, level) => (LESSONS[skill] || [])[level - 1];

// Zeigt die Schritte nacheinander. done() am Schluss oder beim Überspringen
export function playLesson(root, kid, skill, level, done) {
  const steps = lessonFor(skill, level); if (!steps) { done(); return; }
  let i = 0; let dial = null; let over = false;
  const el = document.createElement('div'); el.className = 'lesson'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', `So geht es: ${SKILL_BY_ID[skill].levels[level - 1]}`);
  root.appendChild(el);
  const close = () => { if (over) return; over = true; speech.stop(); if (dial) dial.stop(); el.classList.add('bye'); setTimeout(() => el.remove(), 250); done(); };
  const draw = () => {
    const s = steps[i]; const opts = s.opts || {}; let solved = !s.goal;
    el.innerHTML = `<button class="icon-btn skip" aria-label="Überspringen">${ICON.close}</button>
      <div class="film"><div class="film-main">${s.scene ? `<div class="film-scene">${scene(s.scene, kid)}</div>` : '<div class="dial"></div>'}</div>
        <div class="film-side"><div class="film-extra"></div><span class="tick-bird">${kuckuck(s.goal ? 'denkt' : 'froh')}</span><button class="next-btn ${solved ? '' : 'wait'}" aria-label="Weiter">${i === steps.length - 1 ? ICON.play : ICON.next}</button>
        <div class="film-dots">${steps.map((_, j) => `<i class="${j < i ? 'ok' : j === i ? 'now' : ''}"></i>`).join('')}</div></div></div>`;
    const extra = $('.film-extra', el);
    const info = (t) => {
      const r = Math.round(t); const d = s.digital ? `${s.sky ? skyBadge(partOfDay(r)) : ''}${led(r)}` : '';
      if (extra.dataset.v !== String(r)) { extra.dataset.v = r; extra.innerHTML = d; }
    };
    const next = $('.next-btn', el); const t0 = performance.now();
    const say = () => speech.speak(s.say);
    $('.skip', el).addEventListener('click', close);
    $('.tick-bird', el).addEventListener('click', say);
    next.addEventListener('click', () => { if (performance.now() - t0 < 350) return; if (!solved) { say(); return; } sound.tap(); if (dial) dial.stop(); i += 1; if (i < steps.length) draw(); else close(); });
    say();
    if (s.scene) { dial = null; next.classList.add('ready'); return; }
    const box = $('.dial', el);
    const win = () => { solved = true; dial.drag = false; box.classList.add('won'); next.classList.remove('wait'); next.classList.add('ready'); $('.tick-bird', el).innerHTML = kuckuck('jubelt'); sound.right(); speech.speak('Super!'); };
    // Falsch gedreht: sagen, wie es geht, und bei der Maus nochmals von vorn
    const drop = (v) => {
      if (!s.goal || solved) return;
      if (mod(v, 720) === mod(s.goal, 720)) { win(); return; }
      sound.soft();
      if (s.hand === 'm' && mod(v - s.t, 720) > 360) { speech.speak('Dreh die Maus rechts herum, so wie die Uhr läuft.'); dial.animateTo(dial.t + mod(s.t - dial.t + 360, 720) - 360, 700); } else speech.speak('Fast! Zieh noch ein bisschen weiter.');
      box.classList.remove('touched');
    };
    dial = new Dial(box, s.t, opts, { drag: !!s.goal, snap: s.snap || 5, day: !!s.sky, onChange: info, onDrop: drop });
    info(s.t);
    if (s.goal) { box.classList.add('teach'); box.dataset.hand = s.hand || ''; return; }
    const end = () => { if (over || steps[i] !== s) return; next.classList.add('ready'); if (s.chip) { extra.innerHTML = timeChip(Math.round(dial.t)); extra.classList.add('pop-in'); } };
    // Zählen im Takt: ein Sprung, ein Wort, eine grosse Zahl
    if (s.beats) {
      const film = dial; const beat = (k) => {
        if (over || steps[i] !== s || dial !== film) return;
        if (k === s.beats.length) { end(); return; }
        const [to, word, num] = s.beats[k]; film.animateTo(to, to - film.t > 30 ? 1100 : 350);
        extra.innerHTML = `<b class="beat">${num}</b>`; sound.tick(true); speech.speak(word); setTimeout(() => beat(k + 1), to - s.t > 30 ? 1900 : 1200);
      };
      setTimeout(() => beat(0), s.say.length * 65 + 700);
    } else if (s.to !== undefined) setTimeout(() => { if (!over && steps[i] === s) dial.animateTo(s.to, s.ms || 3000).then(end); }, 900); else setTimeout(end, 900);
  };
  draw();
}
