// Prüft alle Aufgaben-Generatoren und das Lernsystem. Start: node tests/run-tests.mjs
import { SKILLS, WORLDS, BONUS_STICKERS, validateTask } from '../js/curriculum.js';
import { Session, recordResult, worldUnlocked, applyPreset, PRESETS, PACES, scoreFor, awardStars } from '../js/engine.js';
import { RANGES, FORMATS, TEMPO_MS, speedTask, nextTempo, startTempo, finishSpeed, recordOf } from '../js/speed.js';
import { newProfile, load } from '../js/store.js';
import { CLOCK_SKILLS, LESSONS } from '../js/uhr-skills.js';
import { timeSay, timeText, digitalText, digitalSay, noon } from '../js/zeit.js';

let fails = 0;
const check = (cond, msg) => { if (!cond) { fails += 1; console.error('FEHLER:', msg); } };

// 1) Jede Kompetenz, jede Stufe, 3000 Aufgaben: korrekt und eindeutig
for (const s of SKILLS) {
  for (let level = 1; level <= s.levels.length; level += 1) {
    const keys = new Set();
    for (let i = 0; i < 3000; i += 1) {
      const t = s.gen(level);
      const errs = validateTask(t);
      if (errs.length) { check(false, `${s.id} L${level}: ${errs.join(', ')} ${JSON.stringify(t.tokens || t.items || t.display || t.row || t.left)}`); break; }
      check(t.key && t.speak, `${s.id} L${level}: key/speak fehlt`);
      keys.add(t.key);
    }
    check(keys.size >= 3, `${s.id} L${level}: zu wenig Abwechslung (${keys.size})`);
    console.log(`${s.id.padEnd(14)} Stufe ${level}: ${String(keys.size).padStart(3)} verschiedene Aufgaben`);
  }
}

// 2) Lernsystem: sicheres Kind steigt auf, schwaches steigt ab
const p = newProfile('Test', 'esel');
for (let i = 0; i < 5; i += 1) recordResult(p, 'plus10', 1);
check(p.skills.plus10.level === 2, 'Aufstieg nach 5 richtigen');
recordResult(p, 'plus10', 0); recordResult(p, 'plus10', 0); recordResult(p, 'plus10', 0.5);
check(p.skills.plus10.level === 1, 'Abstieg nach Fehlern');
for (let i = 0; i < 5; i += 1) recordResult(p, 'plus10', 1);
for (let i = 0; i < 5; i += 1) recordResult(p, 'plus10', 1);
for (let i = 0; i < 6; i += 1) recordResult(p, 'plus10', 1);
check(p.skills.plus10.mastered, 'beherrscht nach Stufe 3');
check(p.stickers.includes('🦊'), 'Sticker vergeben');
recordResult(p, 'plus10', 0, p.skills.plus10.due + 1); recordResult(p, 'plus10', 0, p.skills.plus10.due + 2);
check(!p.skills.plus10.mastered, 'beherrscht aufgehoben nach 2 Fehlern beim Auffrischen');

// 3) Simulation: Kinder mit verschiedenem Können, 40 Runden
function simulate(ability, rounds = 40) {
  const kid = newProfile('Sim', 'hase');
  let tasks = 0;
  for (let r = 0; r < rounds; r += 1) {
    const s = new Session(kid, null);
    let t;
    while ((t = s.next())) {
      tasks += 1;
      const lvlPenalty = (t.level - 1) * 0.08;
      const p1 = Math.max(0.05, ability - lvlPenalty);
      let res = s.answer(Math.random() < p1 ? t.answer : '__falsch__');
      if (!res.final) res = s.answer(Math.random() < p1 + 0.2 ? t.answer : '__falsch__');
    }
    const fin = s.finish();
    check(fin.stars >= 1 && fin.stars <= 3, 'Sterne 1..3');
  }
  const mastered = Object.values(kid.skills).filter((x) => x.mastered).length;
  const worlds = WORLDS.map((w) => w.id).filter((w) => worldUnlocked(kid, w));
  return { tasks, mastered, worlds: worlds.join(','), stars: kid.stars, stickers: kid.stickers.length };
}
for (const a of [0.95, 0.8, 0.6, 0.4]) console.log(`Simulation Können ${a}:`, simulate(a));

// 4) Keine sofortige Wiederholung derselben Aufgabe
const kid = newProfile('Rep', 'maus');
const s = new Session(kid, 'zahlen'); let last = null; let repeats = 0; let t;
for (let r = 0; r < 5; r += 1) { const ss = new Session(kid, 'zahlen'); while ((t = ss.next())) { if (t.key === last && !t.isRetry) repeats += 1; last = t.key; ss.answer(t.answer); } ss.finish(); }
check(repeats === 0, `direkte Wiederholungen: ${repeats}`);

// 5) Startpunkte: gültige Aufgaben, offene Welten
for (const k of Object.keys(PRESETS)) {
  const pp = newProfile('P', 'esel'); applyPreset(pp, k);
  const s2 = new Session(pp, null); let t2;
  while ((t2 = s2.next())) { check(validateTask(t2).length === 0, `Preset ${k}`); s2.answer(t2.answer); }
  console.log(`Startpunkt ${k}: offene Welten`, WORLDS.map((w) => w.id).filter((w) => worldUnlocked(pp, w)).join(','));
}

