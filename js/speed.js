// Speedland: Regeln und Aufgaben für schnelles Erkennen und Rechnen (ohne Darstellung, testbar).
import { rnd, pick } from './curriculum.js';
import { worldUnlocked, awardStars } from './engine.js';

export const SPEED = { id: 'speed', name: 'Speedland', icon: '🚀', color: '#FF7A3D' };
export const RANGES = [5, 10, 20];
export const FORMATS = [
  { id: 'blitz', name: 'Punkte-Blitz', kinds: ['dots'], say: 'Schau genau! Die Punkte blitzen nur kurz auf. Wie viele waren es?' },
  { id: 'punkte', name: 'Punkte-Minute', kinds: ['dots'], say: 'Eine Minute! Tippe, wie viele Punkte du siehst.' },
  { id: 'rechnen', name: 'Rechen-Minute', kinds: ['calc'], say: 'Eine Minute! Rechne und tippe die richtige Zahl.' },
  { id: 'mix', name: 'Mix-Minute', kinds: ['dots', 'calc'], say: 'Eine Minute! Punkte und Rechnungen gemischt.' },
];
export const FORMAT_BY_ID = Object.fromEntries(FORMATS.map((f) => [f.id, f]));

// Punkte-Blitz: Anzeigedauer pro Tempo-Stufe (1 bis 10), jede richtige Antwort macht es kürzer
export const TEMPO_MS = [3000, 2500, 2000, 1600, 1300, 1000, 800, 600, 450, 300];
export const BLITZ_TASKS = 12;
export const MINUTE_MS = 60000;

export const nextTempo = (level, correct) => Math.max(1, Math.min(TEMPO_MS.length, level + (correct ? 1 : -1)));
export const startTempo = (record) => Math.max(1, (record || 0) - 3);
export const tempoText = (level) => `${(TEMPO_MS[level - 1] / 1000).toLocaleString('de-CH').replace('.', ',')} s`;

const DOTS_MIN = { 5: 1, 10: 2, 20: 6 };
const CALC_MIN = { 5: 2, 10: 3, 20: 8 };

function dotsTask(range) {
  const n = rnd(DOTS_MIN[range], range);
  return { kind: 'dots', key: `d${n}`, answer: n, cap: range > 10 ? 20 : 10 };
}

// Ergebnisse sind immer 1 bis range, damit jede Antwort eine Taste hat
function calcTask(range, minus) {
  const big = rnd(CALC_MIN[range], range);
  const part = rnd(1, big - 1);
  if (minus && Math.random() < 0.5) return { kind: 'calc', key: `${big}-${part}`, a: big, op: '-', b: part, answer: big - part };
  return { kind: 'calc', key: `${part}+${big - part}`, a: part, op: '+', b: big - part, answer: big };
}

export function speedTask(formatId, range, { minus = false, lastKey = null } = {}) {
  let t;
  do {
    t = pick(FORMAT_BY_ID[formatId].kinds) === 'dots' ? dotsTask(range) : calcTask(range, minus);
  } while (t.key === lastKey);
  return t;
}

// Minus kommt erst dazu, wenn der Minus-Berg für das Kind offen ist
export const usesMinus = (profile) => worldUnlocked(profile, 'minus');

export const recordKey = (formatId, range) => `${formatId}:${range}`;
export const recordOf = (profile, formatId, range) => profile.speed.records[recordKey(formatId, range)] || 0;

// Runde verbuchen. score: Minute = Anzahl richtige, Blitz = höchste gelöste Tempo-Stufe
export function finishSpeed(profile, { format, range, correct, tasks, score, seconds }, now = Date.now()) {
  const before = recordOf(profile, format, range);
  const isRecord = score > before;
  const careful = correct > 0 && correct / tasks >= (format === 'blitz' ? 0.6 : 0.8);
  const progress = isRecord || (format === 'blitz' && score === TEMPO_MS.length);
  if (isRecord) profile.speed.records[recordKey(format, range)] = score;
  const perfect = correct > 0 && correct === tasks; // alles richtig gibt immer 3 Sterne, auch ohne Rekord
  const stars = perfect ? 3 : correct > 0 ? 1 + (careful ? 1 : 0) + (progress ? 1 : 0) : 0;
  const newStickers = awardStars(profile, stars);
  if (tasks > 0) {
    profile.history.unshift({
      date: now, world: SPEED.id, format, range, tasks, correct,
      avg: Math.round((correct / tasks) * 100) / 100, stars, seconds, skills: {}, events: [],
    });
    if (profile.history.length > 300) profile.history.length = 300;
  }
  return { stars, perfect, careful, progress, isRecord, before, record: Math.max(before, score), newStickers };
}
