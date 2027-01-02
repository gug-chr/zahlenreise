// Uhrenland: eigene Karte mit Uhrturm und acht Stationen, dazu Spieluhr, Uhren-Paare und Zeitgefühl.
import * as store from './store.js';
import { esc, $, $$, speech, sound, sparkle, confetti } from './ui.js';
import { ICON, AVATAR_TINT } from './art.js';
import { avatarHtml } from './avatars.js';
import { shuffle, say } from './basics.js';
import { skillsOfWorld } from './curriculum.js';
import { skillProgress, skillAvailable, awardStars } from './engine.js';
import { uhrenlandSvg, UHR_ART, kuckuck } from './uhr-art.js';
import { Dial, clockHtml, timeChip, digitalHtml } from './uhr.js';
import { mod, time, noon, timeSay, digitalSay, dayScene, skyPart } from './zeit.js';
import { scene } from './uhr-tasks.js';

let app; let kid; let go; // go: { onHome, onStart }
let timers = [];
const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
const clear = () => { timers.forEach(clearTimeout); timers = []; speech.stop(); };
const tint = () => AVATAR_TINT[kid.avatar] || '#FFF0D9';
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const timeOfDay = (t) => { const h = Math.floor(mod(t, 1440) / 60); return h < 5 || h >= 22 ? 'in der Nacht' : h < 11 ? 'am Morgen' : h < 14 ? 'am Mittag' : h < 18 ? 'am Nachmittag' : 'am Abend'; };

// Lage der Stationen in der Landschaft (viewBox 1000 x 700)
const SPOT = { uhr_tag: [382, 212], uhr_stunde: [548, 236], uhr_voll: [714, 206], uhr_halb: [880, 236], uhr_viertel: [880, 430], uhr_minuten: [714, 412], uhr_digital: [548, 436], uhr_dauer: [382, 420] };
const GAMES = [
  { id: 'spieluhr', name: 'Spieluhr', art: 'spieluhr', say: 'Die Spieluhr. Dreh an den Zeigern und schau, was passiert!' },
  { id: 'paare', name: 'Uhren-Paare', art: 'memory', say: 'Finde zwei Karten mit der gleichen Zeit!' },
  { id: 'gefuehl', name: 'Zeitgefühl', art: 'sand' },
];

// Empfohlene Station: die erste, die offen ist und noch nicht sitzt
function nextStation(list) {
  return list.find((s) => !(kid.skills[s.id] || {}).mastered && s.prereq.every((p) => skillProgress(kid, p.skill) >= p.min))
    || list.find((s) => !(kid.skills[s.id] || {}).mastered) || null;
}

