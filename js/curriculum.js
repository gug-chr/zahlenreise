// Lehrplan der App: Welten, Kompetenzen und Aufgaben-Generatoren.
// Eine neue Kompetenz = ein neuer Eintrag in SKILLS mit einer gen()-Funktion.
// Jede Aufgabe wird beim Erzeugen auf Eindeutigkeit geprüft (siehe validateTask).

export const WORLDS = [
  { id: 'zahlen', name: 'Zahlenland', icon: '🏡', color: '#ffb547',
    unlock: [] },
  { id: 'plus', name: 'Plus-Insel', icon: '🏝️', color: '#4cc38a',
    unlock: [{ world: 'zahlen', min: 0.35 }] },
  { id: 'minus', name: 'Minus-Berg', icon: '⛰️', color: '#5aa9e6',
    unlock: [{ world: 'plus', min: 0.35 }] },
  { id: 'raetsel', name: 'Rätselwald', icon: '🌳', color: '#9b7fe6',
    unlock: [{ world: 'zahlen', min: 0.5 }, { world: 'plus', min: 0.3 }] },
  { id: 'zwanzig', name: 'Zwanzigerstadt', icon: '🏰', color: '#f0719a',
    unlock: [{ world: 'plus', min: 0.6 }, { world: 'minus', min: 0.5 }] },
];

// ---------- Hilfsfunktionen ----------
export const rnd = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;

// Punkte-Darstellung: segments in Reihenfolge, cls: 'five' (rot/blau nach Position), 'a', 'b'
const dotsAdd = (a, b, cap) => ({ cap, segments: [{ count: a, cls: 'a' }, { count: b, cls: 'b' }] });
const dotsSub = (a, b, cap) => ({ cap, segments: [{ count: a, cls: 'five' }], crossLast: b });
const dotsCount = (n, cap) => ({ cap, segments: [{ count: n, cls: 'five' }] });
const capFor = (n) => (n > 10 ? 20 : 10);

const NUM_WORDS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn',
  'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig'];
export const say = (n) => (n >= 0 && n <= 20 ? NUM_WORDS[n] : String(n));

// Rechnung a op b = c mit Lücke an Position gap ('c' | 'a' | 'b')
function equation({ skill, level, a, b, op, gap = 'c', cap, keyExtra = '' }) {
  const c = op === '+' ? a + b : a - b;
  const tokens = [
    gap === 'a' ? null : a, op, gap === 'b' ? null : b, '=', gap === 'c' ? null : c,
  ];
  const answer = gap === 'a' ? a : gap === 'b' ? b : c;
  const opWord = op === '+' ? 'plus' : 'minus';
  const part = (v) => (v === null ? 'wie viel' : say(v));
  const speak = `${part(tokens[0])} ${opWord} ${part(tokens[2])} ist ${part(tokens[4])}?`;
  const cap2 = cap || capFor(Math.max(a, c));
  return {
    skill, level, type: 'equation', input: 'pad', key: `${skill}:${a}${op}${b}:${gap}${keyExtra}`,
    tokens, answer, speak,
    hint: op === '+' ? dotsAdd(a, b, cap2) : dotsSub(a, b, cap2),
    meta: { op, a, b, c, gap },
    explain: `${a} ${op === '+' ? '+' : '−'} ${b} = ${c}`,
  };
}

