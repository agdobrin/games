import * as R from './reguli.js';
import * as D from './desen.js';
import * as S from './sunet.js';
import * as Scena from './scena.js';
import { miscarea, gestul, panaInCerc, seLeaga } from './miscare.js';
import { arataAlbum, cuFotograf, desenPremiu, CE_JUDECA, poza as pozaMica } from './album.js';
import { numele } from './nume.js';
import { PERSONAJE, cunoscut } from './personaje.js';

const CHEIE = 'podiumul-proba';
const $ = (id) => document.getElementById(id);
const tel = $('telefon'), panza = $('scena'), c = panza.getContext('2d');

const nou = () => ({
  runda: 1, cerere: null, ghem: null, ocupata: null, reluare: false, album: {}, tinuta: {}, baza: 'gri', blugi: 0, culoare: {},
  purtate: null, ritmBun: 0, ritmSlab: 0, usor: false, catelSlab: 0, tacut: false, nume: {},
  model: {}, melodie: 0, poze: [], liber: null, deVazut: false,
});
function citeste() {
  try { return R.salvareBuna(JSON.parse(localStorage.getItem(CHEIE)), nou()); } catch { return nou(); }
}
const peDisc = () => { try { return localStorage.getItem(CHEIE); } catch { return null; } };
let scris = peDisc();
let dataTrecuta = null;
try { dataTrecuta = cunoscut(localStorage.getItem('podiumul-personaj'), null); } catch { /* navigare privata */ }
D.desenat.id = dataTrecuta ?? '1';
export const joc = { s: citeste(), faza: 'start', aleasa: null, pauza: false };
// Numele scris de mana are intaietate, oricine ar fi ales.
const cuCine = () => { const { scurt, lung } = joc.s.nume, al = numele(D.desenat.id); return { scurt: scurt || lung || al, lung: lung || scurt || al }; };
const salveaza = () => { try { localStorage.setItem(CHEIE, JSON.stringify(joc.s)); scris = peDisc(); } catch { /* fara spatiu sau navigare privata */ } };

let W = 390, H = 660, u = 1, cutie = null;
const ecranLat = matchMedia('(min-width: 620px) and (min-aspect-ratio: 23/20)'), mouse = matchMedia('(pointer: fine)');
// Inaltimea celui din joc in unitatile papusii desenate, unde 172 inseamna 1,62 m: 172 la cel de 1,5 m, cu tot cu locul de caciula.
const inaltimea = () => Math.round(172 * (1 + ((joc.om?.inalt ?? 1.5) - 1.5) / 1.62));
function masoara() {
  const lat = ecranLat.matches;
  tel.classList.toggle('lat', lat);
  cutie = tel.getBoundingClientRect();
  W = Math.round(cutie.width); H = Math.round(cutie.height); u = lat ? H / 600 : W / 390;
  tel.classList.toggle('scund', lat && H < 500);
  const k = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(5e6 / (W * H))), pw = Math.round(W * k), ph = Math.round(H * k);
  if (panza.width !== pw || panza.height !== ph) { panza.width = pw; panza.height = ph; }
  const cart = lat ? Math.round(Math.max(54, Math.min(H * 0.13, W * 0.08, 108))) : Math.min(60, Math.floor((W - 55) / 6));
  if (cart !== joc.cart || lat !== joc.lat) {
    joc.cart = cart; joc.lat = lat;
    tel.style.setProperty('--cart', `${cart}px`);
    deseneazaHaine();
  }
  const panou = lat ? W - $('jos').offsetLeft : 0;
  tel.style.setProperty('--panou', `${panou}px`);
  joc.icoana = Math.round(Math.min(128, H * 0.24));
  tel.style.setProperty('--icoana', `${joc.icoana}px`);
  joc.susY = $('pauza').getBoundingClientRect().bottom - cutie.top;
  joc.subStart = $('porneste').getBoundingClientRect().bottom - cutie.top;
  joc.dreapta = W - panou;
  joc.josY = lat ? H : H - $('jos').offsetHeight;
  joc.picioare = lat ? H - 46 * u : joc.josY - 16;
  if (joc.om) { joc.spate.canvas.width = joc.om.lume ? 1 : panza.width; joc.spate.canvas.height = joc.om.lume ? 1 : panza.height; joc.nivel = joc.cal.nivel; joc.potriveste(joc.om, joc.nivel, W, H, k); }
  joc.scara = Math.min(lat ? 378 * u : 350, joc.picioare - joc.susY - 28) / inaltimea();
  $('podium').style.top = lat ? '' : `${joc.josY - 76}px`;
}

const semnele = (cl) => ({ vreme: cl?.find((s) => s === 'ploaie' || s === 'zapada') ?? 'normal', loc: cl?.find((s) => s !== 'ploaie' && s !== 'zapada') ?? '' });
const activ = () => joc.s.runda >= 3;
const are = (premiu) => R.castigate(R.totalStele(joc.s.album)).includes(premiu);
const imbracata = () => (joc.liber ? joc.s.liber : joc.s);
const ocupata = () => (joc.liber || joc.s.reluare ? null : joc.s.ocupata);
const piese = () => R.deschise(joc.s.runda, R.totalStele(joc.s.album));
const icoane = (cerere, m) => cerere.map((s) => `<span>${D.temaSvg(s, m)}</span>`).join('');

function faza(f) {
  joc.dinCerere = joc.faza === 'cerere';
  joc.faza = f;
  joc.unghi = 0;
  joc.rotire = null;
  document.activeElement?.blur();
  joc.inceput = performance.now();
  if (f !== 'podium') S.opresteTact();
  arataFaza(f);
}
function arataFaza(f) {
  tel.dataset.faza = f;
  $('cerere').hidden = f !== 'cerere';
  $('final').hidden = f !== 'final';
  $('start').hidden = f !== 'start';
  $('caiet').hidden = !(f === 'final' || (joc.faza === 'start' && Object.keys(joc.s.album).length));
  $('caiet').classList.toggle('nou', joc.s.deVazut);
  tel.classList.toggle('liber', !!joc.liber);
  arataPodiumul();
}
const arataPodiumul = () => { $('podium').hidden = joc.faza !== 'imbracare' || !!joc.alegere || !R.piesele(imbracata().tinuta).length; };

// ---------- cererea si tinuta ----------
function pregatesteRunda(cerere) {
  const s = joc.s, p = piese();
  s.cerere = cerere ?? R.urmatoarea({ runda: s.runda, album: s.album, trecuta: s.cerere && R.cheie(s.cerere) });
  s.reluare = s.gata = false;
  s.ocupata = R.alegeOcupata({ runda: s.runda, cerere: s.cerere, piese: p, salvata: s.album[R.cheie(s.cerere)]?.piese, trecuta: s.purtate, catelSlab: s.catelSlab });
  s.ghem = R.alegeGhem({ runda: s.runda, cerere: s.cerere, piese: p, ocupata: s.ocupata, trecut: s.ghem });
  for (const l of R.LOCURI) if (s.tinuta[l]?.p === s.ocupata) delete s.tinuta[l];
  salveaza();
}
function treciMaiDeparte(cerere) {
  joc.s.runda++;
  joc.s.blugi = (joc.s.runda - 1) % D.BLUGI.length;
  pregatesteRunda(cerere);
}
function arataCererea(scurt) {
  joc.cal?.runda();
  readuce3d();
  joc.aleasa = null;
  joc.durataCerere = scurt ? 1500 : 3000;
  $('cerere').innerHTML = icoane(joc.s.cerere, 84);
  deseneazaHaine();
  faza('cerere');
}

