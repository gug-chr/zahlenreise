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
  { id: 'hundert', name: 'Hunderterland', icon: '🎡', color: '#2bb3b1',
    unlock: [{ world: 'zwanzig', min: 0.5 }] },
  { id: 'mal', name: 'Mal-Garten', icon: '🌻', color: '#d98a1f',
    unlock: [{ world: 'hundert', min: 0.3 }] },
  // Liegt neben dem Rechenweg und öffnet sich früh (Formen, Geld, Uhr, Geschichten)
  { id: 'alltag', name: 'Entdeckerdorf', icon: '🎪', color: '#c65fd0', aside: true,
    unlock: [{ world: 'zahlen', min: 0.35 }] },
];

// ---------- Hilfsfunktionen ----------
export const rnd = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Formen für das Entdeckerdorf (Zeichnung: visuals.js)
export const SHAPES = {
  kreis: { name: 'Kreis', many: 'Kreise', art: 'der', akk: 'den', ein: 'ein', corners: 0 },
  dreieck: { name: 'Dreieck', many: 'Dreiecke', art: 'das', akk: 'das', ein: 'ein', corners: 3 },
  quadrat: { name: 'Quadrat', many: 'Quadrate', art: 'das', akk: 'das', ein: 'ein', corners: 4 },
  rechteck: { name: 'Rechteck', many: 'Rechtecke', art: 'das', akk: 'das', ein: 'ein', corners: 4 },
  fuenfeck: { name: 'Fünfeck', many: 'Fünfecke', art: 'das', akk: 'das', ein: 'ein', corners: 5 },
  sechseck: { name: 'Sechseck', many: 'Sechsecke', art: 'das', akk: 'das', ein: 'ein', corners: 6 },
};
const SHAPE_IDS = ['kreis', 'dreieck', 'quadrat', 'rechteck'];
const SHAPE_COLORS = ['#E5484D', '#3478F6', '#22A866', '#FF9F1C'];

// Punkte-Darstellung: segments in Reihenfolge, cls: 'five' (rot/blau nach Position), 'a', 'b'
const dotsAdd = (a, b, cap) => ({ cap, segments: [{ count: a, cls: 'a' }, { count: b, cls: 'b' }] });
const dotsSub = (a, b, cap) => ({ cap, segments: [{ count: a, cls: 'five' }], crossLast: b });
const dotsCount = (n, cap) => ({ cap, segments: [{ count: n, cls: 'five' }] });
const tens = (n) => Math.max(10, Math.ceil(n / 10) * 10);
const capFor = tens; // so viele Zehnerreihen wie nötig, bis zum Hunderterfeld

const NUM_WORDS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn',
  'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig'];
export const say = (n) => (n >= 0 && n <= 20 ? NUM_WORDS[n] : String(n));

const OP = { '+': ['plus', '+'], '-': ['minus', '−'], '×': ['mal', '×'], ':': ['geteilt durch', ':'] };
const calc = (a, op, b) => (op === '+' ? a + b : op === '-' ? a - b : op === '×' ? a * b : a / b);

// Rechnung a op b = c mit Lücke an Position gap ('c' | 'a' | 'b')
function equation({ skill, level, a, b, op, gap = 'c', cap, max = 20, keyExtra = '' }) {
  const c = calc(a, op, b);
  const tokens = [
    gap === 'a' ? null : a, op, gap === 'b' ? null : b, '=', gap === 'c' ? null : c,
  ];
  const answer = gap === 'a' ? a : gap === 'b' ? b : c;
  const [opWord, sign] = OP[op];
  const part = (v) => (v === null ? 'wie viel' : say(v));
  const speak = `${part(tokens[0])} ${opWord} ${part(tokens[2])} ist ${part(tokens[4])}?`;
  const cap2 = cap || capFor(Math.max(a, c));
  return {
    skill, level, type: 'equation', input: 'pad', key: `${skill}:${a}${op}${b}:${gap}${keyExtra}`,
    tokens, answer, speak, max,
    hint: op === '+' ? dotsAdd(a, b, cap2) : op === '-' ? dotsSub(a, b, cap2)
      : op === '×' ? { kind: 'array', rows: a, cols: b } : { kind: 'array', rows: c, cols: b },
    meta: { op, a, b, c, gap },
    explain: `${a} ${sign} ${b} = ${c}`,
  };
}

// Mal-Aufgabe: n Reihen mit je row Punkten, also «n mal row» aus der row-er-Reihe
const times = (skill, level, n, row) => equation({ skill, level, a: n, b: row, op: '×', max: 100 });

// Nachbarzahl von n gesucht (beide Zahlen zwischen min und max)
function neighbour(skill, level, min, max) {
  const after = chance(0.6); const n = after ? rnd(min, max - 1) : rnd(min + 1, max); const answer = after ? n + 1 : n - 1;
  const from = Math.max(0, Math.min(max - 10, n - 5));
  return {
    skill, level, type: 'sequence', input: 'pad', key: `${skill}:1:${n}:${after}`, max,
    items: after ? [n, null] : [null, n], answer, speak: `Welche Zahl kommt ${after ? 'nach' : 'vor'} ${say(n)}?`,
    hint: { kind: 'line', min: from, max: from + 10, mark: [n] }, explain: `${after ? 'Nach' : 'Vor'} ${n} kommt ${answer}`,
  };
}

