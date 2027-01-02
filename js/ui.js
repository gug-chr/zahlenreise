// Bausteine: Zehnerpunkte, Zahlenstrahl, Zifferntastatur, Sprache, Töne.
import { ICON } from './art.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// ---------- Zehnerpunkte ----------
// spec: { cap: 10 bis 100 in Zehnerreihen, segments: [{count, cls}], crossLast: k }
export function dotsHtml(spec, { interactive = false, filled = 0, small = false } = {}) {
  const cap = spec ? spec.cap : 10;
  const cls = new Array(cap).fill('empty');
  if (spec && spec.segments) {
    let i = 0;
    spec.segments.forEach((s) => { for (let k = 0; k < s.count && i < cap; k += 1, i += 1) cls[i] = s.cls; });
    const total = i;
    for (let k = 0; k < (spec.crossLast || 0); k += 1) { const j = total - 1 - k; if (j >= 0) cls[j] += ' crossed'; }
  }
  if (interactive) for (let i = 0; i < cap; i += 1) cls[i] = i < filled ? 'five' : 'empty';
  const rows = [];
  for (let r = 0; r < cap / 10; r += 1) {
    let row = '';
    for (let c = 0; c < 10; c += 1) {
      const idx = r * 10 + c;
      const pos = c < 5 ? 'p1' : 'p2';
      row += `<button class="dot ${cls[idx]} ${pos}" style="--i:${idx}" data-i="${idx}" ${interactive ? '' : 'tabindex="-1" disabled'} aria-label="Punkt ${idx + 1}"></button>`;
      if (c === 4) row += '<span class="dot-gap"></span>';
    }
    // Volle Zehnerreihen bekommen im Hunderterfeld als Hilfe die Zahl 10, 20, 30 ...
    const full = !cls.slice(r * 10, r * 10 + 10).includes('empty');
    rows.push(`<div class="dot-row ${full ? 'full' : ''}" data-ten="${(r + 1) * 10}">${row}</div>`);
  }
  return `<div class="dots ${cap > 20 ? 'field' : ''} ${small ? 'small' : ''} ${interactive ? 'interactive' : ''}">${rows.join('')}</div>`;
}

// ---------- Zahlenstrahl (SVG) ----------
export function numberLineHtml({ min = 0, max = 10, step = 1, labels = [0, 5, 10], arrow = null, marks = [], marker = null, solution = null }) {
  const W = 1000; const x0 = 50; const x1 = 950; const y = 90;
  const X = (v) => x0 + ((x1 - x0) * (v - min)) / (max - min);
  let s = `<svg class="numberline" viewBox="0 0 ${W} 170" preserveAspectRatio="xMidYMid meet">`;
  s += `<line x1="${x0 - 20}" y1="${y}" x2="${x1 + 30}" y2="${y}" stroke="#4a4458" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M${x1 + 30} ${y - 12} L${x1 + 48} ${y} L${x1 + 30} ${y + 12}z" fill="#4a4458"/>`;
  for (let v = min; v <= max; v += step) {
    const big = step === 5 ? v % 10 === 0 : v % (5 * step) === 0;
    s += `<line x1="${X(v)}" y1="${y - (big ? 26 : 16)}" x2="${X(v)}" y2="${y + (big ? 26 : 16)}" stroke="#4a4458" stroke-width="${big ? 5 : 3}" stroke-linecap="round"/>`;
  }
  marks.forEach((v) => { s += `<circle cx="${X(v)}" cy="${y}" r="13" fill="#ffb547" stroke="#fff" stroke-width="3"/>`; });
  labels.forEach((v) => { s += `<text x="${X(v)}" y="${y + 66}" text-anchor="middle" class="nl-label">${v}</text>`; });
  if (arrow !== null) s += `<path d="M${X(arrow)} ${y - 32} l-18 -30 h36z" fill="#f0719a"/>`;
  if (marker !== null) s += `<circle cx="${X(marker)}" cy="${y}" r="17" fill="#5aa9e6" stroke="#fff" stroke-width="4"/>`;
  if (solution !== null) s += `<circle cx="${X(solution)}" cy="${y}" r="19" fill="none" stroke="#4cc38a" stroke-width="6"/><text x="${X(solution)}" y="${y - 40}" text-anchor="middle" class="nl-label sol">${solution}</text>`;
  s += `<rect class="nl-hit" x="0" y="0" width="${W}" height="170" fill="transparent"/>`;
  return `${s}</svg>`;
}

