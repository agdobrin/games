import { TAU, cerc, lin, linie, plin } from './desen.js';

function tuia(c, x, y, k, zapada) {
  c.save(); c.translate(x, y); c.scale(k, k);
  plin(c, 'M0,0 C-19,-8 -16,-62 0,-104 C16,-62 19,-8 0,0 Z', '#2F5D3A'); plin(c, 'M0,0 C-10,-12 -9,-58 0,-104 C3,-62 4,-18 0,0 Z', '#3E7549');
  if (zapada) { plin(c, 'M0,-105 C6,-88 9,-76 10,-66 C4,-73 -4,-73 -10,-66 C-9,-76 -6,-88 0,-105 Z', '#F4F8FF'); linie(c, 'M-12,-38 q6,-7 11,-1 M2,-30 q6,-6 11,0', '#F4F8FF', 4); }
  c.restore();
}
function ghiveci(c, x, y, k) {
  c.save(); c.translate(x, y); c.scale(k, k); linie(c, 'M-1,-26 L-10,0 M1,-26 L10,0', '#3A3A3A', 1); plin(c, 'M-11,0 H11 L8,14 H-8 Z', '#7A4B32');
  cerc(c, -8, -3, 6, '#4E8A3E'); cerc(c, 8, -3, 6, '#4E8A3E'); cerc(c, -9, -7, 4.5, '#E24B6E'); cerc(c, 0, -8, 5, '#D8344F'); cerc(c, 9, -6, 4.5, '#E24B6E'); c.restore();
}
const CER = { ploaie: ['#3C4C6B', '#5E6C86', '#7D879A'], zapada: ['#5E7FB4', '#93A9CE', '#D5DCEB'], normal: ['#48669C', '#8F86AE', '#E8A78C'] };
const NOAPTE = { ploaie: ['#1E2742', '#3B4763', '#626D84'], zapada: ['#1B2A52', '#3F5586', '#9AA9CC'], normal: ['#141B3E', '#333A70', '#7A6796'] };
function stele(c, W, u, m, orizont, a) {
  c.save();
  for (let i = 0; i < Math.min(130, (W * orizont) / (1700 * u * u)); i++) {
    c.globalAlpha = a * (0.55 + (i % 4) * 0.15);
    cerc(c, (i * 0.61803 % 1) * W, (i * 0.7549 % 1) * orizont * 0.8, (i % 9 ? 0.9 + (i % 3) * 0.35 : 2.1) * u, i % 5 ? '#FFFFFF' : '#FFE9B0');
  }
  c.globalAlpha = a;
  const x = m + 44 * u, y = orizont - 152 * u;
  plin(c, `M${x + 4 * u},${y - 17 * u} A${17 * u},${17 * u} 0 1 0 ${x + 17 * u},${y + 5 * u} A${13.5 * u},${13.5 * u} 0 0 1 ${x + 4 * u},${y - 17 * u} Z`, '#FFE9B0');
  c.restore();
}

export const margineaCasei = (u, m) => m - 63 * u - Math.max(0, Math.min(60 * u, (m - 195 * u) * 0.5));

