// Uhrenland: acht Stationen mit Aufgaben-Generatoren, Erklärfilmen und passenden Rückmeldungen.
// Aufbau: Tagesablauf -> nur der Stundenzeiger -> volle, halbe, Viertelstunden -> Minuten -> Digitaluhr -> Zeitdauer.
// Lehrplan 21: MA.3.A (Zeitbegriffe, Tagesverlauf, Uhrzeit auf halbe Stunden, analog und digital).
import { rnd, pick, shuffle, say } from './basics.js';
import { mod, time, hourOf, minOf, noon, timeSay, timeText, digitalSay, digitalText, PARTS } from './zeit.js';

const H = 60; const HALF = 720;
const chance = (p) => Math.random() < p;
const ring = (t) => mod(t, HALF);

// ---------- Rückmeldung nach dem ersten Versuch: sagt, worauf das Kind schauen soll ----------
function clockHelp(answer, only) {
  return (v) => {
    if (typeof v !== 'number') return null;
    const a = ring(answer); const x = ring(v); const am = minOf(a); const xm = minOf(x);
    if (only === 'h') return am === 30 ? `Die Schnecke ist erst auf dem halben Weg zur ${say(hourOf(a + 30))}.` : 'Schau genau: Auf welche Zahl soll die Schnecke zeigen?';
    if (am === 30 && ring(x - a) === H) return `Halb ${say(hourOf(a + 30))} heisst: Die ${say(hourOf(a + 30))} ist noch nicht da. Die Schnecke ist erst auf dem halben Weg.`;
    if (am === 45 && ring(x - a) === H) return `Ein Viertel fehlt noch bis ${say(hourOf(a + 15))}. Die Schnecke ist noch nicht ganz dort.`;
    if (am === 15 && xm === 45) return 'Nach heisst: Es ist schon vorbei. Die Maus ist auf der rechten Seite.';
    if (am === 45 && xm === 15) return 'Vor heisst: Es fehlt noch etwas. Die Maus ist auf der linken Seite.';
    if (hourOf(x) * 5 === (am || 60) && (xm || 60) === hourOf(a) * 5) return 'Die zwei Zeiger sind vertauscht. Die rote Schnecke zeigt die Stunde.';
    if (am === xm) return 'Die blaue Maus stimmt. Schau nochmals auf die rote Schnecke.';
    if (hourOf(a) === hourOf(x)) return 'Die rote Schnecke stimmt. Schau nochmals auf die blaue Maus.';
    return 'Schau zuerst auf die rote Schnecke. Sie zeigt die Stunde.';
  };
}
// Was die Hilfe (Glühbirne) auf der Uhr sichtbar macht
function clockHint(t, only) {
  const m = minOf(t); const h = hourOf(t); const n = hourOf(t + H);
  const o = m === 0 ? { mark: h } : only === 'h' ? { zones: true, zone: true, way: true } : { zones: true, zone: true, pie: m < 40, before: m >= 40, way: m === 30, ring: m % 15 !== 0 };
  const text = m === 0 ? `Die Schnecke zeigt genau auf die ${say(h)}.${only === 'h' ? '' : ' Die Maus ist ganz oben.'}`
    : m === 30 ? `Die Schnecke ist auf dem halben Weg von der ${say(h)} zur ${say(n)}.`
      : m === 15 ? `Bei der ${say(h)} ist die Schnecke gerade vorbei. Die Maus ist ein Viertel gerannt.`
        : m === 45 ? `Bis zur ${say(n)} fehlt der Maus noch ein Viertel.`
          : m >= 40 ? `Bis ${n === 1 ? 'ein' : say(n)} Uhr fehlen noch ${say(60 - m)} Minuten.`
            : m === 25 || m === 35 ? `Die Maus ist fünf Minuten ${m === 25 ? 'vor' : 'nach'} der Sechs. Unten ist halb.` : `Die Maus ist seit ${h === 1 ? 'ein' : say(h)} Uhr ${say(m)} Minuten gerannt.`;
  return { opts: o, text };
}
const base = (skill, level, kind, t, extra = {}) => ({
  skill, level, view: 'uhr', type: 'clock', kind, t, input: 'choice', answer: ring(t), max: HALF,
  key: `${skill}:${level}:${kind}${extra.only || ''}:${t}`, explain: `Es ist ${timeText(t)}`, explainSay: `Es ist ${timeSay(t)}.`,
  hint: clockHint(t, extra.only), diagnose: clockHelp(t, extra.only), ...extra,
});

