// Speedland: Auswahl, Punkte-Blitz, Minuten-Runden und Ergebnis.
import * as store from './store.js';
import { SPEED, RANGES, FORMATS, FORMAT_BY_ID, TEMPO_MS, BLITZ_TASKS, MINUTE_MS, nextTempo, startTempo, tempoText, speedTask, usesMinus, recordOf, finishSpeed } from './speed.js';
import { dotsHtml, padHtml, esc, $, $$, speech, sound, sparkle, confetti } from './ui.js';
import { ICON, LANDMARK, SPEED_ART, mapSvg, AVATAR_TINT } from './art.js';
import { avatarHtml } from './avatars.js';
import { modal } from './parents.js';

let app; let kid; let goHome;
let run = null; // laufende Runde
const tint = () => AVATAR_TINT[kid.avatar] || '#FFF0D9';

export function showSpeedland(root, profile, onHome) {
  app = root; kid = profile; goHome = onHome; run = null;
  const range = kid.speed.range;
  app.innerHTML = `<div class="screen speed-menu" style="--wc:${SPEED.color}">
    ${mapSvg({ path: false })}
    <header class="topbar"><button class="icon-btn" id="back" aria-label="Zurück zur Karte">${ICON.back}</button>
      <h2 class="speed-title"><span>${LANDMARK.speed}</span>Speedland</h2>
      <div class="chip-star big">${ICON.star}<b>${kid.stars}</b></div></header>
    <div class="ranges" role="group" aria-label="Zahlenraum">${RANGES.map((r) => `<button class="range ${r === range ? 'on' : ''}" data-r="${r}" aria-pressed="${r === range}"><small>bis</small>${r}</button>`).join('')}</div>
    <div class="formats">${FORMATS.map((f, i) => {
    const rec = recordOf(kid, f.id, range);
    return `<button class="format" data-f="${f.id}" style="--i:${i}"><span class="format-art">${SPEED_ART[f.id]}</span><b>${f.name}</b>
      <span class="format-rec">${rec ? `${ICON.trophy} ${f.id === 'blitz' ? tempoText(rec) : rec}` : 'Neu'}</span></button>`;
  }).join('')}</div></div>`;
  $('#back', app).addEventListener('click', () => goHome(kid));
  $$('.range', app).forEach((b) => b.addEventListener('click', () => {
    kid.speed.range = Number(b.dataset.r); store.save(); sound.tap();
    showSpeedland(app, kid, goHome);
    speech.speak(`Zahlen bis ${b.dataset.r}`);
  }));
  $$('.format', app).forEach((b) => b.addEventListener('click', () => start(b.dataset.f)));
}

// ---------- Ablauf ----------
// Alle Timer laufen über die Runde: nach dem Verlassen passiert nichts mehr,
// und bei offener Aufhören-Frage oder verdeckter App steht die Zeit still.
function ticker(r, onTick) {
  let last = performance.now();
  const id = setInterval(() => {
    if (r !== run) { clearInterval(id); return; }
    const now = performance.now(); const dt = Math.min(250, now - last); last = now;
    if (!r.paused && !document.hidden && onTick(dt) === false) clearInterval(id);
  }, 50);
}
function after(r, ms, fn) {
  let left = ms;
  ticker(r, (dt) => { left -= dt; if (left > 0) return true; fn(); return false; });
}

function start(formatId) {
  sound.unlock();
  const range = kid.speed.range;
  const r = { format: formatId, range, minus: usesMinus(kid), correct: 0, tasks: 0, score: 0, level: startTempo(recordOf(kid, formatId, range)), results: [], used: 0, locked: true, paused: false, task: null };
  run = r;
  const blitz = formatId === 'blitz';
  const head = blitz
    ? `<div class="trail"><span class="trail-line"></span>${Array.from({ length: BLITZ_TASKS }, () => '<span class="pd"></span>').join('')}<span class="trail-me" id="trailMe" style="--tint:${tint()}">${avatarHtml(kid.avatar)}</span></div>`
    : `<div class="timebar" aria-hidden="true"><span class="time-fill" id="timeFill"></span><span class="time-me" id="timeMe">${avatarHtml(kid.avatar)}</span></div><div class="chip-star big score-chip">${ICON.check}<b id="score">0</b></div>`;
  app.innerHTML = `<div class="screen play speed-play" style="--wc:${SPEED.color};--tint:${tint()}">
    <header class="topbar"><button class="icon-btn" id="quit" aria-label="Beenden">${ICON.close}</button>${head}
      <div class="tools"><button class="icon-btn say-btn" id="say" aria-label="Nochmal vorlesen">${ICON.speaker}</button></div></header>
    <main class="play-main"><section class="stage"><div class="stage-inner" id="stage"><div class="countdown" id="count"></div></div></section>
      <aside class="side" id="side">${blitz ? padHtml() : `<div class="numpad n${range}">${Array.from({ length: range }, (_, i) => `<button class="key" data-n="${i + 1}">${i + 1}</button>`).join('')}</div>`}</aside></main></div>`;
  $('#quit', app).addEventListener('click', () => quit(r));
  $('#say', app).addEventListener('click', () => speech.speak(FORMAT_BY_ID[formatId].say));
  if (blitz) $$('.key', app).forEach((k) => k.addEventListener('click', () => typeKey(r, k.dataset.k)));
  else $$('.key', app).forEach((k) => k.addEventListener('click', () => answerMinute(r, Number(k.dataset.n), k)));
  speech.speak(FORMAT_BY_ID[formatId].say); // direkt im Fingertipp (iPad)
  countdown(r, 3, () => (blitz ? nextBlitz(r) : startMinute(r)));
}

