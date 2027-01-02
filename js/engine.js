// Adaptives Lernsystem: Stufen pro Kompetenz, Auffrischen, Rundenzusammenstellung.
import { SKILLS, SKILL_BY_ID, WORLDS, BONUS_STICKERS, skillsOfWorld, pick } from './curriculum.js';

const DAY = 24 * 60 * 60 * 1000;
export const REVIEW_DAYS = [1, 3, 7, 14, 30, 60];
export const SLOW_MS = 25000;

export const PACES = {
  behutsam: { upMin: 6, upAvg: 0.85, masterMin: 7, masterAvg: 0.9 },
  normal: { upMin: 5, upAvg: 0.8, masterMin: 6, masterAvg: 0.85 },
  zuegig: { upMin: 4, upAvg: 0.75, masterMin: 5, masterAvg: 0.8 },
};
const DOWN_N = 3; const DOWN_AVG = 0.4;

const avg = (arr) => (arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : 0);
// Schwellen wie 0,9 dürfen nicht an Rundungsfehlern scheitern
const reached = (value, goal) => value >= goal - 1e-9;
const lastN = (arr, n) => arr.slice(Math.max(0, arr.length - n));

export function newSkillState() {
  return { level: 1, recent: [], n: 0, score: 0, mastered: false, box: 0, due: 0, last: 0, reviewFails: 0 };
}

export function skillState(profile, id) {
  if (!profile.skills[id]) profile.skills[id] = newSkillState();
  return profile.skills[id];
}

export function paceOf(profile) { return PACES[profile.settings.pace] || PACES.normal; }

// Fortschritt einer Kompetenz von 0 bis 1
export function skillProgress(profile, id) {
  const st = profile.skills[id]; const def = SKILL_BY_ID[id];
  if (!st) return 0;
  if (st.mastered) return 1;
  const p = paceOf(profile);
  const L = def.levels.length;
  const need = st.level < L ? p.upMin : p.masterMin;
  const frac = Math.min(1, avg(st.recent) * Math.min(1, st.recent.length / need)) * 0.95;
  return Math.min(0.99, ((st.level - 1) + frac) / L);
}

export function worldProgress(profile, wid) {
  const skills = skillsOfWorld(wid);
  return avg(skills.map((s) => skillProgress(profile, s.id)));
}

export function worldUnlocked(profile, wid) {
  const w = WORLDS.find((x) => x.id === wid);
  if (profile.settings.worlds[wid] === false) return false;
  if (profile.settings.unlockAll) return true;
  return w.unlock.every((u) => worldProgress(profile, u.world) >= u.min);
}

export function skillAvailable(profile, id) {
  const def = SKILL_BY_ID[id];
  if (!worldUnlocked(profile, def.world)) return false;
  if (profile.settings.unlockAll) return true;
  return def.prereq.every((p) => skillProgress(profile, p.skill) >= p.min);
}

export function isDue(st, now = Date.now()) { return st && st.mastered && st.due <= now; }

// Ergebnis einer Aufgabe verbuchen. Gibt Ereignisse zurück.
export function recordResult(profile, id, score, now = Date.now()) {
  const st = skillState(profile, id); const def = SKILL_BY_ID[id];
  const p = paceOf(profile); const L = def.levels.length;
  const events = [];
  st.n += 1; st.score += score; st.last = now;

  if (st.mastered) {
    const wasDue = st.due <= now;
    if (score >= 0.8) {
      st.reviewFails = 0;
      if (wasDue) { st.box = Math.min(st.box + 1, REVIEW_DAYS.length - 1); events.push({ type: 'reviewOk', skill: id }); }
      st.due = Math.max(st.due, now + REVIEW_DAYS[st.box] * DAY);
    } else {
      st.reviewFails += 1;
      st.box = Math.max(0, st.box - 1);
      st.due = now + DAY;
      if (st.reviewFails >= 2) {
        st.mastered = false; st.level = L; st.recent = []; st.reviewFails = 0;
        events.push({ type: 'unmastered', skill: id });
      }
    }
    return events;
  }

  st.recent.push(score);
  if (st.recent.length > 10) st.recent.shift();

  if (st.recent.length >= DOWN_N && avg(lastN(st.recent, DOWN_N)) < DOWN_AVG && st.level > 1) {
    st.level -= 1; st.recent = [];
    events.push({ type: 'levelDown', skill: id, level: st.level });
    return events;
  }
  if (st.level < L) {
    if (st.recent.length >= p.upMin && reached(avg(lastN(st.recent, p.upMin)), p.upAvg)) {
      st.level += 1; st.recent = [];
      events.push({ type: 'levelUp', skill: id, level: st.level });
    }
  } else if (st.recent.length >= p.masterMin && reached(avg(lastN(st.recent, p.masterMin)), p.masterAvg)) {
    st.mastered = true; st.box = 0; st.due = now + REVIEW_DAYS[0] * DAY; st.recent = [];
    events.push({ type: 'mastered', skill: id });
    if (!profile.stickers.includes(def.sticker)) profile.stickers.push(def.sticker);
  }
  return events;
}