// 6) Speedland: Aufgaben richtig und mit einer Taste beantwortbar, Tempo, Rekorde, Sterne
for (const f of FORMATS) for (const r of RANGES) for (const minus of [false, true]) {
  let prev = null; let sawMinus = false;
  for (let i = 0; i < 3000; i += 1) {
    const x = speedTask(f.id, r, { minus, lastKey: prev });
    check(Number.isInteger(x.answer) && x.answer >= 1 && x.answer <= r, `Speed ${f.id}/${r}: Antwort ${x.answer}`);
    check(x.key !== prev, `Speed ${f.id}/${r}: Wiederholung`);
    check(f.kinds.includes(x.kind), `Speed ${f.id}: falsche Art`);
    if (x.kind === 'calc') {
      check((x.op === '+' ? x.a + x.b : x.a - x.b) === x.answer && x.a >= 1 && x.b >= 1 && x.a <= r, `Speed Rechnung ${x.key}`);
      if (x.op === '-') sawMinus = true;
    }
    prev = x.key;
  }
  check(sawMinus === (minus && f.kinds.includes('calc')), `Speed ${f.id}/${r}: Minus ${minus}`);
}
check(TEMPO_MS.every((v, i) => !i || v < TEMPO_MS[i - 1]), 'Tempo wird kürzer');
check(nextTempo(1, false) === 1 && nextTempo(10, true) === 10 && nextTempo(4, true) === 5 && nextTempo(4, false) === 3, 'Tempo-Stufen');
check(startTempo(0) === 1 && startTempo(10) === 7, 'Start-Tempo');
const sp = newProfile('Speed', 'trex'); sp.stars = 13;
const s1 = finishSpeed(sp, { format: 'punkte', range: 10, correct: 9, tasks: 10, score: 9, seconds: 60 });
check(s1.stars === 3 && s1.isRecord && recordOf(sp, 'punkte', 10) === 9 && recordOf(sp, 'punkte', 20) === 0, 'Speed Rekord');
check(sp.stars === 16 && s1.newStickers.length === 1, 'Speed Bonus-Sticker bei 15 Sternen');
const s3 = finishSpeed(sp, { format: 'punkte', range: 10, correct: 5, tasks: 10, score: 5, seconds: 60 });
check(s3.stars === 1 && !s3.isRecord && recordOf(sp, 'punkte', 10) === 9, 'Speed kein Rekord');
check(finishSpeed(sp, { format: 'mix', range: 5, correct: 0, tasks: 0, score: 0, seconds: 60 }).stars === 0 && sp.history.length === 2, 'Speed ohne Antwort zählt nicht');
check(Object.keys(sp.skills).length === 0, 'Speed verändert Lernstand nicht');

// 7) Alles richtig = immer 3 Sterne, auch wenn keine neue Stufe erreicht wird
for (const pace of Object.keys(PACES)) {
  const kid7 = newProfile('Stern', 'esel'); kid7.settings.pace = pace;
  let ohneAufstieg = 0;
  for (let r = 0; r < 60; r += 1) {
    const s7 = new Session(kid7, null); let t7; let i = 0;
    while ((t7 = s7.next())) { if (i % 4 === 0) s7.useHint(); s7.answer(t7.answer); i += 1; }
    const f7 = s7.finish(); if (!f7.progress) ohneAufstieg += 1;
    check(f7.stars === 3 && f7.perfect, `alles richtig, aber ${f7.stars} Sterne (${pace})`);
  }
  check(ohneAufstieg > 0, 'Sterne-Test deckt Runden ohne Aufstieg ab');
}
const s8 = new Session(newProfile('Fehler', 'esel'), 'zahlen'); let t8;
while ((t8 = s8.next())) { let r8 = s8.answer('__falsch__'); if (!r8.final) r8 = s8.answer('__falsch__'); }
check(s8.finish().stars === 1, 'alles falsch gibt 1 Stern');
check(finishSpeed(sp, { format: 'punkte', range: 10, correct: 5, tasks: 5, score: 5, seconds: 60 }).stars === 3, 'Speed alles richtig ohne Rekord');

// 8) Wer alles im ersten Versuch löst, kann jede Kompetenz bei jedem Tempo abschliessen
for (const pace of Object.keys(PACES)) for (const sk of SKILLS) for (const ms of [5000, 60000]) {
  const kid8 = newProfile('Max', 'maus'); kid8.settings.pace = pace;
  for (let i = 0; i < 80 && !(kid8.skills[sk.id] || {}).mastered; i += 1) {
    const q = sk.gen((kid8.skills[sk.id] || { level: 1 }).level);
    recordResult(kid8, sk.id, scoreFor({ correct: true, attempts: 1, ms, isChoice: q.input === 'choice' && q.choices.length <= 2 }));
  }
  check(kid8.skills[sk.id].mastered, `${sk.id} ist bei Tempo ${pace} nie zu schaffen`);
}

