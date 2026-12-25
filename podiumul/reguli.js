export const LOCURI = ['cap', 'sus', 'jos', 'incaltari', 'accesoriu'];
export const CULORI_GHEM = ['R', 'G', 'V', 'A', 'M', 'P'];

export const PIESE = {
  sapca: { loc: 'cap', semne: ['meci', 'concert'], culori: 'RGA', vine: 1 },
  fes: { loc: 'cap', semne: ['zapada', 'meci'], culori: 'VPM', vine: 2 },
  geaca: { loc: 'sus', semne: ['ploaie', 'meci'], culori: 'GAV', vine: 2 },
  jacheta: { loc: 'sus', semne: ['concert', 'petrecere'], culori: 'ARM', vine: 1 },
  hanorac: { loc: 'sus', semne: ['concert', 'ploaie'], culori: 'VMG', vine: 1 },
  fusta: { loc: 'jos', semne: ['petrecere', 'concert'], culori: 'MRP', vine: 1 },
  pantaloni: { loc: 'jos', semne: ['zapada', 'petrecere'], culori: 'VAP', vine: 2 },
  cizme: { loc: 'incaltari', semne: ['ploaie', 'zapada'], culori: 'GVR', vine: 2 },
  bascheti: { loc: 'incaltari', semne: ['concert', 'petrecere'], culori: 'MAP', vine: 1 },
  fular: { loc: 'accesoriu', semne: ['zapada', 'meci'], culori: 'RPG', vine: 2 },
  borseta: { loc: 'accesoriu', semne: ['petrecere', 'ploaie'], culori: 'MVG', vine: 4 },
};

export const RAFT = [
  ['sapca', 'geaca', 'hanorac', 'fusta', 'cizme', 'fular'],
  ['fes', 'jacheta', null, 'pantaloni', 'bascheti', 'borseta'],
];

export const SIMPLE = [['ploaie'], ['zapada'], ['meci'], ['concert'], ['petrecere']];
export const PERECHI = ['meci', 'concert', 'petrecere'].flatMap((l) => ['ploaie', 'zapada'].map((v) => [l, v]));
export const FIXE = [['concert'], ['meci'], ['petrecere'], ['concert', 'ploaie'], ['meci', 'zapada']];
export const cheie = (cerere) => cerere.join('+');

export const BATAIE = 600;
export const INAINTE = 200;
export const DUPA = 250;
export const USOR = 50;

const harta = (apasari, dansuri, final, becuri) => ({
  final,
  semne: [...apasari.map((b) => ({ b, fel: 'apasa', becuri })), ...dansuri.map((b) => ({ b, fel: 'dans', becuri }))].sort((x, y) => x.b - y.b),
});
export const HARTI = [
  harta([5, 7, 9, 17, 25], [13], 27, 2),
  harta([5, 7, 9, 11, 17, 19, 21, 23, 39], [13, 25, 29], 41, 1),
  harta([5, 7, 9, 10, 17, 18, 21, 22, 39], [13, 25, 29], 41, 1),
];

export const deschise = (runda) => Object.keys(PIESE).filter((p) => runda >= PIESE[p].vine);

export const puncte = (cerere, piese) =>
  cerere.map((s) => Math.min(2, piese.filter((p) => PIESE[p].semne.includes(s)).length));

const rand = (plin, cat) => (cat >= plin ? 3 : cat * 2 >= plin ? 2 : 1);
export const piesele = (tinuta) => LOCURI.map((l) => tinuta[l]?.p).filter(Boolean);
export const steleCatel = (cerere, tinuta) =>
  rand(2 * cerere.length, puncte(cerere, piesele(tinuta)).reduce((a, b) => a + b, 0));
export const cateGhem = (ghem, tinuta) => LOCURI.filter((l) => tinuta[l]?.c === ghem).length;
export const steleCritic = (ghem, tinuta) => (ghem ? rand(2, cateGhem(ghem, tinuta)) : 0);
export const steleToba = (becuri) => (becuri >= 10 ? 3 : becuri >= 6 ? 2 : 1);

