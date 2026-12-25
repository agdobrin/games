import * as D from './desen.js';
import * as G from './gradina.js';

const { TAU } = D;
let cache = { cheie: '' };

function fundal(c, W, H, v, orizont) {
  const { u, m, vreme, loc, cer } = v, cheie = [W, H, u, m, orizont, vreme, loc, cer, c.canvas.width].join();
  if (cache.cheie !== cheie) {
    const k = c.canvas.width / W, p = document.createElement('canvas');
    p.width = c.canvas.width; p.height = c.canvas.height;
    const q = p.getContext('2d');
    q.scale(k, k);
    G.fundal(q, W, H, v, orizont, vreme, loc);
    cache = { cheie, panza: p };
  }
  c.drawImage(cache.panza, 0, 0, W, H);
}
const la = (c, x, y, k, f) => { c.save(); c.translate(x, y); c.scale(k, k); f(); c.restore(); };
const umbra = (c, x, y, rx, ry, a = 0.22) => { c.fillStyle = `rgba(20,24,40,${a})`; c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU); c.fill(); };
const ghiveciIntors = (c, x, y, k) => la(c, x, y, k, () => { c.fillStyle = '#8F4A31'; c.fillRect(-19, -7, 38, 7); c.fillStyle = '#A5573A'; c.beginPath(); c.moveTo(-12, -24); c.lineTo(12, -24); c.lineTo(17, -6); c.lineTo(-17, -6); c.fill(); });

export function stea(c, x, y, r, plina = true) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.48 : r, a = -Math.PI / 2 + (i * Math.PI) / 5; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.closePath(); c.fillStyle = plina ? '#FFC93C' : 'rgba(31,47,85,.35)'; c.fill(); c.lineWidth = Math.max(1.2, r * 0.14); c.lineJoin = 'round'; c.strokeStyle = plina ? '#8A5A08' : 'rgba(255,246,228,.7)'; c.stroke();
}

const loculCriticului = ({ u, m }) => G.margineaCasei(u, m) - 58 * u;
function criticul(c, orizont, v) {
  la(c, loculCriticului(v), orizont + 6 * v.u, 1.2 * v.u, () => D.pisica(c, 'portocalie', { coada: v.ms / 700, doarme: v.criticDoarme, clipit: v.criticClipit ?? (v.ms % 5200 < 260), privY: 0.4 }));
}

// Cu personaj 3D, spatele merge pe panza de sub el (`v.spate`), iar `v.papusa` il deseneaza intre cele doua.
const papusa = (c, v, x, y, scara, poza, stare) => (v.papusa ? v.papusa({ x, y, scara, ...stare }) : la(c, x, y, scara, () => D.papusa(c, poza, v.tinuta, { baza: v.baza, blugi: v.blugi })));

// Ce face fiecare animal 3D in cadrul acesta; `la` e secunda din miscare. `null` inseamna ca nu se vede.
function animalele(v, { catel, toba, critic }) {
  const s = v.ms / 1000, linga = critic?.clipit ?? (v.criticClipit ? Math.sin(Math.min(1, Math.max(0, (v.reactie[1] - 0.3) / 1.3)) * Math.PI) : undefined);
  v.lume.misca(v.ms, {
    catel: { nume: 'stat', la: s, ...catel },
    toba: toba && { nume: 'sezut', la: s + 0.9, ...toba },
    critic: { nume: v.criticDoarme ? 'doarme' : 'sezut', la: s, forme: { vesel: 0 }, ...critic, clipit: v.criticDoarme ? 1 : linga },
  });
}