export function showUhrenland(root, profile, actions) {
  app = root; kid = profile; go = actions; clear();
  if (!kid.clock.visited) { kid.clock.visited = true; store.save(); }
  const list = skillsOfWorld('uhr'); const next = nextStation(list); const t = nowMin();
  const done = list.filter((s) => (kid.skills[s.id] || {}).mastered).length;
  app.innerHTML = `<div class="screen uland sky-${skyPart(t)}"><div class="ul-scroll"><div class="ul-scene">${uhrenlandSvg(skyPart(t))}
      <button class="tower" id="tower" aria-label="Wie spät ist es jetzt?"><span class="tower-bird">${kuckuck('froh')}</span><span class="tower-clock">${clockHtml(t, { mini: true, label: 'Turmuhr', rim: '#fff' })}</span></button>
      ${list.map((s, i) => {
    const st = kid.skills[s.id] || { level: 1, n: 0 }; const [x, y] = SPOT[s.id]; const steps = st.mastered ? 3 : st.level - 1;
    return `<button class="ustation ${st.mastered ? 'done' : ''} ${next === s ? 'next' : ''} ${skillAvailable(kid, s.id) || next === s ? '' : 'later'}" data-s="${s.id}" style="left:${x / 10}%;top:${y / 7}%;--i:${i};--p:${Math.round(skillProgress(kid, s.id) * 100)}" aria-label="${esc(s.name)}, ${steps} von 3 Stufen geschafft">
        <span class="us-ring"><span class="us-disc">${UHR_ART[s.art]}</span></span><span class="us-name">${esc(s.name)}</span>
        <span class="us-pips">${[0, 1, 2].map((k) => `<i class="${k < steps ? 'on' : ''}">${ICON.star}</i>`).join('')}</span>
        ${next === s ? `<span class="st-me" style="--tint:${tint()}">${avatarHtml(kid.avatar)}</span>` : ''}</button>`;
  }).join('')}</div>
    <div class="ul-dock">${GAMES.map((g, i) => `<button class="ugame" data-g="${g.id}" style="--i:${i}"><span>${UHR_ART[g.art]}</span><b>${g.name}</b></button>`).join('')}
      <button class="go-btn ul-go" id="go" aria-label="Los, gemischte Uhr-Aufgaben">${ICON.play}<span>Los!</span></button></div></div>
    <header class="topbar floating"><button class="icon-btn" id="back" aria-label="Zurück zur grossen Karte">${ICON.back}</button>
      <div class="chip-star big">${ICON.star}<b>${kid.stars}</b></div></header></div>`;
  // Jede Station, die sitzt, lässt am Turm ein Fenster leuchten
  list.forEach((s, i) => { const w = $(`.ul-win[data-w="${i}"]`, app); if (w && (kid.skills[s.id] || {}).mastered) w.classList.add('lit'); });
  $('#back', app).addEventListener('click', () => { clear(); go.onHome(kid); });
  $('#go', app).addEventListener('click', () => { clear(); go.onStart(null); });
  $('#tower', app).addEventListener('click', cuckoo);
  $$('.ustation', app).forEach((b) => b.addEventListener('click', () => { sound.tap(); clear(); go.onStart(b.dataset.s); }));
  $$('.ugame', app).forEach((b) => b.addEventListener('click', () => { sound.tap(); openGame(b.dataset.g); }));
  const tick = () => { const c = $('.tower-clock', app); if (!c) return; c.innerHTML = clockHtml(nowMin(), { mini: true, label: 'Turmuhr', rim: '#fff' }); later(tick, 15000); };
  later(tick, 15000);
  speech.speak(done === list.length ? `Wow, ${kid.name}! Alle Turmfenster leuchten.` : `Willkommen im Uhrenland! Tippe auf das Bild mit deinem Tier.`);
}

// Kuckuck ruft und sagt die echte Uhrzeit, auf fünf Minuten genau
function cuckoo() {
  const b = $('#tower', app); if (b.classList.contains('call')) return;
  const t = Math.round(nowMin() / 5) * 5;
  b.classList.add('call'); sound.unlock(); sound.cuckoo(2);
  later(() => speech.speak(`Kuckuck! Jetzt ist es ${timeSay(t)}.`), 1500);
  later(() => b.classList.remove('call'), 5200);
}

function openGame(id) { clear(); const g = GAMES.find((x) => x.id === id); sound.unlock(); ({ spieluhr: showToy, paare: showPairs, gefuehl: showFeel }[id])(); if (id !== 'gefuehl') speech.speak(g.say); }
const back = () => showUhrenland(app, kid, go);
const gameTop = (title, extra = '') => `<header class="topbar"><button class="icon-btn" id="back" aria-label="Zurück ins Uhrenland">${ICON.back}</button><h2>${title}</h2><div class="tools">${extra}</div></header>`;