const ghemSvg = (q, m) => `<svg viewBox="0 0 34 34" width="${m}" height="${m}"><circle cx="16" cy="16" r="13" fill="${q}"/><path d="M5 11c7 1 14 7 17 15M10 5c7 3 13 10 16 17M4 18c5 1 9 5 11 11M17 3c6 4 10 9 12 15" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="1.600"/><path d="M27 24c5 1 4 7-2 7" fill="none" stroke="${q}" stroke-width="2.400" stroke-linecap="round"/></svg>`;
const punctele = (n, inainte) => `<div class="puncte">${[0, 1].map((k) => `<i class="${n > k ? 'plin' : ''}${n > k && k >= inainte ? ' nou' : ''}"></i>`).join('')}</div>`;
function deseneazaTema(vechi) {
  const { cerere, ghem } = joc.s, { tinuta } = imbracata(), p = R.puncte(cerere, R.piesele(tinuta));
  const v = joc.punctePe?.length === cerere.length + 1 ? joc.punctePe : [];
  joc.punctePe = [...p, ghem ? Math.min(2, R.cateGhem(ghem, tinuta)) : 0];
  $('tema').innerHTML = cerere.map((s, i) => `<div class="semn">${D.temaSvg(s, 34)}${punctele(p[i], v[i] ?? 2)}</div>`).join('');
  $('tema').setAttribute('aria-label', `Tema: ${cerere.join(' si ')}, ${p.reduce((a, b) => a + b, 0)} din ${cerere.length * 2} puncte`);
  $('ghem').hidden = !ghem;
  if (ghem) {
    const n = Math.min(2, R.cateGhem(ghem, tinuta));
    $('ghem').classList.toggle('nou', joc.s.runda === 3 && n < 2);
    $('ghem').setAttribute('aria-label', `Pisica vrea 2 haine de culoarea ghemului, ai ${n}`);
    $('ghem').innerHTML = `${ghemSvg(D.CULORI[ghem], 34)}${punctele(n, v.at(-1) ?? 2)}`;
  }
  return p.reduce((a, b) => a + b, 0) > vechi;
}
$('ghem').addEventListener('click', () => {
  S.miau();
  const ale = [...$('raft').querySelectorAll('.haina:not(.ocupata)')].filter((b) => R.PIESE[b.dataset.p].culori.includes(joc.s.ghem)), bulina = $('culori').querySelector(`[data-c=${joc.s.ghem}]`);
  for (const b of bulina ? [...ale, bulina] : ale) { b.classList.remove('clipeste'); void b.offsetWidth; b.classList.add('clipeste'); }
});
function panzaMica(w, h, desen, clasa) {
  const x = document.createElement('canvas');
  x.width = w * 2; x.height = h * 2; x.className = clasa;
  const q = x.getContext('2d'); q.scale(2, 2); desen(q);
  return x;
}
// Cartonasele trec la 3D doar toate odata; amestecate cu cele desenate, raftul arata neterminat.
const icoana = (q, p, culoare, m, model) => {
  const x = joc.raft3d ? joc.mini?.cartonas(p, culoare, model, m * 2) : null;
  if (x) q.drawImage(x, 0, 0, m, m); else D.icoana(q, p, culoare, m, model);
};
const culoareaPiesei = (p) => joc.s.culoare[p] ?? R.PIESE[p].culori[0];
const modelul = (p) => (are(joc.s.model[p]) ? joc.s.model[p] : undefined);

const asezare = () => (joc.lat ? [[0, 5], [1, 2], [3, 4]].flatMap((col) => col.flatMap((k) => R.RAFT.map((rand) => rand[k]))) : R.RAFT.flat());
function deseneazaHaine() {
  const tinta = document.activeElement?.matches(':focus-visible') ? document.activeElement.dataset : {};
  const s = joc.s, { tinuta, baza } = imbracata(), vechi = joc.puncteTema ?? 0, raft = $('raft'), deschise = piese();
  joc.indemn = false;
  joc.puncteTema = R.puncte(s.cerere, R.piesele(tinuta)).reduce((a, b) => a + b, 0);
  if (deseneazaTema(vechi) && joc.faza === 'imbracare' && !joc.liber) joc.catelBucurosPana = performance.now() + 1600;
  raft.replaceChildren();
  const mic = Math.round(joc.cart * 0.7), f = joc.cart / 60;
  for (const p of asezare()) {
    if (!deschise.includes(p)) { const g = document.createElement('div'); g.className = p ? 'carlig' : 'gol'; raft.append(g); continue; }
    const b = document.createElement('button'), l = R.PIESE[p].loc, purtata = tinuta[l]?.p === p, doarme = ocupata() === p;
    b.className = `haina${joc.aleasa === p ? ' aleasa' : ''}${doarme ? ' ocupata' : ''}`;
    b.dataset.p = p;
    b.setAttribute('aria-pressed', purtata);
    b.setAttribute('aria-label', doarme ? `${p}, doarme pisica pe ea` : `${p === 'fusta' ? PERSONAJE[D.desenat.id].podiumul.fusta : p}: ${R.PIESE[p].semne.join(', ')}`);
    b.append(panzaMica(mic, mic, (q) => icoana(q, p, purtata ? tinuta[l].c : culoareaPiesei(p), mic, purtata ? tinuta[l].m : modelul(p)), 'poza'));
    const semne = document.createElement('div');
    semne.className = 'semne'; semne.innerHTML = R.PIESE[p].semne.map((x) => D.temaSvg(x, 15)).join('');
    b.append(semne);
    if (doarme) { const z = panzaMica(60 * f, 44 * f, (q) => { q.scale(f, f); q.translate(30, 40); q.scale(1.15, 1.15); D.pisica(q, 'neagra', { doarme: 1 }); }, 'somn'); b.append(z); }
    raft.append(b);
  }
  const lista = joc.aleasa ? [...R.PIESE[joc.aleasa].culori, 'alb', 'negru'] : ['alb', 'gri', 'negru'];
  const pusa = joc.aleasa && tinuta[R.PIESE[joc.aleasa].loc], acum = pusa ? pusa.c : baza;
  $('culori').innerHTML = lista.map((q) => `<button data-c="${q}" aria-label="culoarea ${q}" aria-pressed="${q === acum}"><i style="background:${D.CULORI[q]}"></i></button>`).join('');
  if (pusa && !joc.liber && s.runda <= 4 && s.ghem && pusa.c !== s.ghem && R.cateGhem(s.ghem, tinuta) < 2) $('culori').querySelector(`[data-c=${s.ghem}]`)?.classList.add('clipeste');
  if (pusa) for (const m of ['dungi', 'labute'].filter(are)) {
    const b = document.createElement('button');
    b.dataset.m = m;
    b.setAttribute('aria-label', `model cu ${m}`);
    b.setAttribute('aria-pressed', pusa.m === m);
    b.append(panzaMica(32, 32, (q) => { q.scale(1.25, 1.25); q.fillStyle = D.tesatura(D.CULORI[acum], m); q.beginPath(); q.roundRect(0, 0, 25.6, 25.6, 6); q.fill(); }, 'model'));
    $('culori').append(b);
  }
  const din = tinta.p ? `[data-p=${tinta.p}]` : tinta.m ? `[data-m=${tinta.m}]` : tinta.c ? `[data-c=${tinta.c}]` : null;
  if (din) $('jos').querySelector(din)?.focus();
  arataPodiumul();
}
function imbraca(p) {
  const l = R.PIESE[p].loc;
  imbracata().tinuta[l] = { p, c: culoareaPiesei(p), m: modelul(p) };
  joc.aleasa = p;
  joc.priveste = { la: performance.now(), loc: l };
  if (!(joc.priveste.la - joc.hainaLa < 1200)) joc.hainaLa = joc.priveste.la;
  S.haina();
  salveaza();
  deseneazaHaine();
}
function atingeHaina(b) {
  const p = b.dataset.p, l = R.PIESE[p].loc, { tinuta } = imbracata();
  if (ocupata() === p) { b.classList.remove('tresare'); void b.offsetWidth; b.classList.add('tresare'); S.miau(true); return; }
  if (tinuta[l]?.p !== p) return imbraca(p);
  if (joc.aleasa === p) { delete tinuta[l]; joc.aleasa = null; S.buton(); salveaza(); } else joc.aleasa = p;
  deseneazaHaine();
}

