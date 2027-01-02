// Kleine Helfer ohne Abhängigkeiten, gemeinsam genutzt von Lehrplan, Uhrenland und Speedland.
export const rnd = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

const NUM_WORDS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn',
  'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig'];
export const say = (n) => (n >= 0 && n <= 20 ? NUM_WORDS[n] : String(n));