// ---------- Spieluhr: ein ganzer Tag zum Drehen ----------
const SKIES = [[0, '#1E2359', '#3A3E86'], [300, '#2F3375', '#6A5AA8'], [390, '#F79A6B', '#FFD9A0'], [480, '#8FD3F8', '#FFF0CF'], [720, '#55B8F2', '#CDEEFF'], [1000, '#7CC8F2', '#FFEFC2'], [1110, '#F2805A', '#FFC777'], [1200, '#6B4A9A', '#F08C7A'], [1290, '#262A66', '#4A4690'], [1440, '#1E2359', '#3A3E86']];
const mix = (a, b, k) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)).join(',')})`;
function showToy() {
  app.innerHTML = `<div class="screen toy"><div class="toy-sky" aria-hidden="true"><i class="toy-stars"></i><span class="toy-sun"></span><span class="toy-moon"></span>
      <svg class="toy-hills" viewBox="0 0 1000 220" preserveAspectRatio="none"><path d="M0 120 L120 40 L210 110 L330 10 L460 120 L600 50 L720 118 L860 24 L1000 110 V220 H0Z" class="h1"/><path d="M0 150 C 200 90, 380 160, 560 130 S 860 100, 1000 140 V220 H0Z" class="h2"/></svg></div>
    ${gameTop('', `<button class="icon-btn" id="ring" aria-label="Minuten zeigen">${UHR_ART.minuten}</button><button class="icon-btn say-btn" id="say" aria-label="Uhrzeit vorlesen">${ICON.speaker}</button>`)}
    <main class="toy-main"><div class="dial teach"></div>
      <div class="toy-side"><div class="toy-scene"></div><div class="toy-time"></div>
        <div class="row"><button class="pill primary" id="run">${ICON.play} Ein Tag</button><button class="pill" id="real">${ICON.clock} Jetzt</button></div></div></main></div>`;
  let last = ''; let chip = -1; let dial = null;
  const sky = $('.toy-sky', app);
  const draw = (t) => {
    const d = mod(t, 1440); const i = SKIES.findIndex((x) => x[0] > d); const a = SKIES[i - 1]; const b = SKIES[i]; const k = (d - a[0]) / (b[0] - a[0]);
    sky.style.background = `linear-gradient(${mix(a[1], b[1], k)}, ${mix(a[2], b[2], k)} 80%)`;
    const dark = d < 330 || d > 1230 ? 1 : d < 400 ? (400 - d) / 70 : d > 1150 ? (d - 1150) / 80 : 0; sky.style.setProperty('--dark', dark);
    const place = (el, p) => { el.style.left = `${5 + p * 90}%`; el.style.top = `${54 - Math.sin(Math.PI * p) * 45}%`; el.style.opacity = p < 0 || p > 1 ? 0 : 1; };
    place($('.toy-sun', app), (d - 360) / 840); place($('.toy-moon', app), mod(d - 1170, 1440) / 660);
    const s = dayScene(d); if (s[1] + s[0] !== last) { last = s[1] + s[0]; const box = $('.toy-scene', app); box.innerHTML = scene(s[1], kid); box.classList.remove('pop-in'); void box.offsetWidth; box.classList.add('pop-in'); }
    const r = Math.round(d); if (r !== chip) { chip = r; $('.toy-time', app).innerHTML = digitalHtml(r) + (r % 5 ? '' : timeChip(r)); }
  };
  const tell = () => { const t = Math.round(dial.value / 5) * 5; speech.speak(`${timeSay(t)} ${timeOfDay(t)}. ${dayScene(t)[2]}`); };
  const stopRun = () => { dial.stop(); $('#run', app).innerHTML = `${ICON.play} Ein Tag`; running = false; };
  let running = false;
  dial = new Dial($('.dial', app), 420, {}, { drag: true, day: true, onChange: draw, onDrop: () => { if (running) stopRun(); tell(); } });
  draw(420);
  $('.dial', app).addEventListener('pointerdown', () => { if (running) stopRun(); });
  $('#back', app).addEventListener('click', () => { dial.stop(); back(); });
  $('#say', app).addEventListener('click', tell);
  $('#ring', app).addEventListener('click', () => { dial.setOpts({ ring: !dial.opts.ring, pie: !dial.opts.ring }); sound.tap(); });
  $('#real', app).addEventListener('click', () => { stopRun(); dial.animateTo(dial.t + mod(nowMin() - dial.t, 1440), 1800).then((ok) => { if (ok && !running) tell(); }); });
  $('#run', app).addEventListener('click', async () => {
    if (running) { stopRun(); return; }
    running = true; speech.stop(); $('#run', app).innerHTML = `${ICON.close} Stopp`; $('.dial', app).classList.add('touched');
    // Ein Tag in kurzen Etappen, damit das Tempo gleich bleibt
    const from = Math.round(dial.t); for (let i = 1; i <= 24 && running; i += 1) { const seg = dial.linearTo(from + i * 60, 1500); await seg; }
    if (running && dial.el.isConnected) stopRun();
  });
}

// ---------- Uhren-Paare: zwei Karten mit der gleichen Zeit ----------
function pairTimes() {
  const p = (id) => skillProgress(kid, id); const mins = [0, 0];
  if (p('uhr_halb') >= 0.3) mins.push(30, 30); if (p('uhr_viertel') >= 0.3) mins.push(15, 45);
  const out = new Set(); const n = p('uhr_voll') >= 0.3 ? 6 : 4; // am Anfang weniger Karten
  while (out.size < n) out.add(time(1 + Math.floor(Math.random() * 12), mins[Math.floor(Math.random() * mins.length)]));
  return [...out];
}
function showPairs() {
  const times = pairTimes(); const dig = skillProgress(kid, 'uhr_digital') >= 0.3;
  const cards = shuffle(times.flatMap((t) => [{ t, clock: true, html: clockHtml(t, { label: '' }) }, { t, html: dig && Math.random() < 0.5 ? digitalHtml(noon(t)) : timeChip(t) }]));
  let open = []; let found = 0; let busy = false;
  app.innerHTML = `<div class="screen pairs">${gameTop('Uhren-Paare', `<div class="chip-star big">${ICON.check}<b id="found">0</b><small>/ ${times.length}</small></div>`)}
    <main class="pair-grid n${cards.length}">${cards.map((c, i) => `<button class="pcard" data-i="${i}" style="--i:${i}" aria-label="Karte ${i + 1}"><span class="pc-in"><span class="pc-back">${UHR_ART.spieluhr}</span><span class="pc-front">${c.html}</span></span></button>`).join('')}</main></div>`;
  $('#back', app).addEventListener('click', back);
  $$('.pcard', app).forEach((b) => b.addEventListener('click', () => {
    const c = cards[Number(b.dataset.i)]; if (busy || b.classList.contains('open')) return;
    b.classList.add('open'); open.push(b);
    // Uhren sprechen nicht, sonst liesse sich nur nach Gehör spielen. Wortkarten lesen sich vor
    if (c.clock) { speech.stop(); sound.tick(true); later(() => sound.tick(false), 180); } else { sound.tap(); speech.speak(timeSay(c.t)); }
    b.setAttribute('aria-label', timeSay(c.t));
    if (open.length < 2) return;
    const [x, y] = open; open = [];
    if (cards[Number(x.dataset.i)].t === c.t) {
      found += 1; $('#found', app).textContent = found;
      later(() => { [x, y].forEach((z) => z.classList.add('pair')); sparkle(y); sound.right(); speech.speak(`${timeSay(c.t)}!`); }, 450);
      if (found === times.length) later(() => pairsDone(), 1500);
    } else { busy = true; later(() => speech.speak(`${timeSay(cards[Number(x.dataset.i)].t)} und ${timeSay(c.t)}.`), 700); later(() => { [x, y].forEach((z) => { z.classList.remove('open'); z.setAttribute('aria-label', `Karte ${Number(z.dataset.i) + 1}`); }); busy = false; }, 3000); }
  }));
}
function pairsDone() {
  awardStars(kid, 1); store.save(); confetti(50); sound.fanfare();
  speech.speak(`Super, ${kid.name}! Alle Paare gefunden. Dafür gibt es einen Stern.`);
  $('.pairs', app).insertAdjacentHTML('beforeend', `<div class="pair-end"><span class="kk-big">${kuckuck('jubelt')}</span><span class="bstar won" style="--d:.2s">${ICON.star}</span><div class="row"><button class="pill big" id="again">${ICON.again} Nochmal</button><button class="pill big primary" id="land">${ICON.home} Uhrenland</button></div></div>`);
  $('#again', app).addEventListener('click', () => openGame('paare')); $('#land', app).addEventListener('click', back);
}

// ---------- Zeitgefühl: Sekunden spüren. Ohne Sterne, es gibt kein Falsch ----------
function showFeel(sec = 5) {
  const size = [[5, 'fünf'], [10, 'zehn'], [20, 'zwanzig']];
  app.innerHTML = `<div class="screen feel">${gameTop('Zeitgefühl', `<button class="icon-btn say-btn" id="say" aria-label="Erklärung">${ICON.speaker}</button>`)}
    <div class="ranges">${size.map(([n]) => `<button class="range ${n === sec ? 'on' : ''}" data-n="${n}" aria-pressed="${n === sec}">${n}<small>Sek.</small></button>`).join('')}</div>
    <main class="feel-main"><div class="feel-card" id="watch"><div class="glass"><i class="sand-top"></i><i class="sand-run"></i><i class="sand-bot"></i></div><button class="pill big primary" id="see">${ICON.eye} Zuschauen</button></div>
      <div class="feel-card"><button class="feel-btn wait" id="feel" aria-label="Start und Stopp">${kuckuck('froh')}<b>Start</b></button><div class="feel-res"></div></div></main></div>`;
  const word = size.find((x) => x[0] === sec)[1]; const glass = $('.glass', app); const btn = $('#feel', app); const res = $('.feel-res', app);
  glass.style.setProperty('--sec', `${sec}s`);
  let t0 = 0; let showing = false; let ready = false;
  const explain = () => speech.speak(`Wie lange dauern ${word} Sekunden? Schau zuerst der Sanduhr zu.`);
  $('#back', app).addEventListener('click', back); $('#say', app).addEventListener('click', explain);
  explain();
  $$('.range', app).forEach((b) => b.addEventListener('click', () => { clear(); sound.tap(); showFeel(Number(b.dataset.n)); }));
  $('#see', app).addEventListener('click', () => {
    if (showing || t0) return; showing = true; speech.stop(); glass.classList.remove('run'); void glass.offsetWidth; glass.classList.add('run');
    for (let i = 1; i <= sec; i += 1) later(() => sound.tick(i % 5 === 0), i * 1000);
    later(() => { showing = false; ready = true; btn.classList.remove('wait'); sound.right(); speech.speak(`Das waren ${word} Sekunden. Jetzt du! Augen zu, tippe auf Start, und nochmals, wenn du denkst, dass ${word} Sekunden vorbei sind.`); }, sec * 1000);
  });
  btn.addEventListener('click', () => {
    if (showing) return;
    if (!ready) { explain(); return; }
    if (!t0) { speech.stop(); sound.tap(); t0 = performance.now(); btn.classList.add('on'); btn.innerHTML = `${kuckuck('schlaeft')}<b>Stopp</b>`; res.innerHTML = ''; return; }
    const used = (performance.now() - t0) / 1000; t0 = 0; btn.classList.remove('on');
    const off = used / sec; const close = Math.abs(off - 1) <= 0.15;
    btn.innerHTML = `${kuckuck(close ? 'jubelt' : 'froh')}<b>Nochmal</b>`;
    const max = Math.max(used, sec) * 1.05; const num = used.toFixed(1).replace('.', ',');
    res.innerHTML = `<div class="bar"><i style="--w:${(sec / max) * 100}%;--c:#FFC531"></i><b>${sec}</b></div><div class="bar"><i style="--w:${(used / max) * 100}%;--c:${close ? '#1E9A5C' : '#3478F6'}"></i><b>${num}</b></div>`;
    if (close) { sound.fanfare(); sparkle(btn); } else sound.star(0);
    speech.speak(close ? `Wow! Fast genau ${word} Sekunden.` : off < 1 ? `Das waren ${say(Math.max(1, Math.round(used)))} Sekunden. Warte noch ein bisschen länger.` : `Das waren ${say(Math.round(used))} Sekunden. Tippe ein bisschen früher.`);
  });
}
