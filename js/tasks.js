// Darstellung und Eingabe der Aufgabentypen.
import { dotsHtml, numberLineHtml, numberLineValueAt, padHtml, esc, $, $$, sound } from './ui.js';
import { ICON } from './art.js';
import { picHtml, arrayHtml, choiceHtml } from './visuals.js';

const sym = (v) => (v === '-' ? '−' : v);
const blank = (i = 0) => `<span class="blank" data-b="${i}"></span>`;
const tok = (v) => (v === null ? blank() : `<span class="tok ${typeof v === 'number' ? 'num' : 'op'}">${esc(sym(v))}</span>`);

function hintHtml(task) {
  const h = task.hint;
  if (!h) {
    if (task.type === 'count' && task.dots.cap > 20) return ''; // Hilfe erscheint direkt im Hunderterfeld
    if (task.type === 'count') return dotsHtml(task.dots, {}).replace('class="dots', 'class="dots numbered');
    if (task.type === 'build') return ''; // Hilfe erscheint direkt in den Punkten (Ziel gestrichelt)
    return '';
  }
  if (h.cap) return dotsHtml(h, { small: true });
  if (h.kind === 'line') {
    const min = h.min || 0; const step = h.step || 1;
    const labels = Array.from({ length: (h.max - min) / step + 1 }, (_, i) => min + i * step).filter((v) => v !== h.hide);
    return numberLineHtml({ min, max: h.max, step, labels, marks: h.mark });
  }
  if (h.kind === 'array') return arrayHtml(h);
  if (h.kind === 'pic') return picHtml(h.pic);
  if (h.kind === 'text') return `<p class="help-text">${esc(h.text)}</p>`;
  if (h.kind === 'twoDotsHint') return `<div class="two-dots small">${dotsHtml({ cap: 10, segments: [{ count: h.a, cls: 'five' }] }, { small: true })}${dotsHtml({ cap: 10, segments: [{ count: h.b, cls: 'five' }] }, { small: true })}</div>`;
  return '';
}

export function hasHint(task) {
  if (task.type === 'count') return true;
  if (task.type === 'numberline') return true;
  return !!task.hint || task.type === 'build';
}

export class TaskView {
  constructor(stage, side, task, { onSubmit, onHint }) {
    this.stage = stage; this.side = side; this.task = task;
    this.onSubmit = onSubmit; this.onHint = onHint;
    this.value = ''; this.locked = false; this.filled = 0; this.tapValue = null;
    this.render();
  }

