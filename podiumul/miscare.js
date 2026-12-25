import { BATAIE } from './reguli.js';

// Miscarile modelului: mersul are 2 batai, dansul 3; primele 0,6 s din orice dans sunt la fel, momentul forte e la 1,2 s.
const CLIP = { stanga: 'dans_lateral', dreapta: 'dans_pirueta', sus: 'dans_saritura', jos: 'dans_jos' };
const COMUN = 0.6, SFARSIT = 1.8;
// Mersul are `PAS` metri pe secunda, iar oprirea tine cat 0,2 s de mers.
const MERS = 4 * BATAIE, SOSIT = 6 * BATAIE, PAS = 0.5139, FRANA = 0.2;

const solouri = (harta) => (harta.final > 30 ? [33, 35, 37] : [21]);

// `intrare` = timpul trecut de la inceputul podiumului; in prima runda `t` sare, dar ea tot trebuie sa ajunga in cerc.
export function miscarea(t, harta, fel, intrare = t) {
  if (intrare < MERS) return { mod: 'mers', clip: 'mers', la: ((intrare % (2 * BATAIE)) + 2 * BATAIE) % (2 * BATAIE) / 1000 };
  if (intrare < SOSIT) return { mod: Math.abs(Math.round((intrare - t) / (2 * BATAIE)) * 2 * BATAIE - (intrare - t)) < 1 ? 'intrare' : 'intraresingura', clip: 'intrare', la: (intrare - MERS) / 1000 };
  const b = t / BATAIE, ultimul = harta.semne.at(-1).b, dansuri = harta.semne.filter((s) => s.fel === 'dans'), solo = solouri(harta);
  if (b >= ultimul) return { mod: 'final', clip: `final_${fel + 1}`, la: (t - ultimul * BATAIE) / 1000 };
  if (b >= solo[0] - 1 && b < solo[0]) return { mod: 'comun0', clip: CLIP[dansuri[0].dir ?? 'stanga'], la: (t - (solo[0] - 1) * BATAIE) / 1000 };
  const i = solo.findIndex((x) => b >= x && b < x + 2);
  if (i >= 0) return { mod: `solo${i}`, clip: CLIP[dansuri[i].dir ?? 'stanga'], la: COMUN + (t - solo[i] * BATAIE) / 1000 };
  for (const d of dansuri) {
    const semn = d.b * BATAIE, gata = semn + 2 * BATAIE;
    if (t < semn - BATAIE || t >= gata) continue;
    if (t < semn || !d.stare) return { mod: `comun${d.b}`, clip: CLIP.stanga, la: Math.min(COMUN, (t - semn + BATAIE) / 1000) };
    if (!d.dir) break;
    const de = Math.max(semn, d.la);
    return { mod: `dans${d.b}`, clip: CLIP[d.dir], la: COMUN + ((t - de) / (gata - de)) * (SFARSIT - COMUN) };
  }
  return { mod: 'ritm', clip: 'ritm', la: ((b % 2) * BATAIE) / 1000 };
}

const GESTURI = ['gest_salut', 'gest_guler'], STINGERE = 150, LEGANAT = 4;

// Gestul pentru un semn prins se pune peste miscarea de baza si se stinge cand incepe un dans. La stele, poza de la sfarsit se leagana pe ritm.
export function gestul(t, harta) {
  const stele = t - harta.final * BATAIE;
  if (stele >= 0) return { clip: 'leganat', la: (t % (2 * BATAIE)) / 1000, pondere: LEGANAT * Math.min(1, stele / 400) };
  const apasari = harta.semne.slice(0, -1).filter((s) => s.fel === 'apasa');
  const i = apasari.findLastIndex((s) => s.stare === 'prins' && t >= s.la && t < s.la + 600);
  if (i < 0) return null;
  const s = apasari[i], opriri = [...harta.semne.filter((d) => d.fel === 'dans').map((d) => d.b - 1), solouri(harta)[0] - 1, harta.semne.at(-1).b];
  const dupa = (opriri.find((b) => b > s.b) ?? Infinity) * BATAIE;
  const pondere = Math.min(1, Math.max(0, (dupa + STINGERE - t) / STINGERE));
  return pondere ? { clip: GESTURI[i % 2], la: (t - s.la) / 1000, pondere } : null;
}

// Cat mai are de mers pana in cerc, in metri: 4 batai de mers, apoi 0,4 s in care se opreste.
const pasiiLaOprire = (x) => { const k = Math.min(1, x / 0.4); return 0.4 * (k - k * k * k + (k * k * k * k) / 2); };
export function panaInCerc(intrare) {
  const x = (intrare - MERS) / 1000;
  return PAS * (x < 0 ? FRANA - x : FRANA - pasiiLaOprire(x));
}

const felul = (mod) => mod.replace(/\d+/, '');
// Aici pozele se potrivesc la imbinare, deci nu e nevoie de amestec.
const LEGATE = new Set(['mers>intrare', 'mers>intraresingura', 'intrare>ritm', 'ritm>comun', 'comun>dans', 'comun>solo', 'dans>ritm', 'solo>ritm', 'ritm>final', 'dans>final', 'solo>final']);
// Mersul incepe si trambulina se termina odata cu schimbarea camerei, deci nu au cu ce sa se amestece.
export const seLeaga = (a, b) => b === 'mers' || a === 'trambulina' || LEGATE.has(`${felul(a)}>${felul(b)}`);
