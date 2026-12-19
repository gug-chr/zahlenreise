// Prüft alle Aufgaben-Generatoren und das Lernsystem. Start: node tests/run-tests.mjs
import { SKILLS, validateTask } from '../js/curriculum.js';
import { Session, recordResult, worldUnlocked, applyPreset, PRESETS } from '../js/engine.js';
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

console.log(fails ? `\n${fails} Fehler` : '\nAlle Tests bestanden.');
process.exit(fails ? 1 : 0);
