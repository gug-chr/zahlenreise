// Elternbereich: Übersicht, Einstellungen, Profile, Datensicherung.
import * as store from './store.js';
import { WORLDS, SKILLS, skillsOfWorld } from './curriculum.js';
import { skillProgress, worldProgress, worldUnlocked, skillAvailable, skillState, strengths, REVIEW_DAYS, PRESETS, applyPreset } from './engine.js';
import { SPEED, FORMATS, FORMAT_BY_ID, RANGES, recordOf, tempoText } from './speed.js';
import { esc, $, $$, speech } from './ui.js';
import { avatarHtml, ALL_AVATARS } from './avatars.js';

export function modal(html) {
  const el = document.createElement('div');
  el.className = 'modal-back';
  el.innerHTML = `<div class="modal">${html}</div>`;
  document.body.appendChild(el);
  return { el, close: () => el.remove() };
}

function confirmBox(text, okLabel = 'Ja') {
  return new Promise((resolve) => {
    const m = modal(`<p class="confirm-text">${esc(text)}</p><div class="row"><button class="pill no">Abbrechen</button><button class="pill danger yes">${esc(okLabel)}</button></div>`);
    $('.yes', m.el).addEventListener('click', () => { m.close(); resolve(true); });
    $('.no', m.el).addEventListener('click', () => { m.close(); resolve(false); });
  });
}

const fmtDate = (t) => new Date(t).toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit', year: '2-digit' });
const fmtTime = (t) => new Date(t).toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' });
const pct = (v) => `${Math.round(v * 100)}%`;
const bar = (v, color = '#4cc38a') => `<span class="pbar"><span style="width:${Math.round(v * 100)}%;background:${color}"></span></span>`;

let tab = 'overview';
let selId = null;

export function renderParents(root, { onClose, version }) {
  const d = store.get();
  if (!selId || !store.profile(selId)) selId = d.profiles[0] ? d.profiles[0].id : null;
  const p = selId ? store.profile(selId) : null;
  const tabs = [['overview', '📊 Übersicht'], ['settings', '⚙️ Einstellungen'], ['profiles', '👪 Profile'], ['data', '💾 Daten']];
  root.innerHTML = `<div class="screen parents">
    <header class="ptop"><h1>Elternbereich</h1><button class="pill" id="pclose">✕ Schliessen</button></header>
    <nav class="ptabs">${tabs.map(([k, l]) => `<button class="ptab ${tab === k ? 'on' : ''}" data-t="${k}">${l}</button>`).join('')}</nav>
    ${tab === 'overview' || tab === 'settings' ? `<div class="pchips">${d.profiles.map((x) => `<button class="pchip ${x.id === selId ? 'on' : ''}" data-p="${x.id}">${avatarHtml(x.avatar)} ${esc(x.name)}</button>`).join('')}</div>` : ''}
    <div class="pbody">${body(p, version)}</div></div>`;
  const rerender = () => renderParents(root, { onClose, version });
  $('#pclose', root).addEventListener('click', onClose);
  $$('.ptab', root).forEach((b) => b.addEventListener('click', () => { tab = b.dataset.t; rerender(); }));
  $$('.pchip', root).forEach((b) => b.addEventListener('click', () => { selId = b.dataset.p; rerender(); }));
  bindBody(root, p, rerender);
}

function body(p, version) {
  if (tab === 'overview') return p ? overview(p) : '<p>Noch kein Profil.</p>';
  if (tab === 'settings') return p ? settings(p) : '<p>Noch kein Profil.</p>';
  if (tab === 'profiles') return profiles();
  return dataTab(version);
}