let tras = null;
$('raft').addEventListener('pointerdown', (e) => {
  const b = e.target.closest('.haina');
  if (!b || e.button || (tras?.b.isConnected && tras.id !== e.pointerId)) return;
  tras?.fantoma?.remove();
  tras = { id: e.pointerId, b, x: e.clientX, y: e.clientY, fantoma: null };
});
addEventListener('pointermove', (e) => {
  if (!tras || tras.id !== e.pointerId) return;
  const p = tras.b.dataset.p;
  if (!tras.fantoma && Math.hypot(e.clientX - tras.x, e.clientY - tras.y) > 12 && ocupata() !== p) {
    tras.fantoma = panzaMica(84, 84, (q) => icoana(q, p, culoareaPiesei(p), 84, modelul(p)), 'fantoma');
    tel.append(tras.fantoma);
  }
  if (tras.fantoma) { tras.fantoma.style.left = `${e.clientX - cutie.left - 42}px`; tras.fantoma.style.top = `${e.clientY - cutie.top - 62}px`; }
});
function lasa(e) {
  if (!tras || tras.id !== e.pointerId) return;
  const { b, fantoma } = tras;
  tras = null;
  fantoma?.remove();
  if (e.type === 'pointercancel' || joc.faza !== 'imbracare') return;
  if (!fantoma) atingeHaina(b);
  else if (e.clientY - cutie.top < joc.josY && e.clientX - cutie.left < joc.dreapta) imbraca(b.dataset.p);
}
addEventListener('pointerup', lasa);
addEventListener('pointercancel', lasa);
$('raft').addEventListener('click', (e) => { if (e.detail === 0 && e.target.closest('.haina')) atingeHaina(e.target.closest('.haina')); });
$('culori').addEventListener('click', (e) => {
  const { c: q, m } = e.target.closest('button')?.dataset ?? {}, pusa = joc.aleasa && imbracata().tinuta[R.PIESE[joc.aleasa].loc];
  if (m) pusa.m = joc.s.model[joc.aleasa] = pusa.m === m ? undefined : m;
  else if (!q) return;
  else if (pusa) { pusa.c = q; joc.s.culoare[joc.aleasa] = q; } else imbracata().baza = q;
  S.buton(); salveaza(); deseneazaHaine();
});

// ---------- podiumul ----------
const BAT = R.BATAIE, MESAJ = 800, TARZIU = 700;
export function urcaPePodium() {
  const s = joc.s, h = R.HARTI[R.alegeHarta({ runda: s.runda, ritmBun: s.ritmBun })];
  joc.harta = { final: h.final, semne: h.semne.map((x) => ({ ...x })) };
  Object.assign(joc, { t0: performance.now(), t: 0, sarit: 0, aprinse: 0, clipaLa: -9999, ratatLa: -9999, atingere: null, semnal: null, mod: null, ultima: null, reia: null });
  s.melodie = (s.melodie + 1) % (are('melodie') ? 3 : s.runda >= 4 ? 2 : 1);
  S.alegePiesa(S.PIESE_PODIUM[s.melodie].id);
  S.buton();
  faza('podium');
}
const usurinta = () => (joc.s.usor ? R.USOR : 0);
const asteaptaPrima = () => joc.s.runda === 1 && !joc.harta.semne[0].stare;

function prinde(semn, dir) {
  if (semn.stare) return;
  semn.stare = 'prins';
  semn.dir = dir;
  semn.la = joc.t;
  joc.aprinse += semn.becuri;
  joc.clipaLa = joc.t;
  S.prins(joc.harta.semne.filter((x) => x.stare === 'prins').length - 1);
  if (dir) { S.dans(); joc.semnal = null; }
}
// Dansul ramane deschis si dupa bataie cat tine degetul pe ecran sau cat scrie sa aleaga.
const maiAlege = (s, t) => s.fel === 'dans' && t < s.b * BAT + TARZIU && (joc.atingere?.semn === s || (joc.semnal?.semn === s && t - joc.semnal.la < MESAJ));
const timpulAtingerii = (e) => performance.now() - joc.t0 - Math.max(0, Math.min(120, performance.now() - e.timeStamp));

