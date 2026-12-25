import { PERSONAJE } from './personaje.js';

// Safari mai vechi de 16 nu are roundRect; raza e mereu un singur numar in joc.
for (const f of [CanvasRenderingContext2D, Path2D]) f.prototype.roundRect ??= function (x, y, w, h, r) { const k = Math.min(r, w / 2, h / 2); this.moveTo(x + k, y); this.arcTo?.(x + w, y, x + w, y + h, k); this.arcTo?.(x + w, y + h, x, y + h, k); this.arcTo?.(x, y + h, x, y, k); this.arcTo?.(x, y, x + w, y, k); this.closePath(); };

export const CULORI = {
  R: '#D8344F', G: '#F2C230', V: '#3E9B5A', A: '#3D78D6', M: '#8A63D2', P: '#F08A3C', alb: '#F7F4EC', negru: '#2F2F38', gri: '#C9C6CE',
};
export const TAU = Math.PI * 2;
const limita = (x, a, b) => Math.max(a, Math.min(b, x));
export const lin = (a, b, p) => a + (b - a) * p;
export const neted = (p) => { const x = limita(p, 0, 1); return x * x * (3 - 2 * x); };

export function nuanta(hex, f) {
  const c = rgb(hex).map((v) => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f));
  return `rgb(${c.join(',')})`;
}
function rgb(q) {
  if (q[0] !== '#') return q.match(/\d+/g).map(Number);
  const n = parseInt(q.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

const tesaturi = new Map();
export function tesatura(q, m) {
  if (!m) return q;
  const cheie = q + m;
  if (!tesaturi.has(cheie)) {
    const [r, g, b] = rgb(q), semn = r * 0.3 + g * 0.6 + b * 0.1 > 215 ? '#5B6AA8' : nuanta(q, 0.62), k = 8, l = m === 'dungi' ? 8 : 17;
    const p = document.createElement('canvas');
    p.width = p.height = l * k;
    const d = p.getContext('2d');
    d.scale(k, k); d.fillStyle = q; d.fillRect(0, 0, l, l); d.fillStyle = semn;
    if (m === 'dungi') d.fillRect(0, 2, l, 2.8);
    else for (const [x, y] of [[4.5, 5], [13, 13.5]]) {
      cerc(d, x, y + 1.2, 2.1, semn, 1.7);
      for (const [a, h] of [[-2.4, -0.6], [-0.9, -2], [0.9, -2], [2.4, -0.6]]) cerc(d, x + a, y + h, 0.75, semn, 0.95);
    }
    const s = d.createPattern(p, 'repeat');
    s.setTransform({ a: 1 / k, d: 1 / k });
    tesaturi.set(cheie, s);
  }
  return tesaturi.get(cheie);
}

const P = (d) => new Path2D(d);
export const plin = (c, d, culoare) => { c.fillStyle = culoare; c.fill(typeof d === 'string' ? P(d) : d); };
export const linie = (c, d, culoare, w = 2) => { c.strokeStyle = culoare; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(P(d)); };
export const cerc = (c, x, y, r, culoare, ry = r) => { c.fillStyle = culoare; c.beginPath(); c.ellipse(x, y, Math.max(0, r), Math.max(0, ry), 0, 0, TAU); c.fill(); };

// ---------- papusa: pozitii ----------
const STAND = {
  x: 0, y: 0, sx: 1, tors: 0, cap: 0, hx: 0, hy: 0, zambet: 0.6, ochi: 1, privX: 0, privY: 0, gen: 1,
  plx: -9, ply: 0, prx: 9, pry: 0, mlx: -25, mly: -63, mrx: 25, mry: -63,
};
const pune = (o) => ({ ...STAND, ...o });
export function amesteca(a, b, p) {
  const r = {};
  for (const k in a) r[k] = lin(a[k], b[k], p);
  return r;
}
function cadre(p, lista) {
  for (let i = 1; i < lista.length; i++) {
    const [t0, a] = lista[i - 1];
    const [t1, b] = lista[i];
    if (p <= t1) return amesteca(a, b, neted((p - t0) / (t1 - t0)));
  }
  return lista.at(-1)[1];
}

export const stat = (s) => pune({ hy: Math.sin(s * 1.9) * 0.9, tors: Math.sin(s * 0.8) * 0.012, mly: -63 + Math.sin(s * 1.9), mry: -63 + Math.sin(s * 1.9), hx: Math.sin(s * 0.55) * 1.6 });

export function mers(b) {
  const f = Math.cos(Math.PI * b);
  const s = Math.sin(Math.PI * b);
  return pune({
    plx: -6, ply: -f * 7 - Math.max(0, s) * 9, prx: 6, pry: f * 7 - Math.max(0, -s) * 9,
    hx: f * 3.2, hy: Math.cos(TAU * b) * 1.8, tors: f * 0.035, cap: -f * 0.03,
    mlx: -25 + f * 4, mly: -63 - f * 6, mrx: 25 + f * 4, mry: -63 + f * 6, zambet: 0.75,
  });
}

const PREGATIT = pune({ hy: 9, plx: -11, prx: 11, mlx: -19, mly: -74, mrx: 19, mry: -74, zambet: 0.8 });
export const pregatire = (b, p) => cadre(p, [[0, mers(b)], [1, PREGATIT]]);

export function dans(fel, p, bFinal) {
  const sfarsit = mers(bFinal);
  if (fel === 'dreapta') {
    const r = cadre(p, [[0, PREGATIT], [0.3, pune({ hy: -4, plx: -3, prx: 3, mlx: -30, mly: -98, mrx: 30, mry: -98, zambet: 1 })], [0.75, pune({ hy: -3, plx: -3, prx: 3, mlx: -16, mly: -84, mrx: 16, mry: -84, zambet: 1 })], [1, sfarsit]]);
    r.sx = Math.cos(TAU * neted(limita((p - 0.08) / 0.84, 0, 1)));
    return r;
  }
  if (fel === 'sus') {
    const aer = limita((p - 0.15) / 0.7, 0, 1);
    const sus = pune({ hy: -3, plx: -13, ply: -9, prx: 13, pry: -9, mlx: -36, mly: -131, mrx: 36, mry: -131, zambet: 1 });
    const r = cadre(p, [[0, PREGATIT], [0.3, sus], [0.7, sus], [0.88, PREGATIT], [1, sfarsit]]);
    r.y = -40 * 4 * aer * (1 - aer);
    return r;
  }
  if (fel === 'jos') {
    const jos = pune({ hy: 21, plx: -21, prx: 21, mlx: -40, mly: -66, mrx: 40, mry: -66, zambet: 1 });
    const val = (d) => pune({ hy: 13, hx: 6 * d, plx: -19, prx: 19, tors: 0.12 * d, cap: -0.12 * d, mlx: -36, mly: -88 + 26 * d, mrx: 36, mry: -88 - 26 * d, zambet: 1 });
    return cadre(p, [[0, PREGATIT], [0.22, jos], [0.4, val(1)], [0.56, val(-1)], [0.72, val(1)], [1, sfarsit]]);
  }
  const st = pune({ x: -30, hx: -4, hy: 2, plx: -17, prx: 13, pry: -3, tors: -0.1, cap: 0.1, mlx: -37, mly: -124, mrx: 34, mry: -88, zambet: 1 });
  const dr = pune({ x: -12, hx: 4, hy: 0, plx: -9, ply: -4, prx: 15, tors: 0.1, cap: -0.1, mlx: -34, mly: -88, mrx: 37, mry: -124, zambet: 1 });
  return cadre(p, [[0, PREGATIT], [0.36, st], [0.7, dr], [1, sfarsit]]);
}

const POZE = [
  pune({ hx: 6, plx: -14, prx: 7, tors: 0.05, cap: -0.09, mlx: -20, mly: -68, mrx: 33, mry: -134, zambet: 1 }),
  pune({ hx: -6, plx: -7, prx: 15, tors: -0.05, cap: 0.08, mlx: -35, mly: -118, mrx: 20, mry: -68, zambet: 1 }),
];
export const poza = (i, p, b) => cadre(p, [[0, mers(b)], [0.55, POZE[i]], [1, POZE[i]]]);
export function trambulina(p) {
  const aer = limita((p - 0.12) / 0.76, 0, 1);
  const h = 4 * aer * (1 - aer);
  const jos = pune({ hy: 9, plx: -11, prx: 11, mlx: -29, mly: -84, mrx: 29, mry: -84, zambet: 1 });
  const r = amesteca(jos, pune({ plx: -14, ply: -10, prx: 14, pry: -10, mlx: -36, mly: -131, mrx: 36, mry: -131, zambet: 1 }), neted(h * 1.3));
  r.y = -46 * h;
  return { poza: r, h, apasare: h === 0 ? 1 : 0 };
}
export function seUita(p, loc) {
  const jos = loc === 'cap' ? -1 : loc === 'sus' || loc === 'accesoriu' ? 0.7 : 1;
  const e = Math.sin(Math.PI * limita(p, 0, 1));
  return pune({ cap: 0.07 * e, privY: 2.6 * jos * e, tors: 0.05 * e, hx: 2.5 * e, mlx: -25 - 6 * e, mly: -63 - 7 * e, mrx: 25 + 6 * e, mry: -63 - 7 * e, zambet: 0.6 + 0.4 * neted(p * 2) });
}

// ---------- papusa: desen ----------
function indoaie(ax, ay, bx, by, l1, l2, semn, k = 1) {
  const dx = bx - ax, dy = by - ay;
  const d = limita(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * semn * k;
  const m = Math.hypot(dx, dy) || 1;
  return [ax + (dx * a) / m + (-dy * h) / m, ay + (dy * a) / m + (dx * h) / m];
}
const membru = (c, puncte, w, culoare) => {
  c.strokeStyle = culoare; c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); puncte.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
};
/** Cine e papusa desenata: id-ul din personaje.js. Pozele sunt aceleasi, fiindca siluetele de pe podium spun ce dans urmeaza. */
export const desenat = { id: '1' };
export const BLUGI = ['#4A6FA5', '#41434F', '#8C97A8'], COLANTI = '#3A3848';

export function papusa(c, p, tinuta, { baza = 'gri', blugi = 0, doar = null, puls = null } = {}) {
  const arata = (id) => !doar || doar === id;
  const are = (id) => Object.values(tinuta).find((h) => h?.p === id);
  const tes = (id, q) => tesatura(q, are(id)?.m);
  const cul = (id) => tes(id, CULORI[are(id)?.c] ?? '#999999');
  const spate = p.sx < 0, { maneci, guler, blugi: ai, fusta: croiala, papusa: fel } = PERSONAJE[desenat.id].podiumul, scurt = fel.par === 'scurt', scurti = croiala !== 'fusta', PIELE = fel.piele, [PAR, PAR2] = fel.culoarePar;
  c.save();
  c.translate(p.x, p.y);
  c.scale((spate ? -1 : 1) * (0.55 + 0.45 * Math.abs(p.sx)), 1);
  if (!doar) c.scale(fel.marime, fel.marime);

  const sold = [[-8 + p.hx, -60 + p.hy], [8 + p.hx, -60 + p.hy]];
  const glezna = [[p.plx, p.ply - 7], [p.prx, p.pry - 7]];
  const picior = [0, 1].map((i) => [sold[i], indoaie(...sold[i], ...glezna[i], 28, 27, i ? -1 : 1, 0.55), glezna[i]]);
  const ox = p.hx * 0.6, oy = p.hy;
  const roteste = (x, y) => { const cs = Math.cos(p.tors), sn = Math.sin(p.tors); const dy = y + 60; return [ox + x * cs - dy * sn, oy - 60 + x * sn + dy * cs]; };
  const umar = [roteste(-16, -98), roteste(16, -98)];
  const mana = [[p.mlx + ox, p.mly + oy * 0.6], [p.mrx + ox, p.mry + oy * 0.6]];
  const brat = [0, 1].map((i) => [umar[i], indoaie(...umar[i], ...mana[i], 20, 20, i ? -1 : 1), mana[i]]);
  const capul = (f) => { c.save(); const [x, y] = roteste(0, -106); c.translate(x, y); c.rotate(p.tors * 0.6 + p.cap); c.translate(0, 106); f(); c.restore(); };
  const torsul = (f) => { c.save(); c.translate(ox, oy - 60); c.rotate(p.tors); c.translate(0, 60); f(); c.restore(); };
  const PARUL = 'M-25,-126 C-29,-163 29,-163 25,-126 C33,-112 38,-97 31,-84 C24,-78 16,-85 8,-81 C3,-79 -3,-79 -8,-81 C-16,-85 -24,-78 -31,-84 C-38,-97 -33,-112 -25,-126 Z';

  if (!doar && !spate && !scurt) capul(() => { plin(c, PARUL, PAR); linie(c, 'M-28,-104 C-32,-96 -31,-90 -27,-86 M28,-104 C32,-96 31,-90 27,-86', PAR2, 2.5); });

  if (!doar) {
    const cei = ai ?? BLUGI, q = are('fusta') ? COLANTI : cei[blugi] ?? cei[0];
    if (!are('pantaloni')) for (const i of [0, 1]) membru(c, picior[i], are('fusta') ? 9 : 12.5, i ? q : nuanta(q, -0.06));
    if (!are('cizme') && !are('bascheti')) for (const [x, y] of glezna) { cerc(c, x, y + 4.5, 9.5, '#FFFFFF', 5.5); linie(c, `M${x - 8},${y + 8} H${x + 8}`, maneci ?? '#9AA0AA', 2); }
  }
  if (are('cizme') && arata('cizme')) for (const i of [0, 1]) {
    const [x, y] = glezna[i], g = picior[i][1], k = 0.42;
    membru(c, [[x, y], [lin(x, g[0], k), lin(y, g[1], k)]], 17, cul('cizme'));
    cerc(c, x, y + 3.5, 11.5, cul('cizme'), 7); linie(c, `M${x - 10},${y + 8} H${x + 10}`, nuanta(CULORI[are('cizme').c], -0.35), 3);
    linie(c, `M${x - 4},${y - 8} V${y - 2}`, 'rgba(255,255,255,.6)', 2);
  }
  if (are('bascheti') && arata('bascheti')) for (const i of [0, 1]) {
    const [x, y] = glezna[i], g = picior[i][1], k = 0.22;
    membru(c, [[x, y], [lin(x, g[0], k), lin(y, g[1], k)]], 15, cul('bascheti'));
    cerc(c, x, y + 4, 11, cul('bascheti'), 6.5); linie(c, `M${x - 9},${y + 8.5} H${x + 9}`, '#FFFFFF', 3);
    plin(c, `M${x},${y - 3} l1.6,3.4 3.4,1.6 -3.4,1.6 -1.6,3.4 -1.6,-3.4 -3.4,-1.6 3.4,-1.6 Z`, 'rgba(255,255,255,.95)');
  }
  if (are('pantaloni') && arata('pantaloni')) {
    const q = CULORI[are('pantaloni').c];
    for (const i of [0, 1]) {
      const [s, g, z] = picior[i], jos = z[1] + 1, afara = i ? 1 : -1;
      c.fillStyle = tes('pantaloni', i ? q : nuanta(q, -0.08));
      c.beginPath(); c.moveTo(s[0] - afara * 9, s[1] - 5); c.quadraticCurveTo(g[0] - afara * 9, g[1], z[0] - afara * 11, jos);
      c.quadraticCurveTo(z[0], jos + 3, z[0] + afara * 15, jos); c.bezierCurveTo(g[0] + afara * 17, g[1] + 6, g[0] + afara * 16, g[1] - 8, s[0] + afara * 11, s[1] - 5); c.closePath(); c.fill();
      linie(c, `M${z[0] - afara * 10},${jos - 1} Q${z[0]},${jos + 2} ${z[0] + afara * 14},${jos - 1}`, nuanta(q, -0.24), 2);
      const x = g[0] + afara * 8, y = g[1] - 5;
      c.save(); c.translate(x, y); c.rotate(-afara * 0.08); c.fillStyle = nuanta(q, -0.15); c.beginPath(); c.roundRect(-5.5, -5, 11, 14, 2); c.fill(); linie(c, 'M-5.500,-1.500 H5.500', nuanta(q, -0.34), 1.6); c.restore();
    }
    plin(c, `M${-18 + p.hx},${-67 + p.hy} h36 v13 h-36 Z`, nuanta(q, -0.14));
  }
  const b = CULORI[baza];
  const maneca = (w, culoare) => { for (const i of [0, 1]) membru(c, brat[i], w, culoare); };
  const manseta = (w, culoare) => { for (const [, cot, m] of brat) { const d = Math.hypot(m[0] - cot[0], m[1] - cot[1]) || 1, k = 5 / d; membru(c, [[lin(m[0], cot[0], k), lin(m[1], cot[1], k)], m], w, culoare); } };
  const mainile = () => { for (const [x, y] of mana) cerc(c, x, y, 5.2, PIELE); };
  const TORS = 'M-18,-103 C-10,-107 10,-107 18,-103 C22,-90 19,-72 19,-58 C10,-55 -10,-55 -19,-58 C-19,-72 -22,-90 -18,-103 Z';
  if (!doar) {
    maneca(12, maneci ?? nuanta(b, -0.05)); mainile();
    torsul(() => { plin(c, TORS, b); if (!spate) { cerc(c, 0, -105, 7, PIELE, 5); linie(c, 'M-8,-105 Q0,-97 8,-105', guler ?? nuanta(b, -0.14), guler ? 3.5 : 2.5); } linie(c, 'M-12,-94 V-62 M-4,-94 V-62 M4,-94 V-62 M12,-94 V-62', nuanta(b, -0.07), 1.2); });
  }
  if (scurti && are('fusta') && arata('fusta')) {
    const q = CULORI[are('fusta').c], x0 = p.hx, y0 = p.hy;
    for (const i of [0, 1]) {
      const [s, g] = picior[i], a = i ? 1 : -1, l = Math.hypot(g[0] - s[0], g[1] - s[1]) || 1, nx = ((g[1] - s[1]) / l) * a, ny = (-(g[0] - s[0]) / l) * a, jos = [g[0] + nx * 12, g[1] + ny * 12, g[0] - nx * 9, g[1] - ny * 9];
      const d = P(`M${x0 - a},${-68 + y0} H${x0 + 17 * a} L${jos[0]},${jos[1]} L${jos[2]},${jos[3]} L${x0 - a},${-49 + y0} Z`);
      plin(c, d, tes('fusta', i ? q : nuanta(q, -0.08))); linie(c, `M${jos[0]},${jos[1]} L${jos[2]},${jos[3]}`, nuanta(q, -0.25), 2.5);
      c.save(); c.clip(d); for (let k = 0; k < 16; k++) cerc(c, x0 + ((k * 37) % 48) - 24, -60 + y0 + ((k * 23) % 26), k % 3 ? 0.9 : 1.7, 'rgba(255,255,255,.85)'); c.restore();
    }
    linie(c, `M${x0 - 17},${-67 + y0} H${x0 + 17}`, nuanta(q, -0.25), 4);
  } else if (are('fusta') && arata('fusta')) {
    const v = p.hx * 0.9, lat = 27 + Math.abs(p.y) * 0.18, jos = -35 + p.hy - Math.abs(p.y) * 0.12;
    c.save(); c.translate(p.hx, 0);
    const d = P(`M-17,${-68 + p.hy} H17 L${lat - v},${jos} Q0,${jos + 8} ${-lat - v},${jos} Z`);
    plin(c, d, cul('fusta')); linie(c, `M-17,${-67 + p.hy} H17`, nuanta(CULORI[are('fusta').c], -0.25), 4);
    linie(c, `M-7,${-62 + p.hy} L${-11 - v},${jos + 2} M7,${-62 + p.hy} L${11 - v},${jos + 2}`, 'rgba(0,0,0,.12)', 1.5);
    c.clip(d); for (let i = 0; i < 16; i++) cerc(c, ((i * 37) % 48) - 24, -60 + p.hy + ((i * 23) % 26), i % 3 ? 0.9 : 1.7, 'rgba(255,255,255,.85)');
    c.restore();
  }
  if (are('geaca') && arata('geaca')) {
    const g = CULORI[are('geaca').c];
    maneca(21, tes('geaca', nuanta(g, -0.07))); manseta(17, nuanta(g, -0.2)); if (!doar) mainile();
    torsul(() => {
      plin(c, 'M-22,-104 C-12,-109 12,-109 22,-104 C30,-92 29,-66 30,-46 C12,-41 -12,-41 -30,-46 C-29,-66 -30,-92 -22,-104 Z', cul('geaca'));
      linie(c, 'M-28,-64 Q0,-59 28,-64', '#F3F5F7', 4.5);
      if (!spate) { if (!doar) plin(c, 'M-7,-107 L0,-91 L7,-107 Z', b); linie(c, 'M0,-91 V-44', nuanta(g, -0.35), 2); linie(c, 'M-9,-107 L0,-90 L9,-107', nuanta(g, -0.2), 4); linie(c, 'M-22,-54 H-11 M11,-54 H22', nuanta(g, -0.3), 2.2); }
    });
  }
  if (are('jacheta') && arata('jacheta')) {
    const g = CULORI[are('jacheta').c];
    maneca(20, tes('jacheta', nuanta(g, -0.1))); manseta(16, nuanta(g, -0.28)); if (!doar) mainile();
    torsul(() => {
      plin(c, 'M-22,-104 C-12,-109 12,-109 22,-104 C30,-93 28,-76 28,-58 H-28 C-28,-76 -30,-93 -22,-104 Z', cul('jacheta'));
      linie(c, 'M-26,-59 H26', nuanta(g, -0.28), 5);
      if (!spate) { if (!doar) plin(c, 'M-7,-107 L0,-88 L7,-107 Z', b); linie(c, 'M0,-88 V-61', nuanta(g, -0.35), 1.5); linie(c, 'M-10,-107 L-1,-88 M10,-107 L1,-88', nuanta(g, -0.22), 4); linie(c, 'M-20,-86 H-9 V-76 H-20 Z M9,-86 H20 V-76 H9 Z', nuanta(g, 0.35), 1.3); }
      else linie(c, 'M-22,-90 H22', nuanta(g, 0.3), 1.3);
    });
  }
  if (are('hanorac') && arata('hanorac')) {
    const g = CULORI[are('hanorac').c];
    maneca(22, tes('hanorac', nuanta(g, -0.08))); manseta(15, nuanta(g, -0.24)); if (!doar) mainile();
    torsul(() => {
      plin(c, 'M-23,-104 C-12,-109 12,-109 23,-104 C32,-90 31,-68 30,-52 C28,-42 -28,-42 -30,-52 C-31,-68 -32,-90 -23,-104 Z', cul('hanorac'));
      linie(c, 'M-27,-47.500 Q0,-42 27,-47.500', nuanta(g, -0.24), 6);
      if (spate) { plin(c, 'M-17,-107 C-19,-84 19,-84 17,-107 Z', nuanta(g, -0.14)); return; }
      plin(c, 'M-12,-72 H12 L18,-55 C10,-52 -10,-52 -18,-55 Z', nuanta(g, -0.13)); linie(c, 'M-12,-72 L-18,-56 M12,-72 L18,-56', nuanta(g, -0.32), 1.8);
      plin(c, 'M-18,-109 C-11,-90 11,-90 18,-109 C24,-101 16,-90 0,-87 C-16,-90 -24,-101 -18,-109 Z', nuanta(g, -0.17));
      linie(c, 'M-5,-90 V-79 M5,-90 V-77', '#FFFFFF', 1.8);
    });
  }
  if (are('borseta') && arata('borseta')) {
    const g = CULORI[are('borseta').c], y = -66 + p.hy;
    c.save(); c.translate(p.hx * 0.8, 0);
    linie(c, `M-20,${y} Q0,${y + 5} 20,${y}`, nuanta(g, -0.35), 4);
    if (!spate) { plin(c, `M-12,${y - 2} h24 q5,1 3,8 q-2,9 -8,9 h-14 q-6,0 -8,-9 q-2,-7 3,-8 Z`, cul('borseta')); linie(c, `M-9,${y + 3} H9`, nuanta(g, -0.4), 1.6); linie(c, `M-10,${y + 9} q1,3 4,4`, 'rgba(255,255,255,.75)', 2); }
    c.restore();
  }
  if (are('fular') && arata('fular')) torsul(() => {
    const g = CULORI[are('fular').c];
    if (!spate) { plin(c, 'M6,-102 L16,-101 L15,-70 L5,-71 Z', tes('fular', nuanta(g, -0.12))); linie(c, 'M7,-76 L15,-75', '#FFFFFF', 2); }
    plin(c, 'M-15,-109 C-8,-102 8,-102 15,-109 C19,-104 18,-97 13,-95 C6,-91 -6,-91 -13,-95 C-18,-97 -19,-104 -15,-109 Z', cul('fular'));
    linie(c, 'M-12,-101 Q0,-95 12,-101', nuanta(g, -0.2), 1.6);
  });

  if (!doar) capul(() => {
    if (scurt) for (const s of [-20, 20]) { cerc(c, s, -122, 4.6, PIELE, 6); cerc(c, s, -122, 2.2, nuanta(PIELE, -0.16), 3.4); }
    if (scurt && spate) { cerc(c, 0, -125, 19, PIELE, 20); plin(c, 'M-19,-119 C-25,-155 25,-155 19,-119 C13,-109 -13,-109 -19,-119 Z', PAR); linie(c, 'M-9,-139 C-12,-131 -12,-124 -10,-117 M9,-139 C12,-131 12,-124 10,-117', PAR2, 1.6); return; }
    if (spate) { plin(c, PARUL, PAR); linie(c, 'M-14,-140 C-18,-116 -16,-100 -18,-88 M0,-146 V-86 M14,-140 C18,-116 16,-100 18,-88', PAR2, 2); return; }
    cerc(c, 0, -125, 19, PIELE, 20);
    cerc(c, -12, -117, 4, 'rgba(226,120,110,.35)', 3); cerc(c, 12, -117, 4, 'rgba(226,120,110,.35)', 3);
    const x = p.privX, y = -124 + p.privY * 0.5;
    if (p.ochi > 0.4) { for (const s of [-8.5, 8.5]) { cerc(c, s, y, 3.6, '#FFFFFF', 4); cerc(c, s + x, y + p.privY * 0.4, 2.6, '#2C1810', 3); cerc(c, s + x + 0.9, y - 1.2 + p.privY * 0.4, 0.9, '#FFFFFF'); } }
    else linie(c, `M-12,${y} Q-8.5,${y + 2.5} -5,${y} M5,${y} Q8.5,${y + 2.5} 12,${y}`, '#2C1810', 1.8);
    linie(c, 'M-13,-131.5 Q-9,-134 -4.5,-132 M4.5,-132 Q9,-134 13,-131.5', PAR, 2.2);
    c.strokeStyle = fel.ochelari; c.lineWidth = 1.7;
    if (fel.ochelari) for (const s of [-15.5, 2.5]) { c.beginPath(); c.roundRect(s, -130, 13, 11.5, 4.5); c.stroke(); }
    if (fel.ochelari) linie(c, 'M-2.500,-125.500 H2.500', fel.ochelari, 1.7);
    linie(c, 'M-1.500,-118 Q0,-116.500 1.500,-118', '#C98A68', 1.5);
    const z = p.zambet;
    if (z > 0.9) { plin(c, 'M-7,-113.500 Q0,-104 7,-113.500 Q0,-111.500 -7,-113.500 Z', '#8A3B2E'); linie(c, 'M-7,-113.500 Q0,-111 7,-113.500', '#8A3B2E', 1.4); }
    else linie(c, `M-6,-112 Q${1},${-112 + 5 * z} 6.500,${-112.500 - z}`, '#8A3B2E', 1.8);
    if (scurt) { plin(c, 'M-19.500,-122 C-25,-156 25,-156 19.500,-122 C18,-129 17,-134 13,-137 C6,-139 -6,-139 -13,-137 C-17,-134 -18,-129 -19.500,-122 Z', PAR); linie(c, 'M-10,-144 L-8,-140 M-3,-146 L-1.500,-141.500 M4,-146 L5,-141.500 M11,-143.500 L11,-140', PAR2, 1.6); return; }
    plin(c, 'M-20,-121 C-25,-158 25,-158 20,-121 C17,-134 9,-140 -1,-142 C-10,-140 -17,-133 -20,-121 Z', PAR);
    linie(c, 'M-1,-149 C-9,-146 -15,-140 -18,-131 M4,-148 C11,-145 15,-139 18,-131', PAR2, 1.6);
    if (fel.cercei) { cerc(c, -20, -115, 1.4, '#E8B84A'); cerc(c, 20, -115, 1.4, '#E8B84A'); }
  });
  if (are('sapca') && arata('sapca')) capul(() => {
    const g = CULORI[are('sapca').c];
    plin(c, 'M-22,-137 C-23,-163 23,-163 22,-137 C12,-141 -12,-141 -22,-137 Z', cul('sapca'));
    linie(c, 'M0,-156 V-141 M-10,-154 C-13,-149 -13,-145 -13,-140 M10,-154 C13,-149 13,-145 13,-140', nuanta(g, -0.2), 1.4); cerc(c, 0, -157, 2.2, nuanta(g, -0.25));
    if (!spate) plin(c, 'M-22,-138 C-12,-143 12,-143 22,-138 C19,-130 -19,-130 -22,-138 Z', nuanta(g, -0.22));
  });
  if (are('fes') && arata('fes')) capul(() => {
    const g = CULORI[are('fes').c];
    plin(c, 'M-22,-139 C-24,-168 24,-168 22,-139 Z', cul('fes')); linie(c, 'M-11,-158 L-12,-146 M0,-161 V-146 M11,-158 L12,-146', nuanta(g, -0.16), 2);
    linie(c, 'M-20,-139 Q0,-144 20,-139', nuanta(g, 0.45), 8); cerc(c, 0, -165, 6.5, '#FFFFFF'); cerc(c, 2, -164, 3, '#E3E3EA');
  });
  if (puls !== null) { c.globalAlpha = 1 - puls; c.strokeStyle = '#FFFFFF'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, puls ? -84 : -84, 34 + 26 * puls, 60 + 26 * puls, 0, 0, TAU); c.stroke(); }
  c.restore();
}

const INCADRARE = { sapca: [0, -146, 56], fes: [0, -153, 58], geaca: [0, -76, 98], jacheta: [0, -83, 96], hanorac: [0, -77, 100], fusta: [0, -51, 62], pantaloni: [0, -32, 78], fular: [0, -90, 50], borseta: [0, -59, 50] };
function incaltare(c, id, g, m) {
  const sus = id === 'cizme' ? -34 : -25;
  for (const [x, y, q] of [[7, -5, nuanta(g, -0.18)], [-4, 3, g]]) {
    c.save(); c.translate(x, y);
    plin(c, `M-11,${sus} H5 C5,-14 8,-10 17,-7 C22,-5 22,-1 21,3 H-12 C-13,-10 -10,-18 -11,${sus} Z`, tesatura(q, m));
    if (id === 'cizme') { linie(c, 'M-12,4 H20', nuanta(g, -0.45), 4); linie(c, `M-10,${sus + 4} H4`, nuanta(g, -0.3), 2.5); linie(c, 'M-5,-26 V-14', 'rgba(255,255,255,.7)', 2.5); }
    else { linie(c, 'M-12,5 H20', '#9AA0AA', 7); linie(c, 'M-12,5 H20', '#FFFFFF', 4); linie(c, 'M1,-19 L6,-21 M2,-13 L8,-15 M7,-8 L12,-11', '#FFFFFF', 2); plin(c, 'M-4,-15 l1.500,3.500 3.500,1.500 -3.500,1.500 -1.500,3.500 -1.500,-3.500 -3.500,-1.500 3.500,-1.500 Z', '#FFFFFF'); }
    c.restore();
  }
}
export function icoana(c, id, culoare, marime, m) {
  if (id === 'cizme' || id === 'bascheti') { c.save(); c.translate(marime / 2, marime / 2); c.scale(marime / 52, marime / 52); c.translate(-6, id === 'cizme' ? 16 : 11); incaltare(c, id, CULORI[culoare], m); c.restore(); return; }
  const [x, y, w] = INCADRARE[id];
  const k = marime / w;
  c.save(); c.translate(marime / 2 - x * k, marime / 2 - y * k); c.scale(k, k);
  papusa(c, pune({ mlx: -34, mly: -66, mrx: 34, mry: -66, plx: -13, prx: 13 }), { x: { p: id, c: culoare, m } }, { doar: id });
  c.restore();
}

// ---------- animale ----------
const fularMic = (c, y, g, k = 1) => { c.save(); c.translate(0, y); c.scale(k, k); plin(c, 'M-13,-4 C-5,2 5,2 13,-4 L13,3 C5,9 -5,9 -13,3 Z', g); plin(c, 'M4,4 L12,17 L4,16 Z', nuanta(g.startsWith('#') ? g : '#8A63D2', -0.15)); c.restore(); };

export function labrador(c, { coada = 0, cap = 0, y = 0, clipit = 0, sare = 0, fular = null } = {}) {
  c.save(); c.translate(0, y);
  const cx = 24 + Math.cos(coada) * 5, cy = -30 + Math.sin(coada) * 7;
  linie(c, `M12,-10 C24,-9 ${cx + 3},${cy + 12} ${cx},${cy}`, '#E3C48E', 6.5);
  cerc(c, 0, -21, 18, '#E6CC9A', 22); cerc(c, 0, -42, 11, '#EBD3A4', 13); cerc(c, 0, -26, 10.5, '#F8EBCF', 19);
  c.fillStyle = '#F3E1BB'; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(s < 0 ? -11 - sare * 4 : 3 + sare * 4, -26 - sare * 8, 8, 27, 4); c.fill(); }
  if (fular) fularMic(c, -42, fular, 1.05); else linie(c, 'M-11,-43 Q0,-37 11,-43', '#6B7686', 3);
  c.save(); c.translate(0, -45); c.rotate(cap); c.translate(0, 34);
  cerc(c, 0, -46, 14, '#F0DDB5');
  const u = sare * 6;
  plin(c, `M-11,-55 C-22,${-54 - u} -21,${-36 - u} -15,${-33 - u} C-11,-36 -10,-46 -11,-55 Z`, '#D2A968'); plin(c, `M11,-55 C22,${-54 - u} 21,${-36 - u} 15,${-33 - u} C11,-36 10,-46 11,-55 Z`, '#D2A968');
  cerc(c, 0, -40, 9, '#FBF3E0', 7); plin(c, 'M-3,-36 H3 V-31 Q0,-28 -3,-31 Z', '#E27C8C');
  if (clipit) linie(c, 'M-8,-49 Q-5.500,-47 -3,-49 M3,-49 Q5.500,-47 8,-49', '#2C1810', 1.6); else { cerc(c, -5.5, -49, 2, '#2C1810'); cerc(c, 5.5, -49, 2, '#2C1810'); cerc(c, -4.900, -49.700, 0.7, '#FFFFFF'); cerc(c, 6.100, -49.700, 0.7, '#FFFFFF'); }
  cerc(c, 0, -43, 3.4, '#2C1810', 2.4);
  c.restore(); c.restore();
}

