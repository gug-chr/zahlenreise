// Einstieg: Bildschirme der Kinderoberfläche und Ablauf einer Runde.
import * as store from './store.js';
import { WORLDS, SKILLS, SKILL_BY_ID, WORLD_BY_ID, BONUS_STICKERS } from './curriculum.js';
import { Session, worldProgress, worldUnlocked } from './engine.js';
import { TaskView, hasHint } from './tasks.js';
import { esc, $, $$, speech, sound, sparkle, padHtml } from './ui.js';
import { avatarHtml } from './avatars.js';
import { renderParents, modal } from './parents.js';

export const VERSION = '1.0.0';
const app = document.getElementById('app');
let current = null; // aktives Profil
let session = null;
let view = null;

const PRAISE = ['Super!', 'Toll gemacht!', 'Genau!', 'Richtig!', 'Prima!', 'Klasse!', 'Stark!'];
const speakable = (s) => String(s).replace(/−|-(?=\s)/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' ist ').replace(/</g, ' kleiner als ').replace(/>/g, ' grösser als ');

function applySettings(p) {
  speech.enabled = p ? p.settings.voice !== false : true;
  sound.enabled = p ? p.settings.sound !== false : true;
}

// ---------- Profilwahl ----------
function showProfiles() {
  speech.stop(); current = null; applySettings(null);
  const d = store.get();
  app.innerHTML = `<div class="screen profiles">
    <header class="hero"><h1 class="app-title">Zahlen<span>reise</span></h1><p class="subtitle">Wer rechnet heute?</p></header>
    <div class="profile-grid">
      ${d.profiles.map((p) => `<button class="profile-tile" data-id="${p.id}">${avatarHtml(p.avatar)}<span class="pname">${esc(p.name)}</span><span class="pstars">⭐ ${p.stars}</span></button>`).join('')}
      <button class="profile-tile parent-tile" id="parentTile" aria-label="Elternbereich, gedrückt halten">
        <span class="avatar emoji">🔒</span><span class="pname">Eltern</span><span class="hold-hint">gedrückt halten</span><span class="hold-ring"></span>
      </button>
    </div></div>`;
  $$('.profile-tile[data-id]', app).forEach((b) => b.addEventListener('click', () => {
    sound.unlock(); showHome(store.profile(b.dataset.id));
  }));
  bindHold($('#parentTile', app), openParentGate);
}

// Langes Drücken (1.2 s) für den Elternbereich
function bindHold(el, cb) {
  let timer = null;
  const start = (e) => { e.preventDefault(); el.classList.add('holding'); timer = setTimeout(() => { el.classList.remove('holding'); cb(); }, 1200); };
  const stop = () => { clearTimeout(timer); el.classList.remove('holding'); };
  el.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => el.addEventListener(ev, stop));
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}

function openParentGate() {
  const a = 6 + Math.floor(Math.random() * 4); const b = 6 + Math.floor(Math.random() * 4);
  let val = '';
  const m = modal(`<div class="gate"><h2>Elternbereich</h2><p>Bitte löse die Rechnung:</p>
    <div class="equation small"><span class="tok num">${a}</span><span class="tok op">×</span><span class="tok num">${b}</span><span class="tok op">=</span><span class="blank" id="gateBlank"></span></div>
    ${padHtml()}<button class="pill" id="gateCancel">Abbrechen</button></div>`);
  const blankEl = $('#gateBlank', m.el);
  $$('.key', m.el).forEach((k) => k.addEventListener('click', () => {
    const v = k.dataset.k;
    if (v === 'del') val = val.slice(0, -1);
    else if (v === 'ok') {
      if (Number(val) === a * b) { m.close(); showParents(); return; }
      val = ''; blankEl.classList.add('wrong'); setTimeout(() => blankEl.classList.remove('wrong'), 600);
    } else if (val.length < 2) val += v;
    blankEl.textContent = val;
  }));
  $('#gateCancel', m.el).addEventListener('click', () => m.close());
}

function showParents() {
  speech.stop();
  renderParents(app, { onClose: showProfiles, version: VERSION });
}

