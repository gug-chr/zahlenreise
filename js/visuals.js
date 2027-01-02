// Bilder in den Aufgaben: Formen, Muster, Uhr, Geld, Lineal, Gruppen. Alles SVG oder Emoji, offline.
import { esc } from './ui.js';

const INK = '#2E2A47';
const poly = (pts) => pts.map((p) => p.map((v) => Math.round(v * 10) / 10).join(',')).join(' ');
const regular = (n) => Array.from({ length: n }, (_, i) => { const a = (Math.PI * 2 * i) / n - Math.PI / 2; return [50 + 42 * Math.cos(a), 50 + 42 * Math.sin(a)]; });
const CORNERS = {
  kreis: [], dreieck: [[50, 12], [92, 84], [8, 84]], quadrat: [[16, 16], [84, 16], [84, 84], [16, 84]],
  rechteck: [[4, 27], [96, 27], [96, 73], [4, 73]], fuenfeck: regular(5), sechseck: regular(6),
};

function shape({ shape: id, color, corners = false, large = false, turn = 0, size = 1, dim = false }) {
  const pts = CORNERS[id];
  const body = pts.length ? `<polygon points="${poly(pts)}" fill="${color}" stroke="${color}" stroke-width="6" stroke-linejoin="round"/>` : `<circle cx="50" cy="50" r="42" fill="${color}"/>`;
  const dots = corners ? pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="${INK}" stroke-width="4"/>`).join('') : '';
  return `<svg class="shape ${large ? 'large' : ''} ${dim ? 'dim' : ''}" viewBox="-6 -6 112 112" style="--turn:${turn}deg;--size:${size}" aria-hidden="true">${body}${dots}</svg>`;
}

function clock({ h, m }) {
  const at = (deg, r) => [100 + r * Math.sin((deg * Math.PI) / 180), 100 - r * Math.cos((deg * Math.PI) / 180)];
  const hand = (deg, len, w, color) => { const [x, y] = at(deg, len); return `<line x1="100" y1="100" x2="${x}" y2="${y}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`; };
  let s = '<svg class="clock" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="95" fill="#fff" stroke="#C65FD0" stroke-width="9"/>';
  for (let i = 0; i < 60; i += 1) { const [x1, y1] = at(i * 6, 88); const [x2, y2] = at(i * 6, i % 5 ? 84 : 80); s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="${i % 5 ? 1.2 : 3}"/>`; }
  for (let i = 1; i <= 12; i += 1) { const [x, y] = at(i * 30, 69); s += `<text x="${x}" y="${y + 7}" text-anchor="middle" class="clock-num">${i}</text>`; }
  return `${s}${hand(m * 6, 57, 6, INK)}${hand((h % 12) * 30 + m / 2, 35, 9, '#E5484D')}<circle cx="100" cy="100" r="8" fill="${INK}"/></svg>`;
}

// Münzen 1, 2, 5 Franken, Noten ab 10 Franken (Farben wie in der Schweiz)
const NOTE = { 10: '#F2C230', 20: '#D9534F', 50: '#4FA868' };
const money = (v) => (NOTE[v] ? `<span class="note" style="--nc:${NOTE[v]}"><b>${v}</b><small>Franken</small></span>` : `<span class="coin c${v}"><b>${v}</b><small>Fr.</small></span>`);

function pencil({ len, color }) {
  const w = len * 26;
  return `<svg class="pencil" viewBox="0 0 200 40" aria-hidden="true"><rect x="4" y="8" width="12" height="24" rx="4" fill="#FF8FA8"/><rect x="16" y="8" width="${w - 32}" height="24" fill="${color}"/><path d="M${w - 16} 8 L${w + 8} 20 L${w - 16} 32z" fill="#FFDFA3"/><path d="M${w} 16 L${w + 8} 20 L${w} 24z" fill="${INK}"/></svg>`;
}

function ruler({ from, to, color, steps }) {
  const X = (v) => 40 + v * 64;
  let s = '<svg class="ruler" viewBox="0 0 720 190" aria-hidden="true">';
  s += `<path d="M${X(from)} 20 H${X(to) - 24} L${X(to)} 40 L${X(to) - 24} 60 H${X(from)}z" fill="${color}"/><path d="M${X(to) - 24} 20 L${X(to)} 40 L${X(to) - 24} 60z" fill="#FFDFA3"/><path d="M${X(to) - 8} 33 L${X(to)} 40 L${X(to) - 8} 47z" fill="${INK}"/>`;
  s += `<path d="M${X(from)} 66V90M${X(to)} 46V90" stroke="${INK}" stroke-width="2.5" stroke-dasharray="5 5"/>`;
  s += '<rect x="14" y="90" width="692" height="88" rx="10" fill="#FFE3A8" stroke="#E0B75E" stroke-width="3"/>';
  if (steps) for (let v = from; v < to; v += 1) s += `<path d="M${X(v) + 4} 84 Q${X(v + 0.5)} 64 ${X(v + 1) - 4} 84" fill="none" stroke="#1E9A5C" stroke-width="5" stroke-linecap="round"/>`;
  for (let v = 0; v <= 10; v += 1) {
    s += `<line x1="${X(v)}" y1="90" x2="${X(v)}" y2="122" stroke="${INK}" stroke-width="3.5"/><text x="${X(v)}" y="160" text-anchor="middle" class="ruler-num">${v}</text>`;
    if (v < 10) s += `<line x1="${X(v + 0.5)}" y1="90" x2="${X(v + 0.5)}" y2="108" stroke="${INK}" stroke-width="2"/>`;
  }
  return `${s}</svg>`;
}

const many = (icon, n) => Array.from({ length: n }, () => `<span>${icon}</span>`).join('');
const KIDS = ['👧', '👦', '🧒', '👧'];

export function picHtml(p) {
  switch (p.kind) {
    case 'shape': return shape(p);
    case 'shapes': return `<div class="pic-shapes">${p.items.map((x) => shape({ ...x, dim: p.only && x.shape !== p.only })).join('')}</div>`;
    case 'pattern': {
      const cells = [...p.items.map((x) => shape(x)), '<span class="pattern-q">?</span>'];
      return `<div class="pic-pattern ${p.items.length > 8 ? 'long' : ''}">${cells.map((c, i) => (p.unit && i && i % p.unit === 0 ? '<i class="pattern-cut"></i>' : '') + c).join('')}</div>`;
    }
    case 'clock': return clock(p);
    case 'money': return `<div class="pic-money">${p.money.map(money).join('')}</div>`;
    case 'shop': return `<div class="pic-shop"><span class="shop-item"><span class="emo">${p.icon}</span><span class="price">${p.price} Fr.</span></span><span class="shop-pay">${money(p.pay)}</span></div>`;
    case 'pencil': return pencil(p);
    case 'ruler': return ruler(p);
    case 'groups': return `<div class="pic-groups n${p.groups}">${Array.from({ length: p.groups }, () => `<span class="plate n${p.each}">${many(p.icon, p.each)}</span>`).join('')}</div>`;
    case 'share': return `<div class="pic-share"><div class="emos">${many(p.icon, p.count)}</div><div class="kids">${KIDS.slice(0, p.kids).map((k) => `<span>${k}</span>`).join('')}</div></div>`;
    case 'row': return `<div class="emos ${p.count === 1 ? 'one' : ''}">${many(p.icon, p.count)}</div>`;
    default: return '';
  }
}

// Punktefeld mit gleich langen Reihen, zum Beispiel 3 Reihen mit je 4 Punkten
export function arrayHtml({ rows, cols }) {
  const row = (r) => `<div class="dot-row">${Array.from({ length: cols }, (_, c) => `<span class="dot ${r % 2 ? 'b' : 'a'}" style="--i:${c}"></span>${c === 4 && cols > 5 ? '<span class="dot-gap"></span>' : ''}`).join('')}<small class="row-sum">${(r + 1) * cols}</small></div>`;
  return `<div class="dots small array">${Array.from({ length: rows }, (_, r) => row(r)).join('')}</div>`;
}

export const choiceHtml = (c) => (c.pic ? picHtml(c.pic) : esc(c.label));
