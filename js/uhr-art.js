// Illustrationen für das Uhrenland (SVG). Alles gezeichnet, offline, ohne Filter.
// Farbcode: Stunden = Rot, Minuten = Blau.
import { AVATAR_SVG } from './avatars.js';

const INK = '#2E2A47', RED = '#E5484D', BLUE = '#3478F6';
const r1 = (v) => Math.round(v * 10) / 10;
const rep = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');
const C = (x, y, r, f, x2 = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${f}" ${x2}/>`;
const E = (x, y, rx, ry, f, x2 = '') => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${rx}" ry="${ry}" fill="${f}" ${x2}/>`;
const R = (x, y, w, h, rx, f, x2 = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${rx}" fill="${f}" ${x2}/>`;
const P = (d, f, x2 = '') => `<path d="${d}" fill="${f}" ${x2}/>`;
const L = (d, s, w, x2 = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x2}/>`;
const G = (t, s) => `<g transform="${t}">${s}</g>`;
const op = (o) => `opacity="${o}"`;
// Verschachteltes SVG als Ausschnitt; Inline-Stil schützt vor App-CSS wie «.x svg { width: … }»
const box = (x, y, w, h, vb, s) => `<svg x="${r1(x)}" y="${r1(y)}" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" style="width:${w}px;height:${h}px">${s}</svg>`;

// ---------- Uhr-Bausteine ----------
const pol = (cx, cy, r, deg) => [r1(cx + r * Math.sin((deg * Math.PI) / 180)), r1(cy - r * Math.cos((deg * Math.PI) / 180))];
const hand = (cx, cy, len, deg, w, c) => L(`M${cx} ${cy}L${pol(cx, cy, len, deg).join(' ')}`, c, w);
const ticks = (cx, cy, r, c = INK) => rep(12, (i) => {
  const big = i % 3 === 0;
  return L(`M${pol(cx, cy, r, i * 30).join(' ')}L${pol(cx, cy, r * (big ? 0.8 : 0.9), i * 30).join(' ')}`, c, r1(r * (big ? 0.1 : 0.055)));
});
const hands = (cx, cy, r, h, m) => hand(cx, cy, r * 0.5, (h % 12) * 30 + m / 2, r1(r * 0.16), RED)
  + hand(cx, cy, r * 0.76, m * 6, r1(r * 0.11), BLUE) + C(cx, cy, r1(r * 0.12), INK);
const dial = (cx, cy, r, h, m, rim, w = 6, under = '') => C(cx, cy, r + w, rim) + C(cx, cy, r, '#FFFDF7') + under + ticks(cx, cy, r * 0.93) + hands(cx, cy, r, h, m);
function gear(r, teeth, fill, { hole = 0.34, holeFill = '#fff', ring = '', spokes = '' } = {}) {
  const pts = [], st = 360 / teeth, ri = r * 0.8;
  for (let i = 0; i < teeth; i++) for (const [o, rr] of [[-0.29, ri], [-0.17, r], [0.17, r], [0.29, ri]]) pts.push(pol(0, 0, rr, (i + o) * st).join(' '));
  return `<path d="M${pts.join('L')}Z" fill="${fill}" stroke="${fill}" stroke-width="${r1(r * 0.07)}" stroke-linejoin="round"/>`
    + (ring ? `<circle r="${r1(r * 0.6)}" fill="none" stroke="${ring}" stroke-width="${r1(r * 0.1)}"/>` : '')
    + (spokes ? rep(5, (i) => C(...pol(0, 0, r * 0.56, i * 72), r1(r * 0.13), spokes)) : '')
    + `<circle r="${r1(r * hole)}" fill="${holeFill}"/>`;
}

// ---------- Figur: Tierkopf aus dem Profil, Körper passend eingefärbt ----------
const LOOK = {
  esel: { key: '#bcb6cf', fur: '#BCB6CF', furD: '#A29BB9', shirt: '#9A78EA', shirtD: '#7F5CD4', shirtL: '#C5B0F7', pants: '#4F5D94' },
  hase: { key: '#fbf6f0', fur: '#FBF6F0', furD: '#E6D9CB', shirt: '#F77FA4', shirtD: '#DD5F88', shirtL: '#FFC0D2', pants: '#5B6FB0' },
  trex: { key: '#6cc27f', fur: '#6CC27F', furD: '#4FA565', shirt: '#FFAE33', shirtD: '#EA8F14', shirtL: '#FFD68A', pants: '#4D6A9E' },
  maus: { key: '#d8d0dd', fur: '#D8D0DD', furD: '#BDB2C4', shirt: '#2BB3A8', shirtD: '#1E958C', shirtL: '#92DFD6', pants: '#6A5A96' },
};
const EYE = /<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="7" ry="8.5" fill="#2b2530"\/>/g;
const GLINT = /<circle [^>]*r="2\.6" fill="#fff"\/>/g;
const LIDS = {
  zu: (x, y) => `M${x - 9} ${y}q9 8 18 0`,
  froh: (x, y) => `M${x - 8} ${y + 3}q8 -11 16 0`,
  fest: (x, y) => (x < 60 ? `M${x - 7} ${y - 6}l13 6l-13 6` : `M${x + 7} ${y - 6}l-13 6l13 6`),
};
function kid(av) {
  const svg = typeof av === 'string' && av.includes('<svg') ? av : AVATAR_SVG.hase;
  const name = Object.keys(LOOK).find((k) => svg.includes(LOOK[k].key)) || 'hase';
  // Kopf: cx = Mitte, chin = Kinnlinie, s = Kantenlänge, mood = Augen offen/zu/froh/fest
  const head = (cx, chin, s, rot = 0, mood = '') => {
    let out = svg, mask = '';
    if (mood) {
      if (svg.search(EYE) >= 0) {
        out = svg.replace(GLINT, '').replace(EYE, (_, x, y) => `<path d="${LIDS[mood](+x, +y)}" fill="none" stroke="#2b2530" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`);
      } else if (mood === 'zu') {
        mask = L(`M${cx - s * 0.33} ${chin - s * 0.4}h${s * 0.66}`, '#4B3F8F', 3) + P(`M${cx - s * 0.27} ${chin - s * 0.46}q${s * 0.27} ${-s * 0.08} ${s * 0.54} 0q${s * 0.03} ${s * 0.22} ${-s * 0.18} ${s * 0.18}q${-s * 0.09} ${-s * 0.09} ${-s * 0.18} 0q${-s * 0.21} ${s * 0.04} ${-s * 0.18} ${-s * 0.18}z`, '#7C6BD6');
      }
    }
    const x = r1(cx - s / 2), y = r1(chin - s * 0.885);
    const h = out.replace('<svg', `<svg x="${x}" y="${y}" width="${s}" height="${s}" overflow="visible" style="width:${s}px;height:${s}px;overflow:visible"`) + mask;
    return rot ? G(`rotate(${rot} ${cx} ${chin})`, h) : h;
  };
  const k = { ...LOOK[name], name, head };
  k.torso = (cx, t, w, h, f = k.shirt) => P(`M${r1(cx - w * 0.3)} ${t}C${r1(cx - w * 0.5)} ${r1(t + h * 0.2)} ${r1(cx - w * 0.5)} ${r1(t + h * 0.6)} ${r1(cx - w * 0.52)} ${r1(t + h - 6)}Q${r1(cx - w * 0.5)} ${t + h} ${r1(cx - w * 0.4)} ${t + h}H${r1(cx + w * 0.4)}Q${r1(cx + w * 0.5)} ${t + h} ${r1(cx + w * 0.52)} ${r1(t + h - 6)}C${r1(cx + w * 0.5)} ${r1(t + h * 0.6)} ${r1(cx + w * 0.5)} ${r1(t + h * 0.2)} ${r1(cx + w * 0.3)} ${t}Z`, f);
  k.hand = (x, y, r = 7) => C(x, y, r, k.fur, `stroke="${k.furD}" stroke-width="1.4"`);
  k.arm = (d, hx, hy, { c = k.shirtD, w = 13, r = 7 } = {}) => k.hand(hx, hy, r) + L(d, c, w);
  k.leg = (d, sx, sy, dir = 1, shoe = RED, c = k.pants) => L(d, c, 13) + P(`M${sx - 7} ${sy + 5}v-6q1 -6 8 -6q7 1 11 6q4 1 4 6z`, shoe, dir < 0 ? `transform="translate(${2 * sx} 0) scale(-1 1)"` : '') + L(`M${sx - 7 * dir} ${sy + 5}h${22 * dir}`, '#fff', 2.6);
  k.tail = (x, y, s = 1) => ({
    esel: L(`M${x} ${y}q${16 * s} 2 ${20 * s} 16`, k.furD, 4) + E(x + 21 * s, y + 20, 4.5, 7, '#5d5470'),
    hase: C(x + 5 * s, y, 8, '#FFFFFF', `stroke="${k.furD}" stroke-width="1.5"`),
    trex: P(`M${x - 4 * s} ${y - 12}Q${x + 14 * s} ${y + 4} ${x + 38 * s} ${y - 8}Q${x + 26 * s} ${y + 18} ${x - 4 * s} ${y + 16}Z`, k.fur) + P(`M${x + 6 * s} ${y - 6}l${5 * s} -5l${4 * s} 8zM${x + 17 * s} ${y - 2}l${5 * s} -6l${4 * s} 6z`, k.furD),
    maus: L(`M${x} ${y}c${14 * s} 8 ${18 * s} -14 ${30 * s} -6`, '#F2A9BD', 4),
  }[name]);
  return k;
}

// ---------- Himmel und Fenster ----------
const star = (x, y, r, f = '#FFE9A0') => P(`M${x} ${r1(y - r)}Q${x} ${y} ${r1(x + r)} ${y}Q${x} ${y} ${x} ${r1(y + r)}Q${x} ${y} ${r1(x - r)} ${y}Q${x} ${y} ${x} ${r1(y - r)}Z`, f);
const sun = (x, y, r, f = '#FFCB3D', halo = '#FFE79A') => C(x, y, r1(r * 1.75), halo, op(0.4)) + C(x, y, r1(r * 1.35), halo, op(0.6)) + C(x, y, r, f);
const rays = (x, y, a, b, c, w, k = 12) => rep(k, (i) => L(`M${pol(x, y, a, (i * 360) / k).join(' ')}L${pol(x, y, b, (i * 360) / k).join(' ')}`, c, w));
const moon = (x, y, r, f = '#FFF0B8') => P(`M${x + r * 0.35} ${r1(y - r)}A${r} ${r} 0 1 0 ${r1(x + r)} ${r1(y + r * 0.35)}A${r1(r * 0.82)} ${r1(r * 0.82)} 0 0 1 ${x + r * 0.35} ${r1(y - r)}Z`, f);
const cloud = (x, y, s = 1, f = '#fff', o = 1) => G(`translate(${x} ${y}) scale(${s})`, P('M-20 8a8 8 0 010-16a12 12 0 0122-5a10 10 0 0116 8a7 7 0 012 13z', f, op(o)));
const VIEW = {
  frueh: '<rect width="60" height="60" fill="#FFB09A"/>' + P('M0 16Q30 8 60 16V60H0z', '#FFC79B') + P('M0 30Q30 22 60 30V60H0z', '#FFDFA3') + rays(30, 44, 19, 27, '#FFF1B5', 2.6, 14) + C(30, 44, 14, '#FFC02E') + P('M0 46Q18 36 34 45T60 42V60H0z', '#8CBF7A') + P('M0 52Q26 44 60 52V60H0z', '#6CA868'),
  morgen: '<rect width="60" height="60" fill="#AEE0F5"/>' + P('M0 28Q30 20 60 28V60H0z', '#D5EFEF') + P('M0 38Q30 32 60 38V60H0z', '#FFF0C4') + sun(17, 30, 9) + cloud(42, 15, 0.5) + P('M0 47Q18 36 36 45T60 41V60H0z', '#9BD07C') + P('M0 53Q26 46 60 52V60H0z', '#79BB67'),
  mittag: '<rect width="60" height="60" fill="#55BDF2"/>' + P('M0 34Q30 26 60 34V60H0z', '#86D2F7') + rays(30, 13, 11.5, 16, '#FFE46B', 2.4, 12) + C(30, 13, 9, '#FFD21F') + cloud(13, 34, 0.42) + cloud(48, 29, 0.38) + P('M0 47Q18 37 36 45T60 42V60H0z', '#7CCB5F') + P('M0 53Q26 46 60 52V60H0z', '#58B150'),
  abend: '<rect width="60" height="60" fill="#8E5BA8"/>' + P('M0 12Q30 6 60 12V60H0z', '#C9628F') + P('M0 22Q30 15 60 22V60H0z', '#F27A5E') + P('M0 33Q30 26 60 33V60H0z', '#FFA94F') + C(38, 42, 14, '#FFD07A', op(0.6)) + C(38, 42, 10, '#FF5B3A') + P('M0 46Q18 36 36 45T60 42V60H0z', '#6B5480') + P('M0 53Q26 46 60 52V60H0z', '#54436C'),
  daemmer: '<rect width="60" height="60" fill="#3C3F86"/>' + P('M0 22Q30 15 60 22V60H0z', '#5B509B') + P('M0 34Q30 28 60 34V60H0z', '#8F62A6') + P('M0 42Q30 37 60 42V60H0z', '#D9839B') + star(14, 12, 4) + star(44, 10, 3) + star(28, 21, 2.6) + P('M0 47Q18 38 36 46T60 43V60H0z', '#3B3566') + P('M0 53Q26 47 60 53V60H0z', '#2F2B57'),
  nacht: '<rect width="60" height="60" fill="#232a66"/>' + P('M0 34Q30 26 60 34V60H0z', '#303a80') + C(34, 22, 17, '#FFF0B8', op(0.14)) + moon(34, 22, 11) + star(12, 12, 4) + star(52, 9, 3) + star(14, 32, 2.6) + star(50, 36, 3) + P('M0 47Q18 38 36 46T60 43V60H0z', '#1E3A5C') + P('M0 53Q26 47 60 53V60H0z', '#182F4D'),
};
const win = (x, y, w, h, view, frame = '#fff', curtain = '') => R(x - 5, y - 5, w + 10, h + 10, 6, frame) + box(x, y, w, h, '0 0 60 60', VIEW[view])
  + L(`M${x + w / 2} ${y}v${h}M${x} ${y + h * 0.52}h${w}`, frame, 3.4)
  + R(x - 9, y + h + 3, w + 18, 6, 3, frame) + R(x - 9, y + h + 7, w + 18, 2.4, 1, '#000', op(0.08))
  + (curtain ? P(`M${x - 10} ${y - 8}H${x + w * 0.3}Q${x + w * 0.22} ${y + h * 0.5} ${x - 10} ${y + h * 0.72}ZM${x + w + 10} ${y - 8}H${x + w * 0.7}Q${x + w * 0.78} ${y + h * 0.5} ${x + w + 10} ${y + h * 0.72}Z`, curtain) + L(`M${x - 1} ${y - 4}q0 ${h * 0.35} -5 ${h * 0.6}M${x + w + 1} ${y - 4}q0 ${h * 0.35} 5 ${h * 0.6}`, '#fff', 1.8, op(0.45)) + R(x - 15, y - 11, w + 30, 5, 2.5, '#A9744B') + C(x - 15, y - 8.5, 4, '#A9744B') + C(x + w + 15, y - 8.5, 4, '#A9744B') : '');

const scene = (inner) => `<svg class="scene" viewBox="0 0 240 180" aria-hidden="true">${inner}</svg>`;
const room = (wall, pat, floor, y = 146) => `<rect width="240" height="180" fill="${wall}"/>${pat}${R(0, y, 240, 180 - y, 0, floor)}${R(0, y - 5, 240, 5, 0, '#fff', op(0.55))}`;
const dots = (c, o = 1) => `<g fill="${c}" opacity="${o}">${rep(24, (i) => `<circle cx="${20 + (i % 8) * 29 + (Math.floor(i / 8) % 2) * 14}" cy="${18 + Math.floor(i / 8) * 44}" r="2.6"/>`)}</g>`;
const stripes = (c, o = 1) => `<g fill="${c}" opacity="${o}">${rep(8, (i) => `<rect x="${i * 32}" width="14" height="146"/>`)}</g>`;
const tiles = (c) => L('M0 24H240M0 54H240M0 84H240M0 114H240M30 0V146M60 0V146M90 0V146M120 0V146M150 0V146M180 0V146M210 0V146', c, 1.6);
const table = (y, top, front) => P(`M6 ${y}Q6 ${y - 7} 16 ${y - 7}H224Q234 ${y - 7} 234 ${y}V${y + 6}H6Z`, top) + R(6, y + 6, 228, 190 - y, 0, front) + L(`M14 ${y - 3}H226`, '#fff', 2, op(0.45));
const grass = (x, y, c) => L(`M${x} ${y}l-3 -6M${x} ${y}v-8M${x} ${y}l3 -6`, c, 1.8);
const flower = (x, y, c) => rep(5, (i) => C(...pol(x, y, 3.1, i * 72), 2.3, c)) + C(x, y, 1.9, '#FFD34D');
const fir = (x, y, s, a = '#3E8E62', b = '#2F7550') => G(`translate(${x} ${y}) scale(${s})`, R(-3, -6, 6, 9, 1, '#7A5238') + P('M0 -52L13 -32H7L18 -18H10L22 -4H-22L-10 -18H-18L-7 -32H-13Z', a, `stroke="${a}" stroke-width="3" stroke-linejoin="round"`) + P('M0 -52L13 -32H7L18 -18H10L22 -4H4Q6 -28 0 -52Z', b));
const tree = (x, y, s, a = '#5DB36A', b = '#7CCB7A') => G(`translate(${x} ${y}) scale(${s})`, P('M-5 0Q-3 -20 -5 -34H5Q3 -20 6 0Z', '#8A5A3B') + C(0, -52, 24, a) + C(-17, -42, 16, a) + C(18, -42, 15, a) + C(-7, -58, 15, b) + C(12, -48, 9, b));
const chalet = (x, y, s, p = {}) => {
  const { wall = '#C98A55', dark = '#A56A3D', roof = '#8C4A3A', snow = '', glow = '#FFE9A8', stone = '#EFE6DA' } = p;
  return G(`translate(${x} ${y}) scale(${s})`, R(-25, -12, 50, 12, 1, stone) + P('M-25 -12V-32L0 -50L25 -32V-12Z', wall) + L('M-25 -20H25M-25 -28H25', dark, 1.3, op(0.7)) + P('M-34 -27L0 -53L34 -27L31 -23L0 -46L-31 -23Z', roof, `stroke="${roof}" stroke-width="2.5" stroke-linejoin="round"`)
    + (snow ? L('M-33 -29L0 -54L33 -29', snow, 3) : '') + R(-18, -27, 10, 10, 1, glow) + R(8, -27, 10, 10, 1, glow) + R(-4, -40, 8, 7, 1, glow) + L('M-13 -27v10M13 -27v10M-18 -22h10M8 -22h10', '#fff', 1.1)
    + R(-21, -17, 16, 3, 1, dark) + R(5, -17, 16, 3, 1, dark) + rep(6, (i) => C([-18, -13, -8, 8, 13, 18][i], -18, 2, i % 2 ? '#FF8FA8' : RED)) + R(-5, -12, 10, 12, 1.5, '#7A4A30'));
};
const shadow = (x, y, rx, ry = 5, o = 0.16) => E(x, y, rx, ry, INK, op(o));
const steam = (x, y, c = '#fff') => L(`M${x} ${y}q-5 -6 0 -11t0 -11M${x + 11} ${y - 2}q-5 -6 0 -11t0 -9`, c, 2.8, op(0.8));
const glass = (x, y, c) => P(`M${x - 8} ${y - 22}H${x + 8}L${x + 6} ${y}H${x - 6}Z`, '#EAF6FB', op(0.85)) + P(`M${x - 7} ${y - 15}H${x + 7}L${x + 6} ${y}H${x - 6}Z`, c);
const pyj = (k, cx, y) => [0, 1, 2].map((i) => C(cx, y + i * 11, 2, '#fff')).join('') + star(cx - 15, y + 6, 4.5, k.shirtL) + star(cx + 15, y + 10, 4.5, k.shirtL) + star(cx - 12, y + 22, 4, k.shirtL);
// Bett von vorne: Kopfteil + Kissen (hinten), Decke (vorne)
const bedBack = (cx, c, d) => P(`M${cx - 66} 180V76Q${cx - 66} 64 ${cx - 54} 62Q${cx} 40 ${cx + 54} 62Q${cx + 66} 64 ${cx + 66} 76V180Z`, d) + P(`M${cx - 57} 180V80Q${cx - 57} 72 ${cx - 48} 70Q${cx} 51 ${cx + 48} 70Q${cx + 57} 72 ${cx + 57} 80V180Z`, c);
const pillow = (cx, y, w = 92) => P(`M${cx - w / 2} ${y}q-4 -16 10 -17q${w / 2 - 10} -6 ${w - 20} 0q14 1 10 17q4 22 -10 22h${-(w - 20)}q-14 0 -10 -22z`, '#fff') + L(`M${cx - w / 2 + 8} ${y + 14}q8 4 16 3`, '#DDD5EA', 2);
const quilt = (cx, y, c, d, l) => P(`M${cx - 72} 182V${y + 16}Q${cx - 70} ${y + 2} ${cx - 50} ${y + 3}Q${cx} ${y - 7} ${cx + 50} ${y + 3}Q${cx + 70} ${y + 2} ${cx + 72} ${y + 16}V182Z`, c)
  + P(`M${cx - 72} ${y + 18}Q${cx - 70} ${y + 2} ${cx - 50} ${y + 3}Q${cx} ${y - 7} ${cx + 50} ${y + 3}Q${cx + 70} ${y + 2} ${cx + 72} ${y + 18}Q${cx} ${y + 6} ${cx - 72} ${y + 18}Z`, l)
  + L(`M${cx - 26} ${y + 11}Q${cx - 32} ${y + 32} ${cx - 30} 182M${cx + 26} ${y + 11}Q${cx + 32} ${y + 32} ${cx + 30} 182`, d, 2, 'stroke-dasharray="3 5"');

// ---------- Tagesszenen ----------
export const SCENES = {
  aufstehen: (av) => { const k = kid(av), x = 158; return scene(
    room('#FFDDB8', stripes('#FFE8CC', 0.8), '#D99B62')
    + win(20, 24, 62, 70, 'frueh', '#FFF8EC', '#F98F7A')
    + P('M20 94H82L150 180H30Z', '#FFF3B8', op(0.5))
    + R(18, 136, 40, 44, 4, '#B9774A') + R(23, 148, 30, 12, 3, '#CF8D5C') + C(38, 154, 2.2, '#FFE3A8')
    + C(30, 117, 4.5, RED) + C(46, 117, 4.5, RED) + L('M31 134l-3 4M45 134l3 4', RED, 3) + C(38, 125, 12, RED) + C(38, 125, 9, '#FFFDF7') + L('M38 125L38 118.5', BLUE, 2) + L('M38 125L35 130.2', RED, 2.6)
    + bedBack(x, '#E4A76B', '#C4834A') + pillow(x, 100, 104)
    + k.torso(x, 102, 52, 50, k.shirt)
    + k.arm(`M${x - 17} 114Q${x - 46} 104 ${x - 50} 64`, x - 51, 52, { r: 8 }) + k.arm(`M${x + 17} 114Q${x + 46} 104 ${x + 50} 60`, x + 51, 48, { r: 8 })
    + pyj(k, x, 116) + k.head(x, 110, 84, -3, 'froh') + quilt(x, 138, '#7DBBE8', '#fff', '#fff')
    + star(x - 40, 166, 6, '#FFF3B8') + star(x, 164, 7, '#FFF3B8') + star(x + 44, 167, 6, '#FFF3B8')
    + L(`M${x + 66} 42l7 -5M${x + 59} 30l3 -8`, '#F98F5A', 3.2)); },

  zmorge: (av) => { const k = kid(av), x = 124; return scene(
    room('#FFF0C9', dots('#FFD98A', 0.7), '#E0AC72')
    + win(16, 20, 54, 60, 'morgen', '#fff', '#FFB84D') + P('M16 80H70L150 180H40Z', '#FFFCE0', op(0.55))
    + R(178, 34, 54, 6, 3, '#B9774A') + P('M186 34v-13h12v13z', BLUE) + R(185, 18, 14, 4, 2, '#fff') + P('M206 34q-3 -12 2 -15h10q5 3 2 15z', '#F98F7A') + L('M221 23q7 0 1 8', '#F98F7A', 2.6)
    + R(x - 36, 76, 72, 70, 14, '#C4834A') + R(x - 29, 83, 58, 60, 10, '#DDA066')
    + k.torso(x, 104, 58, 44) + k.head(x, 110, 90)
    + table(134, '#FFFFFF', '#F7C6A3') + P('M6 140H234V146L222 153L210 146L198 153L186 146L174 153L162 146L150 153L138 146L126 153L114 146L102 153L90 146L78 153L66 146L54 153L42 146L30 153L18 146L6 153Z', '#FF8A73')
    + k.arm(`M${x - 24} 116Q${x - 42} 128 ${x - 30} 134`, x - 24, 134, { r: 7.5 })
    + P(`M${x - 22} 133H${x + 24}Q${x + 22} 157 ${x + 1} 157T${x - 22} 133Z`, '#5AA9E6') + E(x + 1, 133, 23, 6, '#D9EEFB') + E(x + 1, 133.5, 19, 4.2, '#FFF9EC') + C(x - 7, 132, 3, RED) + C(x + 3, 134, 2.6, '#6B4BB0') + C(x + 10, 132, 3, RED) + C(x - 1, 131, 2.2, '#E2A54E') + C(x - 13, 133, 2, '#E2A54E')
    + k.arm(`M${x + 24} 116Q${x + 50} 126 ${x + 40} 108`, x + 38, 101, { r: 7.5 }) + L(`M${x + 44} 108L${x + 31} 90`, '#A9B4C6', 3.4) + E(x + 29, 86, 4.6, 6.6, '#C2CCDA', `transform="rotate(-35 ${x + 29} 86)"`) + C(x + 28, 85, 2.8, '#fff')
    + glass(200, 139, '#FFB84D') + L('M197 117l9 -12', RED, 2.6)
    + E(50, 137, 27, 5.5, '#E8F3FA') + P('M26 133q0 -14 12 -12q4 -8 12 -3q9 -6 13 3q11 -1 10 12q-24 5 -47 0z', '#E9A24A') + L('M38 121q7 5 4 13M50 118q7 6 3 16M62 121q6 5 3 12', '#C97F2C', 2.4) + L('M31 126q3 -2 5 -1M44 121q3 -1 5 0M56 121q3 -1 5 1', '#FFD58E', 2)); },

  schulweg: (av) => { const k = kid(av), x = 132; return scene(
    '<rect width="240" height="180" fill="#A9DDF2"/>' + P('M0 48Q120 30 240 48V180H0Z', '#CFECEC') + P('M0 76Q120 60 240 76V180H0Z', '#FFEFC2') + sun(36, 74, 15) + cloud(90, 26, 0.8) + cloud(202, 22, 0.62)
    + P('M0 104Q60 78 124 98T240 92V180H0Z', '#A5D788')
    + R(184, 58, 50, 50, 2, '#FFE0B0') + P('M178 62L209 36L240 62Z', '#E9705A') + R(190, 68, 10, 11, 1.5, '#8FD0F2') + R(218, 68, 10, 11, 1.5, '#8FD0F2') + R(203, 84, 13, 24, 6, '#A9693F') + C(209, 54, 5.5, '#fff') + L('M209 36V20', '#6D5A8C', 2.4) + P('M210 20h15v10h-15z', RED) + P('M216 22.5h3v2h2v2h-2v2h-3v-2h-2v-2h2z', '#fff')
    + tree(22, 122, 0.8) + fir(66, 110, 0.6)
    + P('M0 122Q120 106 240 118V180H0Z', '#8CC96F') + P('M198 108Q214 108 222 108Q226 130 176 180H64Q160 150 198 108Z', '#F3E3C3') + L('M206 114Q196 144 128 176', '#fff', 4, 'stroke-dasharray="7 9"')
    + P(`M${x - 32} 171Q${x + 30} 158 ${x + 96} 170Q${x + 40} 180 ${x - 32} 174Z`, INK, op(0.13))
    + k.tail(x + 24, 132) + R(x - 36, 88, 72, 48, 13, '#C93A4B') + R(x - 36, 88, 72, 48, 13, 'none', 'stroke="#A82B3D" stroke-width="2"') + C(x - 30, 124, 3.4, '#FFE27A') + C(x + 30, 124, 3.4, '#FFE27A')
    + k.leg(`M${x - 10} 140L${x - 18} 160`, x - 20, 167, -1, BLUE) + k.leg(`M${x + 10} 140L${x + 15} 158`, x + 18, 166, 1, BLUE)
    + k.arm(`M${x - 22} 108Q${x - 40} 116 ${x - 42} 126`, x - 43, 133) + k.torso(x, 96, 52, 50)
    + P(`M${x - 25} 98H${x + 25}L${x} 136Z`, '#FF7A1A', 'stroke="#FFF59B" stroke-width="5" stroke-linejoin="round"') + L(`M${x - 14} 109H${x + 14}`, '#fff', 4)
    + k.arm(`M${x + 22} 108Q${x + 44} 106 ${x + 48} 86`, x + 49, 77)
    + k.head(x, 104, 84) + grass(30, 160, '#5FA850') + grass(222, 158, '#5FA850') + flower(52, 150, '#FF8FA8') + flower(22, 146, '#fff')); },

  schule: (av) => { const k = kid(av), x = 80; return scene(
    room('#E4F1E6', '', '#D7A56C') + R(0, 0, 240, 12, 0, '#F7FBF4')
    + P('M170 64L240 20V150H200Z', '#FFF8CC', op(0.5)) + R(68, 18, 120, 72, 5, '#B9774A') + R(74, 24, 108, 60, 2, '#2F7A62') + P('M74 84L150 24H182V40L128 84Z', '#fff', op(0.06)) + R(92, 87, 72, 5, 2, '#D79B68') + R(140, 84, 12, 4, 1.5, '#fff')
    + C(148, 38, 5, '#FF7B7F') + C(160, 38, 5, '#FF7B7F') + C(172, 38, 5, '#FF7B7F') + C(154, 51, 5, '#7FB2FF') + C(166, 51, 5, '#7FB2FF') + L('M146 64h29M150 74h20', '#E5F3EC', 2.6)
    + win(206, 26, 48, 56, 'morgen', '#fff')
    + R(10, 24, 42, 30, 3, '#fff') + P('M14 50l10 -16l7 9l5 -6l10 13z', '#7CCB7A') + C(42, 32, 4, '#FFCB3D') + R(14, 64, 34, 24, 3, '#fff') + P('M31 82q-12 -8 -7 -12q4 -3 7 2q3 -5 7 -2q5 4 -7 12z', '#FF8FA8')
    + R(x - 30, 92, 60, 54, 10, '#8FA8C9')
    + k.torso(x, 106, 56, 44) + k.head(x, 114, 88)
    + k.arm(`M${x + 20} 118Q${x + 50} 112 ${x + 50} 74`, x + 50, 60, { r: 8 })
    + P('M4 138Q5 132 12 132H212Q220 132 221 138V144H4Z', '#F0BD7E') + R(4, 144, 217, 7, 2, '#CF955A') + R(16, 151, 9, 30, 0, '#7D8CA8') + R(200, 151, 9, 30, 0, '#7D8CA8') + R(44, 151, 136, 15, 4, '#DDA769')
    + P('M50 138l10 -11h28l4 11z', '#fff', 'stroke="#D8DEE9" stroke-width="1.5"') + P('M92 138l-4 -11h28l10 11z', '#fff', 'stroke="#D8DEE9" stroke-width="1.5"') + L('M62 131h20M60 134.5h24', BLUE, 1.6, op(0.6))
    + k.arm(`M${x - 22} 118Q${x - 42} 130 ${x - 20} 134`, x - 14, 133) + L(`M${x - 10} 137L${x + 2} 117`, '#FFC531', 4) + L(`M${x - 10} 137l1 -2`, INK, 3)
    + R(168, 116, 16, 20, 3, BLUE) + L('M172 116V103M177 116V99M181 116l3 -12', '#FFC531', 3.4) + L('M177 101V99', RED, 3.6) + L('M172 105v-2', '#22A866', 3.6)
    + C(150, 129, 7, RED) + L('M150 122q1 -4 4 -5', '#7A5238', 2)); },

  znueni: (av) => { const k = kid(av), x = 116; return scene(
    '<rect width="240" height="180" fill="#8FD6F5"/>' + P('M0 60Q120 46 240 60V180H0Z', '#B9E6F7') + sun(40, 42, 15) + cloud(112, 20, 0.7) + cloud(206, 34, 0.8)
    + R(150, 56, 90, 62, 2, '#FFE3B5') + P('M142 58L160 38H240V58Z', '#E9705A') + rep(4, (i) => R(160 + (i % 2) * 34, 66 + Math.floor(i / 2) * 24, 20, 15, 2, '#7CC4EC') + L(`M${170 + (i % 2) * 34} ${66 + Math.floor(i / 2) * 24}v15`, '#fff', 2))
    + tree(22, 122, 1)
    + P('M0 116H240V180H0Z', '#D9CDBE') + P('M0 116H240V122H0Z', '#C6B8A6') + L('M150 136h24v14h24v14h24M174 136v14h24M198 150v14', '#fff', 3, op(0.9))
    + L('M52 118L66 62L80 118M62 78h46M108 62v56M94 78v24M100 78v24', '#FF8A3D', 5) + R(89, 101, 16, 5, 2, BLUE)
    + shadow(x, 170, 40) + k.tail(x - 24, 138, -1) + k.leg(`M${x - 11} 144V160`, x - 13, 166, -1, '#22A866') + k.leg(`M${x + 11} 144V160`, x + 13, 166, 1, '#22A866')
    + k.torso(x, 100, 54, 50) + P(`M${x - 27} 128H${x + 27}V137H${x - 27}Z`, k.shirtL)
    + k.head(x, 108, 88)
    + k.arm(`M${x - 22} 112Q${x - 40} 126 ${x - 30} 138`, x - 26, 142) + R(x - 46, 138, 32, 20, 5, '#FFC531') + R(x - 46, 144, 32, 3, 0, '#E8A200') + C(x - 30, 151, 3, '#fff')
    + k.arm(`M${x + 22} 112Q${x + 46} 124 ${x + 44} 112`, x + 43, 110)
    + P(`M${x + 45} 76c-8 -7 -22 -3 -21 12c1 13 10 22 16 21c4 -1 6 -1 10 0c7 1 16 -8 16 -21c0 -15 -13 -19 -21 -12z`, RED) + P(`M${x + 45} 76q0 -8 5 -12`, 'none', 'stroke="#7A5238" stroke-width="3.4" stroke-linecap="round"') + P(`M${x + 48} 70q8 -10 17 -5q-6 10 -17 5z`, '#4FB05F') + E(x + 32, 86, 3.4, 6, '#fff', `opacity=".5" transform="rotate(18 ${x + 32} 86)"`) + k.hand(x + 29, 103, 6) + k.hand(x + 60, 104, 6)); },

  zmittag: (av) => { const k = kid(av), x = 130; return scene(
    room('#D9F0F7', dots('#fff', 0.8), '#E0AC72') + win(18, 16, 62, 70, 'mittag', '#fff', '#FFD34D')
    + P('M18 86H80L96 134H8Z', '#fff', op(0.45))
    + R(186, 24, 42, 48, 4, '#FFF8EC', 'stroke="#C4834A" stroke-width="4"') + P('M196 56q11 12 22 0zM194 54h26', '#FF8A5C', 'stroke="#FF8A5C" stroke-width="3" stroke-linecap="round"') + C(207, 44, 6, '#7CCB7A')
    + R(x - 36, 76, 72, 70, 14, '#4E9CC9') + R(x - 29, 83, 58, 60, 10, '#70B7DE')
    + k.torso(x, 104, 58, 46) + k.head(x, 110, 90)
    + table(136, '#F3C488', '#DDA769')
    + E(x, 142, 42, 11, '#CDD9E6') + E(x, 140, 42, 11, '#fff') + E(x, 140, 31, 7.5, '#EAF1F7')
    + P(`M${x - 26} 138q2 -15 18 -15q5 -5 14 0q17 0 19 15q-25 8 -51 0z`, '#FFD76A') + L(`M${x - 20} 136q8 -11 18 -4t20 0M${x - 14} 129q10 -5 16 2t16 -2M${x - 22} 138q12 4 22 0t20 0`, '#EDB13B', 2) + P(`M${x - 13} 127q13 -11 27 0q-2 8 -8 5q-4 6 -9 1q-7 3 -10 -6z`, '#E2472F') + C(x - 4, 124, 4.2, '#A8552F') + C(x + 6, 125, 4, '#A8552F') + P(`M${x} 120q3 -8 9 -5q-2 6 -9 5z`, '#3DA95A')
    + k.arm(`M${x - 24} 116Q${x - 56} 122 ${x - 50} 108`, x - 50, 104, { r: 7.5 }) + L(`M${x - 50} 112V86M${x - 56} 74v7q0 6 6 6t6 -6v-7M${x - 50} 74v10`, '#8F9DB5', 3)
    + k.arm(`M${x + 24} 116Q${x + 56} 122 ${x + 50} 108`, x + 50, 104, { r: 7.5 }) + L(`M${x + 50} 112V96`, '#8F9DB5', 3.4) + P(`M${x + 48} 97V76q0 -6 7 -4v25z`, '#B9C5D6')
    + glass(212, 144, '#9ED9F5') + P('M26 142q-3 -17 14 -16t14 16q-14 6 -28 0z', '#fff') + P('M28 130q5 -14 12 -5q6 -9 12 5q-12 6 -24 0z', '#6CC25F') + C(34, 131, 3.2, RED) + C(45, 131, 3.2, '#FF8A3D')); },

  spielen: (av) => { const k = kid(av), x = 100; return scene(
    '<rect width="240" height="180" fill="#86CFEF"/>' + P('M0 46Q120 30 240 46V180H0Z', '#B5E1EC') + P('M0 76Q120 62 240 76V180H0Z', '#FFEBB0') + sun(200, 50, 17, '#FFBF2E', '#FFE08A') + cloud(46, 26, 0.9, '#FFF8EA') + cloud(140, 20, 0.6, '#FFF8EA')
    + P('M0 104Q70 74 140 98T240 90V180H0Z', '#A9D67A') + fir(18, 108, 0.7) + fir(40, 112, 0.52) + tree(226, 118, 0.7)
    + P('M0 118Q120 104 240 116V180H0Z', '#84C55F') + P('M0 140Q120 126 240 138V156Q120 144 0 158Z', '#93D06D')
    + L('M152 126V74H232V122', '#fff', 5) + L('M160 78v46M171 78v46M182 78v45M193 78v45M204 78v44M215 78v44M226 78v44M154 86h76M154 97h76M154 108h76M154 119h76', '#fff', 1.1, op(0.75))
    + P(`M${x - 2} 166Q${x - 50} 158 ${x - 92} 168Q${x - 50} 178 ${x - 2} 174Z`, INK, op(0.14)) + shadow(166, 168, 17, 4)
    + k.tail(x - 22, 134, -1) + k.leg(`M${x - 10} 142L${x - 16} 160`, x - 17, 167, 1, INK, '#fff') + k.leg(`M${x + 10} 142Q${x + 24} 144 ${x + 34} 152`, x + 39, 155, 1, INK, '#fff')
    + k.arm(`M${x - 22} 108Q${x - 44} 104 ${x - 50} 88`, x - 51, 80) + k.arm(`M${x + 22} 108Q${x + 42} 114 ${x + 52} 104`, x + 58, 99)
    + k.torso(x, 98, 54, 50, RED) + P(`M${x - 4} 114h8v8h8v8h-8v8h-8v-8h-8v-8h8z`, '#fff')
    + k.head(x, 106, 86, -5)
    + C(166, 152, 16, '#fff', `stroke="${INK}" stroke-width="2"`) + P('M166 144l7.5 5.5l-3 9h-9l-3 -9z', INK) + P('M166 136.2l5 2.4l-5 3.6l-5 -3.6zM181 148l-4 -3l1 -6q4 4 3 9zM151 148l4 -3l-1 -6q-4 4 -3 9zM175 165l0 -5l5 -2q-1 5 -5 7zM157 165l0 -5l-5 -2q1 5 5 7z', INK) + L('M166 144v-3M173.5 149.5l4 -4M158.5 149.5l-4 -4M170.5 158.5l4 3M161.5 158.5l-4 3', INK, 1.6)
    + L('M186 142l8 -4M188 152h9M185 162l8 3', '#fff', 3) + flower(30, 148, '#fff') + flower(214, 158, '#FF8FA8') + grass(62, 152, '#5FA243') + grass(224, 142, '#5FA243')); },

  zvieri: (av) => { const k = kid(av), x = 112; return scene(
    '<rect width="240" height="180" fill="#9CD6EA"/>' + P('M0 40Q120 26 240 40V180H0Z', '#C6E7E0') + P('M0 66Q120 50 240 66V180H0Z', '#FFE9A6') + P('M0 88Q120 76 240 88V180H0Z', '#FFDA8C') + sun(206, 66, 16, '#FFB52B', '#FFE08A')
    + P('M0 104Q70 82 140 98T240 94V180H0Z', '#B2D574')
    + L('M0 100H150M6 90v26M22 90v26M38 90v26M54 90v26M70 90v26M86 90v26M102 90v26M118 90v26M134 90v26', '#FFF6E2', 5) + tree(30, 132, 1.25, '#5CAE5E', '#84C96C') + C(14, 72, 4.5, RED) + C(40, 62, 4.5, RED) + C(30, 86, 4.5, RED) + C(50, 82, 4, RED)
    + P('M0 118Q120 106 240 116V180H0Z', '#8CC862')
    + P('M34 146H198L226 178H8Z', '#fff') + P('M34 146H52L34 178H8ZM72 146H92L86 178H60ZM112 146H132L138 178H112ZM152 146H172L190 178H164ZM192 146H198L226 178H214Z', '#FF8A8A', op(0.75)) + P('M24 157H208L216 167H16Z', '#FF8A8A', op(0.45))
    + k.tail(x + 24, 140) + L(`M${x - 14} 148Q${x - 44} 142 ${x - 40} 160M${x + 14} 148Q${x + 44} 142 ${x + 40} 160`, k.pants, 15) + E(x - 38, 163, 11, 7, '#22A866') + E(x + 38, 163, 11, 7, '#22A866')
    + k.torso(x, 102, 56, 54) + P(`M${x - 28} 130H${x + 28}V139H${x - 28}Z`, k.shirtL)
    + k.head(x, 112, 92)
    + k.arm(`M${x - 24} 116Q${x - 46} 130 ${x - 42} 116`, x - 40, 114, { r: 7.5 }) + P(`M${x - 62} 92q0 -13 11 -12q6 -4 12 0q11 -1 10 12l-3 18q-13 4 -27 0z`, '#B9743A') + P(`M${x - 58} 93q0 -9 8 -9q5 -3 9 0q8 0 7 9l-2 14q-10 3 -20 0z`, '#F6D59B') + C(x - 50, 92, 1.5, '#DDB36B') + C(x - 42, 99, 1.5, '#DDB36B') + C(x - 48, 103, 1.3, '#DDB36B') + k.hand(x - 36, 111, 6)
    + k.arm(`M${x + 24} 116Q${x + 46} 130 ${x + 44} 116`, x + 42, 114, { r: 7.5 }) + G(`rotate(12 ${x + 48} 94)`, R(x + 36, 76, 26, 36, 3, '#6B3E26') + L(`M${x + 49} 78v32M${x + 38} 88h22M${x + 38} 99h22`, '#8F5A3A', 2.2) + R(x + 35, 100, 28, 16, 2, '#F2F4F8') + R(x + 35, 104, 28, 10, 1, RED)) + k.hand(x + 42, 114, 6)
    + E(186, 152, 20, 5, '#DDE9F2') + E(186, 150, 20, 5, '#fff') + P('M176 149l3 -9h9l-1 9zM188 149l3 -9h7l2 9z', '#7A4A2E') + L('M179 144h7M191 144h7', '#9C6845', 1.6) + flower(222, 136, '#fff') + flower(210, 128, '#FF8FA8') + grass(14, 142, '#5FA243')); },

  znacht: (av) => { const k = kid(av), x = 130; return scene(
    room('#F0B999', dots('#F7CDB0', 0.9), '#A8683F') + win(18, 22, 62, 68, 'abend', '#FFF3E2', '#B5557E')
    + P('M18 90H80L112 136H24Z', '#FF8A55', op(0.3))
    + P(`M${x + 54} 20L${x - 20} 136H${x + 128}Z`, '#FFF0B0', op(0.5)) + L(`M${x + 54} 0V12`, INK, 3) + P(`M${x + 30} 30Q${x + 32} 10 ${x + 54} 10T${x + 78} 30Z`, '#2BA59B') + E(x + 54, 30, 24, 4, '#FFE88F')
    + R(x - 36, 76, 72, 70, 14, '#8A4F35') + R(x - 29, 83, 58, 60, 10, '#A8683F')
    + k.torso(x, 104, 58, 46) + k.head(x, 110, 90)
    + table(136, '#C98650', '#A8683F')
    + k.arm(`M${x - 24} 116Q${x - 44} 128 ${x - 34} 136`, x - 29, 137, { r: 7.5 })
    + E(x, 156, 34, 6, '#F5E4D5') + P(`M${x - 28} 137H${x + 28}Q${x + 26} 158 ${x} 158T${x - 28} 137Z`, '#fff') + L(`M${x - 24} 146Q${x} 153 ${x + 24} 146`, RED, 2.6) + E(x, 137, 28, 6.5, '#F1E6DC') + E(x, 137.5, 24, 5, '#FF9A3D') + C(x - 9, 137, 2.6, '#4FB05F') + C(x + 2, 139, 2.4, '#FFD76A') + C(x + 10, 136.5, 2.6, '#4FB05F') + steam(x - 7, 131)
    + k.arm(`M${x + 24} 116Q${x + 54} 124 ${x + 46} 108`, x + 44, 102, { r: 7.5 }) + L(`M${x + 50} 110L${x + 36} 90`, '#8F9DB5', 3.4) + E(x + 34, 87, 5, 6.8, '#B9C5D6', `transform="rotate(-35 ${x + 34} 87)"`) + E(x + 34, 86, 3, 4, '#FF9A3D', `transform="rotate(-35 ${x + 34} 86)"`)
    + E(50, 144, 32, 7, '#E3B47F') + P('M26 142L62 124L72 134V143Q50 149 26 142Z', '#FFD34D') + P('M26 142L62 124L72 134Z', '#FFE487') + C(56, 140, 3, '#E8AE22') + C(42, 142, 2, '#E8AE22') + C(65, 140, 2, '#E8AE22') + glass(216, 146, '#F9B04A')); },

  zaehne: (av) => { const k = kid(av), x = 102; return scene(
    '<rect width="240" height="180" fill="#8FA9D6"/>' + tiles('#A9BFE4') + R(0, 118, 240, 62, 0, '#7690C4') + R(0, 115, 240, 5, 0, '#E9EFFB')
    + C(x, 62, 61, '#FFE9B3', op(0.35)) + C(x, 62, 54, '#F3DFA8') + C(x, 62, 48, '#CFE3F5') + P(`M${x - 40} 88L${x + 14} 16l14 4L${x - 32} 96zM${x + 20} 102L${x + 46} 70l1 10L${x + 32} 99z`, '#fff', op(0.5)) + rep(5, (i) => C(...pol(x, 62, 54, -60 + i * 30), 4, '#FFF7C9'))
    + win(182, 12, 44, 42, 'daemmer', '#F4F7FF')
    + R(184, 104, 42, 5, 2, '#E9EFFB') + '<g transform="translate(0 8)">' + R(190, 80, 13, 16, 3, '#FFB84D') + L('M194 80l-3 -12M199 80l3 -14', '#fff', 3) + L('M191 70l-1 -4', RED, 4) + L('M202 68l0.6 -4', '#22A866', 4) + P('M211 96q-3 -14 0 -18h8q3 4 0 18z', '#F98FB0') + R(212, 74, 6, 5, 1, '#fff') + '</g>'
    + k.torso(x, 108, 60, 60) + pyj(k, x, 124)
    + k.head(x, 116, 94)
    + k.arm(`M${x + 25} 124Q${x + 56} 134 ${x + 50} 112`, x + 46, 107, { r: 8 }) + L(`M${x + 54} 110L${x + 6} 104`, '#22A866', 5.5) + R(x - 9, 96, 17, 7.5, 2.5, '#fff', `stroke="#B8C9E4" stroke-width="1.2" transform="rotate(6 ${x} 100)"`)
    + C(x - 10, 106, 5, '#fff') + C(x - 2, 109, 6, '#fff') + C(x + 7, 109, 4.6, '#fff') + C(x - 14, 112, 3, '#fff') + C(x - 22, 98, 2.4, '#fff') + C(x - 30, 88, 3.4, '#fff', op(0.85)) + k.hand(x + 42, 108, 7.5)
    + P('M22 148Q22 140 32 140H174Q184 140 184 148Q182 180 150 182H56Q24 180 22 148Z', '#fff') + E(103, 148, 68, 6, '#DCE6F5') + P('M34 158Q40 176 62 180', 'none', 'stroke="#DCE6F5" stroke-width="3" stroke-linecap="round"')
    + k.arm(`M${x - 25} 124Q${x - 52} 130 ${x - 46} 142`, x - 44, 145, { r: 7.5 })
    + L('M172 144V130Q172 121 163 121Q155 121 155 129', '#DCE4F0', 7) + C(172, 126, 4.5, BLUE)); },

  geschichte: (av) => { const k = kid(av), x = 104; return scene(
    room('#6A5A9E', stripes('#7666AC', 0.7), '#4D3F74') + win(178, 18, 48, 56, 'daemmer', '#CFC3EA', '#4F4488')
    + C(34, 70, 104, '#FFD98A', op(0.16)) + C(34, 70, 72, '#FFE29A', op(0.2)) + C(34, 70, 44, '#FFE9AE', op(0.3))
    + bedBack(x, '#C98A55', '#A3683B') + pillow(x, 92, 110)
    + k.torso(x, 102, 56, 54) + pyj(k, x, 118) + k.head(x, 108, 88)
    + R(8, 124, 32, 56, 4, '#8A5A3B') + R(12, 132, 24, 12, 3, '#A3704B') + C(24, 138, 2, '#FFE3A8') + R(21, 84, 6, 34, 2, '#E8C27A') + E(24, 121, 12, 4, '#E8C27A') + P('M8 86L15 54H33L40 86Z', '#FFE08A') + P('M8 86L9 80H39L40 86Z', '#FFC24D')
    + quilt(x, 140, '#E8748C', '#FFC9D5', '#FFF0E0')
    + k.arm(`M${x - 24} 118Q${x - 48} 130 ${x - 40} 142`, x - 38, 146, { r: 8 }) + k.arm(`M${x + 24} 118Q${x + 48} 130 ${x + 40} 142`, x + 38, 146, { r: 8 })
    + P(`M${x} 128Q${x - 20} 116 ${x - 42} 122V162Q${x - 20} 157 ${x} 168Q${x + 20} 157 ${x + 42} 162V122Q${x + 20} 116 ${x} 128Z`, '#2F9E9A') + P(`M${x} 125Q${x - 18} 113 ${x - 38} 118V157Q${x - 18} 152 ${x} 163Z`, '#3DB5B0') + P(`M${x} 125Q${x + 18} 113 ${x + 38} 118V157Q${x + 18} 152 ${x} 163Z`, '#35A8A3') + L(`M${x} 126V163`, '#237F7B', 2.6)
    + star(x - 19, 136, 9, '#FFE08A') + moon(x + 19, 137, 8, '#FFF0B8') + k.hand(x - 40, 146, 6.5) + k.hand(x + 40, 146, 6.5)
    + C(194, 138, 7, '#B8784A') + C(216, 138, 7, '#B8784A') + C(194, 138, 3.6, '#E8B98C') + C(216, 138, 3.6, '#E8B98C') + E(205, 172, 18, 16, '#B8784A') + C(205, 148, 15, '#C98A58') + E(205, 153, 7.5, 5.5, '#F2D3AE') + C(199.5, 145, 2, INK) + C(210.5, 145, 2, INK) + E(205, 151, 2.4, 1.8, INK) + P('M205 163l-9 -4v9zM205 163l9 -4v9z', RED)); },

  schlafen: (av) => { const k = kid(av); return scene(
    room('#39407F', dots('#4B539A', 0.8), '#2A2F63', 156) + win(150, 14, 66, 62, 'nacht', '#8D93CF', '#5A4E9C')
    + P('M150 76H216L170 156H40Z', '#BFD0FF', op(0.13))
    + R(6, 62, 15, 106, 7, '#9A6440') + C(13.5, 62, 9, '#B57B52') + R(221, 96, 14, 72, 7, '#9A6440') + C(228, 96, 8.5, '#B57B52') + R(12, 140, 216, 20, 4, '#B57B52') + R(16, 126, 208, 18, 7, '#E9E6FA')
    + P('M18 128Q12 98 34 96Q66 88 98 98Q112 102 106 128Q62 138 18 128Z', '#fff') + L('M26 120q8 5 18 5', '#CFCBEA', 2.4)
    + k.head(64, 122, 88, -9, 'zu')
    + P('M90 146Q84 112 106 108Q132 92 164 102Q200 104 218 124Q226 132 224 146Z', '#6C86E8') + P('M76 148Q66 128 84 116Q98 106 114 108Q98 122 108 148Z', '#DCE4FF')
    + star(134, 124, 7, '#FFE9A0') + star(168, 118, 6, '#FFE9A0') + star(152, 138, 5, '#FFE9A0') + star(194, 132, 7, '#FFE9A0') + L('M124 108Q118 126 122 144', '#5670D2', 2, 'stroke-dasharray="3 5"')
    + k.hand(88, 128, 7.5)
    + L('M104 74h10l-10 12h10', '#FFE9A0', 3.6) + L('M120 50h12l-12 14h12', '#FFE9A0', 4) + L('M100 30h7l-7 8h7', '#FFE9A0', 3, op(0.7))
    + E(190, 170, 22, 4, INK, op(0.25)) + P('M172 170q0 -9 9 -9q9 1 10 9zM196 170q0 -9 9 -9q9 1 10 9z', '#F98FB0') + star(36, 26, 5, '#AEB6F0') + star(70, 18, 4, '#AEB6F0')); },

  niesen: (av) => { const k = kid(av), x = 132; return scene(
    '<rect width="240" height="180" fill="#BCE6D8"/>' + P('M0 120Q120 96 240 122V180H0Z', '#A3D9C6') + star(28, 30, 7, '#fff') + star(214, 34, 8, '#fff') + star(222, 110, 6, '#fff')
    + P('M66 66L40 46L50 76L14 74L44 94L8 110L46 112L26 138L58 124L62 150L78 120L100 130L104 84Z', '#fff') + P('M66 78L50 66L57 84L34 84L54 96L30 107L56 108L44 124L64 115L68 132L80 110L96 116L98 88Z', '#FFD34D')
    + k.torso(x + 8, 126, 90, 62) + L(`M${x - 20} 132Q${x + 8} 148 ${x + 38} 130`, '#F5884A', 15) + P(`M${x + 20} 138l22 -2l8 34l-20 4z`, '#F5884A') + L(`M${x + 30} 142l5 26M${x - 6} 133l-1 12M${x + 14} 135l2 11`, '#FFC08F', 3) 
    + k.head(x, 136, 118, -10, 'fest')
    + C(38, 78, 4, '#5EB4EE') + C(28, 98, 5, '#5EB4EE') + C(40, 118, 3.6, '#5EB4EE') + C(56, 92, 3.4, '#8ECBF5') + C(52, 136, 3.4, '#8ECBF5') + C(18, 122, 3, '#8ECBF5') + C(20, 84, 2.6, '#8ECBF5')
    + k.arm(`M${x - 22} 168Q${x - 52} 160 ${x - 40} 138`, x - 33, 132, { w: 18, r: 10 }) + P(`M${x - 46} 112l10 -6l10 5l9 -5l10 7l5 13l-9 9l-12 -4l-12 6l-11 -9z`, '#fff', 'stroke="#C9DCE6" stroke-width="2" stroke-linejoin="round"') + L(`M${x - 34} 114l4 10M${x - 20} 112l-2 11`, '#C9DCE6', 2) + k.hand(x - 30, 133, 9)); },

  haende: (av) => { const k = kid(av), x = 112; return scene(
    '<rect width="240" height="180" fill="#D8F2F0"/>' + tiles('#fff') + R(0, 112, 240, 68, 0, '#9EDAD6') + R(0, 109, 240, 5, 0, '#fff')
    + R(x - 54, 6, 108, 100, 16, '#fff') + R(x - 48, 12, 96, 88, 11, '#BFE3F2') + P(`M${x - 40} 76L${x + 8} 12h14L${x - 40} 92z`, '#fff', op(0.5))
    + R(14, 30, 26, 5, 2, '#F0A35A') + P('M17 35H37V82Q27 88 17 82Z', '#FFD34D') + L('M17 70H37M17 76H37', '#fff', 2.6)
    + k.torso(x, 100, 60, 56) + k.head(x, 106, 90)
    + P('M14 152Q14 142 26 142H198Q210 142 210 152Q208 182 176 184H50Q16 182 14 152Z', '#fff') + E(112, 150, 84, 7, '#CFE8EE') + E(112, 151, 74, 5, '#8FD3F2')
    + L('M196 146V112Q196 98 180 98H150Q142 98 142 108', '#A9B6CA', 11) + L('M196 140V112Q196 98 180 98H152', '#D5DDEA', 3) + R(184, 86, 24, 7, 3, '#A9B6CA') + C(196, 89.5, 4, BLUE)
    + P('M137 112H148L150 150H135Z', '#5EB4EE') + L('M141 116V146', '#C9EAFB', 2.6)
    + k.arm(`M${x - 24} 112Q${x - 36} 140 ${x + 2} 134`, x + 15, 131, { r: 10, w: 15 }) + k.arm(`M${x + 24} 110Q${x + 72} 112 ${x + 58} 128`, x + 45, 131, { r: 10, w: 15 })
    + P('M138 124H147L149 150H136Z', '#5EB4EE', op(0.8)) + C(x + 16, 141, 6, '#fff') + C(x + 26, 144, 7, '#fff') + C(x + 37, 144, 6.5, '#fff') + C(x + 47, 141, 6, '#fff') + C(x + 9, 125, 4.5, '#fff') + C(x + 51, 123, 4.5, '#fff') + C(x + 45, 120, 3, '#fff') + C(x + 28, 143, 2.4, '#CDEBFA') + C(x + 17, 140, 2, '#CDEBFA') + C(x + 46, 140, 2, '#CDEBFA')
    + `<g fill="#fff" fill-opacity=".5" stroke="#fff" stroke-width="1.8">${[[174, 72, 7], [188, 54, 5], [170, 46, 4], [204, 68, 4], [46, 122, 5], [60, 132, 4], [214, 34, 6]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}"/>`).join('')}</g>`
    + R(32, 132, 28, 11, 5, '#F98FB0') + R(36, 134, 14, 3, 1.5, '#fff', op(0.6)) + L('M126 160l-3 6M150 160l3 6M138 161v6', '#8FD3F2', 2.6)); },

  wandern: (av) => { const k = kid(av), x = 112; return scene(
    '<rect width="240" height="180" fill="#7CCBF0"/>' + P('M0 54Q120 40 240 54V180H0Z', '#A9DDF4')
    + L('M14 74Q120 -40 226 74', '#fff', 2.8, 'stroke-dasharray="1 7"') + sun(22, 62, 8, '#FFB35C', '#FFDDAE') + rays(112, 17, 11, 14.5, '#FFE46B', 2.4, 12) + C(112, 17, 8.5, '#FFD21F') + sun(218, 62, 8, '#F2643D', '#FFB38A')
    + P('M-10 130L34 74L62 102L92 60L122 104L150 84L176 40Q182 34 186 42L198 64L206 68L250 130Z', '#8DA3CC') + P('M176 40Q182 34 186 42L198 64L206 68L250 130H196L188 96L180 84Z', '#7189B8') + P('M92 60L122 104L134 130H98L100 92Z', '#7C93C1')
    + P('M176 40Q182 34 186 42L198 64L190 62L186 70L178 62L170 70L162 64ZM92 60L106 80L98 78L92 86L86 78L78 80ZM34 74L46 87L38 86L34 92L28 86L22 89Z', '#fff')
    + P('M0 120Q60 90 130 112T240 106V180H0Z', '#9DD376') + fir(168, 126, 0.66) + fir(184, 130, 0.5) + fir(12, 128, 0.7) + chalet(56, 120, 0.52)
    + P('M0 142Q110 116 240 136V180H0Z', '#7FC25F') + P('M240 140Q190 142 168 156T92 182H156Q190 164 240 156Z', '#EBD3A6') 
    + R(206, 88, 5, 62, 1, '#9A6A45') + P('M190 92H222L231 99L222 106H190Z', '#FFD21F', `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`) + L('M196 99h16', INK, 2.4) + P('M226 110H200L192 116L200 122H226Z', '#FFD21F', `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`) + L('M204 116h16', INK, 2.4)
    + shadow(x, 172, 36) + R(x - 37, 88, 74, 50, 15, '#2F8F6B') + R(x - 32, 78, 64, 14, 7, '#F2A33C') + k.tail(x - 24, 138, -1)
    + k.leg(`M${x - 11} 142L${x - 16} 160`, x - 17, 167, -1, '#8A5230') + k.leg(`M${x + 11} 142L${x + 18} 156`, x + 21, 163, 1, '#8A5230')
    + k.torso(x, 98, 54, 50) + L(`M${x - 17} 104V138M${x + 17} 104V138`, '#1F6B4F', 5.5) + L(`M${x - 17} 124H${x + 17}`, '#1F6B4F', 3.4)
    + k.arm(`M${x - 22} 110Q${x - 42} 118 ${x - 42} 102`, x - 41, 95) + k.head(x, 106, 86)
    + L(`M${x + 50} 78L${x + 44} 170`, '#8A5A3B', 4.5) + k.arm(`M${x + 22} 110Q${x + 42} 122 ${x + 46} 114`, x + 48, 110)
    + flower(36, 160, '#fff') + flower(54, 168, '#FF8FA8') + flower(22, 170, '#FFE27A') + grass(72, 166, '#55993F') + grass(180, 174, '#55993F')); },

  ferien: (av) => { const k = kid(av), x = 100; return scene(
    '<rect width="240" height="180" fill="#6CCBF0"/>'
    + rep(5, (i) => R(i * 48, 0, 48, 92, 0, i % 2 ? '#41539F' : '#7FD3F4')) + rep(5, (i) => (i % 2 ? moon(i * 48 + 23, 22, 10) + star(i * 48 + 9, 42, 3.5) + star(i * 48 + 38, 40, 3) : rays(i * 48 + 24, 24, 13, 17.5, '#FFE46B', 2.4, 10) + C(i * 48 + 24, 24, 10, '#FFD21F')))
    + P('M0 78Q12 72 24 78T48 78T72 78T96 78T120 78T144 78T168 78T192 78T216 78T240 78V130H0Z', '#2FA9D6') + P('M0 92Q20 86 40 92T80 92T120 92T160 92T200 92T240 92V130H0Z', '#4BC0E2') + L('M12 104q8 -4 16 0M176 102q8 -4 16 0M206 110q8 -4 16 0', '#fff', 2.4, op(0.8))
    + P('M22 84l2 -24l14 22zM20 84V58', '#fff', 'stroke="#fff" stroke-width="2"') + P('M6 86h32q-4 10 -12 10h-12q-6 -2 -8 -10z', RED)
    + P('M0 124Q60 112 120 122T240 116V180H0Z', '#fff', op(0.8)) + P('M0 128Q60 116 120 126T240 120V180H0Z', '#FFE2A0') + P('M0 158Q120 146 240 158V180H0Z', '#FBD487')
    + L('M196 64L184 160', '#fff', 5) + P('M138 82Q150 40 198 44Q240 52 238 100Q186 74 138 82Z', RED) + P('M164 79Q172 52 198 44Q202 62 190 82ZM198 44Q222 58 216 91Q228 96 238 100Q240 52 198 44Z', '#fff') + C(198, 43, 3.5, '#FFD21F')
    + shadow(184, 162, 24, 4, 0.12)
    + k.tail(x - 22, 146, -1) + shadow(x, 168, 48, 6) + L(`M${x - 12} 152Q${x - 34} 150 ${x - 40} 162M${x + 12} 152Q${x + 34} 150 ${x + 40} 162`, k.fur, 13) + E(x - 42, 162, 7, 9, k.fur, `stroke="${k.furD}" stroke-width="1.5"`) + E(x + 42, 162, 7, 9, k.fur, `stroke="${k.furD}" stroke-width="1.5"`)
    + k.torso(x, 108, 54, 52, k.shirt) + P(`M${x - 28} 142H${x + 28}V154Q${x + 27} 160 ${x + 20} 160H${x - 20}Q${x - 27} 160 ${x - 28} 154Z`, BLUE) + L(`M${x - 24} 122H${x + 24}M${x - 26} 133H${x + 26}`, '#fff', 3.4)
    + k.head(x, 116, 88, 4, 'froh')
    + k.arm(`M${x - 23} 122Q${x - 46} 118 ${x - 48} 102`, x - 49, 94) + k.arm(`M${x + 23} 122Q${x + 46} 130 ${x + 46} 142`, x + 47, 148)
    + P('M166 176V156h6v4h5v-4h6v4h5v-4h6v20z', '#E9B45F') + P('M194 176v-30h5v4h5v-4h5v4h5v-4h5v30z', '#DFA44B') + P('M204 176v-9q3 -5 6 0v9z', '#B27A30') + L('M206.5 146V132', '#8A5A3B', 2) + P('M207 132l12 4l-12 5z', RED) + P('M14 176l3 -18h20l3 18z', BLUE) + L('M17 158q10 -14 20 0', '#fff', 2.4) + C(58, 174, 3, '#FFF6E2') + C(66, 171, 2.2, '#F9B8A0')); },

  klatschen: (av) => { const k = kid(av), x = 120; return scene(
    '<rect width="240" height="180" fill="#FFD98A"/>' + rep(12, (i) => { const [a, b] = pol(x, 134, 220, i * 30), [c, d] = pol(x, 134, 220, i * 30 + 15); return P(`M${x} 134L${a} ${b}L${c} ${d}Z`, '#FFE6AE'); })
    + C(28, 34, 5, RED) + C(214, 30, 5, BLUE) + C(198, 76, 4, '#22A866') + C(40, 88, 4, '#8A5CF6') + R(56, 20, 9, 9, 2, BLUE, 'transform="rotate(24 60 24)"') + R(178, 42, 9, 9, 2, RED, 'transform="rotate(-20 182 46)"') + star(20, 118, 7, '#fff') + star(222, 116, 7, '#fff')
    + k.torso(x, 110, 82, 76) + k.head(x, 110, 108, 0, 'froh')
    + L(`M${x - 34} 128Q${x - 62} 166 ${x - 18} 156M${x + 34} 128Q${x + 62} 166 ${x + 18} 156`, k.shirtD, 19)
    + G(`rotate(14 ${x - 8} 146)`, P(`M${x - 17} 158Q${x - 21} 128 ${x - 10} 124Q${x + 1} 126 ${x - 1} 158Q${x - 8} 166 ${x - 17} 158Z`, k.fur, `stroke="${k.furD}" stroke-width="2"`)) + G(`rotate(-14 ${x + 8} 146)`, P(`M${x + 17} 158Q${x + 21} 128 ${x + 10} 124Q${x - 1} 126 ${x + 1} 158Q${x + 8} 166 ${x + 17} 158Z`, k.fur, `stroke="${k.furD}" stroke-width="2"`))
    + L(`M${x - 54} 112l-9 -12M${x - 63} 126l-15 -6M${x - 67} 142l-15 1M${x + 54} 112l9 -12M${x + 63} 126l15 -6M${x + 67} 142l15 1`, '#fff', 6.5) + L(`M${x - 54} 112l-9 -12M${x - 63} 126l-15 -6M${x - 67} 142l-15 1M${x + 54} 112l9 -12M${x + 63} 126l15 -6M${x + 67} 142l15 1`, '#FF7A3D', 4)); },

  ankleiden: (av) => { const k = kid(av), x = 104; return scene(
    room('#FFE9DC', dots('#FFD0B8', 0.8), '#DDA769') + win(12, 20, 40, 52, 'morgen', '#fff', '#F98F7A')
    + R(164, 10, 70, 146, 5, '#B9774A') + R(169, 15, 60, 92, 3, '#8A5230') + L('M170 26H228', '#D9C7B8', 3) + P('M176 34l8 -5l8 5l3 32h-22z', BLUE) + P('M194 34l7 -5l7 5l2 42h-18z', '#FFC531') + P('M210 34l7 -5l7 5l3 30h-20z', '#22A866') + L('M184 29v-3M201 29v-3M217 29v-3', '#D9C7B8', 2) + R(169, 111, 60, 18, 3, '#CF8D5C') + R(169, 133, 60, 18, 3, '#CF8D5C') + C(199, 120, 2.6, '#FFE3A8') + C(199, 142, 2.6, '#FFE3A8') + P('M178 111q2 -7 8 -4q5 -5 9 4z', '#FF8FA8')
    + E(x, 168, 66, 9, '#F7B7A0') + E(x, 168, 52, 6, '#FFD2BF')
    + k.tail(x + 20, 142) + L(`M${x - 11} 146V160M${x + 11} 146V160`, k.pants, 15) + E(x - 14, 166, 10, 5.5, k.fur, `stroke="${k.furD}" stroke-width="1.4"`) + E(x + 14, 166, 10, 5.5, k.fur, `stroke="${k.furD}" stroke-width="1.4"`)
    + R(x - 23, 122, 46, 26, 9, k.fur) + R(x - 25, 136, 50, 17, 7, k.pants)
    + k.head(x, 110, 88, 0, 'froh')
    // Pullover: Kragen verdeckt Kinn, linker Ärmel schon ausgefüllt, rechter noch leer
    + P(`M${x - 26} 94Q${x} 84 ${x + 26} 94Q${x + 38} 112 ${x + 36} 136Q${x} 144 ${x - 36} 136Q${x - 38} 112 ${x - 26} 94Z`, k.shirt)
    + k.arm(`M${x - 26} 106Q${x - 52} 96 ${x - 52} 62`, x - 52, 48, { w: 18, r: 8.5, c: k.shirtD }) + L(`M${x - 61} 58H${x - 43}`, k.shirtL, 6)
    + L(`M${x + 27} 106Q${x + 54} 102 ${x + 50} 74`, k.shirtD, 18) + P(`M${x + 41} 76Q${x + 38} 50 ${x + 52} 42Q${x + 66} 44 ${x + 59} 78Z`, k.shirtD) + P(`M${x + 43} 50Q${x + 50} 36 ${x + 62} 46Q${x + 58} 54 ${x + 43} 50Z`, k.shirtL)
    + L(`M${x - 23} 96Q${x} 106 ${x + 23} 96`, k.shirtL, 10) + L(`M${x - 33} 135Q${x} 143 ${x + 33} 135`, k.shirtL, 7) + P(`M${x - 31} 116l7 7l8 -7l8 7l8 -7l8 7l8 -7l8 7l7 -7v6l-7 7l-8 -7l-8 7l-8 -7l-8 7l-8 -7l-8 7l-7 -7z`, '#fff', op(0.85))); },
};

// ---------- Wahrzeichen der Stationen ----------
const wrap = (s) => `<svg viewBox="0 0 120 120" aria-hidden="true">${s}</svg>`;
const SEG = { a: [2, 0, 10, 3.6], b: [11, 2, 3.6, 11], c: [11, 15, 3.6, 11], d: [2, 24.4, 10, 3.6], e: [-0.6, 15, 3.6, 11], f: [-0.6, 2, 3.6, 11], g: [2, 12.2, 10, 3.6] };
const seg = (x, y, on, c) => on.split('').map((s) => { const [a, b, w, h] = SEG[s]; const v = h > w, q = 1.6; return P(v ? `M${r1(x + a)} ${r1(y + b + q)}l1.8 -1.6l1.8 1.6v${h - 2 * q}l-1.8 1.6l-1.8 -1.6z` : `M${r1(x + a)} ${r1(y + b + 1.8)}l1.6 -1.8h${w - 2 * q}l1.6 1.8l-1.6 1.8h${-(w - 2 * q)}z`, c); }).join('');
const face = (x, y, d = 9, s = 1, c = INK) => C(x - d, y, 3.4 * s, c) + C(x + d, y, 3.4 * s, c) + C(x - d + 1.2 * s, y - 1.3 * s, 1.2 * s, '#fff') + C(x + d + 1.2 * s, y - 1.3 * s, 1.2 * s, '#fff') + L(`M${x - 4 * s} ${y + 4 * s}q${4 * s} ${4.5 * s} ${8 * s} 0`, c, r1(2 * s));

export const UHR_ART = {
  tag: wrap(
    P('M60 4A56 56 0 0060 116Z', '#9ADCF7') + P('M60 4A56 56 0 0160 116Z', '#3B3F8C')
    + rep(7, (i) => { const a = 180 + i * 30; const [x1, y1] = pol(60, 60, 36, a - 7), [x2, y2] = pol(60, 60, 36, a + 7), [x3, y3] = pol(60, 60, 49, a); return i === 0 || i === 6 ? '' : P(`M${x1} ${y1}L${x3} ${y3}L${x2} ${y2}Z`, '#FFB52B', 'stroke="#FFB52B" stroke-width="3" stroke-linejoin="round"'); })
    + P('M60 27A33 33 0 0060 93Z', '#FFD21F') + P('M60 27A33 33 0 0160 93Z', '#FFF3CC') + C(77, 44, 4.5, '#EADBA6') + C(82, 72, 3.4, '#EADBA6') + C(70, 82, 2.6, '#EADBA6')
    + C(47, 56, 4.2, INK) + C(48.5, 54.4, 1.5, '#fff') + L('M68 57q5 4.5 10 0', INK, 2.8) + L('M49 70q11 10 22 0', INK, 2.8) + E(40, 67, 5, 3.4, '#FF8A5C', op(0.6)) + E(81, 65, 4.6, 3.2, '#F5A9B8', op(0.7))
    + star(98, 34, 7) + star(102, 74, 5) + star(82, 20, 4.5) + star(84, 102, 5) + cloud(26, 90, 0.55) + cloud(30, 30, 0.42)),
  stunde: wrap(
    shadow(60, 104, 46, 5, 0.12) + L('M95 58Q96 42 92 32M103 60Q110 48 108 36', '#F3B98C', 4.5) + C(91, 30, 5.4, '#fff', 'stroke="#F3B98C" stroke-width="2.4"') + C(109, 34, 5.4, '#fff', 'stroke="#F3B98C" stroke-width="2.4"') + C(92.5, 30.5, 2.7, INK) + C(110.5, 34.5, 2.7, INK)
    + P('M6 102Q12 88 34 88H78Q84 84 84 68Q86 54 99 55Q114 57 113 74Q112 102 84 104H12Q6 104 6 102Z', '#FFCFA6') + P('M6 102Q40 98 78 99Q100 98 112 82Q108 104 84 104H12Q6 104 6 102Z', '#F3B98C')
    + L('M98 76q6 5 11 0', '#9A5A3A', 2.6) + E(96, 72, 4.4, 3, '#FF8FA8', op(0.7))
    + C(48, 56, 40, '#C7353B') + C(47, 54, 38, RED) + L('M17 40Q24 24 40 19', '#FF9EA0', 4.5) + C(48, 56, 28, '#FFFDF7') + ticks(48, 56, 25.5) + hand(48, 56, 15, 90, 6.5, RED) + C(48, 56, 4, INK)),
  voll: wrap(
    shadow(60, 110, 34, 4, 0.14) + L('M36 98l-8 10M84 98l8 10', '#8A5A1E', 7) + P('M26 40A21 21 0 0154 18Z', '#F0A81E', 'stroke="#F0A81E" stroke-width="3" stroke-linejoin="round"') + P('M94 40A21 21 0 0066 18Z', '#FFC531', 'stroke="#FFC531" stroke-width="3" stroke-linejoin="round"') + L('M60 22V12M52 11H68', '#8A5A1E', 5)
    + dial(60, 65, 34, 3, 0, '#FFC531', 7) + `<path d="M26 51A37.5 37.5 0 0146 30" fill="none" stroke="#FFF0B8" stroke-width="3.5" stroke-linecap="round"/>` + L('M14 34Q8 28 10 20M106 34Q112 28 110 20M20 16q-2 -5 2 -9M100 16q2 -5 -2 -9', '#FF7A3D', 3.6)),
  halb: wrap(
    C(60, 60, 54, '#2F9E6E') + C(60, 60, 54, 'none', 'stroke="#257F58" stroke-width="2"') + C(60, 60, 45, '#FFFDF7') + P('M60 15A45 45 0 0160 105Z', '#9CC3FF') + L('M60 15V105', '#fff', 2.4, op(0.8)) + ticks(60, 60, 42) + hands(60, 60, 45, 3, 30)),
  viertel: wrap(
    E(60, 66, 56, 50, '#D3DEEA') + C(60, 60, 55, '#fff') + C(60, 60, 50, '#E4ECF4') + P('M14 62a46 46 0 0092 0v5a46 46 0 01-92 0z', '#C98A45') + C(60, 60, 46, '#F4C27A') + C(60, 60, 41, '#FFF3DC')
    + P('M60 60V19A41 41 0 01101 60Z', '#7FB0FF') + P('M60 60V19A41 41 0 01101 60Z', 'none', 'stroke="#fff" stroke-width="3" stroke-linejoin="round"')
    + rep(12, (i) => { const [a, b] = pol(60, 60, 42, i * 30); return C(a, b, i % 3 ? 4 : 6, '#fff') + (i % 3 ? '' : C(a, b - 1, 4.4, RED) + C(a - 1.3, b - 2.3, 1.2, '#fff')); })
    + hand(60, 60, 20, 277.5, 7, RED) + hand(60, 60, 31, 90, 5, BLUE) + C(60, 60, 5, INK)),
  minuten: wrap(
    C(60, 70, 43, '#CFE0FF') + C(60, 70, 43, 'none', `stroke="${BLUE}" stroke-width="8"`) + C(60, 70, 34, '#FFFDF7')
    + rep(12, (i) => L(`M${pol(60, 70, 32, i * 30).join(' ')}L${pol(60, 70, i % 3 ? 27 : 24.5, i * 30).join(' ')}`, INK, i % 3 ? 2.2 : 3.4)) + rep(60, (i) => C(...pol(60, 70, 43, i * 6), i % 5 ? 0.9 : 2.3, '#fff'))
    + hand(60, 70, 24, 0, 5.5, BLUE) + C(60, 70, 4.5, INK) + G('translate(61 20) scale(1.22)', '@MAUS@') + L('M18 20h12M12 29h11', BLUE, 3.2, op(0.6))),
  digital: wrap(
    shadow(60, 106, 42, 5, 0.13) + R(28, 92, 14, 12, 5, '#4B3F8F') + R(78, 92, 14, 12, 5, '#4B3F8F') + L('M42 24Q38 12 30 13M78 24Q82 12 90 13', '#7C6BD6', 5) + C(29, 13, 5, '#FFC531') + C(91, 13, 5, '#FFC531')
    + R(8, 22, 104, 76, 22, '#7C6BD6') + P('M14 40Q16 28 30 27H74', 'none', 'stroke="#B3A7F2" stroke-width="4" stroke-linecap="round"') + R(17, 33, 86, 40, 10, '#1F2747')
    + seg(22, 39, 'bc', '#FF7B7F') + seg(41, 39, 'afgcd', '#FF7B7F') + C(60.5, 48, 2.3, '#fff') + C(60.5, 58, 2.3, '#fff') + seg(65.5, 39, 'abgcd', '#7FB2FF') + seg(84.5, 39, 'abcdef', '#7FB2FF')
    + face(60, 82, 15, 1, '#fff').replace(/r="1.2" fill="#fff"/g, `r="1.4" fill="${INK}"`) + E(33, 86, 5, 3, '#FFA9C0', op(0.8)) + E(87, 86, 5, 3, '#FFA9C0', op(0.8))),
  dauer: wrap(
    C(90, 17, 9, '#fff') + C(76, 12, 7, '#fff') + C(62, 15, 5.5, '#fff') + C(99, 25, 6, '#fff') + `<g fill="none" stroke="#D5DCEB" stroke-width="1.8"><path d="M81 17a9 9 0 0016 6M70 15a7 7 0 009 3"/></g>`
    + L('M4 108H116', '#8A5A3B', 5) + L('M14 108v5M32 108v5M50 108v5M68 108v5M86 108v5M104 108v5', '#8A5A3B', 4)
    + P('M84 46l-4 -14h20l-4 14z', INK) + R(78, 28, 24, 6, 3, RED) + R(40, 46, 66, 38, 15, '#2FA36F') + L('M58 53H94', '#8FE0B8', 4) + R(8, 32, 42, 54, 5, RED) + R(4, 26, 50, 9, 4.5, '#B3323A') + R(6, 82, 104, 9, 3, INK) + P('M102 91h10l6 13H96z', '#FFC531') + C(108, 62, 5.5, '#FFE27A', 'stroke="#E8A200" stroke-width="2"')
    + C(76, 66, 21, '#FFC531') + C(76, 66, 17, '#FFFDF7') + ticks(76, 66, 15.8) + P('M76 66V50.5A15.5 15.5 0 0191.5 66Z', '#9CC3FF', op(0.8)) + hands(76, 66, 17, 9, 15)
    + R(16, 42, 26, 22, 4, '#BFE6F7') + C(29, 58, 8.5, '#C9C0CF') + C(22, 50, 5, '#C9C0CF') + C(36, 50, 5, '#C9C0CF') + C(22, 50, 2.8, '#FFC2D1') + C(36, 50, 2.8, '#FFC2D1') + C(26, 57, 1.5, INK) + C(32, 57, 1.5, INK) + C(29, 60.5, 1.5, '#FF7F9C') + R(14, 64, 30, 4, 2, '#B3323A')
    + [[22, 95, 12], [52, 97, 10], [78, 97, 10]].map(([x, y, r]) => C(x, y, r, '#4A4570') + C(x, y, r - 3.5, '#C9CEE6') + L(`M${x - r + 4} ${y}H${x + r - 4}M${x} ${y - r + 4}V${y + r - 4}`, '#4A4570', 2) + C(x, y, 2.6, RED)).join('') + L('M22 98L52 100L78 100', '#8F96B8', 3.4)),
  spieluhr: wrap(
    G('translate(92 32)', gear(23, 10, '#F2A33C', { hole: 0.3, ring: '#FFCB7A' })) + G('translate(27 88) rotate(12)', gear(25, 11, '#2BB3A8', { hole: 0.3, ring: '#86DDD5' })) + G('translate(95 92) rotate(8)', gear(17, 9, '#F77FA4', { hole: 0.34, ring: '#FFC0D2' }))
    + G('translate(56 54)', gear(50, 16, '#7C6BD6', { hole: 0.1 })) + dial(56, 54, 31, 10, 10, '#C9BDF7', 4) + face(56, 66, 7.5, 0.72)),
  memory: wrap(
    G('translate(-1 1) scale(.96) rotate(-13 42 62)', R(12, 20, 54, 76, 9, '#5A4E9C') + R(12, 17, 54, 76, 9, '#fff', 'stroke="#7C6BD6" stroke-width="4"') + dial(39, 48, 17, 3, 0, '#FFC531', 4) + R(24, 75, 30, 7, 3.5, '#E9E3FA') + C(32, 78.5, 2.5, RED) + C(39, 78.5, 2.5, RED) + C(46, 78.5, 2.5, RED))
    + G('translate(6 3) scale(.96) rotate(11 80 66)', R(54, 32, 54, 76, 9, '#B5487A') + R(54, 29, 54, 76, 9, '#fff', 'stroke="#F77FA4" stroke-width="4"') + R(61, 46, 40, 27, 7, '#1F2747') + C(81, 56, 1.7, '#fff') + C(81, 63, 1.7, '#fff') + G('translate(66 50.5) scale(.68)', seg(0, 0, 'abgcd', '#FF7B7F')) + G('translate(85 50.5) scale(.68)', seg(-2, 0, 'abcdef', '#7FB2FF') ) + R(66, 86, 30, 7, 3.5, '#FFE6EE') + C(74, 89.5, 2.5, RED) + C(81, 89.5, 2.5, RED) + C(88, 89.5, 2.5, RED))
    + star(100, 16, 9, '#FFC531') + star(16, 106, 7, '#FFC531')),
  sand: wrap(
    shadow(60, 111, 36, 4, 0.14) + P('M32 18H88V30Q88 48 67 60Q88 72 88 90V102H32V90Q32 72 53 60Q32 48 32 30Z', '#DDF1FA') + P('M37 34H83Q80 46 63 57H57Q40 46 37 34Z', '#FFC24D') + P('M37 34Q60 40 83 34L82 38Q60 44 38 38Z', '#FFD98A') + L('M60 56V90', '#FFC24D', 3.4) + P('M36 102V96Q48 92 60 78Q72 92 84 96V102Z', '#FFC24D') + P('M60 78Q72 92 84 96V102H70Q72 90 60 78Z', '#F0AC30')
    + L('M39 24Q38 40 50 51M39 96Q38 82 48 72', '#fff', 4, op(0.9)) + R(22, 8, 76, 13, 6.5, '#B9774A') + R(22, 99, 76, 13, 6.5, '#B9774A') + L('M30 12H78M30 103H78', '#E0A878', 3) + R(24, 20, 7, 80, 3, '#CF8D5C') + R(89, 20, 7, 80, 3, '#CF8D5C') + C(27.5, 60, 5, RED) + C(92.5, 60, 5, BLUE) + C(52, 92, 1.5, '#fff') + C(68, 97, 1.5, '#fff') + C(50, 42, 1.5, '#fff')),
};

// ---------- Zeigerspitzen-Tiere (um den Ursprung, Blick nach rechts) ----------
export const schneckeTip = `<g>${L('M13 -4Q13 -11 11 -14M17 -4Q20 -9 20 -12', '#F3B98C', 2.4) + C(10.8, -15, 2.9, '#fff', 'stroke="#F3B98C" stroke-width="1.2"') + C(20, -13.5, 2.9, '#fff', 'stroke="#F3B98C" stroke-width="1.2"') + C(11.7, -14.8, 1.6, INK) + C(20.9, -13.3, 1.6, INK)
  + P('M-22 16Q-19 9 -8 9H5Q9 7 9 0Q10 -7 16 -6.5Q23 -5 22.5 4Q21 17 8 17H-20Q-22 17 -22 16Z', '#FFD3AC') + P('M-22 16Q-4 14 6 14Q18 13 22.3 6Q20 17 8 17H-20Q-22 17 -22 16Z', '#F3B98C')
  + L('M15.5 3.5q2.5 2.5 5 0', '#9A5A3A', 1.6) + C(14, 1.8, 1.9, '#FF8FA8', op(0.75)) + C(-5, -2, 14.5, '#BF3037') + C(-5.3, -2.7, 13.6, RED) + L('M-5 -2.5q3.5 -1 3 2.5q-1.5 4.5 -6.5 3q-5 -3 -2.5 -8.5q4 -5.5 10.5 -2q5.5 5 2.5 11.5', '#FFC3C5', 2.5)}</g>`;
export const mausTip = `<g>${L('M-14 8C-22 10 -24 0 -19 -5', '#7FB0FF', 2.6) + L('M-8 13l-4 4M5 13l5 4', '#1F57C4', 4) + E(-3, 5, 14, 10.5, BLUE) + P('M-15 9Q-3 19 10 11Q4 16 -4 15.5Q-12 15 -15 9Z', '#1F57C4', op(0.5))
  + C(-1, -8, 7.5, '#1F57C4') + C(-0.8, -7.8, 4.7, '#FFB9CC') + P('M-1 1Q0 -8 9 -8.5Q16 -8 22 2Q22.5 5 19 6Q10 11 4 9Q-1 7 -1 1Z', '#5B94FF') + C(7.5, -11, 6.8, '#2F6DE6') + C(7.7, -10.8, 4.2, '#FFC9D8')
  + C(12, -1, 2.7, INK) + C(12.9, -2, 1, '#fff') + C(21.8, 2.5, 2.4, '#FF7F9C') + C(9, 4, 2.1, '#FF9DB8', op(0.8)) + L('M15 6.5q2 1 3.5 -0.5', '#1F57C4', 1.4) + L('M-5 14.5l-1 3M2 14.5l3 2.5', '#8FB8FF', 3.2)}</g>`;
UHR_ART.minuten = UHR_ART.minuten.replace('@MAUS@', mausTip);

// ---------- Maskottchen «Tick», der Kuckuck ----------
export const kuckuck = (mood = 'froh') => {
  const up = mood === 'jubelt', zz = mood === 'schlaeft', th = mood === 'denkt';
  const wing = (s) => { const x = 60 + s * 36; const d = `M${x - s * 2} 62Q${x + s * 17} 66 ${x + s * 15} 88Q${x + s * 12} 92 ${x + s * 8} 88Q${x + s * 5} 95 ${x} 90Q${x - s * 4} 93 ${x - s * 6} 86Q${x - s * 10} 70 ${x - s * 2} 62Z`;
    const a = up ? s * -128 : th && s > 0 ? 62 : 0;
    return G(a ? `rotate(${a} ${x - s * 2} 68)` : '', `<g class="kk-wing" style="transform-box:fill-box;transform-origin:${s < 0 ? 'right' : 'left'} top">${P(d, '#1C8F92') + L(`M${x + s * 3} 74q${s * 6} 5 ${s * 5} 11M${x - s * 2} 76q${s * 4} 5 ${s * 3} 11`, '#5CCBC8', 2)}</g>`).replace(' transform=""', ''); };
  const eye = (x) => (zz ? L(`M${x - 7} 58q7 6 14 0`, INK, 3.4) : up ? L(`M${x - 7} 60q7 -11 14 0`, INK, 3.8)
    : C(x, 57, 10.5, '#fff') + C(x + (th ? 2.5 : 0.5), th ? 53 : 58, 6.6, INK) + C(x + (th ? 5 : 3), th ? 50 : 55, 2.4, '#fff') + C(x - (th ? 0 : 2), th ? 56 : 61, 1.2, '#fff'));
  return `<svg class="kuckuck kk-${mood}" viewBox="0 0 120 120" overflow="visible" aria-hidden="true">`
    + P('M44 88L20 102L31 104L28 113L42 109L56 104Z', '#1C8F92') + L('M50 106v7M45 114h10M70 106v7M65 114h10', '#F08A24', 4)
    + P('M60 30C88 30 99 52 98 74C97 97 80 109 60 109S23 97 22 74C21 52 32 30 60 30Z', '#2FB5B5') + P('M60 30C88 30 99 52 98 74C97 97 80 109 60 109Q86 100 86 68Q86 42 60 30Z', '#27A3A5')
    + P('M60 68C80 68 85 80 82 92Q76 106 60 106T38 92C35 80 40 68 60 68Z', '#FFF4DC') + L('M46 86q4 4 8 0M56 86q4 4 8 0M66 86q4 4 8 0M51 95q4 4 8 0M61 95q4 4 8 0', '#F0C98A', 2.5)
    + P('M38 57A15 15 0 0160 46A15 15 0 0182 57A14 14 0 0160 67A14 14 0 0138 57Z', '#5CCBC8')
    + `<g class="kk-eyes" style="transform-box:fill-box;transform-origin:center">${eye(46)}${eye(74)}</g>` + E(33, 71, 5.5, 3.8, '#FF8FA8', op(0.75)) + E(87, 71, 5.5, 3.8, '#FF8FA8', op(0.75))
    + (up ? P('M53 68Q60 88 67 68Z', '#B3322F') + E(60, 75, 3.4, 3, '#FF8FA8') : '')
    + `<g class="kk-beak" style="transform-box:fill-box;transform-origin:center top">${up ? P('M54 73Q60 87 66 73Q60 79 54 73Z', '#E87A12') : P('M54 69H66Q64 77 60 78Q56 77 54 69Z', '#E87A12')}</g>` + P('M51 69Q60 56 69 69Q60 74 51 69Z', '#FFAE33')
    + wing(-1) + wing(1)
    + G('rotate(-9 58 24)', P('M37 35Q36 15 58 14T79 35Q58 41 37 35Z', '#8A5A3B') + P('M36 36Q58 28 80 36Q81 41 78 41Q58 35 38 41Q35 41 36 36Z', '#6E4329') + G('translate(58 19)', gear(14, 9, '#FFC531', { hole: 0.3, holeFill: '#8A5A3B', ring: '#FFE08A' })))
    + (zz ? L('M94 30h9l-9 11h9M106 12h7l-7 9h7', '#7C6BD6', 3.4) : '') + (th ? C(98, 30, 3, '#7C6BD6', op(0.6)) + C(106, 20, 4.5, '#7C6BD6', op(0.75)) + C(112, 6, 5.5, '#7C6BD6') : '') + (up ? star(12, 20, 7, '#FFC531') + star(108, 16, 8, '#FFC531') + star(104, 104, 5, RED) + star(14, 102, 5, BLUE) : '')
    + '</svg>';
};

// ---------- Landschaft Uhrenland ----------
export const UHR_PATH = 'M262 560 C 300 540, 300 230, 375 215 S 480 245, 545 235 S 650 200, 715 205 S 830 250, 885 240 S 985 300, 965 370 S 930 430, 880 432 S 770 405, 712 412 S 600 445, 545 436 S 440 400, 375 425';
const LAND = {
  morgen: { sky: ['#8CCBEB', '#CFE8EA', '#FFE3B8', '#FFC9A6'], far: '#C6C4E0', mid: '#A9B4DC', midD: '#96A3D0', snow: '#FFF6F2', h: ['#C9E3A0', '#B2D98A', '#9BCF78', '#87C267'], lake: '#A5DCEB', lakeL: '#FFF0D2', fir: ['#5FA883', '#4C9372'], path: '#F4E4C4', cloud: '#FFF7EE', wood: ['#D99A62', '#C07F48', '#A4673A'], roof: ['#C9503F', '#A83C33'], stone: '#F0E6D8', glass: '#BFE3F0', gear: ['#E9B65C', '#F8D68F'], pale: '#FFF9EC' },
  tag: { sky: ['#4DB7EE', '#86D1F5', '#BFE8F8', '#E3F5F3'], far: '#B7CCEA', mid: '#93AEDD', midD: '#7E9BCF', snow: '#FFFFFF', h: ['#BFE58F', '#A5DB78', '#8ED167', '#79C457'], lake: '#5FC3EA', lakeL: '#D6F3FC', fir: ['#3F9A68', '#2F8157'], path: '#F7E8C6', cloud: '#FFFFFF', wood: ['#DB9A5E', '#C17D44', '#A06035'], roof: ['#D9533F', '#B33E33'], stone: '#F3EADC', glass: '#A9DDF5', gear: ['#F0B343', '#FFD98A'], pale: '#FFFFFF' },
  abend: { sky: ['#6B5BB0', '#C66FA6', '#FF9A7A', '#FFD08A'], far: '#C08BB8', mid: '#9A74B4', midD: '#8563A4', snow: '#FFD9CF', h: ['#C6B880', '#A9AD74', '#8F9F6C', '#7A9064'], lake: '#F2A08C', lakeL: '#FFE0B0', fir: ['#5B7A70', '#4A675F'], path: '#FFE2BA', cloud: '#FFC9BE', wood: ['#C98254', '#AC6740', '#8A4E33'], roof: ['#B5433F', '#913338'], stone: '#F2D9C4', glass: '#FFE08A', gear: ['#E8A04A', '#FFCB80'], pale: '#FFF3DF' },
  nacht: { sky: ['#2B2F7A', '#3D429A', '#5A56B4', '#7C6CC4'], far: '#6468B8', mid: '#5055A4', midD: '#454A94', snow: '#C9D2FF', h: ['#4C78A0', '#41709A', '#386690', '#305A84'], lake: '#4A62C4', lakeL: '#B9C8FF', fir: ['#2E5F7C', '#254F6B'], path: '#A7B0E6', cloud: '#7F84D0', wood: ['#8E6A94', '#775682', '#5C4270'], roof: ['#7A3F74', '#5F3063'], stone: '#A9A3CF', glass: '#FFE07A', gear: ['#B58FC0', '#D9BCE0'], pale: '#E9E8FF' },
};
const landGear = (x, y, r, teeth, c, hub) => `<g transform="translate(${x} ${y})"><g class="ul-gear" style="transform-box:fill-box;transform-origin:center">${gear(r, teeth, c.gear[0], { hole: 0.2, holeFill: hub, ring: c.gear[1], spokes: c.gear[1] })}</g></g>`;
function tower(c, part) {
  const [w, wd, wx] = c.wood, [ro, rd] = c.roof;
  const plank = rep(13, (i) => `M76 ${126 + i * 36}H244`);
  return shadow(160, 645, 128, 12, 0.18)
    // Sockel aus Stein
    + P('M62 640V560Q62 552 70 552H250Q258 552 258 560V640Z', c.stone) + `<g fill="${INK}" opacity=".09">${[[74, 566, 28], [112, 580, 22], [72, 598, 24], [196, 566, 26], [224, 582, 26], [198, 604, 22], [228, 618, 24], [88, 620, 30]].map(([x, y, q]) => `<rect x="${x}" y="${y}" width="${q}" height="12" rx="5"/>`).join('')}</g>`
    // Holzkörper
    + P('M72 556V108L160 40L248 108V556Z', w) + P('M206 76L248 108V556H206Z', wd, op(0.45)) + L(plank, wd, 2, op(0.55)) + R(72, 104, 11, 452, 3, wx) + R(237, 104, 11, 452, 3, wx)
    // Balken mit Herzen
    + R(66, 346, 188, 13, 4, wx) + R(66, 482, 188, 14, 4, wx) + R(66, 548, 188, 12, 4, wx)
    + rep(9, (i) => P(`M${84 + i * 19} 493q-7 -5 -4 -7.5q2.5 -1.5 4 1q1.5 -2.5 4 -1q3 2.5 -4 7.5z`, c.pale, op(0.8)))
    // Dach
    + P('M30 132L160 14L290 132L276 146L160 46L44 146Z', rd, `stroke="${rd}" stroke-width="8" stroke-linejoin="round"`) + P('M30 126L160 8L290 126L278 137L160 32L42 137Z', ro, `stroke="${ro}" stroke-width="8" stroke-linejoin="round"`)
    + L('M40 124L160 15L280 124', c.pale, 4, `stroke-dasharray="1 13" opacity=".85"`) + rep(5, (i) => { const t = (i + 0.7) / 5.2; return C(44 + t * 112, 145 - t * 97, 5, c.gear[1]) + C(276 - t * 112, 145 - t * 97, 5, c.gear[1]); })
    + L('M160 6V-12', wx, 4) + C(160, 4, 7, c.gear[0])
    // Kuckuckstür
    + R(124, 102, 72, 72, 16, wx) + R(127.5, 105.5, 65, 65, 13, c.pale) + R(132, 110, 56, 56, 10, '#3A2A4E') + P('M132 150Q160 142 188 150V156Q188 166 178 166H142Q132 166 132 156Z', '#4E3A66') + R(122, 168, 76, 9, 4, wx) + R(122, 168, 76, 3.5, 1.7, w)
    + P('M124 112L112 106V164L124 168ZM196 112L208 106V164L196 168Z', ro) + P('M118 131q-5 -5 -1.5 -7.5q1.5 -1 2 1q1 -1.5 2 0q2 3 -2.5 6.5zM202 131q-5 -5 -1.5 -7.5q1.5 -1 2 1q1 -1.5 2 0q2 3 -2.5 6.5z', c.pale)
    // Zifferblatt-Rahmen (das Blatt bleibt leer)
    + C(160, 265, 90, INK, op(0.16)) + C(160, 262, 90, wx) + C(160, 262, 86, c.gear[0]) + rep(12, (i) => C(...pol(160, 262, 82, i * 30 + 15), 2.6, c.gear[1])) + C(160, 262, 78, '#FFFFFF')
    + [[86, 196], [234, 196], [86, 330], [234, 330]].map(([x, y]) => flower(x, y, '#FF8FA8')).join('')
    // Pendelfenster
    + P('M120 482V392Q120 364 160 364T200 392V482Z', wx) + P('M126 480V394Q126 370 160 370T194 394V480Z', part === 'nacht' ? '#4B3A78' : part === 'abend' ? '#6E3F52' : '#5A4366') + P('M126 480V394Q126 370 160 370T194 394V480Z', '#fff', op(0.07))
    + `<g class="ul-pendel">${L('M160 352V446', c.gear[1], 5) + C(160, 448, 20, c.gear[0]) + C(160, 448, 14, c.gear[1]) + P('M160 459q-13 -9 -8 -14.5q4.5 -3.5 8 1.5q3.5 -5 8 -1.5q5 5.5 -8 14.5z', RED)}</g>` + R(118, 348, 84, 11, 4, wx) + P('M132 398Q132 380 148 377L136 420Z', '#fff', op(0.16))
    // Fensterchen
    + [[102, 522], [218, 522], [101, 450], [219, 450], [101, 396], [219, 396], [97, 138], [223, 138]].map(([x, y], i) => C(x, y, 15.5, c.pale) + `<circle class="ul-win" data-w="${i}" cx="${x}" cy="${y}" r="12" fill="#5b4a72"/>` + L(`M${x} ${y - 11}v22M${x - 11} ${y}h22`, c.pale, 2)).join('')
    // Türe, Blumen
    + P('M134 640V588Q134 566 160 566T186 588V640Z', wx) + P('M140 640V590Q140 572 160 572T180 590V640Z', ro) + P('M160 604q-9 -7 -5.5 -11q3 -2.5 5.5 1q2.5 -3.5 5.5 -1q3.5 4 -5.5 11z', c.pale) + C(174, 616, 3, c.gear[1]) + R(126, 636, 68, 9, 3, c.stone)
    + [[84, 636], [236, 636]].map(([x, y]) => P(`M${x - 13} ${y - 12}H${x + 13}L${x + 9} ${y + 6}H${x - 9}Z`, '#C96A45') + C(x - 9, y - 17, 8, c.fir[0]) + C(x + 9, y - 17, 8, c.fir[0]) + C(x, y - 22, 9, c.fir[0]) + C(x - 8, y - 20, 3.6, '#FF8FA8') + C(x + 2, y - 26, 3.6, RED) + C(x + 10, y - 19, 3.6, '#FFD34D') + C(x + 1, y - 16, 3.2, '#fff')).join('');
}
export function uhrenlandSvg(part = 'tag') {
  const c = LAND[part] || LAND.tag, p = LAND[part] ? part : 'tag', id = `ua-land-${p}`, n = p === 'nacht';
  const grd = (k, s) => `<linearGradient id="${id}-${k}" x1="0" y1="0" x2="0" y2="1">${s.map((f, i) => `<stop offset="${r1((i / (s.length - 1)) * 100)}%" stop-color="${f}"/>`).join('')}</linearGradient>`;
  const body = { morgen: [356, 112, 34, '#FFCE52', '#FFEBB0'], tag: [640, 62, 36, '#FFD429', '#FFF0A0'], abend: [800, 158, 42, '#FF6B3D', '#FFD08A'] }[p];
  const orb = n
    ? `<g transform="translate(752 74)"><circle r="78" fill="#FFF3C4" opacity=".1"/><circle r="56" fill="#FFF3C4" opacity=".14"/><g class="ul-sun ul-moon">${C(0, 0, 38, '#FFF1BD') + C(-12, -10, 7, '#EBD898') + C(12, 8, 9, '#EBD898') + C(-6, 18, 4, '#EBD898') + C(16, -16, 4, '#EBD898')}</g></g>`
    : `<g transform="translate(${body[0]} ${body[1]})"><circle r="${body[2] * 2.3}" fill="${body[4]}" opacity=".3"/><circle r="${body[2] * 1.6}" fill="${body[4]}" opacity=".45"/><g class="ul-sun" style="transform-box:fill-box;transform-origin:center">${rays(0, 0, body[2] + 9, body[2] + 20, body[3], 5, 14) + C(0, 0, body[2], body[3])}</g></g>`;
  const stars = (n ? [[330, 50], [392, 96], [455, 38], [520, 84], [590, 40], [850, 34], [930, 44], [965, 120], [905, 138], [30, 60], [48, 190], [300, 24], [560, 124], [655, 30], [18, 300]] : p === 'abend' ? [[330, 40], [440, 30], [560, 44], [40, 50], [680, 26]] : [])
    .map(([x, y], i) => `<g class="ul-star" style="--i:${i}">${star(x, y, 6 + (i % 3) * 2.5, '#FFF0B0')}</g>`).join('');
  // Berge: Fläche, Schattenseite, Schneekappe
  const peak = (x, y, w, b) => { const s = (b - y) * 0.3, k = (w * s) / (b - y); return P(`M${x - w} ${b}L${x - 5} ${y + 4}Q${x} ${y - 3} ${x + 5} ${y + 4}L${x + w} ${b}Z`, c.mid) + P(`M${x} ${y}Q${x + 2} ${y} ${x + 5} ${y + 4}L${x + w} ${b}H${x + w * 0.2}L${x + w * 0.05} ${r1(y + (b - y) * 0.55)}L${x + w * 0.14} ${r1(y + (b - y) * 0.3)}Z`, c.midD)
    + P(`M${r1(x - k)} ${r1(y + s)}L${x - 5} ${y + 4}Q${x} ${y - 3} ${x + 5} ${y + 4}L${r1(x + k)} ${r1(y + s)}L${r1(x + k * 0.55)} ${r1(y + s * 0.82)}L${r1(x + k * 0.2)} ${r1(y + s * 1.25)}L${r1(x - k * 0.15)} ${r1(y + s * 0.8)}L${r1(x - k * 0.5)} ${r1(y + s * 1.12)}Z`, c.snow); };
  const ch = { wall: c.wood[0], dark: c.wood[2], roof: c.roof[1], glow: c.glass, stone: c.stone };
  const F = (x, y, s) => fir(x, y, s, c.fir[0], c.fir[1]);
  return `<svg class="map-bg uhr-land" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${grd('sky', c.sky)}${grd('lake', [c.lakeL, c.lake])}</defs>
    <rect width="1000" height="430" fill="url(#${id}-sky)"/>${stars}${orb}
    ${P('M0 260L70 168L120 210L200 130L290 210L350 160L440 220L520 150L610 214L700 140L790 206L860 150L940 210L1000 170V360H0Z', c.far, op(0.75))}
    <g class="cloud c1">${P('M448 108a17 17 0 012 -34a27 27 0 0150 -10a22 22 0 0135 16a14 14 0 012 28z', c.cloud, op(n ? 0.55 : 0.92))}</g>
    <g class="cloud c2">${P('M872 96a14 14 0 012 -28a22 22 0 0141 -8a18 18 0 0129 13a12 12 0 012 23z', c.cloud, op(n ? 0.4 : 0.85))}</g>
    ${peak(20, 176, 120, 350) + peak(960, 128, 170, 350) + peak(430, 148, 150, 350) + peak(760, 150, 150, 350) + peak(590, 104, 190, 350)}
    ${P('M0 306Q160 262 330 300T640 286T1000 292V420H0Z', c.h[0])}
    ${P('M520 316Q600 300 720 306T1000 312V372Q880 384 740 374T520 350Q486 332 520 316Z', `url(#${id}-lake)`)}${L('M600 322h60M690 334h84M820 326h60M640 348h50M780 356h66', c.pale, 3, op(0.6))}
    ${p === 'abend' || n ? L(n ? 'M735 320h36M727 330h52M737 341h34M731 352h44M741 363h26' : 'M800 318h36M792 328h52M802 339h34M796 350h44M806 361h26', n ? '#FFF1BD' : '#FFE9A8', 4, op(0.7)) : ''}
    ${G('translate(640 338)', P('M-16 2H16Q12 11 4 11H-6Q-13 10 -16 2Z', c.roof[0]) + P('M-1 0V-26L14 -3Z', c.pale) + P('M-4 -2V-20L-13 -3Z', c.pale, op(0.8)))}
    ${F(498, 318, 0.62) + F(476, 324, 0.78) + F(520, 322, 0.5) + F(40, 352, 0.9) + F(14, 366, 1.1)}
    ${P('M0 366Q150 320 330 344T600 366T1000 362V560H0Z', c.h[1])}
    ${chalet(446, 348, 0.9, ch)}
    ${landGear(806, 506, 58, 16, c, c.h[1])}
    ${P('M0 470Q200 430 420 476T720 500T1000 470V700H0Z', c.h[2])}
    ${chalet(640, 520, 1.15, ch) + F(590, 522, 0.95) + F(570, 528, 0.7) + F(692, 524, 0.85) + F(968, 500, 1) + F(990, 510, 1.25) + chalet(450, 510, 0.95, ch) + F(408, 508, 0.8) + F(494, 512, 0.7)}
    ${landGear(890, 556, 42, 13, c, c.h[2])}
    ${P('M0 560Q240 520 520 548T1000 530V700H0Z', c.h[3])}${P('M0 640Q300 604 620 632T1000 612V700H0Z', c.h[2], op(0.55))}
    <path d="${UHR_PATH}" fill="none" stroke="${INK}" stroke-width="34" stroke-linecap="round" opacity=".07"/>
    <path d="${UHR_PATH}" fill="none" stroke="${c.path}" stroke-width="27" stroke-linecap="round"/>
    <path class="map-dash" d="${UHR_PATH}" fill="none" stroke="${n ? '#F1F0FF' : '#FFFFFF'}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 18"/>
    ${landGear(30, 441, 29, 10, c, c.h[1])}${landGear(36, 520, 48, 14, c, c.h[3])}${P('M-10 540Q40 522 74 548V620H-10Z', c.h[3])}
    ${tower(c, p)}
    ${[[30, 610, '#FF8FA8'], [46, 622, c.pale], [300, 668, '#FF8FA8'], [318, 660, c.pale], [940, 590, '#FF8FA8'], [960, 600, '#FFD34D'], [924, 602, c.pale], [560, 682, '#FFD34D'], [574, 676, '#FF8FA8'], [380, 560, c.pale], [760, 566, '#FF8FA8']].map(([x, y, f]) => G(`translate(${x} ${y}) scale(1.5)`, flower(0, 0, f))).join('')}
    ${[[280, 610], [420, 676], [700, 672], [850, 660], [980, 650], [20, 666], [520, 572]].map(([x, y]) => G(`translate(${x} ${y}) scale(1.6)`, grass(0, 0, c.fir[0]))).join('')}
  </svg>`;
}