function countdown(r, n, done) {
  if (n === 0) { done(); return; }
  $('#count', app).innerHTML = `<span>${n}</span>`;
  sound.tap();
  after(r, 1000, () => countdown(r, n - 1, done));
}

function quit(r) {
  r.paused = true;
  const m = modal('<div class="quit"><h2>Aufhören?</h2><div class="row"><button class="pill big yes">Ja</button><button class="pill big primary no">Weiter spielen</button></div></div>');
  $('.yes', m.el).addEventListener('click', () => { m.close(); speech.stop(); showSpeedland(app, kid, goHome); });
  $('.no', m.el).addEventListener('click', () => { m.close(); r.paused = false; });
}

const field = (cap, n) => dotsHtml({ cap, segments: [{ count: n, cls: 'five' }] });
const newTask = (r) => { r.task = speedTask(r.format, r.range, { minus: r.minus, lastKey: r.task && r.task.key }); };

// ---------- Punkte-Blitz ----------
function nextBlitz(r) {
  if (r !== run) return;
  if (r.tasks >= BLITZ_TASKS) { finish(r); return; }
  newTask(r); r.value = ''; r.locked = true;
  $$('.pd', app).forEach((d, i) => { d.className = `pd ${r.results[i] === undefined ? '' : r.results[i] ? 'ok' : 'tried'} ${i === r.tasks ? 'now' : ''}`; });
  $('#trailMe', app).style.left = `${(r.tasks / (BLITZ_TASKS - 1)) * 100}%`;
  const old = $('.next-btn', app); if (old) old.remove();
  $('#stage', app).innerHTML = `<div class="blitz-field" id="field">${field(r.task.cap, 0)}</div>
    <div class="answer-line"><span class="blank"></span></div>
    <div class="tempo" aria-label="Tempo ${r.level} von ${TEMPO_MS.length}"><span class="tempo-ic">${ICON.bolt}</span>${TEMPO_MS.map((_, i) => `<i class="${i < r.level ? 'on' : ''}" style="--h:${i}"></i>`).join('')}<b>${tempoText(r.level)}</b></div>
    <div class="feedback" aria-live="polite"></div>`;
  $('#field', app).classList.add('ready');
  after(r, 900, () => flash(r));
}

