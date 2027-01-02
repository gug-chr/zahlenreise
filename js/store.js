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
    worlds: { zahlen: true, plus: true, minus: true, raetsel: true, zwanzig: true, hundert: true, mal: true, alltag: true, speed: true },
    unlockAll: false, pace: 'normal', sessionLength: 10, voice: true, autoHelp: true, sound: true,
  };
}

const newSpeed = () => ({ range: 10, records: {} });

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function newProfile(name, avatar) {
  return {
    id: uid(), name: String(name).slice(0, 20), avatar, createdAt: Date.now(),
    settings: defaultSettings(), skills: {}, stars: 0, stickers: [], history: [], recentKeys: [], speed: newSpeed(),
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
  Object.assign(p, { skills: {}, stars: 0, stickers: [], history: [], recentKeys: [], speed: newSpeed() }); save();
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