// Drei Möglichkeiten: die richtige und zwei typische Verwechslungen
function options(t, mistakes) {
  const out = [ring(t)];
  for (const m of [...mistakes, t + H, t - H, t + 2 * H, t + 3 * H]) { if (out.length < 3 && !out.includes(ring(m))) out.push(ring(m)); }
  return shuffle(out);
}
const swap = (t) => time(Math.round(minOf(t) / 5) % 12, (hourOf(t) % 12) * 5);
function mistakes(t) {
  const m = minOf(t);
  if (m === 0) return shuffle([t + 30, t + H, t - H, t - 30]);
  if (m === 30) return [t + H, pick([t + 30, t - 30])];
  if (m === 15) return shuffle([t + 30, t - 30, t + H]);
  if (m === 45) return shuffle([t - 30, t + H, t + 30]);
  return shuffle([swap(t), 60 - m + t - m, t + H]).filter((x) => minOf(x) % 5 === 0);
}

// Uhr lesen: Kärtchen antippen
const read = (s, l, t, extra) => base(s, l, 'read', t, { speak: 'Wie spät ist es?', choices: options(t, mistakes(t)).map((v) => ({ value: v })), ...extra });
// Zeit hören, passende Uhr antippen
const hear = (s, l, t, extra) => base(s, l, 'hear', t, { speak: `Wo ist es ${timeSay(t)}?`, prompt: 'chip', choices: options(t, mistakes(t)).map((v) => ({ value: v })), ...extra });
// Zeiger selber stellen
function set(s, l, t, extra = {}) {
  let start; do { start = extra.only === 'h' ? rnd(0, 11) * H : rnd(0, 11) * H + pick([0, 0, 30]); } while (Math.abs(mod(start - t + 360, HALF) - 360) < H);
  return base(s, l, 'set', t, { input: 'set', speak: extra.only === 'h' ? `Zieh die Schnecke auf ${timeSay(t)}.` : `Stell die Uhr auf ${timeSay(t)}.`, prompt: 'chip', start, snap: 5, ...extra });
}
// Stunde als Zahl antippen
const hours = (s, l, t, extra) => base(s, l, 'hours', t, { input: 'keys', keys: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], answer: hourOf(t), speak: 'Wie viel Uhr ist es?', diagnose: null, ...extra });

const FULL = () => time(rnd(1, 12)); const HALVES = () => time(rnd(1, 12), 30);
const roll = (...fns) => pick(fns)();

// ---------- Tagesablauf ----------
export const ORDER = ['aufstehen', 'zmorge', 'schulweg', 'znueni', 'zmittag', 'zvieri', 'znacht', 'geschichte', 'schlafen'];
const SCENE_SAY = { aufstehen: 'aufstehen', zmorge: 'Zmorge essen', schulweg: 'in die Schule gehen', znueni: 'Znüni essen', zmittag: 'Zmittag essen', spielen: 'Fussball spielen', zvieri: 'Zvieri essen', znacht: 'Znacht essen', zaehne: 'Zähne putzen', geschichte: 'eine Gutenachtgeschichte hören', schlafen: 'schlafen', niesen: 'niesen', haende: 'Hände waschen', wandern: 'einen Tag lang wandern', ferien: 'Ferien am Meer machen', klatschen: 'einmal klatschen', ankleiden: 'den Pullover anziehen', schule: 'in der Schule sein' };
export const sceneSay = (id) => SCENE_SAY[id];
const PART_OF = { aufstehen: 'morgen', zmorge: 'morgen', schulweg: 'morgen', zmittag: 'mittag', zvieri: 'nachmittag', spielen: 'nachmittag', znacht: 'abend', geschichte: 'abend', schlafen: 'nacht' };
const PART_IDS = Object.keys(PARTS);
// Drei klar verschiedene Gruppen, damit nie zwei Antworten stimmen könnten
const LENGTH = [['niesen', 'klatschen'], ['haende', 'zaehne', 'ankleiden'], ['schule', 'wandern', 'schlafen'], ['ferien']];
const lengthOf = (id) => LENGTH.findIndex((g) => g.includes(id));
// Typische Uhrzeit im Tagesablauf (volle Stunden)
const DAY_TIME = { aufstehen: 7, schulweg: 8, zmittag: 12, zvieri: 4, znacht: 6, schlafen: 9 };