// Punkte für eine abgeschlossene Aufgabe. Wer immer im ersten Versuch richtig liegt, muss jede Stufe
// schaffen können: 0,9 darf darum nicht tiefer liegen als die höchste Schwelle in PACES.
export function scoreFor({ correct, attempts, hint, autoHint, ms, isChoice }) {
  if (!correct) return 0;
  if (attempts > 1 || hint) return 0.5;
  if (autoHint) return 0.7;
  if (isChoice || ms > SLOW_MS) return 0.9;
  return 1;
}

// Fehleranalyse für freundliche Rückmeldungen
export function diagnose(task, ans) {
  if (task.diagnose) return task.diagnose(ans);
  if (typeof task.answer !== 'number' || typeof ans !== 'number') return null;
  const m = task.meta;
  if (m && (m.op === '+' || m.op === '-') && m.gap === 'c') {
    if (m.op === '+' && ans === Math.abs(m.a - m.b) && ans !== task.answer) return 'Schau auf das Rechenzeichen: Plus!';
    if (m.op === '-' && ans === m.a + m.b) return 'Schau auf das Rechenzeichen: Minus!';
  }
  if (task.answer > 10 && task.answer < 100 && ans !== task.answer && ans === (task.answer % 10) * 10 + Math.floor(task.answer / 10)) return 'Schau genau: Was sind die Zehner, was die Einer?';
  if (Math.abs(ans - task.answer) === 1) return 'Fast! Zähl nochmal genau.';
  return null;
}

// Sterne gutschreiben, alle 15 Sterne gibt es einen Bonus-Sticker. Rückgabe: neue Sticker
export function awardStars(p, stars) {
  p.stars += stars; const reachedCount = Math.min(Math.floor(p.stars / 15), BONUS_STICKERS.length);
  const fresh = [];
  // Von vorn prüfen: So kommen neu erfundene Sticker auch zu Kindern, die schon viele Sterne haben
  for (let i = 0; i < reachedCount; i += 1) {
    const s = BONUS_STICKERS[i];
    if (!p.stickers.includes(s)) { p.stickers.push(s); fresh.push(s); }
  }
  return fresh;
}

// ---------- Runde ----------
export class Session {
  constructor(profile, worldId = null, skillId = null) {
    this.profile = profile;
    this.skillId = skillId; // nur dieses Thema üben (Stationen im Uhrenland)
    this.worldId = worldId;
    this.length = profile.settings.sessionLength || 10;
    this.index = 0;
    this.results = [];
    this.events = [];
    this.retry = [];
    this.wrongStreak = 0;
    this.comfort = false;
    this.autoHelp = new Set();
    this.selfCorrected = 0;
    this.startedAt = Date.now();
  }

  pool() {
    if (this.skillId) return [this.skillId];
    const ids = (this.worldId ? skillsOfWorld(this.worldId) : SKILLS).map((s) => s.id);
    // In den gemischten Aufgaben kommt die Uhr erst vor, wenn das Kind das Thema im Uhrenland begonnen hat
    const begun = (id) => { const st = this.profile.skills[id]; return this.worldId || SKILL_BY_ID[id].world !== 'uhr' || (st && (st.n > 0 || st.mastered || st.level > 1)); };
    return ids.filter((id) => begun(id) && skillAvailable(this.profile, id));
  }