// Cate unitati din desenul papusii sunt de la talpi la becurile de sus din gradina 3D, asa cum le vede camera podiumului.
export const PANA_LA_BECURI = { telefon: 261, laptop: 224 };
const cerul = (v) => ({ vreme: v.vreme, loc: v.loc, noapte: v.cer });
function imbracare3d(c, W, H, v) {
  const g = v.lume;
  g.vedere('imbracare', { ...cerul(v), x: v.m, y: v.picioare, scara: v.scara, lat: v.larg > 1 });
  g.becuri(v.aprinse ?? 0);
  animalele(v, { catel: v.catelBucuros ? { nume: 'bucuros' } : v.hainaNoua < 1200 ? { nume: 'inclina', la: v.hainaNoua / 1000, odata: true } : null, toba: v.tobaPeHaina ? null : {} });
  papusa(c, v, v.m, v.picioare, v.scara, v.poza);
}
export function imbracare(fata, W, H, v) {
  if (v.lume) return imbracare3d(fata, W, H, v);
  let c = v.spate ?? fata;
  const { u, m, larg } = v, orizont = Math.round(Math.min(H * 0.43, v.picioare - 118 * u));
  fundal(c, W, H, v, orizont);
  G.alee(c, v, orizont, H, 0, v.vreme === 'zapada');
  G.ghirlanda(c, W, u, v.ghirlanda, v.aprinse ?? 0, null, 999);
  criticul(c, orizont, v);
  const cx = m - 139 * u * larg, gx = m + 147 * u * larg, gy = v.picioare - 92 * u;
  umbra(c, gx, gy, 24 * u, 6 * u); ghiveciIntors(c, gx, gy, 1.05 * u);
  if (!v.tobaPeHaina) la(c, gx, gy - 24 * u, 0.9 * u, () => D.pisica(c, 'neagra', { coada: v.ms / 300, clipit: v.ms % 4300 < 160 }));
  umbra(c, m, v.picioare + 3, 34 * v.scara, 6 * v.scara);
  papusa(c, v, m, v.picioare, v.scara, v.poza);
  c = fata;
  umbra(c, cx + 2 * u, v.picioare + 2, 38 * u, 8 * u);
  la(c, cx, v.picioare, Math.min(1.75 * u, (v.picioare - orizont - 4 * u) / 72), () => D.labrador(c, { coada: v.ms / (v.catelBucuros ? 55 : 190), cap: v.catelBucuros ? 0.16 : Math.sin(v.ms / 1700) * 0.07, clipit: v.ms % 3700 < 140 }));
  G.vremea(c, W, H, v.vreme, v.ms);
}

const FEL = ['stanga', 'sus', 'dreapta'];
function sageata(c, fel, r) {
  c.rotate({ stanga: Math.PI, sus: -Math.PI / 2, jos: Math.PI / 2 }[fel] ?? 0);
  c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(r * 0.3, -r * 0.7); c.lineTo(r, 0); c.lineTo(r * 0.3, r * 0.7); c.stroke();
}
function tasta(c, x, y, lat, inalt, u, apasata = false) {
  const jos = apasata ? 0 : 3 * u;
  c.fillStyle = '#B9AD94'; c.beginPath(); c.roundRect(x - lat / 2, y - inalt / 2 + 3 * u, lat, inalt, 5 * u); c.fill();
  c.fillStyle = '#FFFFFF'; c.strokeStyle = '#1F2F55'; c.lineWidth = 1.6 * u; c.beginPath(); c.roundRect(x - lat / 2, y - inalt / 2 + 3 * u - jos, lat, inalt, 5 * u); c.fill(); c.stroke();
  return y + 3 * u - jos;
}
function spatiu(c, x, y, u, apasata) {
  const q = tasta(c, x, y, 92 * u, 22 * u, u, apasata);
  c.strokeStyle = '#1F2F55'; c.lineWidth = 2.4 * u; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - 20 * u, q - 2 * u); c.lineTo(x - 20 * u, q + 4 * u); c.lineTo(x + 20 * u, q + 4 * u); c.lineTo(x + 20 * u, q - 2 * u); c.stroke();
}
let cartonase = [];
export const cartonasul = (x, y) => cartonase.find((q) => Math.max(Math.abs(x - q.x), Math.abs(y - q.y)) <= q.m)?.fel ?? null;
export const elibereaza = () => { if (cache.panza) cache.panza.width = cache.panza.height = 0; cache = { cheie: '' }; };

