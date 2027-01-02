// Lokale Speicherung: localStorage mit Versionsnummer, Sicherungskopie, Export und Import.
const KEY = 'zahlenreise.v1';
const BACKUP_KEY = 'zahlenreise.v1.backup';
export const SCHEMA = 1;

const DEFAULT_KIDS = [
  { name: 'Elise', avatar: 'esel' },
  { name: 'Amelie', avatar: 'hase' },
  { name: 'Ben', avatar: 'trex' },
  { name: 'Malia', avatar: 'maus' },
];

export function defaultSettings() {
  return {
    worlds: { zahlen: true, plus: true, minus: true, raetsel: true, zwanzig: true, hundert: true, mal: true, alltag: true, uhr: true, speed: true },
    unlockAll: false, pace: 'normal', sessionLength: 10, voice: true, autoHelp: true, sound: true,
  };
}

const newSpeed = () => ({ range: 10, records: {} });

// Uhrenland: schon gesehene Erklärfilme, schon einmal besucht
const newClock = () => ({ seen: {}, visited: false });

// Bis Version 1.4 war die Uhr ein einziges Thema im Entdeckerdorf (volle, halbe, Viertelstunden).
// Gelerntes wird auf die neuen Stationen übertragen und am nächsten Tag kurz aufgefrischt.
function moveOldClock(p) {
  const old = p.skills.uhr; if (!old) return;
  delete p.skills.uhr;
  const STICKER = { uhr_tag: '🐓', uhr_stunde: '🐡', uhr_voll: '🐣', uhr_halb: '🦥', uhr_viertel: '🦅' };
  const ids = ['uhr_voll', 'uhr_halb', 'uhr_viertel'];
  const done = old.mastered ? 3 : Math.max(0, (old.level || 1) - 1);
  const blank = { recent: [], n: 0, score: 0, box: 0, due: 0, last: old.last || 0, reviewFails: 0 };
  const know = (id) => { if (!p.skills[id]) p.skills[id] = { ...blank, level: 3, mastered: true, n: 1, score: 1, due: Date.now() + 86400000 }; if (!p.stickers.includes(STICKER[id])) p.stickers.push(STICKER[id]); };
  if (done) { know('uhr_tag'); know('uhr_stunde'); }
  ids.slice(0, done).forEach(know);
  if (done < 3 && old.n && !p.skills[ids[done]]) p.skills[ids[done]] = { ...blank, level: 1, mastered: false, n: old.n, score: old.score || 0, recent: old.recent || [] };
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function newProfile(name, avatar) {
  return {
    id: uid(), name: String(name).slice(0, 20), avatar, createdAt: Date.now(),
    settings: defaultSettings(), skills: {}, stars: 0, stickers: [], history: [], recentKeys: [], speed: newSpeed(), clock: newClock(),
  };
}

function emptyData() {
  return { schema: SCHEMA, profiles: DEFAULT_KIDS.map((k) => newProfile(k.name, k.avatar)), lastProfileId: null };
}

// Fehlende Felder ergänzen und alte Versionen anheben
function migrate(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.profiles)) throw new Error('Ungültige Daten');
  d.schema = d.schema || 1;
  d.profiles.forEach((p) => {
    p.settings = { ...defaultSettings(), ...(p.settings || {}) };
    p.settings.worlds = { ...defaultSettings().worlds, ...(p.settings.worlds || {}) };
    p.skills = p.skills || {}; p.stars = p.stars || 0; p.stickers = p.stickers || [];
    p.history = p.history || []; p.recentKeys = p.recentKeys || [];
    p.speed = { ...newSpeed(), ...(p.speed || {}) };
    p.clock = { ...newClock(), ...(p.clock || {}) };
    moveOldClock(p);
  });
  return d;
}

let data = null;

export function load() {
  const tryParse = (k) => { try { const raw = localStorage.getItem(k); return raw ? migrate(JSON.parse(raw)) : null; } catch (e) { return null; } };
  data = tryParse(KEY) || tryParse(BACKUP_KEY) || emptyData();
  save();
  return data;
}

export function get() { return data || load(); }

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch (e) { console.warn('Speichern fehlgeschlagen', e); return false; }
}

export function backup() {
  try { localStorage.setItem(BACKUP_KEY, JSON.stringify(data)); } catch (e) { /* voll */ }
}

export function profile(id) { return get().profiles.find((p) => p.id === id); }

export function addProfile(name, avatar) {
  const p = newProfile(name, avatar); get().profiles.push(p); save(); return p;
}

export function removeProfile(id) {
  const d = get(); d.profiles = d.profiles.filter((p) => p.id !== id); save();
}

export function resetProfile(id) {
  const p = profile(id); if (!p) return;
  Object.assign(p, { skills: {}, stars: 0, stickers: [], history: [], recentKeys: [], speed: newSpeed(), clock: newClock() }); save();
}

export function exportJson() {
  return JSON.stringify({ app: 'Zahlenreise', exportedAt: new Date().toISOString(), ...get() }, null, 1);
}

export function importJson(text) {
  const d = migrate(JSON.parse(text));
  delete d.app; delete d.exportedAt;
  data = d; save(); backup();
  return data;
}

export async function requestPersistence() {
  try { if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist(); } catch (e) { /* egal */ }
  return false;
}