// 9) Bestehende Lernstände: Fortschritt bleibt, neue Welten sind dabei, offene Welten bleiben offen
globalThis.localStorage = { d: {}, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; } };
const alt = newProfile('Alt', 'hase'); applyPreset(alt, 'mitte1'); alt.stars = 300; alt.stickers = ['🐞', ...BONUS_STICKERS.slice(0, 15)];
['hundert', 'mal', 'alltag', 'uhr'].forEach((w) => delete alt.settings.worlds[w]); alt.settings.worlds.plus = false;
localStorage.setItem('zahlenreise.v1', JSON.stringify({ schema: 1, profiles: [alt] }));
const neu = load().profiles[0];
check(JSON.stringify(neu.skills) === JSON.stringify(alt.skills) && neu.stars === 300 && neu.stickers.length === 16, 'Lernstand bleibt beim Update');
check(neu.settings.worlds.plus === false && ['hundert', 'mal', 'alltag', 'uhr'].every((w) => neu.settings.worlds[w] === true), 'neue Welten sind eingeschaltet');
check(awardStars(neu, 3).length === 5 && awardStars(neu, 3).length === 0, 'neue Sterne-Sticker werden nachgeholt, aber nur einmal');
const stickers = [...SKILLS.map((x) => x.sticker), ...BONUS_STICKERS];
check(new Set(stickers).size === stickers.length, 'jeder Sticker kommt nur einmal vor');
const klasse2 = newProfile('K2', 'maus'); applyPreset(klasse2, 'klasse2'); check(worldUnlocked(klasse2, 'hundert'), '2. Klasse: Hunderterland offen');
const mitte2 = newProfile('M2', 'maus'); applyPreset(mitte2, 'mitte2'); check(worldUnlocked(mitte2, 'mal'), 'Mitte 2. Klasse: Mal-Garten offen');

// 10) Uhrenland: Uhrzeiten in Worten, alter Uhr-Lernstand, gemischte Runden, jede Stufe mit Erklärfilm
const worte = { 0: 'zwölf Uhr', 60: 'ein Uhr', 75: 'Viertel nach eins', 90: 'halb zwei', 105: 'Viertel vor zwei', 200: 'zwanzig nach drei', 205: 'fünf vor halb vier', 215: 'fünf nach halb vier', 220: 'zwanzig vor vier', 710: 'zehn vor zwölf', 750: 'halb eins' };
Object.entries(worte).forEach(([t10, w]) => check(timeSay(Number(t10)) === w, `Uhrzeit ${t10}: ${timeSay(Number(t10))} statt ${w}`));
check(timeText(210) === 'halb 4' && digitalText(930) === '15:30' && digitalSay(780) === 'dreizehn Uhr' && digitalText(noon(30)) === '12:30', 'Uhrzeit-Texte');
for (const [level, mastered, want] of [[1, false, []], [2, false, ['uhr_voll']], [3, false, ['uhr_voll', 'uhr_halb']], [3, true, ['uhr_voll', 'uhr_halb', 'uhr_viertel']]]) {
  const k10 = newProfile('Uhr', 'esel'); k10.stickers = ['🦅']; k10.skills = { uhr: { level, mastered, recent: [1], n: 9, score: 8, box: 0, due: 0, last: 5, reviewFails: 0 } }; delete k10.clock;
  localStorage.setItem('zahlenreise.v1', JSON.stringify({ schema: 1, profiles: [k10] }));
  const m10 = load().profiles[0]; const got = ['uhr_voll', 'uhr_halb', 'uhr_viertel'].filter((id) => (m10.skills[id] || {}).mastered);
  check(JSON.stringify(got) === JSON.stringify(want) && !m10.skills.uhr && m10.stickers.includes('🦅') && m10.clock.seen, `alter Uhr-Stand ${level}/${mastered}: ${got}`);
}
CLOCK_SKILLS.forEach((c) => check(LESSONS[c.id].length === c.levels.length && c.levels.length === 3, `Erklärfilm fehlt: ${c.id}`));
const k11 = newProfile('Mix', 'maus'); let uhrMix = 0;
for (let r = 0; r < 30; r += 1) { const s11 = new Session(k11, null); let t11; while ((t11 = s11.next())) { if (t11.view === 'uhr') uhrMix += 1; s11.answer(t11.answer); } s11.finish(); }
check(uhrMix === 0, 'Uhr kommt in gemischten Runden erst nach dem ersten Besuch');
const s12 = new Session(k11, 'uhr', 'uhr_halb'); let t12; while ((t12 = s12.next())) { check(t12.skill === 'uhr_halb', 'Station übt nur ihr Thema'); s12.answer(t12.answer); }
check(s12.finish().stars === 3 && k11.skills.uhr_halb.level > 1, 'Station gibt Sterne und steigt auf');

console.log(fails ? `\n${fails} Fehler` : '\nAlle Tests bestanden.');
process.exit(fails ? 1 : 0);