function flash(r) {
  const f = $('#field', app);
  f.classList.remove('ready');
  f.innerHTML = field(r.task.cap, r.task.answer);
  r.locked = false;
  // Ab dem ersten gezeichneten Bild messen, damit auch 0,3 s wirklich 0,3 s sind
  requestAnimationFrame((t0) => {
    const loop = (t) => {
      if (r !== run || !f.isConnected || r.locked) return;
      if (t - t0 >= TEMPO_MS[r.level - 1]) { f.innerHTML = field(r.task.cap, 0); return; }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
}

function typeKey(r, k) {
  if (r !== run || r.locked) return;
  if (k === 'ok') { if (r.value) answerBlitz(r); return; }
  sound.tap();
  if (k === 'del') r.value = r.value.slice(0, -1);
  else if (r.value.length < 2) r.value = r.value === '0' ? k : r.value + k;
  const b = $('.blank', app); b.textContent = r.value; b.className = `blank ${r.value ? 'has' : ''}`;
}

function answerBlitz(r) {
  r.locked = true;
  const { answer, cap } = r.task;
  const ok = Number(r.value) === answer;
  r.tasks += 1; r.results.push(ok);
  $('#field', app).innerHTML = field(cap, answer); // Auflösung: Punkte wieder zeigen
  const b = $('.blank', app); const fb = $('.feedback', app);
  if (ok) {
    r.correct += 1; r.score = Math.max(r.score, r.level);
    b.classList.add('right'); fb.className = 'feedback right'; fb.textContent = 'Richtig!';
    sound.right(); sparkle(fb);
  } else {
    $('.dots', app).classList.add('numbered');
    b.textContent = answer; b.className = 'blank solution';
    fb.className = 'feedback solution'; fb.textContent = `Es waren ${answer}`;
    sound.soft(); speech.speak(answer === 1 ? 'Es war ein Punkt.' : `Es waren ${answer} Punkte.`);
  }
  r.level = nextTempo(r.level, ok);
  if (ok) after(r, 1100, () => nextBlitz(r));
  else {
    $('#side', app).insertAdjacentHTML('beforeend', `<button class="next-btn">Weiter ${ICON.next}</button>`);
    $('.next-btn', app).addEventListener('click', () => { speech.stop(); nextBlitz(r); });
  }
}

// ---------- Minuten-Runden ----------
function startMinute(r) {
  nextMinute(r);
  ticker(r, (dt) => {
    r.used += dt;
    const left = Math.max(0, 1 - r.used / MINUTE_MS);
    $('#timeFill', app).style.transform = `scaleX(${left})`;
    $('#timeMe', app).style.left = `${left * 100}%`;
    if (left > 0) return true;
    r.locked = true; finish(r); return false;
  });
}

function nextMinute(r) {
  if (r !== run) return;
  newTask(r); r.locked = false;
  const t = r.task;
  $$('.key', app).forEach((k) => k.classList.remove('hit', 'miss'));
  $('#stage', app).innerHTML = t.kind === 'dots' ? `<div class="blitz-field">${field(t.cap, t.answer)}</div>`
    : `<div class="equation"><span class="tok num">${t.a}</span><span class="tok op">${t.op === '-' ? '−' : '+'}</span><span class="tok num">${t.b}</span></div>`;
}

function answerMinute(r, value, key) {
  if (r !== run || r.locked) return;
  r.locked = true; r.tasks += 1;
  const ok = value === r.task.answer;
  if (ok) { r.correct += 1; r.score = r.correct; $('#score', app).textContent = r.correct; sound.right(); } else { key.classList.add('miss'); sound.soft(); }
  $(`.key[data-n="${r.task.answer}"]`, app).classList.add('hit');
  // Falsch: richtige Zahl kurz zeigen. Die Pause macht blosses Raten langsamer als Hinschauen.
  after(r, ok ? 200 : 1300, () => nextMinute(r));
}

// ---------- Ergebnis ----------
function finish(r) {
  const res = finishSpeed(kid, { format: r.format, range: r.range, correct: r.correct, tasks: r.tasks, score: r.score, seconds: Math.round(r.format === 'blitz' ? r.tasks * 5 : MINUTE_MS / 1000) });
  run = null;
  store.save(); store.backup();
  const blitz = r.format === 'blitz';
  const labels = ['Fertig gespielt', ...(res.careful ? ['Gut geschaut'] : []), ...(res.progress ? [res.isRecord ? 'Neuer Rekord' : 'Höchstes Tempo'] : res.perfect ? ['Alles richtig!'] : [])];
  const big = blitz ? (r.score ? tempoText(r.score) : '–') : r.correct;
  app.innerHTML = `<div class="screen finish speed-finish"><div class="rays" aria-hidden="true"></div>
    <span class="finish-me" style="--tint:${tint()}">${avatarHtml(kid.avatar)}</span>
    <h1>${blitz ? `Geschafft, ${esc(kid.name)}!` : 'Zeit um!'}</h1>
    <div class="speed-score"><span>${blitz ? ICON.bolt : ICON.check}</span><b>${big}</b><small>${blitz ? 'Schnellster Blitz' : 'richtig'}</small></div>
    <p class="speed-rec">${ICON.trophy} ${res.isRecord ? 'Neuer Rekord!' : `Dein Rekord: ${blitz ? (res.record ? tempoText(res.record) : '–') : res.record}`}</p>
    <div class="big-stars">${[0, 1, 2].map((i) => `<div class="star-slot ${i === 1 ? 'mid' : ''}"><span class="bstar ${i < res.stars ? 'won' : ''}" style="--d:${0.35 + i * 0.45}s">${ICON.star}</span><small>${i < res.stars ? labels[i] : ''}</small></div>`).join('')}</div>
    ${res.newStickers.length ? `<div class="new-stickers"><p>Neuer Sticker!</p>${res.newStickers.map((s) => `<span class="sticker-big">${s}</span>`).join('')}</div>` : ''}
    <div class="row"><button class="pill big" id="again">${ICON.again} Nochmal</button><button class="pill big primary" id="menu">${ICON.home} Speedland</button></div></div>`;
  for (let i = 0; i < res.stars; i += 1) setTimeout(() => sound.star(i), 350 + i * 450);
  if (res.stars) setTimeout(() => confetti(res.isRecord ? 80 : 40), 300 + res.stars * 450);
  const text = blitz ? `Geschafft! ${r.correct} von ${r.tasks} richtig.` : `Zeit um! Du hast ${r.correct} richtig.`;
  speech.speak(res.isRecord ? `${text} Neuer Rekord!` : text);
  $('#again', app).addEventListener('click', () => start(r.format));
  $('#menu', app).addEventListener('click', () => showSpeedland(app, kid, goHome));
}

// Nur für automatische Tests (?debug=1)
export const debugRun = () => run;