// Tipp auf den Zahlenstrahl -> nächster Strich
export function numberLineValueAt(svg, clientX, max = 10, step = 1) {
  const r = svg.getBoundingClientRect();
  // viewBox 1000 breit, preserveAspectRatio meet: echte Skalierung berechnen
  const scale = Math.min(r.width / 1000, r.height / 170);
  const offX = (r.width - 1000 * scale) / 2;
  const vx = (clientX - r.left - offX) / scale;
  const v = Math.round(((vx - 50) / 900) * (max / step)) * step;
  return Math.max(0, Math.min(max, v));
}

// ---------- Zifferntastatur ----------
export function padHtml() {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'];
  return `<div class="pad">${keys.map((k) => {
    if (k === 'del') return `<button class="key key-del" data-k="del" aria-label="Löschen">${ICON.del}</button>`;
    if (k === 'ok') return `<button class="key key-ok" data-k="ok" aria-label="Fertig">${ICON.check}</button>`;
    return `<button class="key" data-k="${k}">${k}</button>`;
  }).join('')}</div>`;
}

// ---------- Sprache ----------
let voice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return null;
  const vs = speechSynthesis.getVoices().filter((v) => v.localService !== false);
  const pref = (fn) => vs.find(fn);
  voice = pref((v) => v.lang === 'de-CH') || pref((v) => v.lang === 'de-DE' && /Anna|Petra|Helena/i.test(v.name))
    || pref((v) => v.lang === 'de-DE') || pref((v) => v.lang && v.lang.startsWith('de')) || null;
  return voice;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

// iPad/iPhone: Safari spricht erst, nachdem einmal direkt in einem Fingertipp
// gesprochen wurde. unlock() wird darum bei jedem Tipp aufgerufen (nur das erste Mal wirkt es).
let speechUnlocked = false;
// iPad im Stummmodus: Stimme und Töne bleiben sonst still. Mit «playback» und einer kurzen
// stillen Tondatei schaltet Safari auf normale Wiedergabe (wie bei Musik).
let silentEl = null;
export function wakeAudio() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ältere iPads */ }
  try {
    if (!silentEl) { silentEl = new Audio('./audio/stille.mp3'); silentEl.setAttribute('playsinline', ''); silentEl.preload = 'auto'; }
    const pr = silentEl.play(); if (pr && pr.catch) pr.catch(() => {});
  } catch (e) { /* egal */ }
}
let lastUtterance = null; // Referenz halten, sonst bricht Safari manchmal ab
export const speech = {
  enabled: true,
  onstate: null, // (sprichtGerade) => void, für den Lautsprecher-Knopf
  get available() { return 'speechSynthesis' in window; },
  unlock() {
    if (speechUnlocked || !this.available) return;
    speechUnlocked = true;
    wakeAudio();
    try {
      const u = new SpeechSynthesisUtterance('');
      u.lang = 'de-DE';
      speechSynthesis.speak(u);
    } catch (e) { /* egal */ }
  },
  speak(text) {
    if (!this.enabled || !text || !this.available) return;
    try {
      if (!voice) pickVoice();
      const busy = speechSynthesis.speaking || speechSynthesis.pending;
      if (busy) speechSynthesis.cancel();
      if (speechSynthesis.paused) speechSynthesis.resume();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = (voice && voice.lang) || 'de-DE'; if (voice) u.voice = voice;
      u.rate = 0.9; u.pitch = 1.05; u.volume = 1;
      u.onstart = () => this.onstate && this.onstate(true);
      u.onend = () => { if (lastUtterance === u && this.onstate) this.onstate(false); };
      u.onerror = u.onend;
      lastUtterance = u;
      // Safari verschluckt einen Satz, der direkt nach cancel() kommt
      if (busy && speechUnlocked) setTimeout(() => speechSynthesis.speak(u), 90);
      else speechSynthesis.speak(u);
    } catch (e) { /* ohne Sprache weiter */ }
  },
  // Mehrere Sätze nacheinander. on(i) läuft, wenn Satz i beginnt (zum Hervorheben), on(-1) am Schluss
  sequence(texts, on = () => {}) {
    if (!this.enabled || !this.available) return;
    this.speak(texts[0]);
    const first = lastUtterance; if (!first) return;
    const all = [first, ...texts.slice(1).map((text) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = first.lang; if (first.voice) u.voice = first.voice;
      u.rate = first.rate; u.pitch = first.pitch; return u;
    })];
    all.forEach((u, i) => {
      u.onstart = () => { if (this.onstate) this.onstate(true); if (lastUtterance === all[all.length - 1]) on(i); };
      u.onend = () => { if (i === all.length - 1 && lastUtterance === u) { on(-1); if (this.onstate) this.onstate(false); } };
      u.onerror = u.onend;
    });
    lastUtterance = all[all.length - 1];
    // speak() startet den ersten Satz nach einem Abbruch leicht verzögert, der Rest muss danach kommen
    setTimeout(() => { if (lastUtterance === all[all.length - 1]) all.slice(1).forEach((u) => speechSynthesis.speak(u)); }, 110);
  },
  // Für den Elternbereich: einfachster möglicher Test, direkt im Fingertipp, mit Bericht
  test(report) {
    const info = [];
    if (!this.available) { report('Dieser Browser hat keine Sprachausgabe.'); return; }
    const vs = speechSynthesis.getVoices();
    const de = vs.filter((v) => v.lang && v.lang.toLowerCase().startsWith('de'));
    info.push(`Stimmen: ${vs.length} (Deutsch: ${de.length})`);
    if (navigator.standalone) info.push('als App gestartet');
    let started = false; let err = '';
    wakeAudio();
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance('Hallo! So klingt die Stimme.');
      u.lang = 'de-DE';
      if (!voice) pickVoice();
      if (voice) { u.voice = voice; info.push(`Stimme: ${voice.name}`); }
      u.onstart = () => { started = true; };
      u.onerror = (e) => { err = e.error || 'Fehler'; };
      lastUtterance = u;
      speechSynthesis.speak(u);
      speechUnlocked = true;
    } catch (e) { err = String(e.message || e); }
    report(info.join(' · ') + ' · prüfe …');
    setTimeout(() => {
      const res = started || speechSynthesis.speaking ? 'Stimme hat gestartet' : 'Stimme hat NICHT gestartet';
      report(`${info.join(' · ')} · ${res}${err ? ` · Fehler: ${err}` : ''}`);
    }, 1500);
  },
  // Für den Elternbereich: welche Stimme wird benutzt?
  voiceInfo() {
    if (!this.available) return 'Dieser Browser kann nicht vorlesen.';
    if (!voice) pickVoice();
    return voice ? `${voice.name} (${voice.lang})` : 'Standardstimme Deutsch';
  },
  stop() { lastUtterance = null; try { speechSynthesis.cancel(); } catch (e) { /* egal */ } if (this.onstate) this.onstate(false); },
};