// ---------- Startseite des Kindes ----------
function showHome(p) {
  current = p; applySettings(p);
  store.get().lastProfileId = p.id; store.save();
  const worlds = WORLDS.filter((w) => p.settings.worlds[w.id] !== false);
  app.innerHTML = `<div class="screen home">
    <header class="topbar">
      <button class="icon-btn" id="back" aria-label="Zurück">⬅️</button>
      <div class="who">${avatarHtml(p.avatar)}<span>${esc(p.name)}</span></div>
      <div class="star-count">⭐ <b>${p.stars}</b></div>
    </header>
    <div class="home-main">
      <div class="home-left">
        <button class="go-btn" id="go"><span class="go-icon">▶</span><span>Los!</span></button>
        <button class="album-btn" id="album">📒 <span>Album</span> <b>${p.stickers.length}</b></button>
      </div>
      <div class="world-grid">
        ${worlds.map((w) => {
          const open = worldUnlocked(p, w.id); const prog = Math.round(worldProgress(p, w.id) * 100);
          return `<button class="world-card ${open ? '' : 'locked'}" data-w="${w.id}" style="--wc:${w.color}">
            <span class="w-icon">${w.icon}</span><span class="w-name">${w.name}</span>
            <span class="w-bar"><span style="width:${prog}%"></span></span>
            ${open ? '' : '<span class="w-lock">🔒</span>'}</button>`;
        }).join('')}
      </div>
    </div></div>`;
  $('#back', app).addEventListener('click', showProfiles);
  $('#go', app).addEventListener('click', () => startSession(null));
  $('#album', app).addEventListener('click', showAlbum);
  $$('.world-card', app).forEach((b) => b.addEventListener('click', () => {
    if (b.classList.contains('locked')) {
      b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle');
      speech.speak('Diese Welt öffnet sich bald. Übe weiter, dann geht sie auf!');
      return;
    }
    startSession(b.dataset.w);
  }));
  speech.speak(`Hallo ${p.name}!`);
}

// ---------- Runde ----------
function startSession(worldId) {
  sound.unlock();
  session = new Session(current, worldId);
  const n = session.length;
  app.innerHTML = `<div class="screen play">
    <header class="topbar">
      <button class="icon-btn" id="quit" aria-label="Beenden">✕</button>
      <div class="progress-dots">${Array.from({ length: n }, (_, i) => `<span class="pd" data-i="${i}"></span>`).join('')}</div>
      <div class="tools"><button class="icon-btn" id="hint" aria-label="Hilfe">💡</button><button class="icon-btn" id="say" aria-label="Vorlesen">🔊</button></div>
    </header>
    <main class="play-main"><section class="stage" id="stage"></section><aside class="side" id="side"></aside></main>
    <div class="toast" id="toast"></div></div>`;
  $('#quit', app).addEventListener('click', confirmQuit);
  $('#say', app).addEventListener('click', () => view && speech.speak(view.task.speak));
  $('#hint', app).addEventListener('click', () => {
    if (!view || view.locked) return;
    session.useHint(); view.showHint();
    speech.speak('Schau, das hilft dir.');
  });
  nextTask();
}

function confirmQuit() {
  const m = modal(`<div class="quit"><h2>Aufhören?</h2><div class="row"><button class="pill big yes">Ja</button><button class="pill big no">Weiter rechnen</button></div></div>`);
  $('.yes', m.el).addEventListener('click', () => { m.close(); store.save(); showHome(current); });
  $('.no', m.el).addEventListener('click', () => m.close());
}

function updateProgressDots() {
  $$('.pd', app).forEach((d, i) => {
    const r = session.results[i];
    d.className = `pd ${r ? (r.correct ? 'ok' : 'tried') : ''} ${i === session.index ? 'now' : ''}`;
  });
}

function nextTask() {
  const task = session.next();
  updateProgressDots();
  if (!task) { finishSession(); return; }
  view = new TaskView($('#stage', app), $('#side', app), task, { onSubmit, onHint: () => session.useHint() });
  $('#hint', app).style.visibility = hasHint(task) ? 'visible' : 'hidden';
  setTimeout(() => speech.speak(task.speak), 250);
}

function toast(text) {
  const t = $('#toast', app); if (!t) return;
  t.textContent = text; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
}

function onSubmit(value) {
  if (!view || view.locked) return;
  const res = session.answer(value);
  store.save();
  if (!res.final) {
    sound.soft(); view.feedback('retry', res.message); speech.speak(res.message);
    return;
  }
  if (res.correct) {
    const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    sound.right(); view.feedback('right', `✓ ${praise}`); speech.speak(praise);
    sparkle($('.feedback', app));
    const up = res.events.find((e) => e.type === 'levelUp' || e.type === 'mastered');
    if (up) toast(up.type === 'mastered' ? `🏅 ${SKILL_BY_ID[up.skill].name}: geschafft!` : '⬆️ Neue Stufe!');
    updateProgressDots();
    setTimeout(nextTask, up ? 1700 : 1200);
  } else {
    sound.soft(); view.showSolution();
    speech.speak(`Schau, so geht es: ${speakable(view.task.explain || '')}`);
    updateProgressDots();
    $('#side', app).insertAdjacentHTML('beforeend', '<button class="next-btn" id="nextBtn">Weiter ➜</button>');
    $('#nextBtn', app).addEventListener('click', nextTask);
  }
}

