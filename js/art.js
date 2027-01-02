// Illustrationen und Symbole (SVG). Keine Bilddateien nötig, alles offline.
import { UHR_ART } from './uhr-art.js';

// ---------- Symbole (Strich-Icons, Farbe = currentColor) ----------
const ic = (d, extra = '') => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
export const ICON = {
  back: ic('<path d="M15 5l-7 7 7 7"/>'),
  close: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
  speaker: ic('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>'),
  bulb: ic('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0012 3z"/>'),
  lock: ic('<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/>'),
  play: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 001.5.9l10.2-6.5a1 1 0 000-1.8L9.5 4.6A1 1 0 008 5.5z" fill="currentColor"/></svg>',
  book: ic('<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5v-15z"/><path d="M4 20.5A2.5 2.5 0 016.5 23H20v-5"/>'),
  star: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8z" fill="#FFC531" stroke="#E8A200" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  check: ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="3.2"'),
  del: ic('<path d="M9 5h10a2 2 0 012 2v10a2 2 0 01-2 2H9l-6-7 6-7z"/><path d="M12 9.5l5 5M17 9.5l-5 5"/>'),
  next: ic('<path d="M5 12h13M13 6l6 6-6 6"/>'),
  again: ic('<path d="M4 12a8 8 0 0113.7-5.6L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 01-13.7 5.6L4 15"/><path d="M4 20v-5h5"/>'),
  home: ic('<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>'),
  eye: ic('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  bolt: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2L4.5 13.5h6L9.5 22l10-12.5h-6.5z" fill="#FFC531" stroke="#E8A200" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  trophy: ic('<path d="M7 4h10v6a5 5 0 01-10 0V4z"/><path d="M7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4M12 15v4M8 20h8"/>'),
  clock: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'),
  film: ic('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>'),
  hop: '<svg class="ic" viewBox="0 0 24 16" aria-hidden="true"><path d="M2 14C5 3 17 1 21 12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M15.5 11l6 2.5L23 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  eraser: ic('<path d="M4 15l9-9 7 7-6 6H8l-4-4z"/><path d="M10 20h10"/>'),
};

// ---------- Wahrzeichen der Lernwelten (viewBox 0 0 120 120) ----------
const wrap = (inner) => `<svg viewBox="0 0 120 120" aria-hidden="true">${inner}</svg>`;
export const LANDMARK = {
  uhr: UHR_ART.voll,
  zahlen: wrap(`
    <ellipse cx="60" cy="100" rx="46" ry="11" fill="#9ED36A"/>
    <rect x="30" y="54" width="60" height="44" rx="4" fill="#FFE3B3"/>
    <path d="M22 58 L60 24 L98 58 Z" fill="#F46B45"/>
    <rect x="74" y="28" width="9" height="18" fill="#C9503A"/>
    <rect x="52" y="72" width="16" height="26" rx="8" fill="#B5683F"/>
    <rect x="36" y="64" width="12" height="12" rx="2" fill="#7EC8F0"/><rect x="72" y="64" width="12" height="12" rx="2" fill="#7EC8F0"/>
    <circle cx="47" cy="47" r="4" fill="#E5484D"/><circle cx="60" cy="47" r="4" fill="#E5484D"/><circle cx="73" cy="47" r="4" fill="#3478F6"/>`),
  plus: wrap(`
    <ellipse cx="60" cy="98" rx="52" ry="14" fill="#7CC6F2"/>
    <ellipse cx="60" cy="92" rx="38" ry="10" fill="#FFDFA3"/>
    <path d="M58 90 C56 70 60 52 70 38" stroke="#A8743E" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M70 38 C58 28 42 32 36 42 C48 38 58 38 70 38Z" fill="#3DBB6E"/><path d="M70 38 C80 26 96 28 102 38 C90 36 80 36 70 38Z" fill="#2FA65C"/>
    <path d="M70 38 C66 24 72 14 82 12 C78 22 74 30 70 38Z" fill="#46C877"/><path d="M70 38 C60 40 50 50 50 60 C58 52 64 44 70 38Z" fill="#2FA65C"/>
    <rect x="28" y="56" width="4" height="34" rx="2" fill="#6D5A8C"/>
    <rect x="32" y="56" width="22" height="16" rx="3" fill="#FFFFFF"/><path d="M43 59v10M38 64h10" stroke="#22A866" stroke-width="3.2" stroke-linecap="round"/>`),
  minus: wrap(`
    <path d="M10 100 L46 40 L70 76 L84 58 L112 100 Z" fill="#8FA8C9"/>
    <path d="M46 40 L58 60 L52 56 L46 62 L40 56 L34 60 Z" fill="#FFFFFF"/>
    <path d="M84 58 L92 70 L86 68 L80 72 Z" fill="#FFFFFF"/>
    <path d="M10 100 L46 40 L52 100 Z" fill="#7B95B8"/>
    <rect x="44" y="18" width="4" height="24" rx="2" fill="#6D5A8C"/>
    <rect x="48" y="18" width="22" height="15" rx="3" fill="#FFFFFF"/><path d="M53 25.5h12" stroke="#3478F6" stroke-width="3.2" stroke-linecap="round"/>
    <ellipse cx="60" cy="102" rx="50" ry="7" fill="#9ED36A"/>`),
  raetsel: wrap(`
    <ellipse cx="60" cy="102" rx="50" ry="9" fill="#9ED36A"/>
    <rect x="28" y="66" width="7" height="34" rx="3" fill="#8A5A3B"/><circle cx="31" cy="56" r="20" fill="#3E9E5C"/>
    <rect x="84" y="70" width="7" height="30" rx="3" fill="#8A5A3B"/><circle cx="88" cy="60" r="17" fill="#55B870"/>
    <rect x="56" y="58" width="8" height="42" rx="3" fill="#8A5A3B"/><circle cx="60" cy="42" r="26" fill="#2F8F55"/>
    <circle cx="60" cy="42" r="13" fill="#FFFFFF"/>
    <path d="M55.5 38.5a4.6 4.6 0 119 1.2c-.8 2-4.4 2.6-4.4 5.8" stroke="#8A5CF6" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="60.1" cy="49.6" r="1.9" fill="#8A5CF6"/>`),
  zwanzig: wrap(`
    <ellipse cx="60" cy="102" rx="50" ry="9" fill="#9ED36A"/>
    <rect x="24" y="44" width="18" height="56" fill="#F7B3C6"/><rect x="78" y="44" width="18" height="56" fill="#F7B3C6"/>
    <rect x="38" y="60" width="44" height="40" fill="#FBCFDC"/>
    <path d="M24 44h18v-6h-4v4h-3v-4h-4v4h-3v-4h-4z" fill="#F7B3C6"/><path d="M78 44h18v-6h-4v4h-3v-4h-4v4h-3v-4h-4z" fill="#F7B3C6"/>
    <path d="M20 46 L33 24 L46 46Z" fill="#E1577F"/><path d="M74 46 L87 24 L100 46Z" fill="#E1577F"/>
    <rect x="32" y="12" width="2.5" height="14" fill="#6D5A8C"/><path d="M34.5 12h10l-3 4 3 4h-10z" fill="#FFC531"/>
    <path d="M51 100 v-14 a9 9 0 0118 0 v14z" fill="#B5683F"/>
    <rect x="44" y="64" width="32" height="15" rx="4" fill="#FFFFFF"/>
    <text x="60" y="76" text-anchor="middle" font-family="Fredoka, ui-rounded, sans-serif" font-weight="700" font-size="13" fill="#E1577F">20</text>`),
  hundert: wrap(`
    <ellipse cx="60" cy="104" rx="48" ry="9" fill="#9ED36A"/>
    <path d="M60 52 L38 102 M60 52 L82 102" stroke="#6D5A8C" stroke-width="6" stroke-linecap="round"/>
    <circle cx="60" cy="50" r="36" fill="none" stroke="#2BB3B1" stroke-width="6"/>
    <path d="M60 14V86M24 50H96M34.5 24.5L85.5 75.5M85.5 24.5L34.5 75.5" stroke="#9ADAD8" stroke-width="3.5"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4; return `<circle cx="${(60 + 36 * Math.cos(a)).toFixed(1)}" cy="${(50 + 36 * Math.sin(a)).toFixed(1)}" r="8" fill="${i % 2 ? '#3478F6' : '#E5484D'}"/>`; }).join('')}
    <circle cx="60" cy="50" r="17" fill="#fff" stroke="#2BB3B1" stroke-width="4"/>
    <text x="60" y="56" text-anchor="middle" font-family="Fredoka, ui-rounded, sans-serif" font-weight="700" font-size="16" fill="#1B8482">100</text>`),
  mal: wrap(`
    <ellipse cx="60" cy="102" rx="50" ry="10" fill="#9ED36A"/>
    <path d="M60 100V52M30 100V68M90 100V68" stroke="#2FA65C" stroke-width="6" stroke-linecap="round"/>
    <path d="M60 84 C48 84 44 76 44 70 C54 70 60 76 60 84Z M60 78 C72 78 76 70 76 64 C66 64 60 70 60 78Z" fill="#3DBB6E"/>
    ${[[30, 58, 0.62], [90, 58, 0.62], [60, 38, 1]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<ellipse cx="0" cy="-20" rx="7.5" ry="12" fill="#FFC531" transform="rotate(${i * 45})"/>`).join('')}<circle r="14" fill="#8A5A3B"/></g>`).join('')}
    <path d="M55 33l10 10M65 33l-10 10" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`),
  alltag: wrap(`
    <ellipse cx="60" cy="102" rx="50" ry="9" fill="#9ED36A"/>
    <rect x="22" y="56" width="76" height="44" rx="3" fill="#FFF1D6"/>
    <path d="M16 36H104L98 58H22Z" fill="#C65FD0"/><path d="M33.6 36H51.2L48 58H37.2ZM68.8 36H86.4L82.8 58H72Z" fill="#fff"/>
    <circle cx="60" cy="22" r="15" fill="#fff" stroke="#6D5A8C" stroke-width="4"/><path d="M60 13v9h6" stroke="#E5484D" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="22" y="76" width="76" height="24" rx="3" fill="#E7B36B"/>
    <circle cx="38" cy="70" r="8" fill="#E5484D"/><path d="M60 61l9 15H51z" fill="#3478F6"/><rect x="75" y="62" width="14" height="14" rx="1.5" fill="#22A866"/>
    <circle cx="60" cy="88" r="7" fill="#FFC531" stroke="#E8A200" stroke-width="2"/>`),
  speed: wrap(`
    <ellipse cx="60" cy="104" rx="46" ry="9" fill="#9ED36A"/>
    <g transform="rotate(28 60 60)">
      <path d="M50 88 Q60 122 70 88Z" fill="#FFC531"/><path d="M54 88 Q60 108 66 88Z" fill="#FF7A3D"/>
      <path d="M44 62 L28 84 L46 82Z" fill="#E5484D"/><path d="M76 62 L92 84 L74 82Z" fill="#E5484D"/>
      <path d="M60 10 C80 28 82 62 74 88 H46 C38 62 40 28 60 10Z" fill="#fff" stroke="#D9D2EA" stroke-width="2"/>
      <path d="M60 10 C69 18 74 28 76 38 H44 C46 28 51 18 60 10Z" fill="#E5484D"/>
      <circle cx="60" cy="54" r="10" fill="#3478F6"/><circle cx="57" cy="51" r="3.5" fill="#BBD6FF"/>
    </g>
    <path d="M14 40h16M8 54h16M16 68h12" stroke="#FF7A3D" stroke-width="5" stroke-linecap="round"/>`),
};