export function apasa(t, dir = null) {
  if (joc.faza !== 'podium' || joc.pauza || joc.reia !== null) return null;
  if (asteaptaPrima() && t >= BAT) {
    joc.sarit += 5 * BAT - joc.t;
    joc.t0 += joc.t - 5 * BAT;
    joc.t = 5 * BAT;
    prinde(joc.harta.semne[0]);
    return null;
  }
  const semn = R.semnulLa(joc.harta.semne, t, usurinta()) ?? R.dansulLa(joc.harta.semne, t) ?? joc.harta.semne.find((s) => !s.stare && t > s.b * BAT && maiAlege(s, t));
  if (!semn) { pelanga(t); return null; }
  if (semn.fel === 'apasa') { prinde(semn); return null; }
  if (dir) { prinde(semn, dir); return null; }
  return semn;
}
// `ferit`: cat se vede mesajul, sub cerc e si cartonasul dansului de jos.
function spune(text, la, semn) {
  const ferit = are('dans') && joc.harta.semne.some((s) => s.fel === 'dans' && !s.stare && la + MESAJ > (s.b - R.VEDE_DANSUL) * BAT);
  joc.semnal = { text, la, ferit, semn };
}
const cereDansul = (semn) => spune('Alege un dans', joc.t, semn);
function pelanga(t) {
  const x = joc.harta.semne.find((s) => (s.stare === 'ratat' ? t < s.b * BAT + TARZIU : s.fel === 'apasa' && !s.stare && t < s.b * BAT && t > s.b * BAT - 400));
  if (x) spune(x.stare ? 'Prea tarziu' : 'Prea devreme', t);
}
function pasulPodiumului(acum) {
  if (joc.reia !== null) {
    if (acum - joc.reia < 4 * BAT) return;
    joc.t0 = acum - joc.t;
    joc.reia = null;
  }
  joc.t = acum - joc.t0;
  if (asteaptaPrima() && joc.t > 5 * BAT + R.DUPA) { joc.t0 += 4 * BAT; joc.t -= 4 * BAT; joc.sarit -= 4 * BAT; }
  for (const s of joc.harta.semne) if (!s.stare && joc.t > s.b * BAT + R.DUPA + usurinta() && !maiAlege(s, joc.t)) {
    s.stare = 'ratat'; s.la = joc.t;
    if (joc.t - joc.ratatLa > 2400) joc.ratatLa = joc.t;
    if (joc.semnal?.semn === s || joc.atingere?.semn === s) spune('Prea tarziu', joc.t);
  }
  S.tactPodium(joc.t, joc.harta.final - 2);
  if (joc.t >= joc.harta.final * BAT) terminaPodium();
}
const fel = () => (joc.liber ? (joc.s.poze[0]?.fel ?? 0) + 1 : joc.s.runda) % 2;
const locPodium = () => {
  if (!joc.om?.lume) return { picioare: H - 122 * u, scara: Math.min(1.85 * u, (H - 122 * u - joc.susY - 122 * u) / 172) };
  const jos = joc.lat ? 104 * u : 122 * u;
  return { picioare: H - jos, scara: Math.min(1.9 * u, (H - jos - joc.susY - 8) / Scena.PANA_LA_BECURI[joc.lat ? 'laptop' : 'telefon']) };
};
function pozaAcum() {
  const { t, harta } = joc, b = t / BAT, ultimul = harta.semne.at(-1).b, dansuri = harta.semne.filter((s) => s.fel === 'dans');
  let mod = 'mers', poza = D.mers(b);
  const solo = harta.final > 30 ? [33, 35, 37] : [20];
  const i = solo.findIndex((x) => b >= x && b < x + 2);
  if (b >= ultimul) { mod = 'poza'; poza = D.poza(fel(), b - ultimul, b); }
  else if (i >= 0) { mod = `solo${i}`; poza = D.dans(dansuri[i].dir ?? 'stanga', 1 / 3 + ((b - solo[i]) / 2) * (2 / 3), solo[i] + 2); }
  else for (const d of dansuri) {
    const la = d.b * BAT;
    if (t < la - BAT || t >= la + 3 * BAT) continue;
    if (t < la) { mod = `gata${d.b}`; poza = D.pregatire(b, (t - la + BAT) / BAT); }
    else if (d.dir) { const start = Math.max(la, d.la); mod = `dans${d.b}`; poza = D.dans(d.dir, (t - start) / (la + 3 * BAT - start), d.b + 3); }
    else if (!d.stare) { mod = `gata${d.b}`; poza = D.pregatire(b, 1); }
  }
  if (mod !== joc.mod) { joc.mod = mod; joc.dela = joc.ultima; joc.modLa = t; }
  if (joc.dela && t - joc.modLa < 170) poza = D.amesteca(joc.dela, poza, D.neted((t - joc.modLa) / 170));
  joc.ultima = poza;
  return poza;
}

function terminaPodium() {
  if (joc.liber) return pastreazaPoza();
  const s = joc.s, inainte = R.castigate(R.totalStele(s.album)), k = R.cheie(s.cerere), vechi = s.album[k]?.stele, purtate = R.piesele(s.tinuta);
  const stele = [R.steleCatel(s.cerere, s.tinuta), R.steleCritic(s.ghem, s.tinuta), R.steleToba(joc.aprinse)];
  const total = stele[0] + stele[1] + stele[2];
  joc.rezultat = { stele, total, toate: stele.every((x, i) => x === 3 || (i === 1 && !s.ghem)), mesaj: R.mesaj({ catel: stele[0], critic: stele[1], toba: stele[2], becuri: joc.aprinse, inainte: vechi }, cuCine()) };
  if (total > (vechi ?? 0) || (total === vechi && !(s.ghem && s.album[k].din))) s.album[k] = { stele: total, ...(!s.ghem && { din: 6 }), piese: purtate, tinuta: structuredClone(s.tinuta), baza: s.baza, blugi: s.blugi };
  joc.rezultat.premiu = R.castigate(R.totalStele(s.album)).find((p) => !inainte.includes(p));
  if (joc.rezultat.premiu === 'melodie') s.melodie = 1;
  if (joc.rezultat.premiu || (s.runda === 3 && !s.reluare)) s.deVazut = joc.rezultat.premiu ? 'premiu' : 'liber';
  s.purtate = purtate;
  s.gata = true;
  if (joc.om) joc.pierderi = 0;
  s.ritmBun = joc.aprinse >= 10 ? s.ritmBun + 1 : 0;
  s.ritmSlab = joc.aprinse < 6 ? s.ritmSlab + 1 : 0;
  s.usor = joc.aprinse < 10 && (s.usor || s.ritmSlab >= 2);
  s.catelSlab = stele[0] === 1 ? s.catelSlab + 1 : 0;
  salveaza();
  joc.sunate = 0;
  faza('raspuns');
}
function pastreazaPoza() {
  const s = joc.s;
  s.poze = [{ ...structuredClone(s.liber), fel: fel() }, ...s.poze].slice(0, 12);
  joc.rezultat = { stele: [3, 3, 3], mesaj: `Gata poza, ${cuCine().scurt}!`, poza: s.poze[0] };
  salveaza();
  S.stea(2);
  arataFinalul();
}
const pasRaspuns = () => (joc.s.runda >= 4 ? 520 : 900);
const reactii = (ms) => { let i = 0; return joc.rezultat.stele.map((n) => (n ? Math.max(0, (ms - 350 - pasRaspuns() * i++) / 600) : 0)); };
function sunaStele(re) {
  const st = joc.rezultat.stele;
  let nr = 0;
  re.forEach((x, i) => { for (let k = 0; k < st[i]; k++) { nr++; if (x * 3 > k * 0.5 && x > 0 && nr > joc.sunate) { joc.sunate = nr; if (k === 0) [S.ham, S.miau, () => S.miau(true)][i](); S.stea(k); } } });
}

