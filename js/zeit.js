// Uhrzeiten rechnen und in Worte fassen. Eine Zeit ist die Anzahl Minuten seit Mitternacht.
import { say } from './basics.js';

export const mod = (n, m) => ((n % m) + m) % m;
export const time = (h, m = 0) => (h % 12) * 60 + m; // Zeit auf dem Zifferblatt (0 bis 719)
export const hourOf = (t) => mod(Math.floor(t / 60), 12) || 12; // 1 bis 12
export const minOf = (t) => mod(t, 60);
const next = (h) => (h % 12) + 1;

// Teile einer Uhrzeit: [Wort davor, Stunde, Wort danach]
function parts(t) {
  const h = hourOf(t); const m = minOf(t); const n = next(h);
  if (m === 0) return ['', h, 'Uhr'];
  if (m === 15) return ['Viertel nach', h, ''];
  if (m === 30) return ['halb', n, ''];
  if (m === 45) return ['Viertel vor', n, ''];
  if (m <= 20) return [[m, 'nach'], h, ''];
  if (m < 30) return [[30 - m, 'vor halb'], n, ''];
  if (m < 40) return [[m - 30, 'nach halb'], n, ''];
  return [[60 - m, 'vor'], n, ''];
}
const join = (t, num, full) => {
  const [pre, h, post] = parts(t);
  const p = Array.isArray(pre) ? `${num(pre[0])} ${pre[1]}` : pre;
  return [p, post ? full(h) : num(h), post].filter(Boolean).join(' ');
};
// Zum Lesen: «halb 4»
export const timeText = (t) => join(t, String, String);
// Zum Vorlesen: «halb vier», «ein Uhr» statt «eins Uhr»
export const timeSay = (t) => join(t, say, (h) => (h === 1 ? 'ein' : say(h)));
// Für die Anzeige in Stücken: davor klein, Stunde gross
export const timeParts = (t) => { const [pre, h, post] = parts(t); return { pre: Array.isArray(pre) ? pre.join(' ') : pre, h, post }; };

export const digits = (t) => { const d = mod(t, 1440); return [String(Math.floor(d / 60)).padStart(2, '0'), String(d % 60).padStart(2, '0')]; };
// Ohne Tageszeit heisst die Zwölf auf der Digitaluhr 12:00 und nicht 00:00
export const noon = (t) => (t < 60 ? t + 720 : t);
export const digitalText = (t) => digits(t).join(':');
export const digitalSay = (t) => {
  const d = mod(t, 1440); const h = Math.floor(d / 60); const m = d % 60;
  return `${h === 1 ? 'ein' : say(h)} Uhr${m ? ` ${say(m)}` : ''}`;
};

// Tagesablauf für Spieluhr und Himmel: ab Minute, Szene, Satz
export const DAY = [
  [0, 'schlafen', 'Alle schlafen.'], [390, 'aufstehen', 'Guten Morgen! Aufstehen!'], [420, 'zmorge', 'Es gibt Zmorge.'],
  [450, 'schulweg', 'Auf dem Schulweg.'], [480, 'schule', 'In der Schule.'], [590, 'znueni', 'Znüni und Pause!'],
  [615, 'schule', 'In der Schule.'], [705, 'zmittag', 'Es gibt Zmittag.'], [795, 'spielen', 'Zeit zum Spielen!'],
  [945, 'zvieri', 'Es gibt Zvieri.'], [1000, 'spielen', 'Zeit zum Spielen!'], [1080, 'znacht', 'Es gibt Znacht.'],
  [1140, 'zaehne', 'Zähne putzen!'], [1170, 'geschichte', 'Eine Gutenachtgeschichte.'], [1230, 'schlafen', 'Gute Nacht!'],
];
export const dayScene = (t) => DAY.reduce((best, d) => (d[0] <= mod(t, 1440) ? d : best), DAY[0]);
export const PARTS = {
  morgen: { name: 'Morgen', say: 'am Morgen' }, mittag: { name: 'Mittag', say: 'am Mittag' }, nachmittag: { name: 'Nachmittag', say: 'am Nachmittag' },
  abend: { name: 'Abend', say: 'am Abend' }, nacht: { name: 'Nacht', say: 'in der Nacht' },
};
// Tageszeit für die Landschaft
export const skyPart = (t) => { const h = mod(t, 1440) / 60; return h < 5.5 || h >= 21 ? 'nacht' : h < 9 ? 'morgen' : h < 17.5 ? 'tag' : 'abend'; };