  chooseSkill() {
    const pool = this.pool();
    if (!pool.length) return null;
    const now = Date.now();
    const st = (id) => skillState(this.profile, id);
    if (this.comfort) {
      const sorted = [...pool].sort((a, b) => skillProgress(this.profile, b) - skillProgress(this.profile, a));
      return { id: sorted[0], easy: true };
    }
    const learning = pool.filter((id) => !st(id).mastered);
    const mastered = pool.filter((id) => st(id).mastered);
    const due = mastered.filter((id) => isDue(st(id), now));
    const r = Math.random();
    if (due.length && (r < 0.2 || !learning.length)) return { id: pick(due) };
    if (r < 0.3 || !learning.length) {
      if (!learning.length && mastered.length) {
        const sorted = [...mastered].sort((a, b) => st(a).due - st(b).due);
        return { id: pick(sorted.slice(0, 3)) };
      }
      return { id: pick(pool) };
    }
    // Fokus: frühere Kompetenzen im Lehrplan bevorzugen
    const focus = learning.slice(0, 4);
    const weights = focus.map((_, i) => 1 / (1 + i * 0.7));
    let x = Math.random() * weights.reduce((s, w) => s + w, 0);
    for (let i = 0; i < focus.length; i += 1) { x -= weights[i]; if (x <= 0) return { id: focus[i] }; }
    return { id: focus[0] };
  }

  makeTask({ id, easy }) {
    const def = SKILL_BY_ID[id]; const st = skillState(this.profile, id);
    let level = st.mastered ? def.levels.length : st.level;
    if (easy) level = Math.max(1, level - 1);
    const recent = this.profile.recentKeys || [];
    // Neue Aufgabe suchen. Gibt es keine mehr, kommt die, die am längsten her ist
    let t = null; let age = Infinity;
    for (let i = 0; i < 25 && age >= 0; i += 1) {
      const c = def.gen(level); const last = recent.lastIndexOf(c.key);
      if (last < age) { t = c; age = last; }
    }
    t.review = st.mastered;
    return t;
  }

  next() {
    if (this.index >= this.length) return null;
    const r = this.retry.findIndex((x) => x.at <= this.index);
    let task;
    if (r >= 0) {
      task = { ...this.retry[r].task, isRetry: true };
      this.retry.splice(r, 1);
    } else {
      const choice = this.chooseSkill();
      if (!choice) return null;
      task = this.makeTask(choice);
      task.easy = !!choice.easy;
    }
    task.showHelp = this.profile.settings.autoHelp !== false && this.autoHelp.has(task.skill);
    this.current = { task, attempts: 0, hint: false, autoHint: !!task.showHelp, start: Date.now() };
    const keys = this.profile.recentKeys || (this.profile.recentKeys = []);
    keys.push(task.key); while (keys.length > 30) keys.shift();
    return task;
  }

  useHint() { if (this.current) this.current.hint = true; }

  maxAttempts(task) { return task.input === 'choice' && task.choices.length <= 2 ? 1 : 2; }

  // Antwort prüfen. Rückgabe: { correct, final, message }
  answer(value) {
    const c = this.current; const t = c.task;
    c.attempts += 1;
    const correct = value === t.answer;
    if (!correct && c.attempts < this.maxAttempts(t)) {
      return { correct: false, final: false, message: diagnose(t, value) || 'Probier es nochmal!' };
    }
    const ms = Date.now() - c.start;
    const score = scoreFor({ correct, attempts: c.attempts, hint: c.hint, autoHint: c.autoHint, ms, isChoice: t.input === 'choice' && t.choices.length <= 2 });
    if (correct && c.attempts > 1) this.selfCorrected += 1;
    const ev = recordResult(this.profile, t.skill, score);
    this.events.push(...ev);
    this.results.push({ skill: t.skill, score, correct, ms });
    this.index += 1;
    if (!correct) {
      this.wrongStreak += 1;
      this.autoHelp.add(t.skill);
      if (!t.isRetry) this.retry.push({ at: this.index + 3, task: { ...t, showHelp: true } });
      if (this.wrongStreak >= 2) this.comfort = true;
    } else {
      this.wrongStreak = 0;
      if (t.easy) this.comfort = false;
      if (c.attempts === 1 && !c.hint) this.autoHelp.delete(t.skill);
      if (t.isRetry) this.autoHelp.delete(t.skill);
    }
    return { correct, final: true, score, events: ev, message: correct ? null : diagnose(t, value) };
  }