// ---------- Kompetenzen ----------
export const SKILLS = [
  // ===== Zahlenland =====
  {
    id: 'menge10', world: 'zahlen', name: 'Wie viele Punkte?', icon: '🔴', sticker: '🐞',
    levels: ['Mengen 1 bis 5', 'Mengen 1 bis 10', 'Kurz gezeigt (Blitzblick)'],
    prereq: [],
    gen(level) {
      const n = level === 1 ? rnd(1, 5) : level === 2 ? rnd(1, 10) : rnd(3, 10);
      return {
        skill: this.id, level, type: 'count', input: 'pad', key: `${this.id}:${level}:${n}`,
        dots: dotsCount(n, 10), flash: level === 3, answer: n,
        speak: level === 3 ? 'Schau genau! Wie viele Punkte waren es?' : 'Wie viele Punkte siehst du?',
        explain: n > 5 ? `5 und ${n - 5} sind ${n}` : `Das sind ${n} Punkte`,
      };
    },
  },
  {
    id: 'legen10', world: 'zahlen', name: 'Zahl legen', icon: '👆', sticker: '🐝',
    levels: ['Zahlen bis 5', 'Zahlen bis 10'],
    prereq: [],
    gen(level) {
      const n = level === 1 ? rnd(1, 5) : rnd(4, 10);
      return {
        skill: this.id, level, type: 'build', input: 'build', key: `${this.id}:${n}`,
        cap: 10, answer: n, title: `Lege ${n}`,
        speak: `Tippe ${n === 1 ? 'einen Punkt' : `${say(n)} Punkte`} an. Dann drück auf den grünen Haken.`,
        explain: n > 5 ? `${n} sind 5 rote und ${n - 5} blaue Punkte` : `${n} rote Punkte`,
      };
    },
  },
  {
    id: 'vergleich10', world: 'zahlen', name: 'Vergleichen', icon: '⚖️', sticker: '🐘',
    levels: ['Wo sind mehr Punkte?', 'Grössere oder kleinere Zahl', 'Zeichen <, =, >'],
    prereq: [{ skill: 'menge10', min: 0.3 }],
    gen(level) {
      if (level === 1) {
        const a = rnd(1, 10); let b = rnd(1, 10); while (b === a) b = rnd(1, 10);
        return {
          skill: this.id, level, type: 'choice', input: 'choice', key: `${this.id}:1:${a}:${b}`,
          display: { kind: 'twoDots', a, b }, speak: 'Wo sind mehr Punkte?',
          choices: [{ label: '▲ Oben', value: 'a' }, { label: '▼ Unten', value: 'b' }],
          answer: a > b ? 'a' : 'b', explain: `${Math.max(a, b)} ist mehr als ${Math.min(a, b)}`,
        };
      }
      if (level === 2) {
        const a = rnd(0, 10); let b = rnd(0, 10); while (b === a) b = rnd(0, 10);
        const bigger = chance(0.6);
        const ans = bigger ? Math.max(a, b) : Math.min(a, b);
        return {
          skill: this.id, level, type: 'choice', input: 'choice', key: `${this.id}:2:${a}:${b}:${bigger}`,
          display: { kind: 'text', text: bigger ? 'Welche Zahl ist grösser?' : 'Welche Zahl ist kleiner?' },
          speak: bigger ? 'Welche Zahl ist grösser?' : 'Welche Zahl ist kleiner?',
          choices: [{ label: String(a), value: a, big: true }, { label: String(b), value: b, big: true }],
          answer: ans, hint: { kind: 'line', max: 10, mark: [a, b] },
          explain: `${Math.max(a, b)} ist grösser als ${Math.min(a, b)}`,
        };
      }
      const a = rnd(0, 10); const b = chance(0.25) ? a : rnd(0, 10);
      const ans = a < b ? '<' : a > b ? '>' : '=';
      return {
        skill: this.id, level, type: 'choice', input: 'choice', key: `${this.id}:3:${a}:${b}`,
        display: { kind: 'tokens', tokens: [a, null, b] },
        speak: 'Welches Zeichen passt? Kleiner, gleich oder grösser?',
        choices: [{ label: '<', value: '<', big: true }, { label: '=', value: '=', big: true }, { label: '>', value: '>', big: true }],
        answer: ans, hint: { kind: 'twoDotsHint', a, b },
        explain: `${a} ${ans} ${b}`,
      };
    },
  },
  {
    id: 'reihe10', world: 'zahlen', name: 'Zahlenreihen', icon: '🔢', sticker: '🐛',
    levels: ['Nachbarzahlen', 'Lücke in der Reihe', 'Rückwärts und in Zweierschritten'],
    prereq: [{ skill: 'menge10', min: 0.2 }],
    gen(level) {
      if (level === 1) {
        const after = chance(0.6); const n = after ? rnd(0, 9) : rnd(1, 10);
        const ans = after ? n + 1 : n - 1;
        return {
          skill: this.id, level, type: 'sequence', input: 'pad', key: `${this.id}:1:${n}:${after}`,
          items: after ? [n, null] : [null, n], answer: ans,
          speak: after ? `Welche Zahl kommt nach ${say(n)}?` : `Welche Zahl kommt vor ${say(n)}?`,
          hint: { kind: 'line', max: 10, mark: [n] }, explain: after ? `Nach ${n} kommt ${ans}` : `Vor ${n} kommt ${ans}`,
        };
      }
      let seq;
      if (level === 2) { const s = rnd(0, 6); seq = [0, 1, 2, 3, 4].map((i) => s + i); }
      else if (chance(0.5)) { const s = rnd(4, 10); seq = [0, 1, 2, 3, 4].map((i) => s - i); }
      else { const s = rnd(0, 2); seq = [0, 1, 2, 3, 4].map((i) => s + 2 * i); }
      const gap = rnd(2, 4); const ans = seq[gap];
      const items = seq.map((v, i) => (i === gap ? null : v));
      return {
        skill: this.id, level, type: 'sequence', input: 'pad', key: `${this.id}:${level}:${seq.join(',')}:${gap}`,
        items, answer: ans, speak: 'Welche Zahl fehlt?', hint: { kind: 'line', max: 10, mark: seq.filter((v, i) => i !== gap) },
        explain: seq.join(', '),
      };
    },
  },
  {
    id: 'strahl10', world: 'zahlen', name: 'Zahlenstrahl', icon: '📏', sticker: '🦒',
    levels: ['Zahl am Pfeil ablesen', 'Zahl antippen'],
    prereq: [{ skill: 'reihe10', min: 0.2 }],
    gen(level) {
      if (level === 1) {
        let n = rnd(0, 10); while (n === 0 || n === 5 || n === 10) n = rnd(1, 9);
        return {
          skill: this.id, level, type: 'numberline', input: 'pad', key: `${this.id}:1:${n}`,
          line: { max: 10, labels: [0, 5, 10], arrow: n }, answer: n, speak: 'Welche Zahl zeigt der Pfeil?',
          hint: { kind: 'lineLabels' }, explain: `Der Pfeil zeigt auf ${n}`,
        };
      }
      let n = rnd(1, 9); while (n === 5) n = rnd(1, 9);
      return {
        skill: this.id, level, type: 'numberline', input: 'tap', key: `${this.id}:2:${n}`,
        line: { max: 10, labels: [0, 10] }, answer: n, speak: `Tippe auf die ${say(n)}.`, title: `Wo ist die ${n}?`,
        hint: { kind: 'lineFive' }, explain: `Hier ist die ${n}`,
      };
    },
  },
  {
    id: 'zerlegen10', world: 'zahlen', name: 'Zahlenhaus', icon: '🏠', sticker: '🐢',
    levels: ['Zerlegen bis 5', 'Zerlegen bis 10', 'Ergänzen zur 10'],
    prereq: [{ skill: 'menge10', min: 0.3 }],
    gen(level) {
      const roof = level === 1 ? rnd(2, 5) : level === 2 ? rnd(6, 9) : 10;
      const a = rnd(1, roof - 1); const leftGap = chance(0.4);
      const b = roof - a;
      return {
        skill: this.id, level, type: 'house', input: 'pad', key: `${this.id}:${roof}:${a}:${leftGap}`,
        roof, row: leftGap ? [null, b] : [a, null], answer: leftGap ? a : b,
        speak: leftGap ? `${say(roof)} ist wie viel und ${say(b)}?` : `${say(roof)} ist ${say(a)} und wie viel?`,
        hint: dotsAdd(a, b, 10), meta: { op: 'house', a, b, c: roof },
        explain: `${roof} = ${a} + ${b}`,
      };
    },
  },

  // ===== Plus-Insel =====
  {
    id: 'plus5', world: 'plus', name: 'Plus bis 5', icon: '➕', sticker: '🐰',
    levels: ['Plus 1', 'Plus bis 5'],
    prereq: [],
    gen(level) {
      const a = level === 1 ? rnd(1, 4) : rnd(1, 4);
      const b = level === 1 ? 1 : rnd(1, 5 - a);
      return equation({ skill: this.id, level, a, b, op: '+', cap: 10 });
    },
  },
  {
    id: 'plus10', world: 'plus', name: 'Plus bis 10', icon: '➕', sticker: '🦊',
    levels: ['Plus 1 und 2', 'Plus bis 10', 'Plus bis 10 mit 0'],
    prereq: [{ skill: 'plus5', min: 0.5 }],
    gen(level) {
      let a; let b;
      if (level === 1) { b = rnd(1, 2); a = rnd(3, 10 - b); }
      else if (level === 2) { const s = rnd(6, 10); a = rnd(1, s - 1); b = s - a; }
      else { const s = rnd(0, 10); a = rnd(0, s); b = s - a; if (s === 0 && chance(0.7)) { a = rnd(1, 9); b = 0; } }
      return equation({ skill: this.id, level, a, b, op: '+', cap: 10 });
    },
  },
  {
    id: 'plusluecke10', world: 'plus', name: 'Plus-Lücke', icon: '🧩', sticker: '🐼',
    levels: ['Ergänzen bis 5', 'Ergänzen bis 10'],
    prereq: [{ skill: 'plus5', min: 0.6 }, { skill: 'zerlegen10', min: 0.3 }],
    gen(level) {
      const c = level === 1 ? rnd(2, 5) : rnd(6, 10);
      const a = rnd(1, c - 1); const b = c - a;
      const gap = level === 1 ? 'b' : pick(['a', 'b', 'b']);
      return equation({ skill: this.id, level, a, b, op: '+', gap, cap: 10 });
    },
  },

  // ===== Minus-Berg =====
  {
    id: 'minus5', world: 'minus', name: 'Minus bis 5', icon: '➖', sticker: '🐧',
    levels: ['Minus 1', 'Minus bis 5'],
    prereq: [],
    gen(level) {
      const a = level === 1 ? rnd(2, 5) : rnd(2, 5);
      const b = level === 1 ? 1 : rnd(1, a);
      return equation({ skill: this.id, level, a, b, op: '-', cap: 10 });
    },
  },
  {
    id: 'minus10', world: 'minus', name: 'Minus bis 10', icon: '➖', sticker: '🦉',
    levels: ['Minus 1 und 2', 'Minus bis 10', 'Minus bis 10 mit 0'],
    prereq: [{ skill: 'minus5', min: 0.5 }],
    gen(level) {
      let a; let b;
      if (level === 1) { a = rnd(6, 10); b = rnd(1, 2); }
      else if (level === 2) { a = rnd(6, 10); b = rnd(2, a); }
      else { a = rnd(1, 10); b = chance(0.25) ? pick([0, a]) : rnd(1, a); }
      return equation({ skill: this.id, level, a, b, op: '-', cap: 10 });
    },
  },
  {
    id: 'minusluecke10', world: 'minus', name: 'Minus-Lücke', icon: '🧩', sticker: '🦔',
    levels: ['Ergänzen bis 5', 'Ergänzen bis 10'],
    prereq: [{ skill: 'minus5', min: 0.6 }],
    gen(level) {
      const a = level === 1 ? rnd(2, 5) : rnd(6, 10);
      const b = rnd(1, a - 1);
      return equation({ skill: this.id, level, a, b, op: '-', gap: 'b', cap: 10 });
    },
  },

  // ===== Rätselwald =====
  {
    id: 'raetsel', world: 'raetsel', name: 'Zahlenrätsel', icon: '🔍', sticker: '🦄',
    levels: ['Nachbarn', 'Zwischen zwei Zahlen', 'Mehr und weniger'],
    prereq: [],
    gen(level) {
      let lines; let ans; let key;
      if (level === 1) {
        const after = chance(0.5); ans = after ? rnd(1, 10) : rnd(0, 9);
        const ref = after ? ans - 1 : ans + 1;
        lines = [after ? `Ich komme direkt nach ${ref}.` : `Ich komme direkt vor ${ref}.`, 'Wer bin ich?'];
        key = `${this.id}:1:${ans}:${after}`;
      } else if (level === 2) {
        ans = rnd(1, 9);
        lines = [`Ich bin grösser als ${ans - 1}`, `und kleiner als ${ans + 1}.`, 'Wer bin ich?'];
        key = `${this.id}:2:${ans}`;
      } else {
        const more = chance(0.5); const d = rnd(2, 4);
        if (more) { const r = rnd(1, 10 - d); ans = r + d; lines = [`Ich bin ${d} mehr als ${r}.`, 'Wer bin ich?']; key = `${this.id}:3:+${r}:${d}`; }
        else { const r = rnd(d, 10); ans = r - d; lines = [`Ich bin ${d} weniger als ${r}.`, 'Wer bin ich?']; key = `${this.id}:3:-${r}:${d}`; }
      }
      return {
        skill: this.id, level, type: 'riddle', input: 'pad', key, lines, answer: ans,
        speak: lines.join(' ').replace(/\d+/g, (m) => say(Number(m))),
        hint: { kind: 'line', max: 10, mark: [] }, explain: `Die Lösung ist ${ans}`,
      };
    },
  },
  {
    id: 'zeichen', world: 'raetsel', name: 'Plus oder Minus?', icon: '❓', sticker: '🐙',
    levels: ['Rechenzeichen finden', 'Gleich viel auf beiden Seiten'],
    prereq: [{ skill: 'raetsel', min: 0.2 }],
    gen(level) {
      if (level === 1) {
        const plus = chance(0.5); let a; let b;
        if (plus) { const s = rnd(2, 10); a = rnd(1, s - 1); b = s - a; } else { a = rnd(2, 10); b = rnd(1, a); }
        const c = plus ? a + b : a - b;
        return {
          skill: this.id, level, type: 'choice', input: 'choice', key: `${this.id}:1:${a}:${b}:${plus}`,
          display: { kind: 'tokens', tokens: [a, null, b, '=', c] },
          speak: 'Plus oder minus? Welches Zeichen passt?',
          choices: [{ label: '+', value: '+', big: true }, { label: '−', value: '-', big: true }],
          answer: plus ? '+' : '-', hint: plus ? dotsAdd(a, b, 10) : dotsSub(a, b, 10),
          explain: `${a} ${plus ? '+' : '−'} ${b} = ${c}`,
        };
      }
      const s = rnd(4, 10); const a = rnd(1, s - 1); const b = s - a;
      const options = []; for (let v = 1; v < s; v += 1) if (v !== a && v !== b) options.push(v);
      const c = pick(options); const d = s - c;
      return {
        skill: this.id, level, type: 'balance', input: 'pad', key: `${this.id}:2:${a}:${b}:${c}`,
        left: [a, '+', b], right: [c, '+', null], answer: d,
        speak: `${say(a)} plus ${say(b)} ist gleich viel wie ${say(c)} plus wie viel?`,
        hint: dotsAdd(a, b, 10), explain: `${a} + ${b} = ${s} und ${c} + ${d} = ${s}`,
      };
    },
  },

  // ===== Zwanzigerstadt =====
  {
    id: 'menge20', world: 'zwanzig', name: 'Punkte bis 20', icon: '🔵', sticker: '🦁',
    levels: ['11 bis 15', 'Bis 20'],
    prereq: [],
    gen(level) {
      const n = level === 1 ? rnd(11, 15) : rnd(6, 20);
      return {
        skill: this.id, level, type: 'count', input: 'pad', key: `${this.id}:${level}:${n}`,
        dots: dotsCount(n, 20), answer: n, speak: 'Wie viele Punkte siehst du?',
        explain: n > 10 ? `10 und ${n - 10} sind ${n}` : `Das sind ${n} Punkte`,
      };
    },
  },
  {
    id: 'verdoppeln', world: 'zwanzig', name: 'Verdoppeln', icon: '👯', sticker: '🦋',
    levels: ['Doppelt bis 5 + 5', 'Doppelt bis 10 + 10', 'Halbieren'],
    prereq: [{ skill: 'menge20', min: 0.3 }],
    gen(level) {
      if (level < 3) {
        const n = level === 1 ? rnd(1, 5) : rnd(6, 10);
        const t = equation({ skill: this.id, level, a: n, b: n, op: '+', cap: n * 2 > 10 ? 20 : 10 });
        t.speak = `Das Doppelte von ${say(n)}: ${say(n)} plus ${say(n)} ist?`;
        return t;
      }
      const h = rnd(1, 10); const n = 2 * h;
      return {
        skill: this.id, level, type: 'riddle', input: 'pad', key: `${this.id}:3:${n}`,
        lines: [`Die Hälfte von ${n} ist?`], answer: h, speak: `Was ist die Hälfte von ${say(n)}?`,
        hint: dotsAdd(h, h, n > 10 ? 20 : 10), explain: `${h} + ${h} = ${n}`,
      };
    },
  },
  {
    id: 'plus20', world: 'zwanzig', name: 'Plus bis 20', icon: '🚀', sticker: '🐬',
    levels: ['Ohne Zehnerübergang (12 + 5)', 'Mit Zehnerübergang (8 + 5)', 'Gemischt'],
    prereq: [{ skill: 'menge20', min: 0.3 }],
    gen(level) {
      const over = level === 2 || (level === 3 && chance(0.6));
      let a; let b;
      if (over) { a = rnd(3, 9); b = rnd(11 - a, 9); }
      else if (chance(0.2)) { a = 10; b = rnd(1, 9); }
      else { a = rnd(11, 18); b = rnd(1, 19 - a); }
      if (!over && chance(0.3)) { [a, b] = [b, a]; }
      return equation({ skill: this.id, level, a, b, op: '+', cap: 20 });
    },
  },
  {
    id: 'minus20', world: 'zwanzig', name: 'Minus bis 20', icon: '🛝', sticker: '🐳',
    levels: ['Ohne Zehnerübergang (17 − 4)', 'Mit Zehnerübergang (13 − 5)', 'Gemischt'],
    prereq: [{ skill: 'plus20', min: 0.3 }],
    gen(level) {
      const over = level === 2 || (level === 3 && chance(0.6));
      let a; let b;
      if (over) { a = rnd(11, 18); b = rnd(a - 9, 9); }
      else { a = rnd(11, 20); b = rnd(1, a - 10); }
      return equation({ skill: this.id, level, a, b, op: '-', cap: 20 });
    },
  },
];

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
export const WORLD_BY_ID = Object.fromEntries(WORLDS.map((w) => [w.id, w]));
export const skillsOfWorld = (wid) => SKILLS.filter((s) => s.world === wid);