export function fundal(c, W, H, { u, m, cer: instelat }, orizont, vreme, loc) {
  const lista = instelat ? NOAPTE : CER, cer = lista[vreme] ?? lista.normal, z = vreme === 'zapada', casa = margineaCasei(u, m);
  const g = c.createLinearGradient(0, 0, 0, orizont); g.addColorStop(0, cer[0]); g.addColorStop(0.62, cer[1]); g.addColorStop(1, cer[2]);
  c.fillStyle = g; c.fillRect(0, 0, W, orizont + 4);
  if (instelat) stele(c, W, u, m, orizont, vreme === 'ploaie' ? 0.5 : 1);
  c.fillStyle = z ? '#E6EEF6' : vreme === 'ploaie' ? '#3F7239' : '#4E8A3E'; c.fillRect(0, orizont - 6 * u, W, H);
  for (let i = 0, x; (x = casa + (56 + i * 34) * u) < W + 20 * u; i++) tuia(c, x, orizont + (i % 2 ? 5 : 1) * u, (1.18 + (i % 3) * 0.09) * u, z);
  c.save(); c.translate(casa, orizont); c.scale(u, u);
  const st = -casa / u;
  c.fillStyle = '#F3DDB6'; c.fillRect(st, -132, -st, 136);
  for (let x = -116; x > st - 60; x -= 170) { c.fillStyle = '#F9CB74'; c.fillRect(x, -98, 60, 102); linie(c, `M${x + 30},-98 V4`, '#7A5B34', 2); }
  plin(c, `M${st},-164 H-10 L24,-130 H${st} Z`, z ? '#EEF3FA' : '#4B4F57'); c.fillStyle = '#4B4F57'; c.fillRect(st, -132, 24 - st, 7);
  c.fillStyle = '#5A4A3E'; c.fillRect(0, -128, 10, 134); linie(c, 'M5,-94 L-18,-126 M5,-94 L20,-124', '#5A4A3E', 6);
  c.fillStyle = '#E9E0CF'; c.fillRect(st, 2, 28 - st, 20); c.fillStyle = '#B9A78A'; c.fillRect(st, 21, 34 - st, 5);
  for (let x = -32; x > st - 20; x -= 170) { ghiveci(c, x, -98, 1.05); ghiveci(c, x - 62, -104, 0.95); }
  c.restore();
  if (loc === 'concert') for (const [x, d, q] of [[0.2, 0.5, '64,224,208'], [0.85, 0.35, '230,70,110'], [0.55, 0.9, '140,100,230']]) { const r = c.createLinearGradient(0, 0, 0, H * 0.8), l = W * 0.154; r.addColorStop(0, `rgba(${q},.34)`); r.addColorStop(1, `rgba(${q},0)`); c.fillStyle = r; c.beginPath(); c.moveTo(W * x, 0); c.lineTo(W * d - l, H * 0.8); c.lineTo(W * d + l, H * 0.8); c.fill(); }
  if (loc === 'petrecere') for (let i = 0, x; (x = m + (8 + i * 70) * u) < W; i++) { const y = orizont - (136 + (i % 2 ? 0 : 9)) * u; linie(c, `M${x},${y - 26 * u} V${y - 13 * u}`, '#33363D', 1.5); cerc(c, x, y, 14 * u, ['#F08A3C', '#8A63D2', '#3E9B5A'][i % 3], 13 * u); cerc(c, x, y, 6 * u, 'rgba(255,240,190,.75)', 11 * u); }
  if (loc === 'meci') {
    for (let i = 0, x; (x = m + (62 + i * 113) * u) < W; i++) { linie(c, `M${x},${orizont} V${orizont - 176 * u}`, '#5C6470', 4 * u); c.fillStyle = '#F4F7FF'; c.fillRect(x - 14 * u, orizont - 190 * u, 28 * u, 14 * u); }
    const bx = m + 94 * u, by = orizont + 44 * u; cerc(c, bx, by + 11 * u, 12 * u, 'rgba(20,24,40,.22)', 3 * u); cerc(c, bx, by, 12 * u, '#F08A3C'); linie(c, `M${bx - 12 * u},${by} H${bx + 12 * u} M${bx},${by - 12 * u} V${by + 12 * u}`, '#7A3A10', 1.6 * u);
  }
}

export function alee(c, { u, m }, orizont, jos, deplasare, zapada) {
  const H = jos - orizont, y = (z) => orizont + H / z, l = (z) => (150 * u) / z;
  const sus = 5.2;
  c.fillStyle = zapada ? '#D9D6CF' : '#CDBB9F'; c.beginPath(); c.moveTo(m - l(sus), y(sus)); c.lineTo(m + l(sus), y(sus)); c.lineTo(m + l(0.8), y(0.8)); c.lineTo(m - l(0.8), y(0.8)); c.fill();
  c.strokeStyle = zapada ? '#BDB9B2' : '#AE9A7B'; c.lineCap = 'butt';
  for (let i = 0; i < 16; i++) {
    const z = 0.8 + ((i + (((deplasare % 2) + 2) % 2) / 1) * 0.3);
    if (z > sus) continue;
    c.lineWidth = Math.max(1, (3 * u) / z); c.beginPath(); c.moveTo(m - l(z), y(z)); c.lineTo(m + l(z), y(z)); c.stroke();
    const z2 = Math.min(sus, z + 0.3), par = (i + Math.floor(deplasare / 2) * 0) % 2;
    for (const k of par ? [-0.33, 0.33] : [0, 0.66, -0.66]) { c.beginPath(); c.moveTo(m + l(z) * k, y(z)); c.lineTo(m + l(z2) * k, y(z2)); c.stroke(); }
  }
}