export function pisica(c, blana, { coada = 0, clipit = 0, doarme = 0, fular = null, privY = 0 } = {}) {
  const [baza, alb] = blana === 'neagra' ? ['#2B2B33', '#FFFFFF'] : ['#E0A36A', '#FFF9EF'];
  c.save();
  if (doarme) {
    const r = Math.sin(coada) * 0.8;
    cerc(c, 0, -10, 22, baza, 11 + r * 0.6); cerc(c, 4, -5, 13, alb, 5); linie(c, 'M18,-6 C10,3 -8,2 -16,-1', baza, 6);
    cerc(c, -13, -13, 9.5, baza); plin(c, 'M-21,-16 L-20,-27 L-13,-21 Z', baza); plin(c, 'M-5,-16 L-6,-27 L-12,-21 Z', baza); plin(c, 'M-13,-17 L-8,-8 C-11,-4 -15,-4 -18,-8 Z', alb);
    linie(c, 'M-19,-13.500 q2,1.800 4,0 M-11,-13.500 q2,1.800 4,0', blana === 'neagra' ? '#C9D86A' : '#5A3A20', 1.4);
    c.restore(); return;
  }
  const a = Math.sin(coada) * 9;
  if (blana === 'neagra') { c.shadowColor = 'rgba(255,215,130,.9)'; c.shadowBlur = 7; }
  if (coada !== null) linie(c, `M8,-5 C24,-4 ${24 + a * 0.4},-22 ${18 + a},${-28 - Math.abs(a) * 0.3}`, baza, 5);
  cerc(c, 0, -13, 11.5, baza, 14); cerc(c, 0, -32, 11.5, baza); plin(c, 'M-11,-33 L-10,-48 L-2,-39 Z', baza); plin(c, 'M11,-33 L10,-48 L2,-39 Z', baza);
  c.shadowBlur = 0;
  cerc(c, 0, -11, 6, alb, 11); cerc(c, -5, -1, 4, alb, 2.5); cerc(c, 5, -1, 4, alb, 2.5); plin(c, 'M0,-38 L6.500,-26 C3,-21 -3,-21 -6.500,-26 Z', alb);
  if (clipit) linie(c, 'M-7.500,-33 q2.700,2.200 5.400,0 M2.100,-33 q2.700,2.200 5.400,0', blana === 'neagra' ? '#C9D86A' : '#5A3A20', 1.5);
  else for (const s of [-4.8, 4.8]) { cerc(c, s, -33, 2.5, '#C9D86A'); cerc(c, s, -33 + privY, 1.1, '#1A1A1A', 1.6); }
  cerc(c, 0, -28.500, 1.4, '#E27C8C');
  if (fular) fularMic(c, -22, fular, 0.8);
  c.restore();
}