// Bilder der Speedland-Formate (viewBox 0 0 160 120)
const pic = (inner) => `<svg viewBox="0 0 160 120" aria-hidden="true">${inner}</svg>`;
const watch = (inner) => pic(`<rect x="72" y="4" width="16" height="12" rx="3" fill="#6D5A8C"/><path d="M116 24l8 8" stroke="#6D5A8C" stroke-width="7" stroke-linecap="round"/>
  <circle cx="80" cy="66" r="50" fill="#FF7A3D"/><circle cx="80" cy="66" r="41" fill="#fff"/>${inner}`);
const pt = (x, y, blue, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${blue ? '#3478F6' : '#E5484D'}"/>`;
const sign = (x, y) => `<path d="M${x - 10} ${y}h20M${x} ${y - 10}v20" stroke="#22A866" stroke-width="7" stroke-linecap="round"/>`;
export const SPEED_ART = {
  blitz: pic(`${[0, 1, 2, 3, 4].map((i) => pt(20 + i * 30, 88, i > 2, 12)).join('')}<path d="M88 4L52 50h22l-6 30 40-48H86z" fill="#FFC531" stroke="#E8A200" stroke-width="3" stroke-linejoin="round"/>`),
  punkte: watch([0, 1, 2].map((i) => pt(60 + i * 20, 56)).join('') + [0, 1].map((i) => pt(70 + i * 20, 78, true)).join('')),
  rechnen: watch('<text x="80" y="79" text-anchor="middle" font-family="Fredoka, ui-rounded, sans-serif" font-weight="700" font-size="36" fill="#2E2A47">3<tspan fill="#22A866">+</tspan>2</text>'),
  mix: watch(`${pt(58, 58)}${pt(58, 76)}<path d="M80 40v52" stroke="#E3D8C8" stroke-width="3"/>${sign(101, 66)}`),
};

// ---------- Landschaft der Weltenkarte (viewBox 0 0 1000 700, etwa iPad-Querformat) ----------
// Stationen in Prozent der Fläche (für die HTML-Knöpfe über der Landschaft)
const PTS = { zahlen: [95, 275], plus: [290, 195], minus: [480, 275], raetsel: [680, 195], zwanzig: [890, 265], hundert: [775, 465], mal: [590, 545], uhr: [422, 470], alltag: [255, 555], speed: [90, 480] };
export const STATIONS = Object.fromEntries(Object.entries(PTS).map(([k, [x, y]]) => [k, { x: x / 10, y: y / 7 }]));
export const MAP_PATH = 'M95 275 C 150 220, 220 190, 290 195 S 410 275, 480 275 S 600 190, 680 195 S 850 190, 890 265 S 850 440, 775 465 S 650 545, 590 545';

export function mapSvg({ path = true } = {}) {
  return `<svg class="map-bg" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="1000" height="700" fill="#FFF6E9"/>
    <circle cx="905" cy="70" r="44" fill="#FFD66B"/><circle cx="905" cy="70" r="62" fill="#FFD66B" opacity=".25"/>
    <g class="cloud c1"><ellipse cx="200" cy="120" rx="60" ry="22" fill="#fff"/><ellipse cx="230" cy="106" rx="34" ry="26" fill="#fff"/><ellipse cx="175" cy="110" rx="26" ry="18" fill="#fff"/></g>
    <g class="cloud c2"><ellipse cx="600" cy="95" rx="52" ry="18" fill="#fff"/><ellipse cx="625" cy="83" rx="28" ry="22" fill="#fff"/></g>
    <path d="M0 500 C 160 450, 300 490, 460 470 S 760 420, 1000 470 V700 H0Z" fill="#D5EDB0"/>
    <path d="M0 570 C 200 530, 380 570, 560 550 S 840 520, 1000 550 V700 H0Z" fill="#BFE396"/>
    <path d="M0 640 C 240 615, 520 650, 1000 620 V700 H0Z" fill="#A8D97A"/>
    ${path ? `<path d="${MAP_PATH}" fill="none" stroke="#EADBC0" stroke-width="24" stroke-linecap="round"/>
    <path class="map-dash" d="${MAP_PATH}" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 18"/>` : ''}
    <g fill="#93CF66"><circle cx="60" cy="560" r="16"/><circle cx="270" cy="610" r="11"/><circle cx="660" cy="590" r="13"/><circle cx="960" cy="575" r="16"/></g>
    <g fill="#FF8FA8"><circle cx="330" cy="545" r="5"/><circle cx="343" cy="553" r="5"/><circle cx="760" cy="520" r="5"/><circle cx="440" cy="640" r="5"/></g>
    <g fill="#FFC531"><circle cx="570" cy="630" r="5"/><circle cx="170" cy="520" r="5"/><circle cx="850" cy="625" r="5"/></g>
  </svg>`;
}

// Zehnerpunkte-Logo: 5 rote und 5 blaue Punkte mit Lücke
export const LOGO_DOTS = `<svg class="logo-dots" viewBox="0 0 236 24" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<circle class="ld" style="--i:${i}" cx="${12 + i * 22 + (i > 4 ? 10 : 0)}" cy="12" r="10" fill="${i < 5 ? '#E5484D' : '#3478F6'}"/>`).join('')}</svg>`;

export const AVATAR_TINT = { esel: '#ECE7F7', hase: '#FFE6EE', trex: '#DDF3D9', maus: '#F1EAF4' };