  // Runde abschliessen: Sterne, Sticker, Verlauf
  finish() {
    const p = this.profile;
    const scores = this.results.map((r) => r.score);
    const a = avg(scores);
    let stars = 1;
    const careful = a >= 0.6 || this.selfCorrected > 0;
    const progress = this.events.some((e) => ['levelUp', 'mastered', 'reviewOk'].includes(e.type));
    const perfect = this.results.length > 0 && this.results.every((r) => r.correct);
    if (careful) stars += 1;
    if (progress) stars += 1;
    if (perfect) stars = 3; // alles richtig gibt immer 3 Sterne, auch ohne neue Stufe
    const newStickers = this.events.filter((e) => e.type === 'mastered').map((e) => SKILL_BY_ID[e.skill].sticker);
    newStickers.push(...awardStars(p, stars));
    const perSkill = {};
    this.results.forEach((r) => {
      perSkill[r.skill] = perSkill[r.skill] || { n: 0, ok: 0 };
      perSkill[r.skill].n += 1; if (r.correct) perSkill[r.skill].ok += 1;
    });
    p.history.unshift({
      date: Date.now(), world: this.worldId || 'mix', tasks: this.results.length,
      correct: this.results.filter((r) => r.correct).length, avg: Math.round(a * 100) / 100,
      stars, seconds: Math.round((Date.now() - this.startedAt) / 1000), skills: perSkill,
      events: this.events.map((e) => `${e.type}:${e.skill}`),
    });
    if (p.history.length > 300) p.history.length = 300;
    return { stars, perfect, careful, progress, newStickers, events: this.events, avg: a };
  }
}

// Stärken und Übungsbedarf für den Elternbereich
export function strengths(profile) {
  const rows = SKILLS.map((s) => {
    const st = profile.skills[s.id];
    return { id: s.id, name: s.name, n: st ? st.n : 0, rate: st && st.n ? st.score / st.n : null, progress: skillProgress(profile, s.id) };
  }).filter((r) => r.n >= 3);
  const strong = rows.filter((r) => r.rate >= 0.8).sort((a, b) => b.rate - a.rate).slice(0, 4);
  const weak = rows.filter((r) => r.rate < 0.65).sort((a, b) => a.rate - b.rate).slice(0, 4);
  return { strong, weak };
}

// Startpunkt für Kinder, die schon etwas können. Beherrschte Kompetenzen werden
// am nächsten Tag aufgefrischt: Sitzt etwas doch nicht, wird es wieder normal geübt.
export const PRESETS = {
  anfang1: { label: 'Anfang 1. Klasse', skills: {} },
  mitte1: { label: 'Mitte 1. Klasse', skills: {
    menge10: 'm', legen10: 'm', vergleich10: 'm', reihe10: 'm', strahl10: 2, zerlegen10: 2,
    plus5: 'm', plus10: 2, plusluecke10: 1, minus5: 2 } },
  klasse2: { label: 'Anfang 2. Klasse', skills: {
    menge10: 'm', legen10: 'm', vergleich10: 'm', reihe10: 'm', strahl10: 'm', zerlegen10: 'm',
    plus5: 'm', plus10: 'm', plusluecke10: 'm', minus5: 'm', minus10: 'm', minusluecke10: 'm',
    raetsel: 2, zeichen: 1, menge20: 'm', reihe20: 'm', verdoppeln: 'm', plus20: 3, minus20: 2, luecke20: 1, kette20: 1,
    muster: 2, formen: 2, laenge: 2, geld: 2, geschichten: 2,
    uhr_tag: 'm', uhr_stunde: 'm', uhr_voll: 'm', uhr_halb: 1 } },
  mitte2: { label: 'Mitte 2. Klasse', skills: {
    menge10: 'm', legen10: 'm', vergleich10: 'm', reihe10: 'm', strahl10: 'm', zerlegen10: 'm',
    plus5: 'm', plus10: 'm', plusluecke10: 'm', minus5: 'm', minus10: 'm', minusluecke10: 'm',
    raetsel: 'm', zeichen: 'm', mauer: 3, menge20: 'm', reihe20: 'm', verdoppeln: 'm', plus20: 'm', minus20: 'm', luecke20: 'm', kette20: 'm',
    zehner: 'm', reihe100: 2, vergleich100: 2, strahl100: 2, plus100: 3, minus100: 2, luecke100: 1, malbild: 1,
    muster: 'm', formen: 'm', laenge: 'm', geld: 3, geschichten: 3,
    uhr_tag: 'm', uhr_stunde: 'm', uhr_voll: 'm', uhr_halb: 'm', uhr_viertel: 1 } },
};

export function applyPreset(profile, key, now = Date.now()) {
  const preset = PRESETS[key]; if (!preset) return;
  profile.skills = {};
  Object.entries(preset.skills).forEach(([id, v]) => {
    const st = skillState(profile, id); const def = SKILL_BY_ID[id];
    if (v === 'm') { st.level = def.levels.length; st.mastered = true; st.box = 0; st.due = now + DAY; }
    else st.level = Math.min(v, def.levels.length);
  });
}