function finishSession() {
  const r = session.finish();
  store.save(); store.backup();
  const p = current;
  const msgs = [];
  r.events.filter((e) => e.type === 'levelUp').forEach((e) => msgs.push(`⬆️ ${SKILL_BY_ID[e.skill].name}: neue Stufe`));
  r.events.filter((e) => e.type === 'mastered').forEach((e) => msgs.push(`🏅 ${SKILL_BY_ID[e.skill].name}: geschafft!`));
  if (r.events.some((e) => e.type === 'reviewOk')) msgs.push('🔁 Gut wiederholt!');
  const labels = ['Fertig gespielt', r.careful ? 'Sorgfältig' : '', r.progress ? 'Weitergekommen' : ''];
  app.innerHTML = `<div class="screen finish">
    <h1>Geschafft, ${esc(p.name)}!</h1>
    <div class="big-stars">${[0, 1, 2].map((i) => `<div class="star-slot"><span class="bstar ${i < r.stars ? 'won' : ''}" style="animation-delay:${0.3 + i * 0.45}s">⭐</span><small>${i < r.stars ? esc(labels.filter(Boolean)[i] || '') : ''}</small></div>`).join('')}</div>
    ${r.newStickers.length ? `<div class="new-stickers"><p>Neuer Sticker!</p>${r.newStickers.map((s) => `<span class="sticker-big">${s}</span>`).join('')}</div>` : ''}
    ${msgs.length ? `<ul class="msgs">${msgs.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}
    <div class="row"><button class="pill big" id="again">🔁 Nochmal</button><button class="pill big primary" id="home">🏠 Fertig</button></div></div>`;
  for (let i = 0; i < r.stars; i += 1) setTimeout(() => sound.star(i), 300 + i * 450);
  if (r.newStickers.length) setTimeout(() => sound.fanfare(), 300 + r.stars * 450);
  speech.speak(`Geschafft! Du hast ${r.stars === 1 ? 'einen Stern' : `${r.stars} Sterne`} bekommen.`);
  const wid = session.worldId;
  $('#again', app).addEventListener('click', () => startSession(wid));
  $('#home', app).addEventListener('click', () => showHome(p));
}

// ---------- Album ----------
function showAlbum() {
  const p = current;
  const skillStickers = SKILLS.map((s) => ({ s: s.sticker, label: s.name, world: WORLD_BY_ID[s.world].icon }));
  const bonus = BONUS_STICKERS.map((s, i) => ({ s, label: `${(i + 1) * 15} Sterne`, world: '⭐' }));
  const cell = (x) => { const has = p.stickers.includes(x.s); return `<div class="sticker ${has ? 'has' : ''}"><span class="st">${has ? x.s : '?'}</span><small>${x.world} ${esc(x.label)}</small></div>`; };
  app.innerHTML = `<div class="screen album">
    <header class="topbar"><button class="icon-btn" id="back" aria-label="Zurück">⬅️</button><h2>📒 Album von ${esc(p.name)}</h2><div class="star-count">⭐ <b>${p.stars}</b></div></header>
    <div class="album-scroll"><h3>Für Gelerntes</h3><div class="sticker-grid">${skillStickers.map(cell).join('')}</div>
    <h3>Für Sterne</h3><div class="sticker-grid">${bonus.map(cell).join('')}</div></div></div>`;
  $('#back', app).addEventListener('click', () => showHome(p));
  speech.speak(`Du hast ${p.stickers.length} Sticker gesammelt.`);
}

// ---------- Start ----------
function boot() {
  store.load();
  store.requestPersistence();
  showProfiles();
  document.addEventListener('pointerdown', () => sound.unlock(), { once: true });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

boot();

// Nur für automatische Tests: ?debug=1 löst die aktuelle Aufgabe
if (new URLSearchParams(location.search).has('debug')) {
  window.__solve = () => view && !view.locked && onSubmit(view.task.answer);
}
