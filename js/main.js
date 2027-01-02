// Einstieg: Bildschirme der Kinderoberfläche und Ablauf einer Runde.
import * as store from './store.js';
import { WORLDS, SKILLS, SKILL_BY_ID, WORLD_BY_ID, BONUS_STICKERS } from './curriculum.js';
import { Session, worldProgress, worldUnlocked } from './engine.js';
import { TaskView, hasHint } from './tasks.js';
import { esc, $, $$, speech, sound, sparkle, confetti, padHtml } from './ui.js';
import { avatarHtml } from './avatars.js';
import { ICON, LANDMARK, STATIONS, mapSvg, LOGO_DOTS, AVATAR_TINT } from './art.js';
import { SPEED } from './speed.js';
import { showSpeedland, debugRun } from './speedland.js';
import { renderParents, modal } from './parents.js';
import { showUhrenland } from './uhrenland.js';
import { ClockTaskView, lessonFor, lessonKey, playLesson } from './uhr-tasks.js';
import { UHR_ART } from './uhr-art.js';

export const VERSION = '1.5.0';
const app = document.getElementById('app');
let current = null; // aktives Profil
let session = null;
let view = null;
let nextTimer = null; // Pause bis zur nächsten Aufgabe

const PRAISE = ['Super!', 'Toll gemacht!', 'Genau!', 'Richtig!', 'Prima!', 'Klasse!', 'Stark!'];
const speakable = (s) => String(s).replace(/−|-(?=\s)/g, ' minus ').replace(/×/g, ' mal ').replace(/(\d) : (\d)/g, '$1 geteilt durch $2').replace(/\+/g, ' plus ').replace(/=/g, ' ist ').replace(/</g, ' kleiner als ').replace(/>/g, ' grösser als ');
const tint = (p) => AVATAR_TINT[p.avatar] || '#FFF0D9';

function applySettings(p) {
  speech.enabled = p ? p.settings.voice !== false : true;
  sound.enabled = p ? p.settings.sound !== false : true;
}