function arataFinalul() {
  const s = joc.s, { stele, mesaj, premiu, poza } = joc.rezultat;
  if (!joc.liber) joc.urmatoarea = R.urmatoarea({ runda: s.runda + 1, album: s.album, trecuta: R.cheie(s.cerere) });
  $('mesaj').textContent = mesaj;
  $('castig').hidden = !premiu;
  if (premiu) { $('castig').innerHTML = desenPremiu(premiu); S.premiu(); }
  if (poza) $('stele').replaceChildren(pozaMica(poza));
  else $('stele').replaceChildren(...['labrador', 'portocalie', 'neagra'].flatMap((cine, i) => {
    if (!stele[i]) return [];
    const d = document.createElement('div'), sus = document.createElement('span');
    sus.append(panzaMica(34, 32, (q) => { q.translate(17, cine === 'labrador' ? 72 : 48); q.scale(1.02, 1.02); if (cine === 'labrador') D.labrador(q); else D.pisica(q, cine, { coada: null }); }, 'chip'));
    d.append(panzaMica(66, 22, (q) => { for (let k = 0; k < 3; k++) Scena.stea(q, 12 + k * 21, 11.5, 9.5, k < stele[i]); }, 'sir'));
    sus.insertAdjacentHTML('beforeend', i === 1 ? ghemSvg(D.CULORI[s.ghem], 24) : CE_JUDECA[i]);
    d.prepend(sus);
    d.setAttribute('role', 'img');
    d.setAttribute('aria-label', `${['Hainele', 'Culoarea', 'Dansul'][i]}: ${stele[i]} din 3 stele`);
    return [d];
  }));
  $('iar').innerHTML = '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M5 12a7 7 0 1 0 2.300-5.200" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M8.500 2.500L6.500 7.500l5 1.300" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  $('urmatoarea').innerHTML = `${icoane(joc.liber && joc.dinStart ? s.cerere : joc.urmatoarea, 34)}<svg viewBox="0 0 24 24" width="30" height="30"><path d="M5 12h13M12.500 6l6 6-6 6" fill="none" stroke="#FFF6E4" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  faza('final');
  if (joc.rezultat.toate) joc.om?.lume?.confeti([D.CULORI[R.culoareaTinutei(imbracata().tinuta)], D.CULORI.G, D.CULORI.P, '#FFF6E4']);
}
// Cine bate mai departe in ritm (semnele vin la 1,2 s) nu sare peste stele si peste rezultat. Dupa `DESTUL` conteaza orice apasare, ca butonul sa nu para mort.
const RAGAZ = 1300, DESTUL = 3000;
addEventListener('pointerdown', (e) => { joc.ragaz = e.timeStamp - (joc.atinsLa ?? -Infinity); joc.atinsLa = e.timeStamp; }, true);
// O apasare facuta pe ecranul dinainte nu are voie sa cada pe butonul abia aparut.
tel.addEventListener('click', (e) => {
  const de = performance.now() - joc.inceput;
  if (e.detail && (de < 600 || (joc.faza === 'final' && de < DESTUL && joc.ragaz < RAGAZ)) && e.target.closest('#alege, #caiet, #cerere, #podium')) e.stopPropagation();
}, true);
$('urmatoarea').addEventListener('click', () => {
  const ramasa = joc.liber && joc.dinStart;
  S.buton();
  joc.liber = false;
  if (!ramasa) treciMaiDeparte(joc.urmatoarea);
  arataCererea(false);
});
$('iar').addEventListener('click', () => { S.buton(); if (joc.liber) return podiumLiber(); joc.s.reluare = true; joc.s.gata = false; salveaza(); arataCererea(true); });
$('podium').addEventListener('click', urcaPePodium);
$('cerere').addEventListener('click', () => faza('imbracare'));

// ---------- albumul si podiumul liber ----------
function deschideAlbumul(da) {
  joc.album = da;
  for (const x of tel.children) if (!['album', 'oprit', 'nume', 'multumiri'].includes(x.id)) x.inert = da;
  $('album').hidden = !da;
  if (!da) return;
  const s = joc.s, noutate = s.deVazut;
  s.deVazut = false;
  $('caiet').classList.remove('nou');
  salveaza();
  arataAlbum($('album'), { album: s.album, poze: s.poze, total: R.totalStele(s.album), premii: R.PREMII, liber: activ(), noutate }, {
    inchide: () => { S.buton(); deschideAlbumul(false); },
    podiumLiber: () => { S.buton(); deschideAlbumul(false); podiumLiber(); },
  });
}
function podiumLiber() {
  const s = joc.s;
  if (!joc.liber) joc.dinStart = joc.faza === 'start';
  s.liber ??= structuredClone({ tinuta: s.tinuta, baza: s.baza, blugi: s.blugi });
  joc.liber = true;
  joc.aleasa = null;
  deseneazaHaine();
  faza('imbracare');
}
$('caiet').addEventListener('click', () => { S.deschide(); S.buton(); deschideAlbumul(true); });