function overview(p) {
  const h = p.history;
  const totalTasks = h.reduce((s, x) => s + x.tasks, 0);
  const minutes = Math.round(h.reduce((s, x) => s + x.seconds, 0) / 60);
  const week = h.filter((x) => x.date > Date.now() - 7 * 864e5);
  const { strong, weak } = strengths(p);
  const now = Date.now();
  const worldBlocks = WORLDS.map((w) => {
    const rows = skillsOfWorld(w.id).map((s) => {
      const st = p.skills[s.id];
      const avail = skillAvailable(p, s.id);
      let status = '';
      if (st && st.mastered) status = st.due <= now ? '🔁 Auffrischen fällig' : `✅ beherrscht (wieder am ${fmtDate(st.due)})`;
      else if (!avail) status = '🔒 noch nicht offen';
      else if (st && st.n) status = `Stufe ${st.level}/${s.levels.length}: ${esc(s.levels[st.level - 1])}`;
      else status = 'noch nicht geübt';
      const rate = st && st.n ? pct(st.score / st.n) : '–';
      return `<tr><td>${s.icon} ${esc(s.name)}</td><td>${bar(skillProgress(p, s.id))}</td><td class="num">${st ? st.n : 0}</td><td class="num">${rate}</td><td>${status}</td></tr>`;
    }).join('');
    return `<h3 style="--wc:${w.color}" class="wh">${w.icon} ${w.name} ${worldUnlocked(p, w.id) ? '' : '🔒'} <small>${pct(worldProgress(p, w.id))}</small></h3>
      <table class="ptable"><thead><tr><th>Kompetenz</th><th>Fortschritt</th><th>Aufgaben</th><th>Punkte</th><th>Stand</th></tr></thead><tbody>${rows}</tbody></table>`;
  }).join('');
  const recTxt = (f, r) => { const v = recordOf(p, f.id, r); return !v ? '–' : f.id === 'blitz' ? tempoText(v) : `${v} richtig`; };
  const speedBlock = `<h3 style="--wc:${SPEED.color}" class="wh">${SPEED.icon} ${SPEED.name} <small>Rekorde</small></h3>
    <table class="ptable"><thead><tr><th>Format</th>${RANGES.map((r) => `<th>bis ${r}</th>`).join('')}</tr></thead><tbody>${FORMATS.map((f) => `<tr><td>${f.name}</td>${RANGES.map((r) => `<td class="num">${recTxt(f, r)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const hist = h.slice(0, 12).map((x) => `<tr><td>${fmtDate(x.date)} ${fmtTime(x.date)}</td><td>${x.world === 'mix' ? '▶ Los!' : x.world === SPEED.id ? `${SPEED.name}: ${FORMAT_BY_ID[x.format].name} bis ${x.range}` : (WORLDS.find((w) => w.id === x.world) || {}).name || x.world}</td><td class="num">${x.correct}/${x.tasks}</td><td class="num">${'⭐'.repeat(x.stars)}</td><td class="num">${Math.max(1, Math.round(x.seconds / 60))} min</td></tr>`).join('');
  return `<div class="kpis">
      <div class="kpi"><b>${p.stars}</b><span>Sterne</span></div>
      <div class="kpi"><b>${h.length}</b><span>Runden</span></div>
      <div class="kpi"><b>${totalTasks}</b><span>Aufgaben</span></div>
      <div class="kpi"><b>${minutes}</b><span>Minuten</span></div>
      <div class="kpi"><b>${week.length}</b><span>Runden 7 Tage</span></div>
    </div>
    <div class="sw">
      <div class="swbox good"><h4>💪 Stärken</h4>${strong.length ? `<ul>${strong.map((r) => `<li>${esc(r.name)} <small>${pct(r.rate)}</small></li>`).join('')}</ul>` : '<p class="muted">Noch zu wenig Daten (ab 3 Aufgaben pro Kompetenz).</p>'}</div>
      <div class="swbox weak"><h4>🌱 Übungsbedarf</h4>${weak.length ? `<ul>${weak.map((r) => `<li>${esc(r.name)} <small>${pct(r.rate)}</small></li>`).join('')}</ul>` : '<p class="muted">Nichts Auffälliges.</p>'}</div>
    </div>
    ${worldBlocks}
    ${speedBlock}
    <h3>Letzte Runden</h3>
    ${hist ? `<table class="ptable"><thead><tr><th>Datum</th><th>Welt</th><th>Richtig</th><th>Sterne</th><th>Dauer</th></tr></thead><tbody>${hist}</tbody></table>` : '<p class="muted">Noch keine Runde gespielt.</p>'}
    <p class="muted small">Punkte: 1,0 = richtig im ersten Versuch; 0,9 = bei nur zwei Antworten zur Auswahl oder langem Überlegen; 0,7 = mit automatischer Hilfe; 0,5 = mit Hilfe oder zweitem Versuch; 0 = Lösung wurde gezeigt. Auffrischen nach ${REVIEW_DAYS.join(', ')} Tagen.</p>`;
}

function toggle(id, on, label) {
  return `<label class="toggle"><input type="checkbox" data-set="${id}" ${on ? 'checked' : ''}><span class="tg"></span>${label}</label>`;
}

function settings(p) {
  const s = p.settings;
  const skillRows = WORLDS.map((w) => `<h4 class="wh" style="--wc:${w.color}">${w.icon} ${w.name}</h4>` + skillsOfWorld(w.id).map((sk) => {
    const st = p.skills[sk.id] || { level: 1, mastered: false };
    return `<div class="lvl-row"><span class="lvl-name">${sk.icon} ${esc(sk.name)}</span>
      <button class="pill sm" data-lvl="${sk.id}" data-d="-1">−</button>
      <span class="lvl-val">${st.mastered ? '✅ beherrscht' : `Stufe ${st.level}: ${esc(sk.levels[st.level - 1])}`}</span>
      <button class="pill sm" data-lvl="${sk.id}" data-d="1">+</button></div>`;
  }).join('')).join('');
  return `<div class="settings-grid">
    <section><h3>Lernwelten</h3>
      ${[...WORLDS, SPEED].map((w) => toggle(`world:${w.id}`, s.worlds[w.id] !== false, `${w.icon} ${w.name}`)).join('')}
      ${toggle('unlockAll', s.unlockAll, '🔓 Alle Welten und Kompetenzen sofort öffnen')}
    </section>
    <section><h3>Lernen</h3>
      <label class="sel">Tempo <select data-set="pace">
        <option value="behutsam" ${s.pace === 'behutsam' ? 'selected' : ''}>Behutsam (mehr Übung pro Stufe)</option>
        <option value="normal" ${s.pace === 'normal' ? 'selected' : ''}>Normal</option>
        <option value="zuegig" ${s.pace === 'zuegig' ? 'selected' : ''}>Zügig (schneller aufsteigen)</option></select></label>
      <label class="sel">Aufgaben pro Runde <select data-set="sessionLength">
        ${[6, 8, 10, 12, 15].map((n) => `<option value="${n}" ${s.sessionLength === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      ${toggle('voice', s.voice !== false, '🔊 Aufgaben vorlesen')}
      <div class="voice-test"><button class="pill sm" id="voiceTest">▶ Stimme testen</button> <span class="muted small" id="voiceInfo"></span></div>
      <p class="muted small">Hört man nichts: Lautstärke am iPad hoch und Stummschalter aus. Bessere Stimme: iPad-Einstellungen › Bedienungshilfen › Gesprochene Inhalte › Stimmen › Deutsch.</p>
      ${toggle('sound', s.sound !== false, '🎵 Töne')}
      ${toggle('autoHelp', s.autoHelp !== false, '💡 Nach Fehlern Hilfe automatisch zeigen')}
    </section></div>
    <section><h3>Startpunkt</h3><p class="muted small">Setzt alle Stufen auf einen typischen Stand. Was als beherrscht gilt, wird morgen kurz geprüft und bei Unsicherheit wieder geübt. Sterne und Sticker bleiben.</p>
      <div class="row" style="justify-content:flex-start">${Object.entries(PRESETS).map(([k, v]) => `<button class="pill sm" data-preset="${k}">${esc(v.label)}</button>`).join('')}</div></section>
    <section><h3>Schwierigkeit pro Kompetenz</h3><p class="muted small">Die App passt die Stufe selbst an. Hier kannst du sie von Hand setzen, zum Beispiel wenn dein Kind etwas schon sicher kann. «+» auf der höchsten Stufe markiert die Kompetenz als beherrscht.</p>${skillRows}</section>`;
}

function profiles() {
  const d = store.get();
  return `<div class="plist">${d.profiles.map((p) => `<div class="prow" data-id="${p.id}">
      ${avatarHtml(p.avatar)}
      <input class="pname-in" value="${esc(p.name)}" maxlength="20" aria-label="Name">
      <button class="pill sm" data-act="avatar">Bild ändern</button>
      <button class="pill sm" data-act="reset">Fortschritt zurücksetzen</button>
      <button class="pill sm danger" data-act="delete">Löschen</button></div>`).join('')}</div>
    <div class="padd"><h3>Neues Profil</h3><input id="newName" placeholder="Name oder Spitzname" maxlength="20">
      <div class="avatar-pick" id="newAvatar">${ALL_AVATARS.map((a, i) => `<button class="av ${i === 0 ? 'on' : ''}" data-a="${a}">${avatarHtml(a)}</button>`).join('')}</div>
      <button class="pill primary" id="addP">➕ Profil anlegen</button></div>`;
}

function dataTab(version) {
  return `<section><h3>Sicherung</h3>
    <p>Alle Daten bleiben auf diesem iPad. Lege ab und zu eine Sicherung an (zum Beispiel in «Dateien» oder iCloud Drive), damit nichts verloren geht, wenn die App gelöscht wird.</p>
    <div class="row"><button class="pill primary" id="exp">💾 Sicherung speichern</button>
    <label class="pill">📂 Sicherung laden<input type="file" id="imp" accept="application/json,.json" hidden></label></div></section>
    <section><h3>Speicher</h3><p id="persist" class="muted">Prüfe …</p></section>
    <section><h3>Über die App</h3><p class="muted">Zahlenreise ${esc(version)} · offline · keine Werbung · keine Datenübertragung.</p></section>`;
}

function bindBody(root, p, rerender) {
  const vt = $('#voiceTest', root);
  if (vt) vt.addEventListener('click', () => {
    speech.test((t) => { $('#voiceInfo', root).textContent = t; });
  });
  // Einstellungen
  $$('[data-set]', root).forEach((el) => el.addEventListener('change', () => {
    const k = el.dataset.set;
    if (k.startsWith('world:')) p.settings.worlds[k.slice(6)] = el.checked;
    else if (el.type === 'checkbox') p.settings[k] = el.checked;
    else p.settings[k] = k === 'sessionLength' ? Number(el.value) : el.value;
    store.save();
  }));
  $$('[data-lvl]', root).forEach((b) => b.addEventListener('click', () => {
    const sk = SKILLS.find((s) => s.id === b.dataset.lvl); const st = skillState(p, sk.id); const dlt = Number(b.dataset.d);
    if (dlt > 0) {
      if (st.level < sk.levels.length) { st.level += 1; st.recent = []; }
      else if (!st.mastered) { st.mastered = true; st.box = 0; st.due = Date.now() + 864e5; }
    } else if (st.mastered) { st.mastered = false; st.recent = []; }
    else if (st.level > 1) { st.level -= 1; st.recent = []; }
    store.save(); rerender();
  }));
  $$('[data-preset]', root).forEach((b) => b.addEventListener('click', async () => {
    if (await confirmBox(`Startpunkt «${PRESETS[b.dataset.preset].label}» für ${p.name} setzen? Die bisherigen Stufen werden ersetzt.`, 'Setzen')) {
      applyPreset(p, b.dataset.preset); store.save(); rerender();
    }
  }));
  // Profile
  $$('.prow', root).forEach((row) => {
    const id = row.dataset.id; const pr = store.profile(id);
    $('.pname-in', row).addEventListener('change', (e) => { const v = e.target.value.trim(); if (v) { pr.name = v.slice(0, 20); store.save(); } });
    row.querySelector('[data-act="avatar"]').addEventListener('click', () => {
      const m = modal(`<h3>Bild für ${esc(pr.name)}</h3><div class="avatar-pick">${ALL_AVATARS.map((a) => `<button class="av" data-a="${a}">${avatarHtml(a)}</button>`).join('')}</div>`);
      $$('.av', m.el).forEach((b) => b.addEventListener('click', () => { pr.avatar = b.dataset.a; store.save(); m.close(); rerender(); }));
    });
    row.querySelector('[data-act="reset"]').addEventListener('click', async () => {
      if (await confirmBox(`Fortschritt, Sterne und Sticker von ${pr.name} löschen?`, 'Zurücksetzen')) { store.resetProfile(id); rerender(); }
    });
    row.querySelector('[data-act="delete"]').addEventListener('click', async () => {
      if (await confirmBox(`Profil ${pr.name} endgültig löschen?`, 'Löschen')) { store.removeProfile(id); rerender(); }
    });
  });
  const add = $('#addP', root);
  if (add) {
    $$('#newAvatar .av', root).forEach((b) => b.addEventListener('click', () => { $$('#newAvatar .av', root).forEach((x) => x.classList.remove('on')); b.classList.add('on'); }));
    add.addEventListener('click', () => {
      const name = $('#newName', root).value.trim(); if (!name) { $('#newName', root).focus(); return; }
      const av = $('#newAvatar .av.on', root).dataset.a;
      store.addProfile(name, av); rerender();
    });
  }
  // Daten
  const exp = $('#exp', root);
  if (exp) {
    exp.addEventListener('click', async () => {
      const json = store.exportJson();
      const name = `zahlenreise-sicherung-${new Date().toISOString().slice(0, 10)}.json`;
      const file = new File([json], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: 'Zahlenreise Sicherung' }); return; } catch (e) { if (e.name === 'AbortError') return; }
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    });
    $('#imp', root).addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      if (!(await confirmBox('Die aktuellen Daten werden durch die Sicherung ersetzt. Fortfahren?', 'Laden'))) return;
      try { store.importJson(await f.text()); selId = null; rerender(); modal('<p>✅ Sicherung geladen.</p><button class="pill" onclick="this.closest(\'.modal-back\').remove()">OK</button>'); }
      catch (err) { modal(`<p>⚠️ Die Datei konnte nicht gelesen werden.</p><button class="pill" onclick="this.closest('.modal-back').remove()">OK</button>`); }
    });
    const ps = $('#persist', root);
    if (navigator.storage && navigator.storage.persisted) {
      navigator.storage.persisted().then((ok) => { ps.textContent = ok ? '✅ Dauerhafter Speicher ist aktiv.' : 'ℹ️ Starte die App immer über das Symbol auf dem Home-Bildschirm, dann bleibt der Speicher erhalten. Sicherungen schaden trotzdem nie.'; });
    } else ps.textContent = 'ℹ️ Starte die App über das Symbol auf dem Home-Bildschirm.';
  }
}