// ---------- icoane de tema, pentru butoane si cartonase ----------
export const TEME = {
  ploaie: '<path d="M4 13a8 8 0 0 1 16 0z" fill="#3D78D6"/><path d="M12 13v6a2 2 0 0 1-4 0" fill="none" stroke="#1F3F7A" stroke-width="1.800" stroke-linecap="round"/><path d="M5 3l-1 2.500M19 3l-1 2.500M12 1v2.500" stroke="#7FA9E8" stroke-width="1.800" stroke-linecap="round"/>',
  zapada: '<g stroke="#5B9BE0" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17"/><path d="M9 4l3 2.500L15 4M9 20l3-2.500 3 2.500" fill="none"/></g>',
  meci: '<path d="M5.500 3c5-3 10 3 17 0v12.500c-7 3-12-3-17 0z" fill="#F08A3C"/><path d="M5.500 8.100c5-3 10 3 17 0v2.300c-7 3-12-3-17 0z" fill="#7A3A10"/><path d="M4.500 2v20.500" fill="none" stroke="#7A3A10" stroke-width="2.200" stroke-linecap="round"/>',
  concert: '<path d="M9 18V5l11-2v12" fill="none" stroke="#6A46B8" stroke-width="2.400"/><ellipse cx="6.500" cy="18" rx="3.500" ry="2.800" fill="#6A46B8"/><ellipse cx="17.500" cy="15" rx="3.500" ry="2.800" fill="#6A46B8"/>',
  petrecere: '<path d="M8 13c-6-3-4-11 1.500-11S16 10 8 13z" fill="#D8344F"/><path d="M15 16c-5-2-4-9 1-9s6 7-1 9z" fill="#F2C230"/><path d="M8 13c1 4 3 5 3 9M15 16c-1 2-3 3-4 6" fill="none" stroke="#5E5E5E" stroke-width="1.300"/>',
};
export const temaSvg = (s, m) => `<svg viewBox="0 0 24 24" width="${m}" height="${m}" aria-hidden="true">${TEME[s]}</svg>`;