// ---------- Töne (Web Audio, keine Dateien) ----------
let ctx = null;
export const sound = {
  enabled: true,
  unlock() {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
    if (ctx && ctx.state === 'suspended') ctx.resume();
  },
  tone(freq, start, dur, type = 'sine', vol = 0.18) {
    if (!this.enabled || !ctx) return;
    const t0 = ctx.currentTime + start;
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + dur + 0.05);
  },
  right() { this.tone(660, 0, 0.18); this.tone(880, 0.1, 0.3); },
  soft() { this.tone(330, 0, 0.25, 'triangle', 0.12); },
  tap() { this.tone(520, 0, 0.06, 'sine', 0.06); },
  tick(low) { this.tone(low ? 620 : 1150, 0, 0.035, 'square', 0.03); },
  cuckoo(n = 1) { for (let i = 0; i < n; i += 1) { this.tone(784, i * 0.75, 0.28, 'triangle', 0.2); this.tone(622, i * 0.75 + 0.26, 0.38, 'triangle', 0.2); } },
  star(i = 0) { this.tone(784 + i * 196, 0, 0.35, 'triangle', 0.16); },
  fanfare() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.12, 0.35, 'triangle', 0.15)); },
};

// Kleines Konfetti / Funkeln
export function sparkle(el, n = 14) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !el) return;
  const r = el.getBoundingClientRect();
  const colors = ['#ffb547', '#4cc38a', '#5aa9e6', '#f0719a', '#9b7fe6'];
  for (let i = 0; i < n; i += 1) {
    const s = document.createElement('span');
    s.className = 'spark';
    s.style.left = `${r.left + r.width / 2}px`; s.style.top = `${r.top + r.height / 2}px`;
    s.style.background = colors[i % colors.length];
    const ang = (Math.PI * 2 * i) / n; const dist = 70 + Math.random() * 70;
    s.style.setProperty('--dx', `${Math.cos(ang) * dist}px`); s.style.setProperty('--dy', `${Math.sin(ang) * dist}px`);
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }
}

// Konfetti-Regen (bei Erfolgen), ruhig und kurz
export function confetti(n = 40) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#E5484D', '#3478F6', '#FFC531', '#22A866', '#8A5CF6', '#FF8FA8'];
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < n; i += 1) {
    const c = document.createElement('i');
    c.style.left = `${Math.random() * 100}%`;
    c.style.background = colors[i % colors.length];
    c.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
    c.style.setProperty('--x', `${Math.random() * 160 - 80}px`);
    c.style.animationDelay = `${Math.random() * 0.5}s`;
    c.style.animationDuration = `${1.8 + Math.random() * 1.2}s`;
    if (i % 3 === 0) c.style.borderRadius = '50%';
    box.appendChild(c);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3600);
}