function orderTask(skill, level, n) {
  let ids; do { ids = shuffle(ORDER).slice(0, n); } while (ids.every((id, i) => !i || ORDER.indexOf(id) > ORDER.indexOf(ids[i - 1])));
  const right = [...ids].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  return {
    skill, level, view: 'uhr', type: 'clock', kind: 'order', input: 'order', items: ids, answer: right.join(','), key: `${skill}:${level}:o:${right.join()}`,
    speak: 'Was kommt am Tag zuerst? Tippe die Bilder der Reihe nach an.', explain: 'So läuft der Tag', explainSay: `Zuerst ${SCENE_SAY[right[0]]}, ${right.slice(1).map((x) => `dann ${SCENE_SAY[x]}`).join(', ')}.`,
    hint: { text: `Zuerst kommt ${SCENE_SAY[right[0]]}.`, first: right[0] }, diagnose: () => 'Fast! Überleg: Was machst du am Morgen zuerst?',
  };
}

// ---------- Stationen ----------
export const CLOCK_SKILLS = [
  {
    id: 'uhr_tag', world: 'uhr', name: 'Mein Tag', art: 'tag', icon: '🌞', sticker: '🐓',
    levels: ['Was kommt zuerst?', 'Morgen, Mittag, Abend', 'Was dauert länger?'], prereq: [],
    gen(level) {
      if (level === 1) return orderTask(this.id, 1, 3);
      if (level === 2) {
        if (chance(0.3)) return orderTask(this.id, 2, 4);
        const sc = pick(Object.keys(PART_OF)); const part = PART_OF[sc];
        const dark = ['abend', 'nacht']; // Abend und Nacht nie zusammen: Die Grenze ist nicht eindeutig
        const near = PART_IDS.filter((x) => x !== part && !(dark.includes(x) && dark.includes(part))); let two; do { two = shuffle(near).slice(0, 2); } while (two.every((x) => dark.includes(x))); const ch = shuffle([part, ...two]);
        return {
          skill: this.id, level, view: 'uhr', type: 'clock', kind: 'daypart', input: 'choice', scene: sc, answer: part, choices: ch.map((v) => ({ value: v })), key: `${this.id}:2:${sc}`,
          speak: 'Wann ist das?', explain: PARTS[part].name, explainSay: `Das ist ${PARTS[part].say}.`, hint: { text: 'Schau auf den Himmel. Wo steht die Sonne?' }, diagnose: () => 'Schau auf den Himmel. Ist es hell oder dunkel?',
        };
      }
      const a = rnd(0, 2); const b = rnd(a + 1, 3); const ids = shuffle([pick(LENGTH[a]), pick(LENGTH[b])]); const long = ids.reduce((x, y) => (lengthOf(x) > lengthOf(y) ? x : y));
      const ask = chance(0.7); const answer = ask ? long : ids.find((x) => x !== long);
      return {
        skill: this.id, level, view: 'uhr', type: 'clock', kind: 'longer', input: 'choice', longer: ask, choices: ids.map((v) => ({ value: v })), answer, key: `${this.id}:3:${ids.slice().sort().join()}:${ask}`,
        speak: `Was dauert ${ask ? 'länger' : 'weniger lang'}?`, explain: ask ? 'Das dauert länger' : 'Das geht schneller', explainSay: `${SCENE_SAY[answer]} ${ask ? 'dauert länger' : 'geht schneller'}.`,
        hint: { text: 'Stell dir vor, du machst es. Was ist schnell fertig?' },
      };
    },
  },
  {
    id: 'uhr_stunde', world: 'uhr', name: 'Stunden-Schnecke', art: 'stunde', icon: '🐌', sticker: '🐡',
    levels: ['Zahlen auf die Uhr setzen', 'Die Schnecke zeigt die Stunde', 'Welche Stunde läuft gerade?'], prereq: [],
    gen(level) {
      if (level === 1) {
        const gone = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 3).sort((a, b) => a - b);
        return {
          skill: this.id, level, view: 'uhr', type: 'clock', kind: 'fill', input: 'order', missing: gone, tiles: shuffle(gone), answer: gone.join(','), key: `${this.id}:1:${gone.join()}`,
          speak: 'Drei Zahlen sind heruntergefallen. Welche Zahl gehört in den leuchtenden Kreis?', explain: 'Die Uhr ist wieder ganz', explainSay: 'So stimmt die Uhr wieder.', hint: { text: 'Zähle von der Zahl davor weiter.', count: true }, diagnose: () => 'Zähle im Kreis herum weiter.',
        };
      }
      if (level === 2) {
        const t = FULL();
        return chance(0.5) ? hours(this.id, 2, t, { only: 'h', speak: 'Auf welche Zahl zeigt die Schnecke?' }) : set(this.id, 2, t, { only: 'h', snap: 30 });
      }
      const h = rnd(1, 12); const t = time(h, pick([15, 20, 30, 40, 45]));
      return hours(this.id, 3, t, {
        only: 'h', key: `${this.id}:3:${h}:${minOf(t)}`, speak: 'Bei welcher Zahl ist die Schnecke zuletzt vorbeigekrochen?', explain: `Die Stunde ${h} läuft noch`, explainSay: `Die Schnecke ist an der ${say(h)} vorbei und noch nicht bei der ${say(hourOf(t + H))}. Die Stunde ${say(h)} läuft noch.`,
        hint: { opts: { zones: true, zone: true }, text: `Die Schnecke kriecht im rosaroten Feld. Wo beginnt es?` }, diagnose: () => 'Bei welcher Zahl ist die Schnecke schon vorbei? Diese Stunde läuft.',
      });
    },
  },
  {
    id: 'uhr_voll', world: 'uhr', name: 'Volle Stunden', art: 'voll', icon: '⏰', sticker: '🐣',
    levels: ['Volle Stunden lesen', 'Volle Stunden einstellen', 'Uhr, Tag und Digitaluhr'], prereq: [{ skill: 'uhr_stunde', min: 0.3 }],
    gen(level) {
      const t = FULL();
      if (level === 1) return roll(() => hours(this.id, 1, t), () => hear(this.id, 1, t));
      if (level === 2) return chance(0.75) ? set(this.id, 2, t) : hours(this.id, 2, t);
      return roll(
        () => { const sc = pick(Object.keys(DAY_TIME)); const x = time(DAY_TIME[sc]); return hear(this.id, 3, x, { prompt: 'scene', scene: sc, key: `${this.id}:3:s:${sc}`, speak: `${timeSay(x)}: ${SCENE_SAY[sc]}. Welche Uhr passt?` }); },
        () => hear(this.id, 3, t, { prompt: 'digital', speak: 'Welche Uhr zeigt die gleiche Zeit?' }),
        () => set(this.id, 3, t, { prompt: 'digital', speak: 'Stell die Uhr gleich wie die Digitaluhr.' }),
      );
    },
  },
  {
    id: 'uhr_halb', world: 'uhr', name: 'Halbe Stunden', art: 'halb', icon: '🌗', sticker: '🦥',
    levels: ['Halb: der halbe Weg', 'Halbe Stunden einstellen', 'Halb und voll gemischt'], prereq: [{ skill: 'uhr_voll', min: 0.5 }],
    gen(level) {
      const t = HALVES();
      if (level === 1) return roll(() => read(this.id, 1, t, { only: 'h' }), () => read(this.id, 1, t), () => hear(this.id, 1, t));
      if (level === 2) return roll(() => set(this.id, 2, t, { only: 'h', snap: 30 }), () => set(this.id, 2, t), () => set(this.id, 2, t));
      const x = chance(0.65) ? t : FULL();
      return roll(() => read(this.id, 3, x), () => set(this.id, 3, x), () => hear(this.id, 3, x));
    },
  },
  {
    id: 'uhr_viertel', world: 'uhr', name: 'Viertelstunden', art: 'viertel', icon: '🍰', sticker: '🦅',
    levels: ['Viertel nach', 'Viertel vor', 'Alles gemischt'], prereq: [{ skill: 'uhr_halb', min: 0.5 }],
    gen(level) {
      const h = rnd(1, 12);
      const t = level === 1 ? time(h, 15) : level === 2 ? time(h, 45) : time(h, pick([0, 15, 15, 30, 45, 45]));
      return roll(() => read(this.id, level, t), () => set(this.id, level, t), () => hear(this.id, level, t));
    },
  },
  {
    id: 'uhr_minuten', world: 'uhr', name: 'Minuten-Maus', art: 'minuten', icon: '🐭', sticker: '🦦',
    levels: ['In Fünfersprüngen zählen', 'Uhr auf 5 Minuten lesen', 'Uhr auf 5 Minuten einstellen'], prereq: [{ skill: 'uhr_viertel', min: 0.5 }],
    gen(level) {
      if (level === 1) {
        const m = rnd(1, 11) * 5;
        return base(this.id, 1, 'minutes', m, {
          only: 'm', input: 'keys', keys: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60], answer: m, speak: 'Wie viele Minuten ist die Maus schon gerannt?', explain: `${m} Minuten`, explainSay: `Das sind ${say(m)} Minuten.`,
          hint: { opts: { ring: true, pie: true }, text: 'Hüpf mit: fünf, zehn, fünfzehn, zwanzig.' }, diagnose: (v) => (v * 5 === m || v === m / 5 ? 'Von Zahl zu Zahl sind es fünf Minuten.' : 'Zähle in Fünfersprüngen, oben bei der Zwölf geht es los.'),
        });
      }
      const t = time(rnd(1, 12), level === 2 ? pick([5, 10, 20, 40, 50, 55]) : pick([5, 10, 20, 25, 35, 40, 50, 55]));
      if (level === 2) return chance(0.65) ? read(this.id, 2, t) : hear(this.id, 2, t);
      return chance(0.7) ? set(this.id, 3, t) : read(this.id, 3, t);
    },
  },
  {
    id: 'uhr_digital', world: 'uhr', name: 'Digitaluhr', art: 'digital', icon: '📟', sticker: '🤖',
    levels: ['Digital und Zeiger', 'Nach dem Mittag: 13 bis 23 Uhr', 'Digital mit Vierteln'], prereq: [{ skill: 'uhr_halb', min: 0.5 }],
    gen(level) {
      if (level === 1) {
        const t = time(rnd(1, 12), pick([0, 30]));
        return roll(
          () => read(this.id, 1, t, { digital: true, speak: 'Was zeigt die Digitaluhr?', explain: digitalText(noon(t)), explainSay: `${digitalSay(noon(t))}.` }),
          () => hear(this.id, 1, t, { prompt: 'digital', speak: 'Welche Uhr zeigt die gleiche Zeit?' }),
          () => set(this.id, 1, t, { prompt: 'digital', speak: 'Stell die Uhr gleich wie die Digitaluhr.' }),
        );
      }
      const h = rnd(13, 23); const m = level === 2 ? 0 : pick([0, 15, 30, 45]); const t = h * H + m; const line = { explain: `${digitalText(t)} ist ${timeText(t)}`, explainSay: `${digitalSay(t)} ist das Gleiche wie ${timeSay(t)}.`, hint: { ...clockHint(t), opts: { ring24: h }, text: `Die ${say(h)} wohnt auf der Uhr bei der ${say(h - 12)}.`, h24: h } };
      return roll(
        () => hear(this.id, level, t, { prompt: 'digital', sky: true, speak: `${digitalSay(t)}. Welche Uhr passt?`, ...line }),
        () => set(this.id, level, t, { prompt: 'digital', sky: true, speak: `Es ist ${digitalSay(t)}. Stell die Uhr.`, ...line }),
        () => ({
          ...base(this.id, level, 'read', t, { digital: true, sky: true, speak: `Es ist ${timeSay(t)} ${h < 18 ? 'am Nachmittag' : 'am Abend'}. Was zeigt die Digitaluhr?`, ...line }), answer: t,
          // Die Zeit vor dem Mittag ist die typische Verwechslung
          choices: shuffle([t, t - HALF, h > 21 ? t - 2 * H : t + 2 * H]).map((v) => ({ value: v })), diagnose: (v) => (v === t - HALF ? 'Das wäre am Morgen. Nach dem Mittag zählt die Digitaluhr weiter: dreizehn, vierzehn.' : 'Zähle zu den Stunden auf der Uhr zwölf dazu.'),
        }),
      );
    },
  },
  {
    id: 'uhr_dauer', world: 'uhr', name: 'Zeitreise-Zug', art: 'dauer', icon: '🚂', sticker: '🦣',
    levels: ['In ein paar Stunden', 'Wie viele Stunden dauert es?', 'Über die Zwölf hinaus'], prereq: [{ skill: 'uhr_voll', min: 0.6 }],
    gen(level) {
      const n = rnd(1, level === 1 ? 3 : 5); const inHours = (k) => (k === 1 ? 'einer Stunde' : `${say(k)} Stunden`); const count = (k) => (k === 1 ? 'eine Stunde' : `${say(k)} Stunden`);
      const from = level < 3 ? time(rnd(1, 12 - n)) : time(rnd(13 - n, 12) % 12, pick([0, 0, 30])); const to = ring(from + n * H);
      if (level === 2 || (level === 3 && chance(0.5))) {
        return base(this.id, level, 'duration', from, {
          input: 'keys', keys: [1, 2, 3, 4, 5, 6], from, to, answer: n, key: `${this.id}:${level}:d:${from}:${n}`,
          speak: `Der Zug fährt um ${timeSay(from)} ab. Um ${timeSay(to)} kommt er an. Wie viele Stunden fährt er?`, explain: n === 1 ? '1 Stunde' : `${n} Stunden`, explainSay: `Der Zug fährt ${count(n)}.`,
          hint: { text: 'Hüpf von Stunde zu Stunde und zähle die Sprünge.', hops: true }, diagnose: (v) => (Math.abs(v - n) === 1 ? 'Fast! Zähle nur die Sprünge, nicht die Zahlen.' : 'Zähle von der ersten Uhr bis zur zweiten.'),
        });
      }
      return set(this.id, level, to, {
        prompt: 'later', from, hours: n, start: from, key: `${this.id}:${level}:l:${from}:${n}`, speak: `Jetzt ist es ${timeSay(from)}. Wie spät ist es in ${inHours(n)}? Stell die Uhr.`,
        explain: `In ${n === 1 ? '1 Stunde' : `${n} Stunden`} ist es ${timeText(to)}`, explainSay: `In ${inHours(n)} ist es ${timeSay(to)}.`, hint: { text: 'Eine Runde der Maus ist eine Stunde.', hops: true },
        diagnose: (v) => (ring(v - from) === 0 ? 'Die Zeit muss weitergehen. Dreh die Uhr nach vorn.' : `Jede Runde der Maus ist eine Stunde. Du brauchst ${n === 1 ? 'eine Runde' : `${say(n)} Runden`}.`),
      });
    },
  },
];

