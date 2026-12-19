// Gezeichnete Profilbilder (SVG) und Emoji-Auswahl für weitere Profile.
const eyes = (y = 62, dx = 17, cx = 60) => `
  <ellipse cx="${cx - dx}" cy="${y}" rx="7" ry="8.5" fill="#2b2530"/>
  <ellipse cx="${cx + dx}" cy="${y}" rx="7" ry="8.5" fill="#2b2530"/>
  <circle cx="${cx - dx + 2.5}" cy="${y - 3}" r="2.6" fill="#fff"/>
  <circle cx="${cx + dx + 2.5}" cy="${y - 3}" r="2.6" fill="#fff"/>`;
const cheeks = (y = 76, dx = 30) => `
  <ellipse cx="${60 - dx}" cy="${y}" rx="8" ry="5" fill="#ff8fa8" opacity=".55"/>
  <ellipse cx="${60 + dx}" cy="${y}" rx="8" ry="5" fill="#ff8fa8" opacity=".55"/>`;

export const AVATAR_SVG = {
  esel: `<svg viewBox="0 0 120 120" aria-hidden="true">
    <g transform="rotate(-14 38 40)"><ellipse cx="38" cy="28" rx="11" ry="27" fill="#a9a3bd"/><ellipse cx="38" cy="30" rx="5.5" ry="19" fill="#f6b8c8"/></g>
    <g transform="rotate(14 82 40)"><ellipse cx="82" cy="28" rx="11" ry="27" fill="#a9a3bd"/><ellipse cx="82" cy="30" rx="5.5" ry="19" fill="#f6b8c8"/></g>
    <ellipse cx="60" cy="68" rx="36" ry="38" fill="#bcb6cf"/>
    <path d="M50 32 q5 -12 10 -2 q5 -12 10 2 q-10 6 -20 0z" fill="#5d5470"/>
    ${eyes(60)}
    <ellipse cx="60" cy="88" rx="25" ry="17" fill="#ece7f3"/>
    <ellipse cx="51" cy="86" rx="3" ry="4" fill="#7d7490"/><ellipse cx="69" cy="86" rx="3" ry="4" fill="#7d7490"/>
    <path d="M52 96 q8 6 16 0" stroke="#7d7490" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    ${cheeks(76, 31)}
  </svg>`,
  hase: `<svg viewBox="-4 -8 128 128" aria-hidden="true">
    <g transform="rotate(-8 44 30)"><ellipse cx="44" cy="26" rx="11" ry="29" fill="#fbf6f0" stroke="#eadfd3" stroke-width="2"/><ellipse cx="44" cy="28" rx="5.5" ry="21" fill="#ffc2d1"/></g>
    <g transform="rotate(10 76 30)"><ellipse cx="76" cy="26" rx="11" ry="29" fill="#fbf6f0" stroke="#eadfd3" stroke-width="2"/><ellipse cx="76" cy="28" rx="5.5" ry="21" fill="#ffc2d1"/></g>
    <ellipse cx="60" cy="74" rx="38" ry="34" fill="#fbf6f0" stroke="#eadfd3" stroke-width="2"/>
    ${eyes(68, 16)}
    <path d="M55 80 q5 5 10 0 q-5 -3 -10 0z" fill="#ff8fa8"/>
    <path d="M60 84 v5 M60 89 q-6 5 -10 1 M60 89 q6 5 10 1" stroke="#b9a596" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <rect x="56" y="90" width="8" height="7" rx="2" fill="#fff" stroke="#d9cbbd" stroke-width="1.5"/>
    <path d="M28 80 h-14 M28 86 h-13 M92 80 h14 M92 86 h13" stroke="#d2c3b5" stroke-width="1.6" stroke-linecap="round"/>
    ${cheeks(82, 28)}
  </svg>`,
  trex: `<svg viewBox="0 0 120 120" aria-hidden="true">
    <path d="M36 34 l6 -14 l7 12 l7 -15 l7 15 l7 -15 l7 15 l6 -12 l5 14z" fill="#3f9b5a"/>
    <ellipse cx="60" cy="68" rx="40" ry="38" fill="#6cc27f"/>
    <ellipse cx="60" cy="88" rx="28" ry="17" fill="#c8ecb9"/>
    ${eyes(56, 18)}
    <circle cx="50" cy="76" r="2.4" fill="#2f6b40"/><circle cx="70" cy="76" r="2.4" fill="#2f6b40"/>
    <path d="M40 88 q20 18 40 0" stroke="#2f6b40" stroke-width="3" fill="#fff6f0" stroke-linecap="round"/>
    <path d="M46 91 l3 5 l3 -4 M64 93 l3 4 l3 -5" fill="#fff" stroke="#2f6b40" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="34" cy="48" r="3" fill="#4fae66"/><circle cx="86" cy="46" r="3.5" fill="#4fae66"/><circle cx="80" cy="36" r="2.2" fill="#4fae66"/>
    ${cheeks(72, 32)}
  </svg>`,
  maus: `<svg viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="28" cy="40" r="22" fill="#c9c0cf"/><circle cx="28" cy="41" r="14" fill="#ffc2d1"/>
    <circle cx="92" cy="40" r="22" fill="#c9c0cf"/><circle cx="92" cy="41" r="14" fill="#ffc2d1"/>
    <ellipse cx="60" cy="72" rx="36" ry="34" fill="#d8d0dd"/>
    ${eyes(66, 15)}
    <ellipse cx="60" cy="84" rx="6" ry="4.5" fill="#ff7f9c"/>
    <path d="M60 88 v3 M60 91 q-5 4 -9 1 M60 91 q5 4 9 1" stroke="#9c8fa5" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M44 84 l-20 -4 M44 88 l-20 2 M76 84 l20 -4 M76 88 l20 2" stroke="#a99db1" stroke-width="1.6" stroke-linecap="round"/>
    ${cheeks(80, 25)}
  </svg>`,
};

export const AVATAR_NAMES = { esel: 'Esel', hase: 'Hase', trex: 'T-Rex', maus: 'Maus' };
export const EXTRA_AVATARS = ['🐱', '🐶', '🦊', '🐻', '🐼', '🐸', '🦄', '🐯', '🐨', '🦉'];
export const ALL_AVATARS = [...Object.keys(AVATAR_SVG), ...EXTRA_AVATARS];

export function avatarHtml(a) {
  if (AVATAR_SVG[a]) return `<span class="avatar svg">${AVATAR_SVG[a]}</span>`;
  return `<span class="avatar emoji">${a || '🙂'}</span>`;
}