// ---------- Profilwahl ----------
function showProfiles() {
  speech.stop(); current = null; applySettings(null);
  const d = store.get();
  app.innerHTML = `<div class="screen profiles">
    ${mapSvg({ path: false })}
    <header class="hero">
      ${LOGO_DOTS}
      <h1 class="app-title">Zahlen<span>reise</span></h1>
      <p class="subtitle">Wer rechnet heute?</p>
    </header>
    <div class="profile-grid">
      ${d.profiles.map((p, i) => `<button class="profile-tile" data-id="${p.id}" style="--i:${i};--tint:${tint(p)}">
        <span class="ptile-blob">${avatarHtml(p.avatar)}</span>
        <span class="pname">${esc(p.name)}</span>
        <span class="chip-star">${ICON.star}<b>${p.stars}</b></span></button>`).join('')}
      <button class="profile-tile parent-tile" id="parentTile" style="--i:${d.profiles.length}" aria-label="Elternbereich, gedrückt halten">
        <span class="parent-lock">${ICON.lock}</span><span class="pname">Eltern</span><span class="hold-hint">gedrückt halten</span>
        <svg class="hold-ring" viewBox="0 0 100 100" aria-hidden="true"><rect x="3" y="3" width="94" height="94" rx="16" pathLength="100"/></svg>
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
  const m = modal(`<div class="gate"><span class="gate-lock">${ICON.lock}</span><h2>Elternbereich</h2><p>Bitte löse die Rechnung:</p>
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

// ---------- Weltenkarte des Kindes ----------
function showHome(p) {
  current = p; applySettings(p);
  store.get().lastProfileId = p.id; store.save();
  const worlds = WORLDS.filter((w) => p.settings.worlds[w.id] !== false);
  const open = worlds.filter((w) => worldUnlocked(p, w.id));
  const onPath = open.filter((w) => !w.aside); // das Entdeckerdorf liegt neben dem Rechenweg
  const here = onPath.length ? onPath[onPath.length - 1].id : 'zahlen';
  const stations = worlds.map((w, i) => {
    const isOpen = worldUnlocked(p, w.id); const prog = worldProgress(p, w.id);
    const pos = STATIONS[w.id];
    return `<button class="station ${isOpen ? '' : 'locked'}" data-w="${w.id}" style="left:${pos.x}%;top:${pos.y}%;--wc:${w.color};--p:${Math.round(prog * 100)};--i:${i}" aria-label="${w.name}${isOpen ? '' : ', noch geschlossen'}">
      <span class="st-ring"><span class="st-disc">${LANDMARK[w.id]}</span></span>
      <span class="st-name">${w.name}</span>
      ${isOpen ? '' : `<span class="st-lock">${ICON.lock}</span>`}
      ${w.land && !p.clock.visited ? '<span class="st-new">Neu</span>' : ''}
      ${w.id === here ? `<span class="st-me" style="--tint:${tint(p)}">${avatarHtml(p.avatar)}</span>` : ''}
    </button>`;
  }).join('');
  // Speedland ist immer offen und zählt nicht zum Lernweg
  const speedStation = p.settings.worlds.speed === false ? '' : `<button class="station speed-station" data-w="speed" style="left:${STATIONS.speed.x}%;top:${STATIONS.speed.y}%;--wc:${SPEED.color};--p:100;--i:${worlds.length}" aria-label="${SPEED.name}">
      <span class="st-ring"><span class="st-disc">${LANDMARK.speed}</span></span><span class="st-name">${SPEED.name}</span></button>`;
  app.innerHTML = `<div class="screen home">
    <div class="map">${mapSvg()}${stations}${speedStation}</div>
    <header class="topbar floating">
      <button class="icon-btn" id="back" aria-label="Zurück zur Profilwahl">${ICON.back}</button>
      <div class="who" style="--tint:${tint(p)}">${avatarHtml(p.avatar)}<span>${esc(p.name)}</span></div>
      <div class="top-right">
        <button class="chip-btn" id="album" aria-label="Sticker-Album">${ICON.book}<b>${p.stickers.length}</b></button>
        <div class="chip-star big">${ICON.star}<b>${p.stars}</b></div>
      </div>
    </header>
    <button class="go-btn" id="go" aria-label="Los, gemischte Aufgaben">${ICON.play}<span>Los!</span></button>
  </div>`;
  $('#back', app).addEventListener('click', showProfiles);
  $('#go', app).addEventListener('click', () => startSession(null));
  $('#album', app).addEventListener('click', showAlbum);
  $$('.station', app).forEach((b) => b.addEventListener('click', () => {
    if (b.classList.contains('locked')) {
      b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle');
      sound.soft();
      speech.speak('Diese Welt öffnet sich bald. Übe weiter, dann geht sie auf!');
      return;
    }
    sound.tap();
    if (b.dataset.w === 'speed') { showSpeedland(app, p, showHome); return; }
    if (WORLD_BY_ID[b.dataset.w].land) { openLand(); return; }
    startSession(b.dataset.w);
  }));
  speech.speak(`Hallo ${p.name}!`);
}

// Uhrenland: eigene Karte, jede Station übt ein Thema
function openLand() { showUhrenland(app, current, { onHome: showHome, onStart: (skillId) => startSession('uhr', skillId) }); }
// Zurück auf die Karte, von der die Runde gestartet wurde
function leaveSession() {
  clearTimeout(nextTimer);
  if (session.worldId === 'uhr') openLand(); else showHome(current); }

// ---------- Runde ----------
function startSession(worldId, skillId = null) {
  sound.unlock(); clearTimeout(nextTimer);
  session = new Session(current, worldId, skillId); view = null;
  const n = session.length;
  const w = worldId ? WORLD_BY_ID[worldId] : null;
  app.innerHTML = `<div class="screen play" style="--wc:${w ? w.color : '#6C4CF1'}">
    <header class="topbar">
      <button class="icon-btn" id="quit" aria-label="Beenden">${ICON.close}</button>
      <div class="trail" aria-label="Fortschritt">
        <span class="trail-line"></span>
        ${Array.from({ length: n }, (_, i) => `<span class="pd" data-i="${i}"></span>`).join('')}
        <span class="trail-me" id="trailMe" style="--tint:${tint(current)}">${avatarHtml(current.avatar)}</span>
      </div>
      <div class="tools"><button class="icon-btn" id="film" aria-label="Erklärung nochmals ansehen">${ICON.film}</button><button class="icon-btn" id="hint" aria-label="Hilfe">${ICON.bulb}</button><button class="icon-btn say-btn" id="say" aria-label="Nochmal vorlesen">${ICON.speaker}</button></div>
    </header>
    <main class="play-main">
      <section class="stage" id="stageWrap">
        ${w ? `<span class="stage-mark" aria-hidden="true">${skillId ? UHR_ART[SKILL_BY_ID[skillId].art] : LANDMARK[w.id]}</span>` : ''}
        <div class="stage-inner" id="stage"></div>
        <span class="buddy" id="buddy" style="--tint:${tint(current)}">${avatarHtml(current.avatar)}</span>
      </section>
      <aside class="side" id="side"></aside>
    </main>
    <div class="toast" id="toast"></div></div>`;
  $('#quit', app).addEventListener('click', confirmQuit);
  $('#say', app).addEventListener('click', () => view && sayTask());
  $('#film', app).addEventListener('click', () => { if (view && !view.locked && !$('.lesson', app)) { session.useHint(); playLesson(app, current, view.task.skill, view.task.level, sayTask); } });
  $('#hint', app).addEventListener('click', () => {
    if (!view || view.locked) return;
    session.useHint(); view.showHint(); buddy('think');
    if (view instanceof ClockTaskView) return; // spricht selber
    const h = view.task.hint;
    speech.speak(h && h.kind === 'text' ? h.text : 'Schau, das hilft dir.');
  });
  nextTask();
}

function buddy(mood) {
  const b = $('#buddy', app); if (!b) return;
  b.classList.remove('happy', 'think', 'cheer'); void b.offsetWidth; b.classList.add(mood);
}

function confirmQuit() {
  const m = modal(`<div class="quit"><h2>Aufhören?</h2><p class="muted">Dein Fortschritt ist gespeichert.</p><div class="row"><button class="pill big yes">Ja</button><button class="pill big primary no">Weiter rechnen</button></div></div>`);
  $('.yes', m.el).addEventListener('click', () => { m.close(); store.save(); leaveSession(); });
  $('.no', m.el).addEventListener('click', () => m.close());
}

function updateProgressDots() {
  const n = session.length;
  $$('.pd', app).forEach((d, i) => {
    const r = session.results[i];
    d.className = `pd ${r ? (r.correct ? 'ok' : 'tried') : ''} ${i === session.index ? 'now' : ''}`;
  });
  const me = $('#trailMe', app);
  if (me) me.style.left = `${(Math.min(session.index, n - 1) / (n - 1)) * 100}%`;
}

function nextTask() {
  const task = session.next();
  updateProgressDots();
  if (!task) { finishSession(); return; }
  openTask(task);
  const clock = task.view === 'uhr';
  $('#hint', app).style.visibility = clock || hasHint(task) ? 'visible' : 'hidden';
  $('#film', app).style.display = clock ? '' : 'none';
  $('#buddy', app).classList.remove('happy', 'think', 'cheer');
  // Neue Stufe im Uhrenland: zuerst der Erklärfilm, dann die Aufgabe
  const seen = current.clock.seen;
  if (clock && !seen[lessonKey(task)] && lessonFor(task.skill, task.level)) {
    playLesson(app, current, task.skill, task.level, () => { seen[lessonKey(task)] = true; store.save(); session.current.start = Date.now(); sayTask(); });
    return;
  }
  sayTask(); // direkt, damit es auf dem iPad im Fingertipp passiert
}

function openTask(task) {
  const View = task.view === 'uhr' ? ClockTaskView : TaskView;
  const main = $('.play-main', app); main.classList.remove('wide'); main.classList.toggle('uhr-main', task.view === 'uhr');
  view = new View($('#stage', app), $('#side', app), task, { onSubmit, onHint: () => session.useHint(), kid: current });
}
function sayTask() { if (view.say) view.say(); else speech.speak(view.task.speak); }

function toast(text) {
  const t = $('#toast', app); if (!t) return;
  t.textContent = text; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
}

function onSubmit(value) {
  if (!view || view.locked) return;
  const res = session.answer(value);
  store.save();
  if (!res.final) {
    sound.soft(); view.feedback('retry', res.message); speech.speak(res.message); buddy('think');
    return;
  }
  if (res.correct) {
    const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    sound.right(); view.feedback('right', praise); speech.speak(praise); buddy('happy');
    sparkle($('.feedback', app));
    const up = res.events.find((e) => e.type === 'levelUp' || e.type === 'mastered');
    if (up) { toast(up.type === 'mastered' ? `${SKILL_BY_ID[up.skill].name}: geschafft!` : 'Neue Stufe!'); confetti(40); }
    updateProgressDots();
    nextTimer = setTimeout(nextTask, Math.max(view.hold || 0, up ? 1800 : 1300));
  } else {
    sound.soft(); view.showSolution(); buddy('think');
    speech.speak(`Schau, so geht es: ${view.task.explainSay || speakable(view.task.explain || '')}`);
    updateProgressDots();
    $('#side', app).insertAdjacentHTML('beforeend', `<button class="next-btn" id="nextBtn">Weiter ${ICON.next}</button>`);
    $('#nextBtn', app).addEventListener('click', nextTask);
  }
}

// Station im Uhrenland mit ihren drei Stufen-Sternen
function finishStation(id) {
  const st = current.skills[id] || { level: 1 }; const done = st.mastered ? 3 : st.level - 1;
  return `<div class="fin-station"><span>${UHR_ART[SKILL_BY_ID[id].art]}</span>${[0, 1, 2].map((i) => `<i class="${i < done ? 'on' : ''}" style="--i:${i}">${ICON.star}</i>`).join('')}</div>`;
}

function finishSession() {
  const r = session.finish();
  store.save(); store.backup();
  const p = current; const wid = session.worldId; const sid = session.skillId;
  const msgs = [];
  r.events.filter((e) => e.type === 'levelUp').forEach((e) => msgs.push(`${SKILL_BY_ID[e.skill].name}: neue Stufe`));
  r.events.filter((e) => e.type === 'mastered').forEach((e) => msgs.push(`${SKILL_BY_ID[e.skill].name}: geschafft!`));
  if (r.events.some((e) => e.type === 'reviewOk')) msgs.push('Gut wiederholt!');
  const labels = r.perfect ? ['Fertig gespielt', 'Sorgfältig', 'Alles richtig!']
    : ['Fertig gespielt', r.careful ? 'Sorgfältig' : '', r.progress ? 'Weitergekommen' : ''].filter(Boolean);
  app.innerHTML = `<div class="screen finish">
    <div class="rays" aria-hidden="true"></div>
    <span class="finish-me" style="--tint:${tint(p)}">${avatarHtml(p.avatar)}</span>
    <h1>Geschafft, ${esc(p.name)}!</h1>
    <div class="big-stars">${[0, 1, 2].map((i) => `<div class="star-slot ${i === 1 ? 'mid' : ''}"><span class="bstar ${i < r.stars ? 'won' : ''}" style="--d:${0.35 + i * 0.45}s">${ICON.star}</span><small>${i < r.stars ? esc(labels[i] || '') : ''}</small></div>`).join('')}</div>
    ${r.newStickers.length ? `<div class="new-stickers"><p>Neuer Sticker!</p>${r.newStickers.map((s) => `<span class="sticker-big">${s}</span>`).join('')}</div>` : ''}
    ${sid ? finishStation(sid) : ''}
    ${msgs.length ? `<ul class="msgs">${[...new Set(msgs)].map((m) => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}
    <div class="row"><button class="pill big" id="again">${ICON.again} Nochmal</button><button class="pill big primary" id="home">${ICON.home} Zur Karte</button></div></div>`;
  for (let i = 0; i < r.stars; i += 1) setTimeout(() => sound.star(i), 350 + i * 450);
  setTimeout(() => confetti(r.stars * 25 + (r.newStickers.length ? 30 : 0)), 300 + r.stars * 450);
  if (r.newStickers.length) setTimeout(() => sound.fanfare(), 300 + r.stars * 450);
  speech.speak(`Geschafft! Du hast ${r.stars === 1 ? 'einen Stern' : `${r.stars} Sterne`} bekommen.`);
  $('#again', app).addEventListener('click', () => startSession(wid, sid));
  $('#home', app).addEventListener('click', leaveSession);
}

// ---------- Album ----------
function showAlbum() {
  const p = current;
  const skillStickers = SKILLS.map((s) => ({ s: s.sticker, label: s.name, w: s.world }));
  const bonus = BONUS_STICKERS.map((s, i) => ({ s, label: `${(i + 1) * 15} Sterne`, w: null }));
  const cell = (x, i) => {
    const has = p.stickers.includes(x.s); const wc = x.w ? WORLD_BY_ID[x.w].color : '#FFC531';
    return `<div class="sticker ${has ? 'has' : ''}" style="--wc:${wc};--i:${i}"><span class="st">${has ? x.s : '?'}</span><small>${esc(x.label)}</small></div>`;
  };
  app.innerHTML = `<div class="screen album">
    <header class="topbar"><button class="icon-btn" id="back" aria-label="Zurück">${ICON.back}</button><h2>Album von ${esc(p.name)}</h2><div class="chip-star big">${ICON.star}<b>${p.stars}</b></div></header>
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
  // Ton und Stimme bei jedem Fingertipp freischalten (iPad braucht das)
  const unlockAll = () => { sound.unlock(); speech.unlock(); };
  ['touchend', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, unlockAll, { capture: true, passive: true }));
  speech.onstate = (on) => { const b = document.getElementById('say'); if (b) b.classList.toggle('speaking', on); };
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !new URLSearchParams(location.search).has('nosw')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
    // Neue Version: neu laden, sobald gerade keine Runde läuft
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) return;
      const tryReload = () => { if (!document.querySelector('.screen.play')) location.reload(); else setTimeout(tryReload, 3000); };
      tryReload();
    });
  }
}

boot();

// Nur für automatische Tests: ?debug=1 löst die aktuelle Aufgabe
if (new URLSearchParams(location.search).has('debug')) {
  window.__speedRun = debugRun;
  window.__show = (task) => { if (!$('.play', app)) startSession(null); $$('.lesson', app).forEach((x) => x.remove()); openTask(task); return view; };
  window.__task = () => (session && $('.play', app) ? session.current.task : null);
  window.__gen = (id, level) => SKILL_BY_ID[id].gen(level);
  window.__solve = () => view && !view.locked && onSubmit(view.task.answer);
}