// ---------- Erklärfilme: kurze Schritte vor jeder neuen Stufe ----------
// hand: nur dieser Zeiger leuchtet beim Mitmachen, beats: Sprünge im Takt mit gesprochenem Wort
// say: gesprochener Satz, t: Zeit am Anfang, to: Uhr läuft dorthin, opts: Hilfen, goal: Kind stellt selbst, scene: Bild statt Uhr
const fast = { zones: true, zone: true };
export const LESSONS = {
  uhr_tag: [
    [{ scene: 'aufstehen', say: 'Am Morgen geht die Sonne auf. Du stehst auf.' }, { scene: 'zmittag', say: 'Am Mittag steht die Sonne hoch oben. Es gibt Zmittag.' }, { scene: 'schlafen', say: 'In der Nacht scheint der Mond. Du schläfst.' }],
    [{ scene: 'zmorge', say: 'Das ist am Morgen.' }, { scene: 'zmittag', say: 'Das ist am Mittag.' }, { scene: 'zvieri', say: 'Das ist am Nachmittag.' }, { scene: 'znacht', say: 'Das ist am Abend.' }, { scene: 'schlafen', say: 'Und das ist in der Nacht.' }],
    [{ scene: 'niesen', say: 'Hatschi! Niesen geht ganz schnell.' }, { scene: 'zaehne', say: 'Zähne putzen dauert ein paar Minuten.' }, { scene: 'schlafen', say: 'Schlafen dauert viele Stunden. Das ist am längsten.' }],
  ],
  uhr_stunde: [
    [{ say: 'Auf der Uhr stehen zwölf Zahlen im Kreis.', t: 0, opts: { only: 'h', pop: true } }, { say: 'Ganz oben ist die Zwölf. Dann geht es rechts herum: eins, zwei, drei.', t: 0, to: 180, ms: 4000, opts: { only: 'h' } }],
    [{ say: 'Das ist die Stunden-Schnecke. Sie sitzt auf dem kurzen roten Zeiger.', t: 180, opts: { only: 'h' } }, { say: 'Sie kriecht ganz langsam. Jetzt ist sie bei der Vier. Es ist vier Uhr.', t: 180, to: 240, ms: 4000, opts: { only: 'h' } }, { say: 'Jetzt du! Zieh die Schnecke zur Sechs.', t: 240, goal: 360, hand: 'h', snap: 30, opts: { only: 'h', mark: 6 } }],
    [{ say: 'Zwischen zwei Zahlen ist ein Feld. Hier wohnt die Stunde drei.', t: 180, opts: { only: 'h', ...fast } }, { say: 'Die Schnecke kriecht durchs Feld. Die ganze Zeit läuft die Stunde drei.', t: 180, to: 232, ms: 4500, opts: { only: 'h', ...fast } }, { say: 'Erst bei der Vier beginnt die Stunde vier.', t: 232, to: 242, ms: 1500, opts: { only: 'h', ...fast } }],
  ],
  uhr_voll: [
    [{ say: 'Das ist die Minuten-Maus. Sie sitzt auf dem langen blauen Zeiger und ist schnell.', t: 180 }, { say: 'Die Maus rennt einmal rundherum. In dieser Zeit kriecht die Schnecke nur von der Drei zur Vier. Das ist eine Stunde.', t: 180, to: 240, ms: 6000 }, { say: 'Ist die Maus ganz oben, ist es genau vier Uhr.', t: 240, opts: { mark: 12 } }],
    [{ say: 'Du kannst die Zeiger ziehen. Die Maus gehört nach oben auf die Zwölf.', t: 330, to: 360, ms: 2500 }, { say: 'Jetzt du! Zieh die Schnecke zur Sieben.', t: 300, goal: 420, hand: 'h', opts: { mark: 7 } }],
    [{ say: 'Auf der Digitaluhr steht die Stunde vorne. Zwei Nullen hinten heissen: genau.', t: 180, digital: true }, { say: 'Eine Stunde später ist es vier Uhr.', t: 180, to: 240, ms: 4000, digital: true }],
  ],
  uhr_halb: [
    [{ say: 'Die Schnecke will von der Drei zur Vier.', t: 180, opts: { only: 'h', way: true } }, { say: 'Halt! Jetzt hat sie den halben Weg zur Vier geschafft. Das heisst: halb vier.', t: 180, to: 210, ms: 4000, opts: { only: 'h', way: true }, chip: true }, { say: 'Die Maus ist dabei eine halbe Runde gerannt. Sie ist jetzt ganz unten.', t: 180, to: 210, ms: 3500, opts: { way: true, pie: true }, chip: true }],
    [{ say: 'Bei halb ist die Maus unten bei der Sechs. Die Schnecke ist zwischen zwei Zahlen.', t: 360, to: 390, ms: 3000, opts: { pie: true, way: true }, chip: true }, { say: 'Jetzt du! Stell die Uhr auf halb sieben. Zieh die Maus nach unten.', t: 360, goal: 390, hand: 'm', opts: { way: true, mark: 6 } }],
    [{ say: 'Schau zuerst, wo die Maus ist. Oben heisst: genau.', t: 480, opts: { mark: 12 }, chip: true }, { say: 'Unten heisst: halb. Die nächste Stunde ist erst halb da.', t: 480, to: 510, ms: 3000, opts: { pie: true, way: true }, chip: true }],
  ],
  uhr_viertel: [
    [{ say: 'Die Maus rennt von oben zur Drei. Das ist ein Viertel der Runde.', t: 180, to: 195, ms: 3500, opts: { pie: true } }, { say: 'Drei Uhr ist ein Viertel vorbei: Viertel nach drei. Manche sagen auch: Viertel ab drei.', t: 195, opts: { pie: true }, chip: true }, { say: 'Jetzt du! Stell Viertel nach fünf. Zieh die Maus.', t: 300, goal: 315, hand: 'm', opts: { mark: 3, pie: true } }],
    [{ say: 'Jetzt ist die Maus bei der Neun. Bis ganz oben fehlt noch ein Viertel.', t: 210, to: 225, ms: 3500, opts: { before: true } }, { say: 'Gleich ist es vier. Darum heisst es: Viertel vor vier.', t: 225, opts: { before: true }, chip: true }, { say: 'Jetzt du! Stell Viertel vor sechs. Zieh die Maus.', t: 330, goal: 345, hand: 'm', opts: { mark: 9, before: true } }],
    [{ say: 'Auf der rechten Seite ist die Stunde schon vorbei: nach.', t: 420, to: 435, ms: 2500, opts: { pie: true }, chip: true }, { say: 'Auf der linken Seite fehlt noch etwas: vor.', t: 450, to: 465, ms: 2500, opts: { before: true }, chip: true }],
  ],
  uhr_minuten: [
    [{ say: 'Die Maus macht Fünfersprünge. Von Zahl zu Zahl sind es fünf Minuten.', t: 0, to: 5, ms: 1500, opts: { only: 'm', ring: true, pie: true } }, { say: 'Zähle mit!', t: 0, beats: [[5, 'fünf', '5'], [10, 'zehn', '10'], [15, 'fünfzehn', '15'], [20, 'zwanzig', '20'], [25, 'fünfundzwanzig', '25'], [30, 'dreissig', '30']], opts: { only: 'm', ring: true, pie: true } }],
    [{ say: 'Zuerst die Schnecke: Sie ist bei der Drei vorbei. Dann die Maus: zwanzig Minuten.', t: 180, to: 200, ms: 4000, opts: { ring: true, pie: true }, chip: true }, { say: 'Ist die Maus auf der linken Seite, zählst du, was bis oben noch fehlt: zehn vor vier.', t: 215, to: 230, ms: 3000, opts: { ring: true, before: true }, chip: true }],
    [{ say: 'Es gibt noch etwas Lustiges: Fünf vor halb vier. Gleich ist die Maus ganz unten.', t: 195, to: 205, ms: 2500, opts: { ring: true, pie: true }, chip: true }, { say: 'Und jetzt ist sie fünf Minuten weiter: fünf nach halb vier.', t: 205, to: 215, ms: 2500, opts: { ring: true, pie: true }, chip: true }],
  ],
  uhr_digital: [
    [{ say: 'Vorne stehen rot die Stunden. Hinten stehen blau die Minuten.', t: 180, digital: true }, { say: 'Bei halb vier ist die Maus dreissig Minuten gerannt. Darum steht hier drei Uhr dreissig.', t: 180, to: 210, ms: 4000, digital: true, opts: { pie: true } }],
    [{ say: 'Am Mittag ist es zwölf Uhr.', t: 720, digital: true, sky: true }, { say: 'Die Digitaluhr zählt einfach weiter. Nach zwölf kommt dreizehn. Das ist ein Uhr am Nachmittag.', t: 720, to: 780, ms: 4500, digital: true, sky: true, opts: { ring24: 13 } }, { say: 'Um zwanzig Uhr wird es dunkel. Das ist acht Uhr am Abend.', t: 960, to: 1200, ms: 5000, digital: true, sky: true, opts: { ring24: 20 } }],
    [{ say: 'Auch am Nachmittag gilt: Fünfzehn heisst Viertel nach.', t: 900, to: 915, ms: 3000, digital: true, sky: true, opts: { pie: true } }, { say: 'Und fünfundvierzig heisst Viertel vor.', t: 930, to: 945, ms: 3000, digital: true, sky: true, opts: { before: true } }],
  ],
  uhr_dauer: [
    [{ say: 'Rennt die Maus eine ganze Runde, ist eine Stunde vorbei.', t: 120, to: 180, ms: 4000 }, { say: 'In zwei Stunden heisst: zwei ganze Runden.', t: 120, beats: [[180, 'eine Stunde', '1'], [240, 'zwei Stunden', '2']] }, { say: 'Jetzt du! Dreh die Maus eine Runde nach vorn.', t: 240, goal: 300, hand: 'm' }],
    [{ say: 'Der Zug fährt um zwei Uhr ab.', t: 120 }, { say: 'Um fünf Uhr kommt er an. Zähle die Stunden mit!', t: 120, beats: [[180, 'eine Stunde', '1'], [240, 'zwei Stunden', '2'], [300, 'drei Stunden', '3']] }],
    [{ say: 'Nach der Zwölf fängt die Uhr wieder bei eins an.', t: 660, to: 780, ms: 6000 }],
  ],
};