export function solutii(cerere, piese, ghem) {
  let toate = [[]];
  for (const l of LOCURI) {
    const aici = piese.filter((p) => PIESE[p].loc === l);
    toate = toate.flatMap((t) => [t, ...aici.map((p) => [...t, p])]);
  }
  return toate.filter(
    (t) =>
      puncte(cerere, t).every((x) => x === 2) && (!ghem || t.filter((p) => PIESE[p].culori.includes(ghem)).length >= 2),
  );
}

export function alegeOcupata({ runda, cerere, piese, salvata, trecuta, catelSlab }, zar = Math.random) {
  if (runda < 5 || catelSlab >= 2) return null;
  const purtate = (salvata ?? trecuta ?? []).filter(
    (p) => piese.includes(p) && (salvata || PIESE[p].semne.some((s) => cerere.includes(s))),
  );
  const bune = purtate.filter((p) => solutii(cerere, piese.filter((x) => x !== p)).length >= 3);
  return bune.length ? bune[Math.floor(zar() * bune.length)] : null;
}

export function alegeGhem({ runda, cerere, piese, ocupata, trecut }, zar = Math.random) {
  if (runda < 3) return null;
  const libere = piese.filter((p) => p !== ocupata);
  const bune = CULORI_GHEM.filter((c) => solutii(cerere, libere, c).length >= 3);
  const altele = bune.filter((c) => c !== trecut);
  const din = altele.length ? altele : bune;
  return din.length ? din[Math.floor(zar() * din.length)] : null;
}

export function urmatoarea({ runda, album, trecuta }, zar = Math.random) {
  if (runda <= FIXE.length) return FIXE[runda - 1];
  const pagini = [...SIMPLE, ...PERECHI].filter((c) => cheie(c) !== trecuta);
  const stele = (c) => album[cheie(c)]?.stele ?? 0;
  const minim = Math.min(...pagini.map(stele));
  const slabe = pagini.filter((c) => stele(c) === minim);
  return slabe[Math.floor(zar() * slabe.length)];
}

const obiect = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const intreg = (x, jos, sus, altfel) => (Number.isInteger(x) && x >= jos && x <= sus ? x : altfel);
const unul = (x, din, altfel) => (din.includes(x) ? x : altfel);
const filtrat = (x, f) => Object.fromEntries(Object.entries(obiect(x)).map(([k, v]) => [k, f(k, v)]).filter(([, v]) => v !== undefined));
const piesa = (x) => typeof x === 'string' && Object.hasOwn(PIESE, x);
const NUANTE = [...CULORI_GHEM, 'alb', 'gri', 'negru'], MODELE = ['dungi', 'labute'];
const tinutaBuna = (x) => ({
  tinuta: filtrat(obiect(x).tinuta, (l, h) => (piesa(obiect(h).p) && PIESE[h.p].loc === l && NUANTE.includes(h.c) ? { p: h.p, c: h.c, ...(MODELE.includes(h.m) && { m: h.m }) } : undefined)),
  baza: unul(obiect(x).baza, ['alb', 'gri', 'negru'], 'gri'), blugi: intreg(obiect(x).blugi, 0, 2, 0),
});
// O salvare stricata pe jumatate pastreaza ce se intelege din ea; restul revine la valorile de inceput.
export function salvareBuna(brut, nou) {
  const x = obiect(brut), pagini = [...SIMPLE, ...PERECHI].map(cheie), numele = (n) => (typeof n === 'string' && n ? n.slice(0, 16) : undefined);
  const s = { ...nou, ...tinutaBuna(x), runda: intreg(x.runda, 1, 1e6, 1) };
  s.cerere = Array.isArray(x.cerere) && pagini.includes(cheie(x.cerere)) ? cheie(x.cerere).split('+') : null;
  s.ghem = unul(x.ghem, CULORI_GHEM, null);
  s.ocupata = piesa(x.ocupata) ? x.ocupata : null;
  s.purtate = Array.isArray(x.purtate) ? x.purtate.filter(piesa) : null;
  for (const k of ['reluare', 'gata', 'usor', 'tacut']) s[k] = x[k] === true;
  for (const k of ['ritmBun', 'ritmSlab', 'catelSlab']) s[k] = intreg(x[k], 0, 1e6, 0);
  s.melodie = intreg(x.melodie, 0, 2, 0);
  s.album = filtrat(x.album, (k, p) => (pagini.includes(k) && intreg(obiect(p).stele, 1, 9) ? { stele: p.stele, ...(p.din === 6 && { din: 6 }), piese: Array.isArray(p.piese) ? p.piese.filter(piesa) : [], ...(p.tinuta && tinutaBuna(p)) } : undefined));
  s.culoare = filtrat(x.culoare, (p, c) => (piesa(p) && NUANTE.includes(c) ? c : undefined));
  s.model = filtrat(x.model, (p, m) => (piesa(p) && MODELE.includes(m) ? m : undefined));
  s.nume = filtrat(x.nume, (k, n) => (k === 'scurt' || k === 'lung' ? numele(n) : undefined));
  s.poze = (Array.isArray(x.poze) ? x.poze : []).filter((p) => p && typeof p === 'object').slice(0, 12).map((p) => ({ ...tinutaBuna(p), fel: intreg(p.fel, 0, 1, 0) }));
  s.liber = x.liber && typeof x.liber === 'object' ? tinutaBuna(x.liber) : null;
  s.deVazut = x.deVazut === true ? 'premiu' : unul(x.deVazut, ['premiu', 'liber'], false);
  return s;
}