export function becuri(W, u, sus) {
  const lista = [], mare = W > 520 * u ? 1.25 : 1;
  for (let i = 0; i < 12; i++) {
    const sir = i < 6 ? 0 : 1, k = ((i % 6) + 0.5) / 6, x = (sir + k) * (W / 2), y = sus + (4 * k * (1 - k)) * 40 * u;
    lista.push({ x, y: y + 12 * u, r: (i === 9 ? 12.5 : 9) * u * mare });
  }
  return lista;
}
export function ghirlanda(c, W, u, sus, aprinse, culoare, clipa) {
  const m = W / 2;
  linie(c, `M0,${sus} Q${m / 2},${sus + 80 * u} ${m},${sus} Q${m * 1.5},${sus + 80 * u} ${W},${sus}`, '#2C2C2C', 2);
  becuri(W, u, sus).forEach((b, i) => {
    const on = i < aprinse;
    if (on) { const h = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 2.8); h.addColorStop(0, culoare ? `${culoare}B0` : 'rgba(255,225,140,.65)'); h.addColorStop(1, culoare ? `${culoare}00` : 'rgba(255,225,140,0)'); c.fillStyle = h; c.fillRect(b.x - b.r * 3, b.y - b.r * 3, b.r * 6, b.r * 6); }
    c.fillStyle = '#33363D'; c.fillRect(b.x - 3 * u, b.y - b.r - 5 * u, 6 * u, 7 * u);
    const nou = on && i >= aprinse - 2 ? 1 + Math.max(0, 1 - clipa / 220) * 0.5 : 1;
    cerc(c, b.x, b.y, b.r * nou, on ? culoare ?? (i === 9 ? '#FFC21F' : '#FFE08A') : i === 9 ? '#8D8350' : '#77819A');
    c.strokeStyle = on ? '#C98E1D' : '#4A5468'; c.lineWidth = 1.5; c.beginPath(); c.arc(b.x, b.y, b.r * nou, 0, TAU); c.stroke();
    if (on) cerc(c, b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.25, 'rgba(255,255,255,.9)');
  });
}

export function panza(c, x, y, u, lasare) {
  for (const [a, b] of [[-104, 14], [104, 14], [-44, 30], [44, 30]]) linie(c, `M${x + a * u},${y + b * u} V${y + (b + 34) * u}`, '#6E7580', 6 * u);
  cerc(c, x, y + 2 * u, 122 * u, '#8A93A0', 37 * u); cerc(c, x, y, 105 * u, '#2E3138', 29 * u);
  c.strokeStyle = '#D5DAE0'; c.lineWidth = 6 * u; c.setLineDash([2 * u, 7 * u]); c.lineCap = 'butt'; c.beginPath(); c.ellipse(x, y + u, 113 * u, 33 * u, 0, 0, TAU); c.stroke(); c.setLineDash([]);
  if (lasare > 0) cerc(c, x, y + 5 * u * lasare, 58 * u, '#24262C', 15 * u);
}

export function vremea(c, W, H, fel, ms) {
  const cate = Math.min(4, (W * H) / 257400);
  if (fel === 'ploaie') { c.strokeStyle = 'rgba(210,225,245,.55)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 90 * cate; i++) { const x = (i * 97.3) % W, y = (i * 61.7 + ms * 0.62) % (H + 30) - 15; c.moveTo(x, y); c.lineTo(x - 3, y + 14); } c.stroke(); }
  if (fel === 'zapada') { c.fillStyle = 'rgba(255,255,255,.92)'; for (let i = 0; i < 80 * cate; i++) { const y = (i * 71.3 + ms * (0.035 + (i % 5) * 0.008)) % (H + 20) - 10, x = ((i * 53.9 + Math.sin(ms / 900 + i) * 12) % W + W) % W; c.beginPath(); c.arc(x, y, 1.4 + (i % 4) * 0.7, 0, TAU); c.fill(); } }
}