function locurile({ u, m, picioare, scara, larg, lume }) {
  const sus = picioare - 176 * scara, dx = 147 * u * larg, scurt = lume && larg > 1;
  return { stanga: [m - dx, sus + 120 * u], dreapta: [m + dx, sus + 120 * u], sus: [m, sus - (scurt ? 28 : 18) * u], jos: [m, picioare + (scurt ? 62 : 76) * u] };
}
function deget(c, x, y, u, apasat) {
  la(c, x, y + (apasat ? 0 : 9 * u), 1.25 * u, () => {
    c.beginPath(); c.moveTo(-5.5, 5.5); c.arc(0, 5.5, 5.5, Math.PI, 0); c.lineTo(5.5, 19); c.lineTo(14.5, 21); c.bezierCurveTo(18.5, 22, 20.5, 25, 20, 29); c.lineTo(18, 42); c.lineTo(-2, 42); c.lineTo(-11, 30); c.bezierCurveTo(-13, 26, -9, 23, -5.5, 26); c.closePath();
    c.fillStyle = '#FFFFFF'; c.strokeStyle = '#1F2F55'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.fill(); c.stroke();
  });
}
// Mesajul sta sub cerc. Cand acolo e cartonasul dansului de jos, trece langa el, iar pe telefon, unde nu are loc, deasupra celui de sus.
function pastila(c, v, { text, a, ferit }) {
  const { u } = v, scurt = v.lume && v.larg > 1;
  c.save(); c.globalAlpha = a; c.font = `800 ${17 * u}px -apple-system, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const l = c.measureText(text).width + 26 * u, { sus, jos } = locurile(v), langa = ferit && v.larg > 1;
  const x = langa ? jos[0] + 58 * u + l / 2 : v.m, y = langa ? jos[1] : ferit ? sus[1] - 68 * u : v.picioare + (scurt ? 84 : 92) * u;
  c.fillStyle = '#FFF6E4'; c.beginPath(); c.roundRect(x - l / 2, y - 16 * u, l, 32 * u, 16 * u); c.fill();
  c.fillStyle = '#1F2F55'; c.fillText(text, x, y + u); c.restore();
}
function siluete(c, v) {
  const { u } = v, m = 38 * u, loc = locurile(v);
  for (const fel of v.dansJos ? [...FEL, 'jos'] : FEL) {
    const ales = v.dansul.ales === fel;
    if (v.dansul.ales && !ales) continue;
    const [x, y] = loc[fel], k = (0.75 + 0.25 * Math.min(1, v.dansul.p * 4)) * (ales ? 1.12 : 1);
    cartonase.push({ fel, x, y, m: m + 10 * u });
    la(c, x, y, k, () => {
      c.fillStyle = ales ? '#F08A3C' : 'rgba(255,246,228,.95)'; c.beginPath(); c.roundRect(-m, -m, 2 * m, 2 * m, 18 * u); c.fill();
      const drept = fel === 'sus' || fel === 'jos', q = (drept ? 0.27 : 0.33) * u; c.save(); c.translate((fel === 'stanga' ? 6 : fel === 'dreapta' ? -6 : 0) * u, (fel === 'jos' ? 18 : 33) * u); c.scale(q, q);
      const p = D.dans(fel, { sus: 0.5, stanga: 0.36, dreapta: 0.3, jos: 0.4 }[fel], 0); p.x = p.y = 0; if (fel === 'dreapta') p.sx = 0.2;
      D.papusa(c, p, v.tinuta, { baza: v.baza, blugi: v.blugi }); c.restore();
      c.strokeStyle = '#1F2F55'; c.lineWidth = 4.5 * u; c.lineCap = c.lineJoin = 'round';
      c.save(); c.translate(fel === 'stanga' ? -m + 13 * u : fel === 'dreapta' ? m - 13 * u : 0, fel === 'sus' ? -m + 12 * u : fel === 'jos' ? m - 11 * u : 0);
      if (v.taste) { c.translate(0, fel === 'sus' ? 4 * u : 0); tasta(c, 0, 0, 23 * u, 23 * u, u, ales); c.strokeStyle = '#1F2F55'; c.lineWidth = 3 * u; c.lineCap = c.lineJoin = 'round'; }
      sageata(c, fel, (v.taste ? 6 : 8) * u); c.restore();
    });
  }
}
function inelDesenat(c, x, y, r, w, culoare, a) { c.globalAlpha = a; c.strokeStyle = culoare; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, Math.max(0, r), Math.max(0, r * 0.32), 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }

export function podium(fata, W, H, v) {
  let c = v.spate ?? fata;
  const { u, m: x, larg } = v, orizont = Math.round(H * 0.46), y = v.picioare, r0 = 62 * u, cx = x - 135 * u * larg, gx = x + 141 * u * larg;
  const g = v.lume, inel = g ? (_, ...q) => g.inel(...q) : inelDesenat;
  if (g) {
    g.vedere('podium', { ...cerul(v), x, y, scara: v.scara, lat: larg > 1, departe: v.raspuns ? 0 : v.departe });
    g.ritm(v.raspuns ? 0 : Math.max(0, 1 - 2.5 * (v.b - Math.floor(v.b))));
    g.becuri(v.aprinse);
  } else {
    fundal(c, W, H, v, orizont);
    G.alee(c, v, orizont, H, v.drum * 0.5, v.vreme === 'zapada');
    G.ghirlanda(c, W, u, v.ghirlanda, v.aprinse, null, v.clipa);
    criticul(c, orizont, v);
  }
  if (!v.raspuns) {
    inel(c, x, y, r0, 8.6 * u, '#1F2F55', 0.85);
    inel(c, x, y, r0, 5 * u, '#FFFFFF', 0.95);
    for (const i of v.inele) inel(c, x, y, D.lin(168 * u, r0, Math.min(1, i.p)), (i.p >= 1 ? 9 : 6) * u, i.dans ? '#F08A3C' : '#FFD76A', Math.min(1, i.p * 5));
    if (v.clipa < 320) inel(c, x, y, r0 + (v.clipa / 320) * 70 * u, 8 * u * (1 - v.clipa / 320) + 1, '#FFFFFF', 1 - v.clipa / 320);
    if (v.taste && v.inele.some((i) => !i.dans)) spatiu(g ? fata : c, x, y + 51 * u, u, v.inele[0].p >= 0.92);
  }
  if (!g) umbra(c, x + v.poza.x * v.scara, y + 3, 34 * v.scara, 6 * v.scara);
  if (g) {
    const re = v.reactie ?? [0, 0, 0], incantat = (i) => (v.stele?.[i] === 3 ? Math.min(1, Math.max(0, re[i] * 2)) : 0), pas = v.b * 0.6;
    // Botul atinge mingea la secunda 0,2667 din miscare.
    const nota = re[0] * 0.6, impinge = v.loc === 'meci' && nota > 0 && nota < 0.6, sperie = !v.raspuns && v.ratat < 500;
    if (v.loc === 'meci') g.minge(nota - 0.2667);
    animalele(v, {
      catel: impinge ? { nume: 'impins', la: nota, odata: true } : v.clipa < 700 || (re[0] > 0 && v.stele[0] > 1) ? { nume: 'bucuros', la: pas } : null,
      toba: sperie ? { nume: 'tresare', la: v.ratat / 1000, odata: true, trecere: 60, forme: { mirat_critic: Math.sin((v.ratat / 500) * Math.PI) }, clipit: 0 } : { nume: v.raspuns && !(re[2] > 0 && v.stele[2] > 1) ? 'sezut' : 'bate', la: pas, forme: { vesel: incantat(2) } },
      critic: { forme: { vesel: incantat(1) } },
    });
  }
  papusa(c, v, x, y, v.scara, v.poza);
  c = fata;
  const jos = H - 26 * u, sare = (i) => Math.abs(Math.sin(Math.min(1, v.reactie?.[i] ?? 0) * Math.PI * 2)) * 10;
  const catel = { coada: v.ms / (v.clipa < 700 || v.reactie?.[0] ? 55 : 170), cap: Math.sin(Math.PI * v.b) * 0.05, clipit: v.ms % 3700 < 140 }, toba = { coada: Math.PI * v.b, clipit: v.ms % 4300 < 160 };
  let loc = [[cx + 8 * u, jos - 164 * u], [loculCriticului(v), orizont - 80 * u], [gx - 6 * u, jos - 102 * u]];
  if (g) {
    const q = g.animale();
    loc = [[q.catel, 0.2], [q.critic, 0.5], [q.toba, 0.46]].map(([a, sus]) => [Math.min(W - 52 * u, Math.max(52 * u, a.x)), a.y - sus * a.k]);
  } else {
    umbra(c, cx + 2 * u, jos + 2, 42 * u, 8 * u);
    la(c, cx, jos - sare(0), 2 * u, () => D.labrador(c, catel));
    umbra(c, gx, jos + 2, 30 * u, 7 * u); ghiveciIntors(c, gx, jos, 1.35 * u);
    la(c, gx, jos - 32 * u - sare(2), 1.05 * u, () => D.pisica(c, 'neagra', toba));
  }
  if (!g) G.vremea(c, W, H, v.vreme, v.ms);
  cartonase = [];
  if (v.dansul) siluete(c, v);
  if (v.deget && v.dansul && !v.dansul.ales) { const q = cartonase[Math.floor(v.ms / 600) % cartonase.length]; deget(c, q.x + 12 * u, q.y + 8 * u, u, v.ms % 600 > 300); }
  else if (v.deget && !v.dansul && v.inele.length && !v.raspuns) deget(c, x + 34 * u, y - 4 * u, u, v.inele[0].p >= 0.92);
  if (v.semnal) pastila(c, v, v.semnal);
  if (v.numaratoare !== null) for (let i = 0; i < 4; i++) { c.fillStyle = i < v.numaratoare ? '#F08A3C' : 'rgba(255,246,228,.6)'; c.beginPath(); c.arc(x + (i - 1.5) * 34 * u, H * 0.3, 11 * u, 0, TAU); c.fill(); }
  if (v.raspuns) {
    const g = c.createRadialGradient(x, y - 90 * v.scara, 70 * u, x, y - 90 * v.scara, H * 0.62);
    g.addColorStop(0, 'rgba(15,20,45,0)'); g.addColorStop(1, `rgba(15,20,45,${(larg > 1 ? 0.22 : 0.5) * v.umbra})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
    v.stele.forEach((n, i) => { if (n && v.reactie[i] > 0) for (let k = 0; k < 3; k++) { const t = Math.min(1, Math.max(0, v.reactie[i] * 3 - k * 0.5)); if (t > 0) stea(c, loc[i][0] + (k - 1) * 31 * u, loc[i][1] - (k === 1 ? 7 * u : 0), 15 * u * (k < n ? t + Math.sin(t * Math.PI) * 0.5 : t * 0.8), k < n); } });
  }
}