  render() {
    const t = this.task;
    let main = '';
    switch (t.type) {
      case 'count':
        main = `<div class="ask">${t.flash ? 'Schau genau!' : 'Wie viele Punkte?'}</div><div class="count-dots">${dotsHtml(t.dots)}</div>
          ${t.flash ? `<button class="pill again">${ICON.eye} Nochmal zeigen</button>` : ''}
          <div class="answer-line">${blank()}</div>`;
        break;
      case 'build':
        main = `<div class="build-head" aria-label="${esc(t.title)}"><span class="goal-num">${t.answer}</span></div>
          <div class="build-dots">${dotsHtml({ cap: t.cap }, { interactive: true, filled: 0 })}<span class="tap-demo" aria-hidden="true">👆</span></div>
          <div class="build-count"><span class="tok num" id="buildCount">0</span></div>`;
        break;
      case 'equation':
        main = `<div class="equation">${t.tokens.map(tok).join('')}</div>`;
        break;
      case 'sequence':
        main = `<div class="ask">${t.items.length === 2 ? (t.items[0] === null ? 'Welche Zahl kommt davor?' : 'Welche Zahl kommt danach?') : 'Welche Zahl fehlt?'}</div><div class="sequence">${t.items.map((v) => (v === null ? blank() : `<span class="card">${v}</span>`)).join('<span class="seq-sep"></span>')}</div>`;
        break;
      case 'house':
        main = `<div class="ask">Zahlenhaus</div><div class="house"><div class="roof"><span>${t.roof}</span></div><div class="floor">
          <div class="room">${t.row[0] === null ? blank() : `<span class="tok num">${t.row[0]}</span>`}</div>
          <div class="room">${t.row[1] === null ? blank() : `<span class="tok num">${t.row[1]}</span>`}</div></div></div>`;
        break;
      case 'numberline':
        main = `<div class="${t.title ? 'title-big' : 'ask'}">${esc(t.title || 'Welche Zahl zeigt der Pfeil?')}</div><div class="nl-wrap">${numberLineHtml({ ...t.line })}</div>
          ${t.input === 'pad' ? `<div class="answer-line">${blank()}</div>` : ''}`;
        break;
      case 'riddle':
        main = `<div class="riddle">${t.lines.map((l) => `<p>${esc(l)}</p>`).join('')}</div><div class="answer-line">${blank()}</div>`;
        break;
      case 'balance':
        main = `<div class="ask">Gleich viel auf beiden Seiten</div><div class="balance"><div class="pan">${t.left.map(tok).join('')}</div><div class="eq-sign">=</div><div class="pan">${t.right.map(tok).join('')}</div></div>
          <div class="balance-beam"></div>`;
        break;
      case 'chain':
        main = `<div class="equation long">${t.tokens.map(tok).join('')}</div>`;
        break;
      case 'wall':
        main = `<div class="ask">Zahlenmauer</div><div class="wall rows${t.rows.length}">${t.rows.map((r) => `<div class="wall-row">${r.map((v) => `<div class="brick ${v === '' ? 'empty' : ''}">${v === null ? blank() : `<span class="tok num">${v}</span>`}</div>`).join('')}</div>`).join('')}</div>`;
        break;
      case 'picture':
        main = `<div class="ask">${t.lines.map(esc).join('<br>')}</div><div class="pic">${picHtml(t.pic)}</div>
          <div class="answer-line">${blank()}${t.unit ? `<span class="unit">${esc(t.unit)}</span>` : ''}</div>`;
        break;
      case 'choice': {
        const d = t.display;
        if (d.kind === 'twoDots') main = `<div class="ask">Wo sind mehr Punkte?</div><div class="two-dots"><div class="dots-label">Oben</div>${dotsHtml({ cap: 10, segments: [{ count: d.a, cls: 'five' }] })}<div class="dots-label">Unten</div>${dotsHtml({ cap: 10, segments: [{ count: d.b, cls: 'five' }] })}</div>`;
        else if (d.kind === 'pic') main = `<div class="ask">${esc(d.ask)}</div><div class="pic">${picHtml(d.pic)}</div>`;
        else if (d.kind === 'text') main = `<div class="title-big">${esc(d.text)}</div>`;
        else main = `<div class="ask">${d.tokens.length === 3 ? 'Kleiner, gleich oder grösser?' : 'Plus oder Minus?'}</div><div class="equation">${d.tokens.map(tok).join('')}</div>`;
        break;
      }
      default: main = '<p>?</p>';
    }
    this.stage.classList.remove('tapped');
    this.stage.innerHTML = `<div class="task task-${t.type}">${main}</div>
      <div class="help"></div>
      <div class="feedback" aria-live="polite"></div>`;

    // Seitenbereich
    if (t.input === 'pad') this.side.innerHTML = padHtml();
    else if (t.input === 'choice') {
      this.side.innerHTML = `<div class="choices n${t.choices.length}">${t.choices.map((c, i) => `<button class="choice ${c.big ? 'big' : ''}" data-c="${i}" aria-label="${esc(c.label)}">${choiceHtml(c)}</button>`).join('')}</div>`;
    } else {
      this.side.innerHTML = `<div class="side-actions">${t.input === 'build' ? `<button class="reset-btn reset" aria-label="Alle Punkte wegnehmen">${ICON.eraser} Leeren</button>` : ''}<button class="key key-ok big-ok" data-k="ok" aria-label="Fertig">${ICON.check}</button></div>`;
    }
    this.bind();
    if (t.flash) this.flash();
    if (t.showHelp && hasHint(t)) this.showHint(false);
  }

  bind() {
    const t = this.task;
    $$('.key', this.side).forEach((b) => b.addEventListener('click', () => this.key(b.dataset.k)));
    $$('.choice', this.side).forEach((b) => b.addEventListener('click', () => {
      if (this.locked) return;
      sound.tap();
      this.lastChoiceBtn = b;
      this.onSubmit(t.choices[Number(b.dataset.c)].value);
    }));
    if (t.type === 'build') {
      this.stage.querySelector('.dots').addEventListener('click', (e) => {
        const d = e.target.closest('.dot'); if (!d || this.locked) return;
        const i = Number(d.dataset.i) + 1;
        this.filled = this.filled === i ? i - 1 : i;
        this.stage.classList.add('tapped');
        sound.tap(); this.updateBuild();
      });
      const r = $('.reset', this.side); if (r) r.addEventListener('click', () => { if (!this.locked) { this.filled = 0; this.updateBuild(); } });
    }
    if (t.type === 'numberline' && t.input === 'tap') {
      const svg = $('.numberline', this.stage);
      svg.addEventListener('click', (e) => {
        if (this.locked) return;
        this.tapValue = numberLineValueAt(svg, e.clientX, t.line.max, t.line.step); sound.tap();
        this.redrawLine({ marker: this.tapValue });
      });
    }
    const again = $('.again', this.stage);
    if (again) again.addEventListener('click', () => { this.onHint(); this.flash(); });
  }

  flash() {
    const d = $('.count-dots', this.stage); if (!d) return;
    d.classList.remove('hidden');
    clearTimeout(this.flashTimer);
    this.flashTimer = setTimeout(() => d.classList.add('hidden'), 1600);
  }