// ---------- Prüfung (auch für die Tests) ----------
export function validateClock(t) {
  const errs = []; const bad = (c, m) => { if (c) errs.push(m); };
  const vals = (t.choices || []).map((c) => c.value);
  if (t.input === 'choice') { bad(new Set(vals).size !== vals.length, 'doppelte Auswahl'); bad(!vals.includes(t.answer), 'Antwort nicht wählbar'); bad(vals.length !== (t.kind === 'longer' ? 2 : 3), 'Anzahl Auswahl'); }
  if (t.input === 'keys') bad(!t.keys.includes(t.answer), 'keine Taste für die Antwort');
  if (['read', 'hear', 'set'].includes(t.kind)) { bad(mod(t.answer, HALF) !== mod(t.t, HALF), 'Zeit passt nicht'); bad(vals.some((v) => !Number.isInteger(v) || v % 5), 'krumme Zeit'); }
  if (t.kind === 'hours') bad(t.answer !== (Math.floor(mod(t.t, HALF) / 60) || 12), 'Stunde falsch');
  if (t.kind === 'set') { bad(mod(t.start, HALF) === t.answer, 'Uhr steht schon richtig'); bad((t.answer - t.start) % (t.snap || 5) !== 0, 'nicht einstellbar'); if (t.hours) bad(mod(t.from + t.hours * 60, HALF) !== t.answer, 'Zeitreise falsch'); }
  if (t.kind === 'duration') bad(mod(t.to - t.from, HALF) !== t.answer * 60, 'Dauer falsch');
  if (t.kind === 'order') bad(t.items.slice().sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).join() !== t.answer || new Set(t.items).size !== t.items.length, 'Reihenfolge falsch');
  if (t.kind === 'fill') bad(t.missing.join() !== t.answer || t.tiles.slice().sort((a, b) => a - b).join() !== t.answer, 'Zahlen falsch');
  if (t.kind === 'daypart') bad(PART_OF[t.scene] !== t.answer, 'Tageszeit falsch');
  if (t.kind === 'longer') { const [x, y] = vals.map(lengthOf); bad(x === y || (t.longer ? Math.max(x, y) : Math.min(x, y)) !== lengthOf(t.answer), 'Dauer mehrdeutig'); }
  bad(!t.explainSay || !t.speak, 'Sprache fehlt');
  return errs;
}
