// Prüft alle Aufgaben-Generatoren und das Lernsystem. Start: node tests/run-tests.mjs
import { SKILLS, validateTask } from '../js/curriculum.js';
import { Session, recordResult, worldUnlocked, applyPreset, PRESETS } from '../js/engine.js';
import { RANGES, FORMATS, TEMPO_MS, speedTask, nextTempo, startTempo, finishSpeed, recordOf } from '../js/speed.js';
import { newProfile } from '../js/store.js';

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
  const worlds = ['zahlen', 'plus', 'minus', 'raetsel', 'zwanzig'].filter((w) => worldUnlocked(kid, w));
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
  console.log(`Startpunkt ${k}: offene Welten`, ['zahlen', 'plus', 'minus', 'raetsel', 'zwanzig'].filter((w) => worldUnlocked(pp, w)).join(','));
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

console.log(fails ? `\n${fails} Fehler` : '\nAlle Tests bestanden.');
process.exit(fails ? 1 : 0);