// Zahlenreihe mit 5 Zahlen und einer Lücke an Stelle 3 bis 5
function series(skill, level, start, step) {
  const seq = [0, 1, 2, 3, 4].map((i) => start + i * step); const gap = rnd(2, 4); const lo = Math.min(seq[0], seq[4]);
  return {
    skill, level, type: 'sequence', input: 'pad', key: `${skill}:${level}:${seq.join(',')}:${gap}`, max: 100,
    items: seq.map((v, i) => (i === gap ? null : v)), answer: seq[gap], speak: 'Welche Zahl fehlt?',
    hint: { kind: 'line', min: lo, max: Math.max(seq[0], seq[4]), step: Math.abs(step), mark: seq.filter((v, i) => i !== gap), hide: seq[gap] },
    explain: seq.join(', '),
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

  {
    id: 'mauer', world: 'raetsel', name: 'Zahlenmauern', icon: '🧱', sticker: '🦝',
    levels: ['Kleine Mauer', 'Grosse Mauer bis 10', 'Grosse Mauer bis 20', 'Oberster Stein gesucht'],
    prereq: [{ skill: 'raetsel', min: 0.2 }],
    gen(level) {
      // Jeder Stein ist die Summe der zwei Steine darunter. rows: von oben nach unten
      let rows; let ask; let parts;
      if (level === 1) {
        const top = rnd(3, 10); const a = rnd(1, top - 1); rows = [[top], [a, top - a]];
        ask = pick([[0, 0], [0, 0], [1, 0], [1, 1]]); parts = [a, top - a];
      } else {
        const limit = level === 2 || (level === 4 && chance(0.5)) ? 10 : 20; let a; let b; let c;
        do { a = rnd(1, 9); b = rnd(1, 6); c = rnd(1, 9); } while (a + 2 * b + c > limit || (limit === 20 && a + 2 * b + c < 11));
        rows = [[a + 2 * b + c], [a + b, b + c], [a, b, c]];
        ask = level === 4 ? [0, 0] : pick([[0, 0], [1, 0], [1, 1], [2, 0], [2, 2]]);
        parts = { '0,0': [a + b, b + c], '1,0': [a, b], '1,1': [b, c], '2,0': [a, b], '2,2': [b, c] }[ask.join()];
      }
      const answer = rows[ask[0]][ask[1]];
      // Auf Stufe 4 sind nur die untersten Steine sichtbar, das Kind rechnet in zwei Schritten
      const shown = rows.map((r, i) => r.map((v, j) => (i === ask[0] && j === ask[1] ? null : level === 4 && i === 1 ? '' : v)));
      const sum = parts[0] + parts[1];
      return {
        skill: this.id, level, type: 'wall', input: 'pad', key: `${this.id}:${level}:${rows[rows.length - 1].join()}:${ask.join()}`, rows: shown, answer,
        speak: level === 4 ? 'Rechne von unten nach oben. Welche Zahl gehört in den obersten Stein?' : 'Zwei Steine nebeneinander ergeben zusammen den Stein darüber. Welche Zahl fehlt?',
        hint: dotsAdd(parts[0], parts[1], capFor(sum)), explain: `${parts[0]} + ${parts[1]} = ${sum}`,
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
    id: 'reihe20', world: 'zwanzig', name: 'Reihen bis 20', icon: '🔢', sticker: '🐌',
    levels: ['Nachbarzahlen', 'Lücke in der Reihe', 'Rückwärts und in Zweierschritten'],
    prereq: [{ skill: 'menge20', min: 0.3 }],
    gen(level) {
      if (level === 1) return neighbour(this.id, level, 9, 20);
      if (level === 2) return series(this.id, level, rnd(8, 16), 1);
      return chance(0.5) ? series(this.id, level, rnd(13, 20), -1) : series(this.id, level, rnd(3, 12), 2);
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
  {
    id: 'luecke20', world: 'zwanzig', name: 'Lücken bis 20', icon: '🧩', sticker: '🦀',
    levels: ['Ergänzen auf 20', 'Plus-Lücke', 'Plus- und Minus-Lücke'],
    prereq: [{ skill: 'plus20', min: 0.3 }],
    gen(level) {
      if (level === 1) { const a = rnd(10, 19); return equation({ skill: this.id, level, a, b: 20 - a, op: '+', gap: 'b', cap: 20 }); }
      if (level === 3 && chance(0.5)) { const a = rnd(11, 20); return equation({ skill: this.id, level, a, b: rnd(2, 9), op: '-', gap: 'b', cap: 20 }); }
      const c = rnd(11, 19); const b = rnd(2, 9);
      return equation({ skill: this.id, level, a: c - b, b, op: '+', gap: pick(['a', 'b', 'b']), cap: 20 });
    },
  },
  {
    id: 'kette20', world: 'zwanzig', name: 'Drei Zahlen', icon: '🔗', sticker: '🐠',
    levels: ['Drei Zahlen bis 10', 'Erst die 10, dann weiter', 'Drei Zahlen bis 20'],
    prereq: [{ skill: 'plus20', min: 0.3 }],
    gen(level) {
      let n;
      if (level === 1) { const s = rnd(4, 10); const a = rnd(1, s - 2); const b = rnd(1, s - a - 1); n = [a, b, s - a - b]; }
      else if (level === 2) { const a = rnd(1, 9); const c = rnd(1, 9); n = chance(0.5) ? [a, 10 - a, c] : [a, c, 10 - a]; }
      else { const s = rnd(11, 20); const a = rnd(2, 9); const b = rnd(1, Math.min(9, s - a - 1)); n = [a, b, s - a - b]; }
      const s = n[0] + n[1] + n[2];
      return {
        skill: this.id, level, type: 'chain', input: 'pad', key: `${this.id}:${n.join('+')}`,
        tokens: [n[0], '+', n[1], '+', n[2], '=', null], answer: s, speak: `${n.map(say).join(' plus ')} ist wie viel?`,
        hint: { cap: capFor(s), segments: [{ count: n[0], cls: 'a' }, { count: n[1], cls: 'b' }, { count: n[2], cls: 'c' }] },
        explain: `${n.join(' + ')} = ${s}`,
      };
    },
  },

  // ===== Hunderterland =====
  {
    id: 'zehner', world: 'hundert', name: 'Zehner und Einer', icon: '💯', sticker: '🐻',
    levels: ['Ganze Zehner im Hunderterfeld', 'Zehner und Einer im Hunderterfeld', 'Ohne Punkte'],
    prereq: [],
    gen(level) {
      const z = level === 1 ? rnd(1, 10) : rnd(1, 9); const e = level === 1 ? 0 : rnd(1, 9); const n = 10 * z + e;
      const explain = e ? `${z} Zehner und ${e} Einer sind ${n}` : `${z} Zehner sind ${n}`;
      const hint = { cap: 100, segments: [{ count: n, cls: 'five' }] };
      if (level < 3) {
        return {
          skill: this.id, level, type: 'count', input: 'pad', key: `${this.id}:${level}:${n}`, max: 100,
          dots: hint, answer: n, speak: 'Wie viele Punkte siehst du? In jeder Reihe sind zehn.', explain,
        };
      }
      return {
        skill: this.id, level, type: 'riddle', input: 'pad', key: `${this.id}:3:${n}`, max: 100,
        lines: [`${z} Zehner und ${e} Einer`], answer: n, speak: `${say(z)} Zehner und ${say(e)} Einer. Welche Zahl ist das?`, hint, explain,
      };
    },
  },
  {
    id: 'reihe100', world: 'hundert', name: 'Reihen bis 100', icon: '🔢', sticker: '🐍',
    levels: ['Nachbarzahlen', 'Über den Zehner zählen', 'In 10er-, 5er- und 2er-Schritten'],
    prereq: [{ skill: 'zehner', min: 0.2 }],
    gen(level) {
      if (level === 1) return neighbour(this.id, level, 20, 100);
      if (level === 2) { const z = 10 * rnd(2, 9); return chance(0.6) ? series(this.id, level, z - rnd(1, 3), 1) : series(this.id, level, z + rnd(1, 3), -1); }
      const step = pick([10, 10, 5, 2]);
      const start = step === 10 ? rnd(1, 59) : step === 5 ? 5 * rnd(0, 16) : 2 * rnd(5, 45);
      return series(this.id, level, start, step);
    },
  },
  {
    id: 'vergleich100', world: 'hundert', name: 'Vergleichen bis 100', icon: '⚖️', sticker: '🦏',
    levels: ['Die grösste oder kleinste Zahl', 'Zeichen <, =, >'],
    prereq: [{ skill: 'zehner', min: 0.3 }],
    gen(level) {
      // Oft Zahlen mit vertauschten Ziffern (47 und 74), das ist der typische Stolperstein
      const a = rnd(11, 99); const turned = (a % 10) * 10 + Math.floor(a / 10);
      const near = () => (turned > 10 && turned !== a && chance(0.5) ? turned : rnd(11, 99));
      if (level === 1) {
        const set = new Set([a, near()]); while (set.size < 3) set.add(rnd(11, 99));
        const nums = shuffle([...set]); const big = chance(0.6);
        const ask = big ? 'Welche Zahl ist am grössten?' : 'Welche Zahl ist am kleinsten?';
        const ans = big ? Math.max(...nums) : Math.min(...nums);
        return {
          skill: this.id, level, type: 'choice', input: 'choice', key: `${this.id}:1:${nums.join(',')}:${big}`,
          display: { kind: 'text', text: ask }, speak: ask, choices: nums.map((v) => ({ label: String(v), value: v, big: true })),
          answer: ans, hint: { kind: 'line', max: 100, step: 10, mark: nums }, explain: `${ans} ist am ${big ? 'grössten' : 'kleinsten'}`,
        };
      }
      const b = chance(0.15) ? a : near(); const ans = a < b ? '<' : a > b ? '>' : '=';
      return {
        skill: this.id, level, type: 'choice', input: 'choice', key: `${this.id}:2:${a}:${b}`,
        display: { kind: 'tokens', tokens: [a, null, b] }, speak: 'Welches Zeichen passt? Kleiner, gleich oder grösser?',
        choices: ['<', '=', '>'].map((v) => ({ label: v, value: v, big: true })), answer: ans,
        hint: { kind: 'line', max: 100, step: 10, mark: [...new Set([a, b])] }, explain: `${a} ${ans} ${b}`,
      };
    },
  },
  {
    id: 'strahl100', world: 'hundert', name: 'Zahlenstrahl bis 100', icon: '📏', sticker: '🐊',
    levels: ['Zehnerzahl ablesen', 'Zehnerzahl antippen', 'Auch zwischen den Zehnern'],
    prereq: [{ skill: 'zehner', min: 0.2 }],
    gen(level) {
      const n = level === 3 ? 10 * rnd(1, 8) + 5 : 10 * pick([1, 2, 3, 4, 6, 7, 8, 9]);
      if (level === 2) {
        return {
          skill: this.id, level, type: 'numberline', input: 'tap', key: `${this.id}:2:${n}`, max: 100,
          line: { max: 100, step: 10, labels: [0, 100] }, answer: n, speak: `Tippe auf die ${say(n)}.`, title: `Wo ist die ${n}?`,
          hint: { kind: 'lineFive', labels: [0, 50, 100] }, explain: `Hier ist die ${n}`,
        };
      }
      return {
        skill: this.id, level, type: 'numberline', input: 'pad', key: `${this.id}:${level}:${n}`, max: 100,
        line: { max: 100, step: level === 3 ? 5 : 10, labels: [0, 50, 100], arrow: n }, answer: n, speak: 'Welche Zahl zeigt der Pfeil?',
        hint: { kind: 'lineLabels' }, explain: `Der Pfeil zeigt auf ${n}`,
      };
    },
  },
  {
    id: 'plus100', world: 'hundert', name: 'Plus bis 100', icon: '➕', sticker: '🦓',
    levels: ['Zehner plus Zehner (30 + 40)', 'Einer dazu (34 + 5)', 'Zehner dazu (34 + 20)', 'Über den Zehner (38 + 5)'],
    prereq: [{ skill: 'zehner', min: 0.5 }],
    gen(level) {
      let a; let b;
      if (level === 1) { const s = rnd(2, 10); a = 10 * rnd(1, s - 1); b = 10 * s - a; }
      else if (level === 2) { const e = rnd(1, 8); a = 10 * rnd(2, 9) + e; b = rnd(1, 9 - e); }
      else if (level === 3) { const z = rnd(1, 8); a = 10 * z + rnd(1, 9); b = 10 * rnd(1, 9 - z); }
      else { const e = rnd(2, 9); a = 10 * rnd(1, 8) + e; b = rnd(11 - e, 9); }
      return equation({ skill: this.id, level, a, b, op: '+', max: 100 });
    },
  },
  {
    id: 'minus100', world: 'hundert', name: 'Minus bis 100', icon: '➖', sticker: '🐆',
    levels: ['Zehner minus Zehner (70 − 30)', 'Einer weg (38 − 5)', 'Zehner weg (54 − 20)', 'Über den Zehner (43 − 5)'],
    prereq: [{ skill: 'plus100', min: 0.3 }],
    gen(level) {
      let a; let b;
      if (level === 1) { const z = rnd(2, 10); a = 10 * z; b = 10 * rnd(1, z - 1); }
      else if (level === 2) { const e = rnd(1, 9); a = 10 * rnd(2, 9) + e; b = rnd(1, e); }
      else if (level === 3) { const z = rnd(2, 9); a = 10 * z + rnd(1, 9); b = 10 * rnd(1, z - 1); }
      else { const e = rnd(0, 8); a = 10 * rnd(2, 9) + e; b = rnd(e + 1, 9); }
      return equation({ skill: this.id, level, a, b, op: '-', max: 100 });
    },
  },
  {
    id: 'luecke100', world: 'hundert', name: 'Ergänzen bis 100', icon: '🧩', sticker: '🦘',
    levels: ['Zum nächsten Zehner (34 + ? = 40)', 'Mit Zehnern auf 100', 'Auf 100 (64 + ? = 100)'],
    prereq: [{ skill: 'plus100', min: 0.3 }],
    gen(level) {
      let a; let c = 100;
      if (level === 1) { c = 10 * rnd(3, 10); a = c - rnd(1, 9); }
      else if (level === 2) a = 10 * rnd(1, 9);
      else { a = 10 * rnd(4, 9) + rnd(1, 9); }
      return equation({ skill: this.id, level, a, b: c - a, op: '+', gap: 'b', max: 100 });
    },
  },

  // ===== Mal-Garten =====
  {
    id: 'malbild', world: 'mal', name: 'Mal-Bilder', icon: '🍎', sticker: '🐮',
    levels: ['Gleiche Gruppen zählen', 'Welche Rechnung passt?'],
    prereq: [],
    gen(level) {
      const r = rnd(2, 5); let c = rnd(2, 5);
      const [icon, many] = pick([['🍎', 'Äpfel'], ['🍓', 'Erdbeeren'], ['🍪', 'Guetzli'], ['🥕', 'Rüebli'], ['🍄', 'Pilze']]);
      const pic = () => ({ kind: 'groups', groups: r, each: c, icon });
      const hint = () => ({ kind: 'array', rows: r, cols: c });
      if (level === 1) {
        return {
          skill: this.id, level, type: 'picture', input: 'pad', key: `${this.id}:1:${r}:${c}`, max: 100, pic: pic(), answer: r * c,
          lines: [`${r} Teller mit je ${c} ${many}.`, `Wie viele ${many} sind es?`],
          speak: `${say(r)} Teller mit je ${say(c)} ${many}. Wie viele ${many} sind es?`, hint: hint(), explain: `${r} × ${c} = ${r * c}`,
        };
      }
      while (c === r) c = rnd(2, 5);
      // Falsche Antworten haben immer ein anderes Ergebnis, auch die Tauschaufgabe kommt nicht vor
      const wrong = shuffle([[r + 1, c], [r, c + 1], [r - 1, c], [r + 1, c + 1], [r + 2, c]]).filter(([x, y]) => x * y !== r * c && x > 1);
      const opts = [[r, c], wrong[0], wrong.find(([x, y]) => x * y !== wrong[0][0] * wrong[0][1])];
      return {
        skill: this.id, level, type: 'choice', input: 'choice', key: `${this.id}:2:${r}:${c}`, answer: `${r}x${c}`,
        display: { kind: 'pic', pic: pic(), ask: 'Welche Rechnung passt?' }, speak: 'Welche Rechnung passt zum Bild?',
        choices: shuffle(opts).map(([x, y]) => ({ label: `${x} × ${y}`, value: `${x}x${y}`, big: true, mal: [x, y] })),
        hint: hint(), explain: `${r} Teller mit je ${c}: ${r} × ${c} = ${r * c}`,
      };
    },
  },
  {
    id: 'malkern', world: 'mal', name: '2er, 10er und 5er', icon: '✖️', sticker: '🐷',
    levels: ['2er-Reihe', '10er-Reihe', '5er-Reihe', 'Gemischt'],
    prereq: [{ skill: 'malbild', min: 0.4 }],
    gen(level) { return times(this.id, level, rnd(1, 10), level === 4 ? pick([2, 5, 10]) : [2, 10, 5][level - 1]); },
  },
  {
    id: 'malreihen', world: 'mal', name: 'Alle Mal-Reihen', icon: '🌻', sticker: '🦚',
    levels: ['3er- und 4er-Reihe', '6er- und 8er-Reihe', '7er- und 9er-Reihe', 'Gemischt'],
    prereq: [{ skill: 'malkern', min: 0.6 }],
    gen(level) { return times(this.id, level, level === 1 ? rnd(1, 10) : rnd(2, 10), pick([[3, 4], [6, 8], [7, 9], [3, 4, 6, 7, 8, 9]][level - 1])); },
  },
  {
    id: 'teilen', world: 'mal', name: 'Teilen', icon: '🍰', sticker: '🐿️',
    levels: ['Gerecht verteilen', 'Durch 2, 5 und 10', 'Durch 3, 4 und 6'],
    prereq: [{ skill: 'malkern', min: 0.4 }],
    gen(level) {
      if (level === 1) {
        const k = rnd(2, 4); const each = rnd(2, 5); const a = k * each;
        const [icon, many] = pick([['🍓', 'Erdbeeren'], ['🍪', 'Guetzli'], ['🎈', 'Ballone'], ['🍒', 'Kirschen']]);
        return {
          skill: this.id, level, type: 'picture', input: 'pad', key: `${this.id}:1:${a}:${k}`, pic: { kind: 'share', count: a, icon, kids: k }, answer: each,
          lines: [`${a} ${many} für ${k} Kinder.`, 'Wie viele bekommt jedes Kind?'],
          speak: `Verteile ${say(a)} ${many} gerecht an ${say(k)} Kinder. Wie viele bekommt jedes Kind?`,
          hint: { kind: 'array', rows: k, cols: each }, explain: `${a} : ${k} = ${each}`,
        };
      }
      const b = pick(level === 2 ? [2, 5, 10] : [3, 4, 6]);
      return equation({ skill: this.id, level, a: b * rnd(1, 10), b, op: ':', max: 100 });
    },
  },

  // ===== Entdeckerdorf =====
  {
    id: 'muster', world: 'alltag', name: 'Muster', icon: '🎨', sticker: '🦜',
    levels: ['Immer abwechselnd', 'Muster mit drei Teilen', 'Muster mit vier Teilen'],
    prereq: [],
    gen(level) {
      const [A, B, C] = shuffle(SHAPE_IDS.map((shape, i) => ({ shape, color: SHAPE_COLORS[(i + rnd(0, 3)) % 4] }))).slice(0, 3);
      const unit = level === 1 ? [A, B] : level === 2 ? pick([[A, A, B], [A, B, B], [A, B, C]]) : pick([[A, A, B, B], [A, B, A, C], [A, B, C, C]]);
      const shown = unit.length * 2 + rnd(0, unit.length - 1);
      const items = Array.from({ length: shown }, (_, i) => unit[i % unit.length]);
      const ans = unit[shown % unit.length]; const id = (x) => `${x.shape}-${x.color}`;
      return {
        skill: this.id, level, type: 'choice', input: 'choice', key: `${this.id}:${items.map(id).join()}`,
        display: { kind: 'pic', pic: { kind: 'pattern', items }, ask: 'Wie geht es weiter?' }, speak: 'Wie geht das Muster weiter?',
        choices: shuffle([A, B, C]).map((x) => ({ label: SHAPES[x.shape].name, pic: { kind: 'shape', ...x }, value: id(x) })), answer: id(ans),
        hint: { kind: 'pic', pic: { kind: 'pattern', items, unit: unit.length } }, explain: 'Das Muster wiederholt sich', unit: unit.length,
      };
    },
  },
  {
    id: 'formen', world: 'alltag', name: 'Formen', icon: '🔺', sticker: '🦩',
    levels: ['Formen erkennen', 'Ecken zählen', 'Formen suchen'],
    prereq: [],
    gen(level) {
      if (level === 1) {
        const target = pick(SHAPE_IDS);
        // Ein Quadrat ist auch ein Rechteck: die beiden stehen nie zusammen zur Auswahl
        const rest = SHAPE_IDS.filter((x) => x !== target && !(target === 'rechteck' && x === 'quadrat') && !(target === 'quadrat' && x === 'rechteck'));
        const opts = shuffle([target, ...shuffle(rest).slice(0, 2)]); const color = pick(SHAPE_COLORS); const s = SHAPES[target];
        return {
          skill: this.id, level, type: 'choice', input: 'choice', key: `${this.id}:1:${opts.join()}:${target}`,
          display: { kind: 'text', text: `Wo ist ${s.art} ${s.name}?` }, speak: `Tippe auf ${s.akk} ${s.name}.`,
          choices: opts.map((shape) => ({ label: SHAPES[shape].name, pic: { kind: 'shape', shape, color }, value: shape })), answer: target,
          hint: { kind: 'pic', pic: { kind: 'shape', shape: target, color: '#FFC531' } }, explain: `Das ist ${s.ein} ${s.name}`,
        };
      }
      if (level === 2) {
        const shape = pick([...SHAPE_IDS, 'fuenfeck', 'sechseck']); const color = pick(SHAPE_COLORS); const s = SHAPES[shape];
        return {
          skill: this.id, level, type: 'picture', input: 'pad', key: `${this.id}:2:${shape}`, pic: { kind: 'shape', shape, color, large: true }, answer: s.corners,
          lines: ['Wie viele Ecken?'], speak: 'Wie viele Ecken hat diese Form?', hint: { kind: 'pic', pic: { kind: 'shape', shape, color, large: true, corners: true } },
          explain: s.corners ? `${s.name}: ${s.corners} Ecken` : 'Ein Kreis hat keine Ecken',
        };
      }
      const target = pick(['kreis', 'dreieck']); const n = rnd(2, 6);
      const items = shuffle([...Array(n).fill(target), ...Array.from({ length: 10 - n }, () => pick(SHAPE_IDS.filter((x) => x !== target)))])
        .map((shape) => ({ shape, color: pick(SHAPE_COLORS), turn: shape === 'kreis' ? 0 : pick([0, 20, -20, 40]), size: pick([0.7, 0.85, 1]) }));
      return {
        skill: this.id, level, type: 'picture', input: 'pad', key: `${this.id}:3:${target}:${n}:${items.map((x) => x.shape[0]).join('')}`, pic: { kind: 'shapes', items }, answer: n,
        target, lines: [`Wie viele ${SHAPES[target].many}?`], speak: `Wie viele ${SHAPES[target].many} findest du?`,
        hint: { kind: 'pic', pic: { kind: 'shapes', items, only: target } }, explain: `Es sind ${n} ${SHAPES[target].many}`,
      };
    },
  },
  {
    id: 'laenge', world: 'alltag', name: 'Längen', icon: '✏️', sticker: '🦢',
    levels: ['Am längsten, am kürzesten', 'Mit dem Lineal messen', 'Messen, auch ohne Start bei 0'],
    prereq: [],
    gen(level) {
      if (level === 1) {
        const set = new Set(); while (set.size < 3) set.add(rnd(2, 7)); const lens = [...set]; const long = chance(0.5);
        const cols = shuffle(SHAPE_COLORS);
        const ask = `Welcher Stift ist am ${long ? 'längsten' : 'kürzesten'}?`; const ans = long ? Math.max(...lens) : Math.min(...lens);
        return {
          skill: this.id, level, type: 'choice', input: 'choice', key: `${this.id}:1:${lens.join()}:${long}`, display: { kind: 'text', text: ask }, speak: ask,
          choices: lens.map((v, i) => ({ label: `Stift ${i + 1}`, pic: { kind: 'pencil', len: v, color: cols[i] }, value: v })), answer: ans,
          explain: `Dieser Stift ist am ${long ? 'längsten' : 'kürzesten'}`,
        };
      }
      const from = level === 2 ? 0 : rnd(1, 4); const n = rnd(2, 10 - from); const color = pick(SHAPE_COLORS);
      const pic = { kind: 'ruler', from, to: from + n, color };
      return {
        skill: this.id, level, type: 'picture', input: 'pad', key: `${this.id}:${from}:${n}`, pic, unit: 'cm', answer: n,
        lines: ['Wie lang ist der Stift?'], speak: 'Wie viele Zentimeter lang ist der Stift?', hint: { kind: 'pic', pic: { ...pic, steps: true } },
        explain: from ? `Von ${from} bis ${from + n} sind es ${n} cm` : `Der Stift ist ${n} cm lang`,
      };
    },
  },
  {
    id: 'geld', world: 'alltag', name: 'Geld', icon: '🪙', sticker: '🐯',
    levels: ['Bis 10 Franken', 'Bis 20 Franken', 'Rückgeld', 'Bis 100 Franken'],
    prereq: [{ skill: 'plus10', min: 0.3 }],
    gen(level) {
      if (level === 3) {
        const pay = pick([10, 10, 20]); const price = rnd(pay === 10 ? 2 : 11, pay - 1); const back = pay - price;
        const [icon, what] = pick([['⚽', 'Der Ball'], ['🧸', 'Der Bär'], ['📕', 'Das Buch'], ['🪁', 'Der Drache']]);
        return {
          skill: this.id, level, type: 'picture', input: 'pad', key: `${this.id}:3:${price}:${pay}`, pic: { kind: 'shop', icon, price, pay }, unit: 'Fr.', answer: back,
          lines: [`${what} kostet ${price} Franken.`, 'Wie viel bekommst du zurück?'],
          speak: `${what} kostet ${say(price)} Franken. Du bezahlst mit ${say(pay)} Franken. Wie viele Franken bekommst du zurück?`,
          hint: dotsSub(pay, price, pay), explain: `${pay} − ${price} = ${back}`,
        };
      }
      const max = { 1: 10, 2: 20, 4: 100 }[level]; const values = { 1: [5, 2, 2, 1, 1], 2: [10, 5, 5, 2, 2, 1, 1], 4: [50, 20, 20, 10, 10, 5, 2, 1] }[level];
      let money; let sum;
      do { money = shuffle(values).slice(0, rnd(2, level === 1 ? 4 : 5)).sort((x, y) => y - x); sum = money.reduce((s, v) => s + v, 0); }
      while (sum > max || (level === 2 && sum < 8) || (level === 4 && sum < 21));
      return {
        skill: this.id, level, type: 'picture', input: 'pad', key: `${this.id}:${level}:${money.join('+')}`, max, pic: { kind: 'money', money }, unit: 'Fr.', answer: sum,
        lines: ['Wie viele Franken sind das?'], speak: 'Wie viele Franken sind das zusammen?',
        hint: { cap: tens(sum), segments: money.map((count, i) => ({ count, cls: i % 2 ? 'b' : 'a' })) }, explain: `${money.join(' + ')} = ${sum}`,
      };
    },
  },
  {
    id: 'uhr', world: 'alltag', name: 'Uhr', icon: '🕒', sticker: '🦅',
    levels: ['Volle Stunden', 'Halbe Stunden', 'Viertelstunden'],
    prereq: [{ skill: 'reihe10', min: 0.3 }],
    gen(level) {
      const h = rnd(1, 12); const next = (h % 12) + 1;
      if (level === 1) {
        return {
          skill: this.id, level, type: 'picture', input: 'pad', key: `${this.id}:1:${h}`, pic: { kind: 'clock', h, m: 0 }, unit: 'Uhr', answer: h,
          lines: ['Wie spät ist es?'], speak: 'Wie viel Uhr ist es?', hint: { kind: 'text', text: 'Der kurze rote Zeiger zeigt die Stunde.' }, explain: `Es ist ${h} Uhr`,
        };
      }
      const m = level === 2 ? 30 : pick([15, 45]);
      const opts = level === 2 ? [`halb ${next}`, `halb ${h}`, `${h} Uhr`] : [`Viertel nach ${h}`, `Viertel vor ${next}`, m === 15 ? `Viertel vor ${h}` : `Viertel nach ${next}`];
      const answer = level === 2 ? opts[0] : m === 15 ? opts[0] : opts[1]; const ch = shuffle(opts);
      const words = (t) => t.replace(/\d+/, (x) => say(Number(x)));
      const hints = { 30: `Der kurze Zeiger steht mitten zwischen ${h} und ${next}.`, 15: `Seit ${h} Uhr ist eine Viertelstunde vorbei.`, 45: `Bis ${next} Uhr fehlt noch eine Viertelstunde.` };
      return {
        skill: this.id, level, type: 'choice', input: 'choice', key: `${this.id}:${level}:${h}:${m}`,
        display: { kind: 'pic', pic: { kind: 'clock', h, m }, ask: 'Wie spät ist es?' }, speak: `Wie spät ist es? ${words(ch[0])}, ${words(ch[1])} oder ${words(ch[2])}?`,
        choices: ch.map((t) => ({ label: t, value: t })), answer, hint: { kind: 'text', text: hints[m] }, explain: `Es ist ${answer}`,
      };
    },
  },
  {
    id: 'geschichten', world: 'alltag', name: 'Rechengeschichten', icon: '📖', sticker: '🐨',
    levels: ['Es kommen welche dazu', 'Es gehen welche weg', 'Mehr und weniger bis 20'],
    prereq: [{ skill: 'plus10', min: 0.4 }, { skill: 'minus5', min: 0.3 }],
    gen(level) {
      const spoken = (lines) => lines.join(' ').replace(/\d+/g, (m) => say(Number(m)));
      if (level === 3) {
        const [icon, many] = pick([['🐚', 'Muscheln'], ['⭐', 'Sterne'], ['🍬', 'Zeltli'], ['📘', 'Bücher']]);
        const [x, y] = pick([['Mia', 'Leo'], ['Noah', 'Lina'], ['Nina', 'Tim']]);
        const more = chance(0.5); const d = rnd(2, 9); const a = more ? rnd(3, 20 - d) : rnd(d + 2, 20); const ans = more ? a + d : a - d;
        const lines = [`${x} hat ${a} ${many}.`, `${y} hat ${d} ${more ? 'mehr' : 'weniger'} als ${x}.`, `Wie viele ${many} hat ${y}?`];
        return {
          skill: this.id, level, type: 'picture', input: 'pad', key: `${this.id}:3:${a}:${more}:${d}`, pic: { kind: 'row', icon, count: 1 }, lines, answer: ans,
          speak: spoken(lines), hint: more ? dotsAdd(a, d, capFor(ans)) : dotsSub(a, d, capFor(a)), explain: `${a} ${more ? '+' : '−'} ${d} = ${ans}`, story: [a, more ? '+' : '-', d],
        };
      }
      const plus = level === 1;
      const [icon, one, two, ask] = pick(plus ? [
        ['🐸', (n) => `${n} Frösche sitzen am Teich.`, (n) => `${n} kommen dazu.`, 'Wie viele Frösche sind es?'],
        ['🐦', (n) => `${n} Vögel sitzen auf dem Dach.`, (n) => `${n} fliegen dazu.`, 'Wie viele Vögel sind es?'],
        ['🌷', (n) => `Du hast ${n} Blumen.`, (n) => `Du pflückst noch ${n}.`, 'Wie viele Blumen hast du?'],
      ] : [
        ['🐦', (n) => `${n} Vögel sitzen auf dem Dach.`, (n) => `${n} fliegen weg.`, 'Wie viele sind noch da?'],
        ['🍪', (n) => `Auf dem Teller sind ${n} Guetzli.`, (n) => `Du isst ${n}.`, 'Wie viele sind noch da?'],
        ['🎈', (n) => `Du hast ${n} Ballone.`, (n) => `${n} platzen.`, 'Wie viele hast du noch?'],
      ]);
      const big = rnd(5, 10); const b = rnd(2, big - 2); const a = plus ? big - b : big; const ans = plus ? big : big - b;
      const lines = [one(a), two(b), ask];
      return {
        skill: this.id, level, type: 'picture', input: 'pad', key: `${this.id}:${level}:${icon}:${a}:${b}`, pic: { kind: 'row', icon, count: a }, lines, answer: ans,
        speak: spoken(lines), hint: plus ? dotsAdd(a, b, 10) : dotsSub(a, b, 10), explain: `${a} ${plus ? '+' : '−'} ${b} = ${ans}`, story: [a, plus ? '+' : '-', b],
      };
    },
  },
];

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
export const WORLD_BY_ID = Object.fromEntries(WORLDS.map((w) => [w.id, w]));
export const skillsOfWorld = (wid) => SKILLS.filter((s) => s.world === wid);

export const BONUS_STICKERS = ['🌈', '⭐', '🚂', '🎈', '🌻', '🍓', '🎨', '🪁', '🌙', '🍀', '🎵', '🧸', '🚲', '🏆', '🦕',
  '🍦', '🛸', '🥁', '🏀', '🎪', '🚁', '🍉', '🪐', '🎸', '⛵', '🦖', '🍭', '🏰', '🎁', '👑'];

// Prüft, ob eine Aufgabe korrekt und eindeutig ist (wird auch von den Tests genutzt)
export function validateTask(t) {
  const errs = [];
  const isInt = (v) => Number.isInteger(v);
  if (t.input === 'pad' || t.input === 'build' || t.input === 'tap') {
    if (!isInt(t.answer) || t.answer < 0 || t.answer > (t.max || 20)) errs.push(`Antwort ausserhalb 0..${t.max || 20}`);
  }
  if (t.type === 'equation') {
    const [a, op, b, , c] = t.tokens.map((v, i) => (v === null ? [t.meta.a, null, t.meta.b, null, t.meta.c][i] : v));
    const real = calc(a, op, b);
    if (real !== c) errs.push('Rechnung falsch');
    if ([a, b, c].some((v) => !isInt(v) || v < 0 || v > t.max)) errs.push('Zahlenraum');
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
  if (t.type === 'chain' && t.tokens[0] + t.tokens[2] + t.tokens[4] !== t.answer) errs.push('Kette falsch');
  if (t.type === 'wall') {
    const w = t.rows.map((r) => r.map((v) => (v === null ? t.answer : v)));
    const low = w[w.length - 1];
    if (t.rows.flat().filter((v) => v === null).length !== 1) errs.push('Lücken');
    for (let i = w.length - 2; i >= 0; i -= 1) w[i] = w[i].map((v, j) => { const s = w[i + 1][j] + w[i + 1][j + 1]; if (v !== '' && v !== s) errs.push('Mauer falsch'); return s; });
    if (low.some((v) => !isInt(v) || v < 1)) errs.push('Mauer Steine');
  }
  const pic = t.pic || (t.display && t.display.pic);
  if (pic) {
    const sum = (arr) => arr.reduce((s, v) => s + v, 0);
    const want = {
      money: () => sum(pic.money), shop: () => pic.pay - pic.price, ruler: () => pic.to - pic.from,
      share: () => pic.count / pic.kids, shape: () => SHAPES[pic.shape].corners,
      shapes: () => pic.items.filter((x) => x.shape === t.target).length,
      groups: () => (t.type === 'choice' ? `${pic.groups}x${pic.each}` : pic.groups * pic.each),
      row: () => calc(...t.story),
      clock: () => (pic.m === 0 ? pic.h : pic.m === 15 ? `Viertel nach ${pic.h}` : `${pic.m === 30 ? 'halb' : 'Viertel vor'} ${(pic.h % 12) + 1}`),
      pattern: () => { const x = pic.items[pic.items.length - t.unit]; return `${x.shape}-${x.color}`; },
    }[pic.kind]();
    if (want !== t.answer) errs.push(`Bild passt nicht: ${want} statt ${t.answer}`);
  }
  if (t.type === 'choice' && t.choices.some((c) => c.mal) && t.choices.filter((c) => c.mal[0] * c.mal[1] === pic.groups * pic.each).length !== 1) errs.push('Mal-Auswahl mehrdeutig');
  return errs;
}