export const BONUS_STICKERS = ['🌈', '⭐', '🚂', '🎈', '🌻', '🍓', '🎨', '🪁', '🌙', '🍀', '🎵', '🧸', '🚲', '🏆', '🦕'];

// Prüft, ob eine Aufgabe korrekt und eindeutig ist (wird auch von den Tests genutzt)
export function validateTask(t) {
  const errs = [];
  const isInt = (v) => Number.isInteger(v);
  if (t.input === 'pad' || t.input === 'build' || t.input === 'tap') {
    if (!isInt(t.answer) || t.answer < 0 || t.answer > 20) errs.push('Antwort ausserhalb 0..20');
  }
  if (t.type === 'equation') {
    const [a, op, b, , c] = t.tokens.map((v, i) => (v === null ? [t.meta.a, null, t.meta.b, null, t.meta.c][i] : v));
    const real = op === '+' ? a + b : a - b;
    if (real !== c) errs.push('Rechnung falsch');
    if (c < 0 || c > 20 || a < 0 || b < 0) errs.push('Zahlenraum');
    if (t.tokens.filter((v) => v === null).length !== 1) errs.push('Lücken');
  }
  if (t.type === 'choice') {
    const vals = t.choices.map((c) => c.value);
    if (new Set(vals).size !== vals.length) errs.push('doppelte Auswahl');
    if (!vals.includes(t.answer)) errs.push('Antwort nicht wählbar');
    if (t.skill === 'zeichen') {
      const [a, , b, , c] = t.display.tokens;
      const plusOk = a + b === c; const minusOk = a - b === c;
      if (plusOk === minusOk) errs.push('Zeichen mehrdeutig');
    }
  }
  if (t.type === 'sequence') {
    if (t.items.filter((v) => v === null).length !== 1) errs.push('Lücken');
  }
  if (t.type === 'house') {
    const full = t.row.map((v) => (v === null ? t.answer : v));
    if (full[0] + full[1] !== t.roof) errs.push('Haus falsch');
  }
  if (t.type === 'balance') {
    if (t.left[0] + t.left[2] !== t.right[0] + t.answer) errs.push('Waage falsch');
  }
  return errs;
}