// De la talpile ei de pe panza pana la ciucurele fesului in varful sariturii si, in jos, pana la pisici, in unitati din desenul papusii.
const VARFUL = 215, PISICILE = 117;
function final3d(c, W, H, v) {
  const g = v.lume, { u, m: x, larg } = v, scara = larg > 1 ? 1.22 * u : Math.min(1.1 * u, (v.butoane - v.panou - 8 * u) / (VARFUL + PISICILE)), y = larg > 1 ? H * 0.6 : Math.max(H * 0.58, v.panou + 8 * u + VARFUL * scara), fular = v.culoare;
  g.vedere('final', { ...cerul(v), x: x - 42 * u, y, scara, lat: larg > 1, stele: v.stele });
  g.becuri(v.toate ? 12 : v.aprinse, v.toate ? v.culoare : null);
  const t = (v.ms % 1200) / 1000, vin = (i) => v.stele[i] === 3, clipit = v.ms % 3000 < 700 ? Math.sin(((v.ms % 3000) / 700) * Math.PI) : 0;
  g.sari(t);
  animalele(v, {
    catel: { nume: 'trambulina', la: t + 0.6, fular: vin(0) ? fular : null },
    toba: { nume: 'bate', la: v.ms / 1000, forme: { vesel: vin(2) ? 1 : 0 }, fular: vin(2) ? fular : null },
    critic: { forme: { vesel: vin(1) ? 1 : 0 }, clipit: vin(1) ? clipit : undefined, fular: vin(1) ? fular : null },
  });
  papusa(c, v, x - 42 * u, y, scara);
}
export function final(fata, W, H, v) {
  if (v.lume) return final3d(fata, W, H, v);
  let c = v.spate ?? fata;
  const { u, m: x, larg } = v, orizont = Math.round(H * 0.47), y = H * (larg > 1 ? 0.75 : 0.725), vin = (i) => v.stele[i] === 3, fular = v.culoare;
  fundal(c, W, H, v, orizont);
  if (v.toate) { c.globalAlpha = 0.13; c.fillStyle = v.culoare; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  G.ghirlanda(c, W, u, v.ghirlanda, v.toate ? 12 : v.aprinse, v.toate ? v.culoare : null, 999);
  if (!vin(1)) criticul(c, orizont, v);
  if (!vin(2)) { const gx = x + 161 * u * larg, gy = orizont + 58 * u; ghiveciIntors(c, gx, gy, u); la(c, gx, gy - 23 * u, 0.85 * u, () => D.pisica(c, 'neagra', { coada: v.ms / 300 })); }
  const a = D.trambulina((v.ms % 1200) / 1200), b = D.trambulina(((v.ms + 600) % 1200) / 1200);
  G.panza(c, x, y, u, Math.max(a.apasare, b.apasare));
  umbra(c, x - 50 * u, y + 2 * u, (36 - 12 * a.h) * u, 8 * u, 0.55); umbra(c, x + 56 * u, y + 3 * u, (36 - 12 * b.h) * u, 8 * u, 0.55);
  papusa(c, v, x - 50 * u, y, 1.42 * u, a.poza, { sare: a });
  c = fata;
  la(c, x + 56 * u, y + 2 * u, 1.75 * u, () => D.labrador(c, { coada: v.ms / 70, y: -30 * b.h, sare: b.h, cap: Math.sin(v.ms / 400) * 0.08, fular: v.stele[0] === 3 ? fular : null }));
  const jos = y + H * 0.12, px = x - 151 * u * larg, nx = x + 149 * u * larg;
  if (vin(1)) { umbra(c, px, jos + 2, 24 * u, 6 * u); la(c, px, jos, 1.05 * u, () => D.pisica(c, 'portocalie', { coada: v.ms / 700, clipit: v.ms % 3000 < 700, fular })); }
  if (vin(2)) { umbra(c, nx, jos + 2, 24 * u, 6 * u); la(c, nx, jos, 1.05 * u, () => D.pisica(c, 'neagra', { coada: (Math.PI * v.ms) / 600, fular })); }
  G.vremea(c, W, H, v.vreme, v.ms);
}