  updateBuild() {
    const goal = this.goalHint ? this.task.answer : 0;
    $$('.dot', this.stage).forEach((d, i) => { d.className = `dot ${i < this.filled ? 'five' : 'empty'} ${i % 10 < 5 ? 'p1' : 'p2'}${i < goal ? ' goal' : ''}${goal && i >= goal && i < this.filled ? ' over' : ''}`; });
    $('#buildCount', this.stage).textContent = this.filled;
    const ok = $('.key-ok', this.side); if (ok) ok.classList.toggle('ready', this.filled > 0 && !this.locked);
  }

  redrawLine(extra = {}) {
    const t = this.task; const w = $('.nl-wrap', this.stage);
    const labels = this.lineLabels || t.line.labels;
    w.innerHTML = numberLineHtml({ ...t.line, labels, ...extra });
    if (t.input === 'tap') {
      const svg = $('.numberline', this.stage);
      svg.addEventListener('click', (e) => {
        if (this.locked) return;
        this.tapValue = numberLineValueAt(svg, e.clientX, t.line.max, t.line.step); sound.tap();
        this.redrawLine({ marker: this.tapValue });
      });
    }
  }

  applyLineHint() {
    const t = this.task;
    const gap = t.line.max > 20 ? 10 : 1;
    if (t.hint && t.hint.kind === 'lineLabels') this.lineLabels = Array.from({ length: t.line.max / gap + 1 }, (_, i) => i * gap).filter((v) => v !== t.line.arrow);
    else this.lineLabels = (t.hint && t.hint.labels) || [0, 5, 10];
    this.redrawLine(this.tapValue !== null ? { marker: this.tapValue } : {});
  }

  // Hilfe-Kasten füllen. Ohne Inhalt bleibt er zu
  openHelp() {
    const field = $('.count-dots .field', this.stage); if (field) field.classList.add('tens-on');
    const html = hintHtml(this.task); if (!html) return;
    const h = $('.help', this.stage); h.innerHTML = html; h.classList.add('on');
  }

  showHint(again = true) {
    const t = this.task;
    if (t.type === 'numberline') { this.applyLineHint(); return; }
    if (t.type === 'build') { this.goalHint = true; this.updateBuild(); return; }
    if (t.flash && again) this.flash();
    this.openHelp();
  }

  // Falsche Zahl wegräumen. Wer schnell weitertippt, verliert so keine Ziffer
  clearRetry() {
    if (!this.retryTimer) return;
    clearTimeout(this.retryTimer); this.retryTimer = null;
    this.value = ''; this.updateBlank();
  }

  key(k) {
    if (this.locked) return;
    this.clearRetry();
    const t = this.task;
    if (k === 'ok') {
      if (t.input === 'build') { this.onSubmit(this.filled); return; }
      if (t.input === 'tap') { if (this.tapValue !== null) this.onSubmit(this.tapValue); return; }
      if (this.value === '') return;
      this.onSubmit(Number(this.value)); return;
    }
    sound.tap();
    if (k === 'del') this.value = this.value.slice(0, -1);
    else if (this.value.length < (t.max === 100 ? 3 : 2)) this.value = this.value === '0' ? k : this.value + k;
    this.updateBlank();
  }

  updateBlank(cls = '') {
    const b = $('.blank', this.stage); if (!b) return;
    b.textContent = this.value; b.className = `blank ${this.value ? 'has' : ''} ${cls}`;
  }

  // Rückmeldung nach einem Versuch
  feedback(kind, message) {
    const f = $('.feedback', this.stage);
    f.className = `feedback ${kind}`;
    f.textContent = message || '';
    if (kind === 'retry') {
      this.updateBlank('wrong');
      if (this.lastChoiceBtn) this.lastChoiceBtn.classList.add('wrong-choice');
      this.retryTimer = setTimeout(() => this.clearRetry(), 900);
    }
    if (kind === 'right') {
      this.locked = true;
      this.updateBlank('right');
      if (this.lastChoiceBtn) this.lastChoiceBtn.classList.add('right-choice');
      if (this.task.type === 'build') $('.build-dots', this.stage).classList.add('right');
      if (this.task.input === 'tap') this.redrawLine({ solution: this.task.answer });
    }
  }

  showSolution() {
    const t = this.task; this.locked = true;
    if (t.input === 'pad') { this.value = String(t.answer); this.updateBlank('solution'); }
    if (t.input === 'choice') {
      $$('.choice', this.side).forEach((b) => { if (t.choices[Number(b.dataset.c)].value === t.answer) b.classList.add('right-choice'); else b.classList.add('dim'); });
    }
    if (t.input === 'build') { this.filled = t.answer; this.goalHint = false; this.updateBuild(); }
    if (t.input === 'tap') this.redrawLine({ solution: t.answer, marker: this.tapValue });
    if (t.flash) { const d = $('.count-dots', this.stage); if (d) d.classList.remove('hidden'); }
    if (t.type !== 'numberline') this.openHelp();
    const f = $('.feedback', this.stage);
    f.className = 'feedback solution'; f.textContent = t.explain || '';
  }
}