export const PREMII = [
  { id: 'dungi', stele: 30 },
  { id: 'dans', stele: 45 },
  { id: 'labute', stele: 60 },
  { id: 'melodie', stele: 75 },
  { id: 'cer', stele: 85 },
];
export const castigate = (total) => PREMII.filter((p) => total >= p.stele).map((p) => p.id);

export const totalStele = (album) => Object.values(album).reduce((s, p) => s + p.stele, 0);

export const alegeHarta = ({ runda, ritmBun }) => (runda === 1 ? 0 : runda >= 6 && ritmBun >= 2 ? 2 : 1);

export function semnulLa(semne, t, usor = 0) {
  return semne.find((s) => !s.stare && t >= s.b * BATAIE - INAINTE - usor && t <= s.b * BATAIE + DUPA + usor) ?? null;
}

// Cartonasele de dans se vad cu doua batai inainte; din clipa aceea alegerea conteaza, iar dansul porneste tot pe bataie.
export const VEDE_DANSUL = 2;
export function dansulLa(semne, t) {
  return semne.find((s) => s.fel === 'dans' && !s.stare && t >= (s.b - VEDE_DANSUL) * BATAIE && t <= s.b * BATAIE) ?? null;
}

export function directia(dx, dy, cuJos = false) {
  if (Math.hypot(dx, dy) < 24) return null;
  if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? 'stanga' : 'dreapta';
  return dy < 0 ? 'sus' : cuJos ? 'jos' : null;
}

export function culoareaTinutei(tinuta) {
  const numar = {};
  for (const l of LOCURI) {
    const c = tinuta[l]?.c;
    if (CULORI_GHEM.includes(c)) numar[c] = (numar[c] ?? 0) + 1;
  }
  const maxim = Math.max(0, ...Object.values(numar));
  if (!maxim) return 'P';
  const egale = Object.keys(numar).filter((c) => numar[c] === maxim);
  return ['sus', 'jos', ...LOCURI].map((l) => tinuta[l]?.c).find((c) => egale.includes(c));
}

export function mesaj({ catel, critic, toba, becuri, inainte }, nume = {}, zar = Math.random) {
  const scurt = nume.scurt ? `, ${nume.scurt}` : '';
  const total = catel + critic + toba;
  const animale = critic ? 3 : 2;
  if (total === 3 * animale) return nume.lung ? `${nume.lung}, toata gradina e a ta!` : 'Toata gradina e a ta!';
  if (inainte && total > inainte) return `Te-ai intrecut${scurt}!`;
  if (becuri >= 10) return `Ce ritm${scurt}!`;
  if (catel === 3) return `Ce tinuta${scurt}!`;
  if (total * 2 <= 3 * animale) return zar() < 0.5 ? `Aproape${scurt}! Mai incearca!` : `Bun inceput${scurt}! Inca o tura?`;
  return `Bravo${scurt}!`;
}