// ---------- degetul pe scena ----------
panza.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  if (joc.faza === 'imbracare') { joc.rotire = { id: e.pointerId, x: e.clientX, de: joc.unghi ?? 0 }; return; }
  if (joc.faza === 'raspuns' && performance.now() - joc.inceput > 500 && joc.ragaz >= RAGAZ) { joc.atinsLa = null; return arataFinalul(); }
  if (joc.faza !== 'podium' || (joc.atingere?.semn && !joc.atingere.semn.stare)) return;
  const t = timpulAtingerii(e);
  joc.atingere = { id: e.pointerId, x: e.clientX, y: e.clientY, semn: apasa(t) };
});
addEventListener('pointermove', (e) => {
  if (joc.rotire?.id === e.pointerId) { joc.unghi = joc.rotire.de + ((e.clientX - joc.rotire.x) / 95) * Math.PI * 0.5; joc.rotitLa = performance.now(); return; }
  const a = joc.atingere;
  if (a?.id !== e.pointerId || !a.semn || joc.pauza) return;
  const dir = R.directia(e.clientX - a.x, e.clientY - a.y, are('dans'));
  if (dir) { prinde(a.semn, dir); a.semn = null; }
});
function ridica(e) {
  if (joc.rotire?.id === e.pointerId) joc.rotire = null;
  const a = joc.atingere;
  if (a?.id !== e.pointerId) return;
  const fel = a.semn && e.type === 'pointerup' && !joc.pauza && Scena.cartonasul(a.x - cutie.left, a.y - cutie.top);
  if (fel) prinde(a.semn, fel);
  else if (a.semn && !a.semn.stare && e.type === 'pointerup' && !joc.pauza) cereDansul(a.semn);
  joc.atingere = null;
}
addEventListener('pointerup', ridica);
addEventListener('pointercancel', ridica);
const butonulFazei = () => $(joc.pauza ? 'continua' : { start: 'porneste', cerere: 'cerere', imbracare: 'podium', final: 'urmatoarea' }[joc.faza]);
addEventListener('keydown', (e) => {
  if (joc.album && !joc.pauza) { if (e.key === 'Escape') deschideAlbumul(false); return; }
  if (!$('multumiri').hidden) { if (e.key === 'Escape') arataMultumirile(false); return; }
  if (joc.alegere || !$('nume').hidden || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') { if (!e.repeat) { S.deschide(); pune(!joc.pauza); } return; }
  if (e.key === 'Enter') {
    if (document.activeElement?.matches('button') && document.activeElement.offsetParent) return;
    e.preventDefault();
    if (e.repeat) return;
    if (joc.faza === 'raspuns' && !joc.pauza) arataFinalul();
    else if (!butonulFazei()?.hidden) butonulFazei()?.click();
    return;
  }
  if (joc.faza !== 'podium' || joc.pauza) return;
  const dir = { ArrowLeft: 'stanga', ArrowRight: 'dreapta', ArrowUp: 'sus', ArrowDown: are('dans') && 'jos' }[e.key];
  if (!dir && e.key !== ' ') return;
  e.preventDefault();
  if (e.repeat) return;
  const semn = apasa(timpulAtingerii(e), dir);
  if (semn) cereDansul(semn);
});
addEventListener('keyup', (e) => { if (e.key === ' ' && joc.faza === 'podium' && !joc.pauza) e.preventDefault(); });

// ---------- pauza, nume, sunet ----------
function pune(da) {
  if (joc.pauza === da || joc.faza === 'start') return;
  joc.pauza = da;
  document.activeElement?.blur();
  $('oprit').hidden = !da;
  $('iesi').hidden = !joc.liber;
  $('cui').hidden = !joc.om?.animale3d;
  $('schimba').hidden = !joc.om?.lume;
  $('capat').textContent = 'De la capat';
  delete $('capat').dataset.sigur;
  if (da) { joc.pauzaLa = performance.now(); joc.atingere = null; S.opresteTact(); return; }
  if (joc.faza === 'podium') joc.reia = performance.now();
  else joc.inceput += performance.now() - joc.pauzaLa;
}
let apasLung = null, deschisNume = false;
$('pauza').addEventListener('pointerdown', () => {
  deschisNume = false;
  apasLung = setTimeout(() => { deschisNume = true; pune(true); $('oprit').hidden = true; $('scurt').value = joc.s.nume.scurt ?? ''; $('lung').value = joc.s.nume.lung ?? ''; $('scurt').placeholder = $('lung').placeholder = numele(D.desenat.id); $('nume').hidden = false; }, 3000);
});
for (const f of ['pointerup', 'pointerleave', 'pointercancel']) $('pauza').addEventListener(f, () => clearTimeout(apasLung));
$('pauza').addEventListener('click', () => { if (!deschisNume) pune(true); });
$('continua').addEventListener('click', () => { S.deschide(); S.buton(); pune(false); });
$('nume').addEventListener('submit', (e) => {
  e.preventDefault();
  const scurt = $('scurt').value.trim(), lung = $('lung').value.trim();
  joc.s.nume = scurt || lung ? { scurt: scurt || lung, lung: lung || scurt } : {};
  salveaza();
  document.activeElement?.blur();
  $('nume').hidden = true;
  $('oprit').hidden = false;
  scrollTo(0, 0);
});
function arataMultumirile(da) { $('multumiri').hidden = !da; $('oprit').hidden = da; }
$('cui').addEventListener('click', () => { S.buton(); arataMultumirile(true); });
$('inapoi').addEventListener('click', () => { S.buton(); arataMultumirile(false); });
function arataSunetul() {
  $('sunet').innerHTML = `<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/>${joc.s.tacut ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9.500a4 4 0 0 1 0 5M18.300 7a8 8 0 0 1 0 10"/>'}</svg>`;
  $('sunet').setAttribute('aria-pressed', !joc.s.tacut);
}
$('sunet').addEventListener('click', () => { joc.s.tacut = !joc.s.tacut; S.taci(joc.s.tacut); salveaza(); arataSunetul(); });
$('capat').addEventListener('click', () => {
  const b = $('capat');
  if (performance.now() - (b.dataset.sigur ?? -Infinity) < 600) return;
  if (!b.dataset.sigur) { b.dataset.sigur = performance.now(); b.textContent = 'Sigur? Se sterg stelele'; return; }
  joc.s = { ...nou(), nume: joc.s.nume, tacut: joc.s.tacut, poze: joc.s.poze };
  joc.liber = false;
  if (joc.album) deschideAlbumul(false);
  pune(false);
  joc.reia = null;
  pregatesteRunda();
  arataCererea(false);
});
$('iesi').addEventListener('click', () => {
  joc.liber = false;
  if (joc.album) deschideAlbumul(false);
  pune(false);
  joc.reia = null;
  if (joc.s.gata) treciMaiDeparte(joc.urmatoarea);
  arataCererea(false);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pune(true); else if (peDisc() !== scris) location.reload(); else readuce3d(); });
addEventListener('pagehide', () => pune(true));

function salut() { const cine = joc.s.nume.scurt || numele(dataTrecuta); $('salut').textContent = cine ? `Salut, ${cine}!` : 'Salut!'; }
$('porneste').addEventListener('click', () => { S.deschide(); S.buton(); arataCererea(false); });
addEventListener('pointerdown', () => S.deschide());
for (const f of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(f, (e) => e.preventDefault());

// ---------- alegerea personajului ----------
// Mijlocul lor, cat stau de el si marimea inelului, in metri, dupa cate personaje sunt: aleea are 0,74 m de la mijloc la iarba aici si mai putin in rest.
const MIJLOC = [0, 0, 0.32], ALEE = { 2: { jumatate: 0.35, cerc: 0.9 }, 3: { jumatate: 0.48, cerc: 0.75 } };
// Pe laptop camera sta mai in dreapta, deci ce e in spatele lor se vede mutat. Intre trei catelul nu mai incape si sta langa ei.
const loculCatelului = () => (joc.cate === 2 ? { pos: [joc.lat ? -0.07 : 0, 0, -0.5], ry: 5 } : joc.lat ? { pos: [-1.12, 0, 0.05], ry: 32 } : { pos: [-0.88, 0, 0], ry: 20 });
function deschideAlegerea(figuri, apoi) {
  const { om, trei } = joc, dinainte = om.p;
  // Locurile de pe ecran se masoara cu camera gradinii, care pana aici poate sa nu fi fost pusa niciodata.
  om.lume.vedere('imbracare', { x: W / 2, y: H, scara: 1, lat: joc.lat, noapte: are('cer'), ...semnele(joc.s.cerere) });
  joc.alegere = trei.alegere({
    T: om.T, scena: om.s, gazda: $('start'), start: $('porneste'), figuri, ales: joc.tine.citeste(), cunoscut: joc.tine.ultimul(), centru: MIJLOC, ...ALEE[figuri.length], cortina: joc.cortina,
    proiecteaza: (p) => om.lume.loc([p.x, p.y, p.z]),
    laAtingere: (id) => {
      joc.tine.scrie(id); S.deschide(); S.buton();
      // Se cheama si pentru cel de acum: opreste o incarcare inceputa si parasita.
      const gata = om.personaj === id && om.intreg, vine = om.alege(id);
      return gata ? null : vine;
    },
    laAles: () => { inchideAlegerea(); if (om.p !== dinainte) schimbaPersonajul(); apoi(); },
    laEroare: (e) => console.error('personajul nu a venit', e),
  });
  joc.inalt = Math.max(...figuri.map((f) => f.inalt));
  joc.cate = figuri.length;
  $('salut').hidden = $('oprit').hidden = true;
  arataFaza('start');
  cadru(performance.now());
  // Hainele celui de data trecuta vin cat se alege; daca nu ajung, le cere atingerea.
  if (!om.intreg) om.alege(om.personaj).catch(() => {});
}
function schimbaPersonajul() {
  const vechi = cuCine().scurt;
  leaga3d();
  // In pauza de la rezultat mesajul e scris deja.
  if (joc.rezultat) $('mesaj').textContent = joc.rezultat.mesaj = joc.rezultat.mesaj.replace(vechi, cuCine().scurt);
}
function inchideAlegerea() {
  if (!joc.alegere) return;
  joc.alegere.inchide();
  joc.alegere = null;
  joc.om?.elibereaza();
  // Gradina isi pune din nou animalele la locul lor.
  joc.om?.lume?.personaj(joc.om.p);
  $('salut').hidden = false;
  $('oprit').hidden = !joc.pauza;
  arataFaza(joc.faza);
}
$('schimba').addEventListener('click', async () => {
  S.buton();
  await joc.cortina.trage();
  try {
    const { om } = joc, figuri = await om.figuri();
    if (joc.pauza && joc.om === om) deschideAlegerea(figuri, () => pune(false)); else om.elibereaza();
  } catch (e) { console.error('alegerea nu s-a deschis', e); }
  joc.cortina.ridica();
});

// ---------- personajul 3D ----------
const adresa = new URLSearchParams(location.search), cu3d = adresa.get('3d') ?? document.documentElement.dataset.trei ?? null;
// iPhone-ul poate inchide 3D-ul cand se stinge ecranul. Pana la primul moment linistit ramane papusa desenata.
function readuce3d() {
  const acum = performance.now();
  if (!joc.pierdut || document.hidden || (joc.pierderi > 3 && acum - joc.incercatLa < 60000)) return;
  joc.pierdut = false;
  joc.incercatLa = acum;
  aduce3d(cu3d).catch((e) => { joc.pierderi++; joc.pierdut = true; console.error('personajul 3D nu a revenit', e); });
}
// Cat vine 3D-ul, la inceput se vede numai gradina: in locul papusii desenate vine alegerea.
async function aduce3d(varianta) {
  const arata = (da) => { joc.vine = !da; $('porneste').hidden = !da; }, ceas = setTimeout(arata, 15000, true);
  arata(false);
  // Un fisier pierdut la pornire se cere inca o data: fara 3D nu exista alegerea personajului.
  try { await incarca3d(varianta).catch((e) => { if (joc.faza !== 'start') throw e; return incarca3d(varianta); }); } finally { clearTimeout(ceas); arata(true); }
}
async function incarca3d(varianta) {
  const lume = document.createElement('canvas'), spate = document.createElement('canvas');
  const { personaj3d, calitate, potriveste, amintire, perdea } = joc.trei = await import('./personaj3d.js'), gradina = adresa.get('gradina') !== 'desenata';
  joc.tine = amintire('podiumul');
  joc.cortina ??= perdea(tel, '#1f2f55');
  const om = await personaj3d(lume, varianta || (mouse.matches ? 'calculator' : 'telefon'), { culori: D.CULORI, blugii: D.BLUGI, colanti: D.COLANTI, tesatura: D.tesatura, seLeaga, gradina, personaj: joc.tine.citeste(), faraHaine: gradina && joc.faza === 'start' }), figuri = joc.faza === 'start' && om.lume && await om.figuri();
  if (joc.faza !== 'start') await om.alege(om.personaj);
  for (const x of gradina ? [lume] : [spate, lume]) { x.className = 'strat'; x.setAttribute('aria-hidden', 'true'); panza.before(x); }
  lume.addEventListener('webglcontextlost', () => {
    inchideAlegerea();
    joc.om = joc.mini = null;
    cuFotograf(null);
    joc.pierderi = (joc.pierderi ?? 0) + 1;
    joc.pierdut = true;
    spate.remove(); lume.remove(); om.r.dispose();
    if (joc.raft3d) deseneazaHaine();
    if (joc.pauza || joc.faza === 'start') readuce3d();
  });
  joc.om = om;
  joc.cal ??= calitate();
  joc.potriveste = potriveste;
  joc.spate = spate.getContext('2d');
  if (om.lume) Scena.elibereaza();
  leaga3d();
  if (!figuri) return;
  if (joc.faza === 'start') deschideAlegerea(figuri, () => arataCererea(false)); else om.elibereaza();
}
function leaga3d() {
  D.desenat.id = joc.om.personaj;
  joc.mini = joc.trei.miniaturi(joc.om);
  joc.raft3d = Object.keys(R.PIESE).every(joc.mini.are);
  cuFotograf(joc.mini);
  masoara();
  if (joc.raft3d) deseneazaHaine();
}
function miscareAcum(ms) {
  const f = joc.faza, p = joc.priveste;
  if (f === 'podium' || f === 'raspuns') return { ...miscarea(joc.t, joc.harta, fel(), joc.t - joc.sarit), gest: gestul(joc.t, joc.harta) };
  if (f === 'start') {
    const t = (ms - (joc.vazuta ??= ms) - 500) % 9000;
    return t >= 0 && t < 2400 ? { mod: 'salut', clip: 'salut', la: t / 1000, ras: 1 } : { mod: 'stat', clip: 'stat', la: ms / 1000, ras: 0.6 };
  }
  if (f === 'final') return { mod: 'trambulina', clip: 'trambulina', la: (ms % 1200) / 1000 };
  return p && ms - p.la < 800 ? { mod: 'priveste', clip: 'priveste', la: (ms - p.la) / 1000 } : { mod: 'stat', clip: 'stat', la: ms / 1000 };
}

// ---------- cadrul ----------
function pozaDeStat(acum) {
  const p = joc.priveste;
  const poza = p && acum - p.la < 1000 ? D.amesteca(D.stat(acum / 1000), D.seUita((acum - p.la) / 1000, p.loc), D.neted(Math.min(1, (1000 - (acum - p.la)) / 250, (acum - p.la) / 120))) : D.stat(acum / 1000);
  poza.ochi = acum % 4100 < 130 ? 0 : 1;
  if (!joc.rotire && joc.unghi && acum - joc.rotitLa > 1500) { joc.unghi = Math.atan2(Math.sin(joc.unghi), Math.cos(joc.unghi)) * 0.86; if (Math.abs(joc.unghi) < 0.02) joc.unghi = 0; }
  poza.sx = Math.cos(joc.unghi ?? 0);
  return poza;
}
export function cadru(acum) {
  const dt = Math.min(0.05, Math.max(0, acum - (joc.cadruLa ?? acum)) / 1000);
  joc.cadruLa = acum;
  joc.cal?.cadru(acum, !!joc.om && !joc.album);
  if (joc.om && joc.cal.nivel !== joc.nivel) { masoara(); joc.mini.goleste(); }
  if (joc.album) return;
  const s = joc.s, ms = joc.pauza && !joc.alegere ? joc.pauzaLa : acum, trecut = ms - joc.inceput, f = joc.faza, k = panza.width / W, { tinuta, baza, blugi } = imbracata();
  if (!joc.pauza) {
    if (f === 'podium') pasulPodiumului(acum);
    else if (f === 'cerere' && trecut > joc.durataCerere) faza('imbracare');
    else if (f === 'raspuns' && trecut > 350 + pasRaspuns() * (s.ghem ? 3 : 2) + 500) arataFinalul();
    if (f === 'imbracare' || f === 'cerere') S.calm();
    const indemn = f === 'imbracare' && trecut > 3000 && !R.piesele(tinuta).length;
    if (indemn !== joc.indemn) { joc.indemn = indemn; $('raft').querySelector('.haina:not(.ocupata)')?.classList.toggle('indemn', indemn); }
  }
  c.setTransform(k, 0, 0, k, 0, 0);
  if (joc.om) { c.clearRect(0, 0, W, H); joc.spate.setTransform(k, 0, 0, k, 0, 0); }
  const v = { ms, tinuta, baza, blugi, ...semnele(joc.liber ? [] : s.cerere), cer: are('cer'), dansJos: are('dans'), criticDoarme: !activ(), ghirlanda: joc.susY + 6, u, m: W / 2, larg: joc.lat ? 1.2 : 1, taste: mouse.matches && s.runda <= 2 };
  if (joc.om) Object.assign(v, { ...(joc.om.lume ? { lume: joc.om.lume } : { spate: joc.spate }), papusa: (q) => joc.om.deseneaza({ ...q, ms, tinuta, baza, blugi, unghi: joc.unghi ?? 0, miscare: miscareAcum(ms) }) });
  if (joc.alegere) {
    const { k: pe, y } = joc.trei.incadrare({ W, sus: joc.susY + 6 * u, jos: H - Math.max(34 * u, joc.trei.subNume(H)), inalt: joc.inalt, cate: joc.cate }), ea = joc.om.p.om;
    // Camera se da prin locul si marimea din punctul [0, 0, 0]; de acolo pana la mijlocul lor raportul nu depinde de marire.
    const o = joc.om.lume.loc([0, 0, 0]), q = joc.om.lume.loc(MIJLOC), scara = (pe / q.k) * o.k, m = W / 2 - ((q.x - o.x) * pe) / q.k, picioare = y - ((q.y - o.y) * pe) / q.k;
    joc.alegere.actualizeaza(dt);
    joc.om.lume.L.catel.pune(loculCatelului());
    // Pozele hainelor se fac intre cadre, din personajul intreg, deci el se ascunde numai cat se deseneaza alegerea.
    ea.visible = false;
    Scena.imbracare(c, W, H, { ...v, m, picioare, scara: (scara * 1.62) / 172, aprinse: 12 });
    ea.visible = true;
  } else if (joc.faza === 'start') {
    const picioare = H - 48 * u;
    Scena.imbracare(c, W, H, { ...v, picioare, scara: Math.min(1.55 * u, (picioare - joc.subStart - 6) / 172), poza: pozaDeStat(ms), ghirlanda: joc.susY + 10, aprinse: Math.min(12, Math.floor(trecut / 110)), ...(joc.vine && { papusa() {} }) });
  } else if (joc.faza === 'cerere' || joc.faza === 'imbracare') {
    // Se misca odata cu panoul de haine, care intra in 0,3 s.
    const z = joc.faza === 'cerere' ? 1 : joc.dinCerere ? 1 - D.neted((ms - joc.inceput) / 300) : 0, intre = (a, b) => b + (a - b) * z;
    Scena.imbracare(c, W, H, { ...v, m: joc.dreapta / 2, picioare: intre(H - 60 * u, joc.picioare), scara: intre(Math.min(joc.scara * 1.12, (H - 60 * u - joc.susY - joc.icoana - 42) / inaltimea()), joc.scara), poza: pozaDeStat(ms), catelBucuros: acum < (joc.catelBucurosPana ?? 0), tobaPeHaina: ocupata(), hainaNoua: acum - (joc.hainaLa ?? -9999) });
  } else if (joc.faza === 'podium' || joc.faza === 'raspuns') {
    const raspuns = joc.faza === 'raspuns', nr = joc.reia !== null && !joc.pauza ? Math.floor((acum - joc.reia) / BAT) : null;
    const inele = [], t = joc.t, semne = joc.harta.semne;
    if (!raspuns) semne.forEach((x, i) => {
      if (x.stare) return;
      const dur = semne[i - 1]?.b === x.b - 1 ? BAT : 2 * BAT, p = (t - x.b * BAT + dur) / dur;
      if (p >= 0) inele.push({ p, dans: x.fel === 'dans' });
    });
    const d = raspuns ? null : semne.find((x) => x.fel === 'dans' && t >= (x.b - R.VEDE_DANSUL) * BAT && (!x.stare || (x.stare === 'prins' && t < x.la + 350)));
    // Faza se poate schimba chiar in cadrul asta, deci timpul de la inceputul ei se ia din nou.
    const deLa = Math.max(0, ms - joc.inceput);
    if (raspuns) joc.t = joc.harta.final * BAT + deLa;
    const re = raspuns ? reactii(deLa) : null;
    if (raspuns && !joc.pauza) sunaStele(re);
    Scena.podium(c, W, H, {
      ...v, b: t / BAT, drum: joc.om ? 0 : t / BAT, departe: panaInCerc(t - joc.sarit), ...locPodium(), poza: pozaAcum(), aprinse: joc.aprinse, clipa: t - joc.clipaLa, ratat: t - joc.ratatLa, inele, deget: !mouse.matches && !joc.liber && s.runda === 1, semnal: joc.semnal && !raspuns && t - joc.semnal.la < MESAJ ? { ...joc.semnal, a: Math.min(1, (MESAJ - t + joc.semnal.la) / 250) } : null,
      dansul: d ? { p: (t - (d.b - 2) * BAT) / (2 * BAT), ales: d.dir } : null, numaratoare: nr, raspuns, umbra: Math.min(1, deLa / 400), reactie: re, stele: joc.rezultat?.stele,
      criticClipit: raspuns && re[1] > 0.3 && re[1] < 1.6 ? true : undefined,
    });
  } else {
    const r = $('rezultat');
    Scena.final(c, W, H, { ...v, ghirlanda: r.offsetTop < joc.susY ? r.offsetTop + r.offsetHeight + 4 : joc.susY + 6, panou: r.offsetTop + r.offsetHeight, butoane: $('alege').offsetTop, stele: joc.rezultat.stele, aprinse: joc.aprinse, toate: joc.rezultat.toate, culoare: D.CULORI[R.culoareaTinutei(tinuta)] });
  }
}

addEventListener('resize', () => { masoara(); });
if (joc.s.gata) treciMaiDeparte();
else if (!joc.s.cerere) pregatesteRunda();
S.taci(joc.s.tacut);
arataSunetul();
salut();
faza('start');
masoara();
new ResizeObserver(masoara).observe($('jos'));
(cu3d !== null ? aduce3d(cu3d).catch((e) => { joc.pierderi = (joc.pierderi ?? 0) + 1; joc.pierdut = true; console.error('personajul 3D nu a pornit', e); }) : Promise.resolve()).then(() => setTimeout(S.pregateste, 500));
(function bucla() { requestAnimationFrame(bucla); cadru(performance.now()); })();
