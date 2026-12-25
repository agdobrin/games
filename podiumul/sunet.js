const VOLUM = 0.72, PAS = 150;
let ctx = null, sc = null, tacut = false;

function canal(c, volum, spre) {
  const g = c.createGain();
  g.gain.value = volum;
  g.connect(spre);
  return g;
}
function compresor(c, reglaj, spre) {
  const x = c.createDynamicsCompressor();
  for (const [ce, cat] of Object.entries(reglaj)) x[ce].value = cat;
  x.connect(spre);
  return x;
}
function ecou(c, spre) {
  const n = Math.round(c.sampleRate * 0.9), b = c.createBuffer(2, n, c.sampleRate), x = c.createConvolver();
  for (const k of [0, 1]) {
    const d = b.getChannelData(k);
    for (let i = 0, jos = 0; i < n; i++) {
      const p = i / n;
      jos += (Math.random() * 2 - 1 - jos) * (0.75 - 0.6 * p);
      d[i] = i < c.sampleRate * 0.012 ? 0 : jos * (1 - p) ** 3.2;
    }
  }
  x.buffer = b;
  x.connect(spre);
  return x;
}
function scena(c) {
  const limita = compresor(c, { threshold: -5, knee: 3, ratio: 16, attack: 0.002, release: 0.09 }, c.destination);
  const iesire = canal(c, tacut ? 0 : VOLUM, limita);
  const zgomot = c.createBuffer(1, c.sampleRate, c.sampleRate), d = zgomot.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const lipici = compresor(c, { threshold: -22, knee: 12, ratio: 3, attack: 0.012, release: 0.16 }, iesire);
  const muzica = canal(c, 1, lipici), calm = canal(c, 1, lipici), efecte = canal(c, 1, iesire);
  return { iesire, muzica, calm, efecte, podium: instrumente(c, muzica, zgomot, ecou(c, muzica)), haine: instrumente(c, calm, zgomot, ecou(c, calm)), jos: instrumente(c, efecte, zgomot) };
}

function instrumente(c, spre, zgomot, sala) {
  const viitoare = [];
  function plic(la, dur, vol, atac, tine, aer, lat) {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, la);
    g.gain.exponentialRampToValueAtTime(vol, la + atac);
    if (tine) g.gain.setValueAtTime(vol, la + dur * tine);
    g.gain.exponentialRampToValueAtTime(0.0001, la + dur);
    let gata = g;
    if (lat) { gata = c.createStereoPanner(); gata.pan.value = lat; g.connect(gata); }
    gata.connect(spre);
    if (aer && sala) gata.connect(canal(c, aer, sala));
    viitoare.push({ la, g });
    return g;
  }
  function filtru(tip, f, g, q = 0.7) {
    const x = c.createBiquadFilter();
    x.type = tip; x.frequency.value = f; x.Q.value = q;
    x.connect(g);
    return x;
  }
  function nota(f, la, dur, vol, { tip = 'triangle', f2 = f, taie = 0, atac = 0.006, tine = 0, dezacord = 0, aer = 0, lat = 0 } = {}) {
    const o = c.createOscillator(), g = plic(la, dur, vol, atac, tine, aer, lat);
    o.type = tip;
    o.detune.value = dezacord;
    o.frequency.setValueAtTime(f, la);
    if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, la + dur);
    o.connect(taie ? filtru('lowpass', taie, g) : g);
    o.start(la);
    o.stop(la + dur + 0.02);
  }
  function fas(la, dur, vol, taie, tip = 'highpass', q = 0.7, { aer = 0, lat = 0 } = {}) {
    const s = c.createBufferSource(), g = plic(la, dur, vol, 0.002, 0, aer, lat);
    s.buffer = zgomot;
    s.loop = true;
    s.connect(filtru(tip, taie, g, q));
    s.start(la, Math.random() * 0.7);
    s.stop(la + dur + 0.02);
  }
  const uita = (acum) => { while (viitoare.length && viitoare[0].la <= acum) viitoare.shift(); };
  const anuleaza = (acum) => { for (const v of viitoare) if (v.la > acum) v.g.disconnect(); viitoare.length = 0; };
  return { nota, fas, uita, anuleaza };
}

const hz = (n) => 440 * 2 ** ((n - 69) / 12);
const toba = {
  mare: (q, la, v) => { q.nota(165, la, 0.18, 0.36 * v, { tip: 'sine', f2: 46, atac: 0.002 }); q.nota(620, la, 0.07, 0.34 * v, { f2: 190, atac: 0.001 }); q.fas(la, 0.018, 0.16 * v, 2200); },
  mica: (q, la, v) => { q.fas(la, 0.16, 0.42 * v, 1900, 'bandpass', 0.6, { aer: 0.3 }); q.fas(la, 0.09, 0.13 * v, 5000); q.nota(330, la, 0.09, 0.22 * v, { f2: 200, atac: 0.002 }); },
  palme: (q, la, v) => { for (const [d, k] of [[0, 0.55], [0.012, 0.6], [0.025, 1]]) q.fas(la + d, d < 0.02 ? 0.014 : 0.14, 0.5 * v * k, 1500, 'bandpass', 1, { aer: 0.35, lat: d ? 0.12 : -0.12 }); },
  cinel: (q, la, v, dur = 0.05) => q.fas(la, dur, 0.17 * v, 6500, 'highpass', 0.7, { lat: 0.25 }),
  scutura: (q, la, v) => q.fas(la, 0.055, 0.11 * v, 5200, 'bandpass', 0.9, { lat: -0.3 }),
  lemn: (q, la, v) => q.nota(980, la, 0.07, 0.3 * v, { tip: 'sine', f2: 700, atac: 0.002, aer: 0.25 }),
  val: (q, la, v) => q.fas(la, 1.3, 0.14 * v, 4200, 'highpass', 0.7, { aer: 0.4 }),
};
// Difuzorul telefonului nu reda sub cam 350 Hz; basul se aude acolo prin armonicele lui.
const bas = (q, n, la, dur, v) => {
  q.nota(hz(n), la, dur, 0.17 * v, { taie: 900, tine: 0.6 });
  q.nota(hz(n), la, dur, 0.13 * v, { tip: 'sawtooth', taie: 1500, tine: 0.5 });
  q.nota(hz(n + 12), la, dur * 0.8, 0.07 * v, { tip: 'sawtooth', taie: 1900, tine: 0.4 });
};
const clopotel = (q, n, la, dur, v, lat = 0) => {
  q.nota(hz(n), la, dur, 0.24 * v, { taie: 4500, aer: 0.28, lat });
  q.nota(hz(n + 12), la, dur * 0.6, 0.07 * v, { tip: 'sine', aer: 0.3, lat });
  q.nota(hz(n + 24), la, 0.06, 0.05 * v, { tip: 'sine', atac: 0.001, lat });
};
const marimba = (q, n, la, v, lat = 0) => {
  q.nota(hz(n), la, 0.46, 0.33 * v, { tip: 'sine', atac: 0.003, aer: 0.26, lat });
  q.nota(hz(n), la, 0.2, 0.09 * v, { taie: 3500, atac: 0.002, lat });
  q.nota(hz(n + 24), la, 0.09, 0.09 * v, { tip: 'sine', atac: 0.001, aer: 0.2, lat });
};
const pian = (q, n, la, dur, v, lat = 0) => {
  q.nota(hz(n), la, dur, 0.22 * v, { tip: 'sine', aer: 0.2, lat });
  q.nota(hz(n), la, dur * 0.8, 0.17 * v, { taie: 2800, aer: 0.2, lat });
  q.nota(hz(n + 12), la, dur * 0.4, 0.05 * v, { tip: 'sine', lat });
  q.nota(hz(n + 19), la, 0.1, 0.05 * v, { tip: 'sine', atac: 0.001, lat });
};
const covor = (q, note, la, dur, v) => { for (const n of note) for (const d of [-7, 7]) q.nota(hz(n), la, dur, 0.055 * v, { tip: 'sawtooth', taie: 1700, atac: 0.06, tine: 0.7, dezacord: d, lat: d / 12, aer: 0.2 }); };
const ciupit = (q, note, la, dur, v, taie = 2600) => note.forEach((n, i) => q.nota(hz(n), la, dur, 0.075 * v, { tip: 'sawtooth', taie, atac: 0.003, lat: (i - 1) * 0.4, aer: 0.22 }));
// A doua voce: nota de acord aflata la cel putin o terta sub melodie.
const subVoce = (n, note) => { let k = n - 3; while (!note.some((x) => (x - k) % 12 === 0)) k--; return k; };

const ACORD = {
  C: [48, [60, 64, 67], 9], Am: [45, [57, 60, 64], 10], F: [41, [57, 60, 65], 9], G: [43, [59, 62, 67], 10],
  Bb: [46, [58, 62, 65], 9], Dm: [50, [57, 62, 65], 10], Gm: [43, [58, 62, 67], 10], A: [45, [57, 61, 64], 10], Dm7: [38, [60, 65, 69], 10], G7: [43, [59, 65, 67], 10],
};
// [pas in masura, nota, durata in pasi]
const PIESE = [
  {
    id: 'becuri', nume: 'Becuri', volum: 1, trepte: [0, 2, 4, 7, 9],
    masuri: ['C', 'C', 'Am', 'F', 'C', 'G', 'Am', 'F'], solo: ['F', 'G', 'G'], sfarsit: 'C',
    melodie: [
      [], [[4, 79, 2], [6, 76, 2], [8, 74, 2], [10, 76, 2], [12, 79, 4]],
      [[0, 81, 4], [4, 79, 2], [6, 76, 2], [8, 72, 4], [12, 74, 2], [14, 76, 2]], [[0, 77, 4], [4, 76, 2], [6, 74, 2], [8, 72, 2], [10, 74, 2], [12, 69, 4]],
      [[0, 79, 4], [4, 84, 2], [6, 83, 2], [8, 79, 4], [12, 76, 2], [14, 79, 2]], [[0, 83, 4], [4, 81, 2], [6, 79, 2], [8, 74, 4], [12, 79, 2], [14, 81, 2]],
      [[0, 84, 6], [8, 81, 4], [12, 79, 4]], [[0, 81, 6], [8, 77, 2], [10, 79, 2], [12, 81, 2], [14, 83, 2]],
    ],
    melodieSolo: [[0, 84, 2], [2, 81, 2], [4, 77, 2], [6, 81, 2], [8, 86, 2], [10, 83, 2], [12, 79, 2], [14, 83, 2], [16, 88, 2], [18, 86, 2], [20, 83, 2], [22, 86, 2]],
    ultima: 84,
    canta(q, { s, la, parte, acord: [r, note] }) {
      const plin = parte === 'plin' || parte === 'solo';
      if (s % 4 === 0) toba.mare(q, la, parte === 'gol' && s % 8 ? 0.5 : 0.9);
      if (s % 8 === 4 && parte !== 'intro') toba.palme(q, la, plin ? 1 : 0.8);
      if (s % 2 === 0) toba.cinel(q, la, s % 4 ? 0.7 : 1.1);
      if (plin) toba.scutura(q, la, s % 4 === 2 ? 1 : 0.5);
      if (s % 2 === 0) bas(q, r + (s % 8 === 6 ? 12 : 0), la, 0.27, s % 4 ? 0.6 : 1);
      if (plin) q.nota(hz(note[[0, 1, 2, 1][s % 4]] + 24), la, 0.12, 0.035, { atac: 0.003, lat: s % 2 ? 0.5 : -0.5, aer: 0.4 });
      if (s === 0 || (s === 8 && parte === 'solo')) covor(q, note, la, parte === 'solo' ? 1.2 : 2.4, plin ? 1.3 : 1);
      if (s % 4 === 2) ciupit(q, note.map((n) => n + 12), la, 0.18, parte === 'intro' ? 0.6 : 0.85);
    },
    voce: (q, n, la, dur, v, plin, lat) => clopotel(q, n, la, dur + 0.25, v, lat),
  },
  {
    id: 'trambulina', nume: 'Trambulina', volum: 1, trepte: [0, 2, 5, 7, 9],
    masuri: ['F', 'F', 'Bb', 'F', 'Dm', 'Gm', 'Bb', 'C'], solo: ['Bb', 'Gm', 'C'], sfarsit: 'F',
    melodie: [
      [], [[4, 77], [6, 72], [8, 81], [10, 77], [12, 79], [14, 72]], [[0, 82], [2, 77], [4, 74], [8, 79], [10, 77], [12, 74]], [[0, 72], [2, 77], [4, 81], [8, 84], [12, 81], [14, 77]],
      [[0, 81], [2, 77], [4, 74], [6, 77], [8, 81], [12, 77], [14, 74]], [[0, 79], [2, 82], [4, 79], [6, 74], [8, 70], [10, 74], [12, 79]],
      [[0, 82], [6, 81], [8, 79], [12, 77]], [[0, 79], [6, 76], [8, 79], [10, 81], [12, 82], [14, 84]],
    ],
    melodieSolo: [[0, 86], [2, 82], [4, 77], [6, 82], [8, 86], [10, 82], [12, 79], [14, 82], [16, 88], [18, 84], [20, 79], [22, 84]],
    ultima: 77,
    canta(q, { s, la, parte, acord: [r, note] }) {
      const solo = parte === 'solo';
      if (s % 8 === 0) toba.mare(q, la, 0.85); if (s % 4 === 0) toba.lemn(q, la, s % 8 ? 1.2 : 0.8);
      if (solo && s % 8 === 4) { toba.palme(q, la, 0.7); toba.mare(q, la, 0.5); }
      if (s % 2 === 0 && parte !== 'gol') toba.cinel(q, la, s % 4 ? 0.45 : 0.9);
      toba.scutura(q, la, s % 4 === 2 ? 1.1 : s % 2 ? 0.45 : 0.7);
      if (s % 4 === 0) bas(q, r + (s % 8 ? 7 : 0), la, 0.34, 1);
      if (s % 4 === 2) ciupit(q, note.map((n) => n + 12), la, 0.13, parte === 'gol' ? 0.9 : 1.35, 2500);
      if (parte === 'plin' && s === 0) covor(q, note, la, 2.4, 0.7);
    },
    voce: (q, n, la, dur, v, plin, lat) => marimba(q, n, la, v, lat),
  },
  {
    id: 'labute', nume: 'Labute', volum: 1, leagan: 0.02, trepte: [0, 2, 5, 7, 9],
    masuri: ['Dm7', 'Dm7', 'G7', 'Dm7', 'Dm7', 'G7', 'Bb', 'C'], solo: ['Bb', 'C', 'A'], sfarsit: 'Dm7',
    melodie: [
      [], [[4, 74, 2], [7, 77, 1], [8, 79, 3], [12, 77, 2], [14, 74, 2]], [[0, 79, 3], [4, 81, 2], [6, 79, 3], [10, 74, 2], [13, 72, 1], [14, 74, 2]], [[0, 81, 3], [3, 79, 2], [6, 77, 2], [8, 74, 5]],
      [[0, 74, 2], [2, 77, 1], [3, 79, 2], [6, 81, 3], [10, 84, 2], [12, 81, 4]], [[0, 83, 3], [4, 81, 2], [6, 79, 3], [10, 77, 2], [12, 74, 4]],
      [[0, 82, 5], [6, 81, 2], [8, 77, 5], [14, 74, 2]], [[0, 79, 5], [6, 81, 2], [8, 84, 3], [11, 81, 1], [12, 84, 2], [14, 86, 2]],
    ],
    melodieSolo: [[0, 86, 3], [3, 82, 1], [4, 86, 2], [6, 82, 2], [8, 88, 3], [11, 84, 1], [12, 88, 2], [14, 84, 2], [16, 85, 3], [19, 81, 1], [20, 85, 2], [22, 88, 2]],
    ultima: 86,
    bas: { 0: [0, 3], 3: [0, 1], 6: [12, 1], 7: ['s', 2], 10: [0, 2], 12: [7, 2], 14: ['s', 1] },
    canta(q, { s, la, parte, acord: [r, note, sapte] }) {
      const plin = parte === 'plin' || parte === 'solo', baza = r < 43 ? r : r - 12;
      if (s % 8 === 0) toba.mare(q, la, 1); else if (s === 10 || (plin && s === 7)) toba.mare(q, la, 0.55);
      if (s % 8 === 4) toba.mica(q, la, parte === 'intro' ? 0.7 : 1);
      if (plin && (s === 9 || s === 15)) toba.mica(q, la, 0.22);
      if (parte !== 'gol' || s % 4 === 0) toba.cinel(q, la, s % 4 === 2 ? 1 : s % 2 ? 0.4 : 0.65);
      const nota = this.bas[s];
      if (nota) { const n = baza + (nota[0] === 's' ? sapte : nota[0]), d = nota[1] * 0.15 + 0.03; bas(q, n, la, d, 0.75); q.nota(hz(n + 12), la, d, 0.17, { tip: 'sawtooth', taie: 2100, tine: 0.4 }); }
      if (parte !== 'gol' && [2, 6, 11].includes(s)) ciupit(q, note.map((n) => n + 12), la, 0.11, parte === 'intro' ? 0.8 : 1.1, 2800);
      if (parte === 'gol' && s === 0) covor(q, note, la, 2.4, 1.2);
    },
    voce: (q, n, la, dur, v, plin, lat) => pian(q, n, la, dur + 0.16, v, lat),
  },
];
export const PIESE_PODIUM = PIESE.map(({ id, nume }) => ({ id, nume }));
let piesa = PIESE[0];
export function alegePiesa(id) { piesa = PIESE.find((p) => p.id === id) ?? PIESE[0]; }

// Masurile incep la bataile 1, 5, 9...; bataia 0 numara intrarea.
function pasPodium(q, p, nr, la, ultim) {
  const rel = nr - 4, solo = nr - (ultim - 6) * 4, dupa = nr - ultim * 4, s = ((rel % 16) + 16) % 16, masura = Math.floor(rel / 16);
  if (rel < 0) { if (nr % 2 === 0) toba.lemn(q, la, nr ? 0.7 : 1); return; }
  if (dupa >= 0) {
    const [r, note] = ACORD[p.sfarsit];
    if (dupa === 0) { toba.mare(q, la, 1); toba.palme(q, la, 0.8); toba.val(q, la, 1); bas(q, r, la, 1.1, 1.2); covor(q, note, la, 1.3, 1.8); }
    const cod = { 0: p.ultima, 2: p.ultima - 5, 4: p.ultima }[dupa];
    if (cod) p.voce(q, cod, la, dupa === 4 ? 0.5 : 0.24, dupa ? 0.7 : 1, true);
    return;
  }
  if (nr % 2) la += p.leagan ?? 0;
  const parte = solo >= 0 ? 'solo' : masura === 0 ? 'intro' : masura < 4 ? 'strofa' : masura < 6 ? 'plin' : 'gol';
  const acord = ACORD[solo >= 0 ? p.solo[Math.floor(solo / 8)] : p.masuri[masura]];
  p.canta(q, { s: solo >= 0 ? solo % 16 : s, la, parte, acord });
  if (solo === 0) toba.val(q, la, 0.8);
  if (solo >= -8 && solo < 0 && (solo >= -4 || solo % 2 === 0)) toba.mica(q, la, 0.18 + (solo + 8) * 0.035);
  const plin = parte === 'solo';
  for (const [la16, n, d = 2] of plin ? p.melodieSolo : p.melodie[masura]) {
    if (la16 !== (plin ? solo : s)) continue;
    p.voce(q, n, la, d * 0.15, plin ? 1.1 : 1, plin);
    if (plin || parte === 'plin') p.voce(q, subVoce(n, acord[1]), la, d * 0.15, 0.45, plin, 0.35);
  }
}

let calmPas = 0, calmLa = 0, calmPornit = -1;
let pas = null, tDinainte = 0, ctxDinainte = 0, jucate = [];
const spre = (g, volum, timp) => g.gain.setTargetAtTime(volum, ctx.currentTime, timp);

export function tactPodium(t, ultim = 39) {
  const acum = ctx?.currentTime ?? 0, sarit = pas === null || Math.abs(t - tDinainte - (acum - ctxDinainte) * 1000) > 40;
  if (pas === null && sc) { spre(sc.muzica, piesa.volum, 0.005); spre(sc.calm, 0, 0.08); calmPornit = -1; }
  if (sarit) {
    sc?.podium.anuleaza(acum);
    pas = Math.max(0, Math.ceil((t - 40) / PAS));
    if (jucate.some((j) => j.pas === pas && j.la <= acum && acum - j.la < 0.25)) pas++;
  }
  tDinainte = t;
  ctxDinainte = acum;
  sc?.podium.uita(acum);
  for (; pas * PAS < t + 120; pas++) {
    if (!gata()) continue;
    const la = acum + Math.max(0, (pas * PAS - t) / 1000);
    pasPodium(sc.podium, piesa, pas, la, ultim);
    jucate = [...jucate.slice(-3), { pas, la }];
  }
}
export function opresteTact() {
  calmPornit = -1;
  if (sc) { spre(sc.calm, 0, 0.12); if (pas !== null) { sc.podium.anuleaza(ctx.currentTime); spre(sc.muzica, 0, 0.12); } }
  pas = null;
}

const CALM = {
  volum: 0.45,
  acorduri: ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'G'],
  melodie: [[[4, 76]], [[4, 72], [6, 76]], [[4, 77]], [[2, 74], [6, 71]], [[4, 79]], [[2, 76], [6, 72]], [[4, 74], [6, 77]], [[4, 74]]],
};
function pasCalm(q, nr, la) {
  const m = Math.floor(nr / 8) % 8, s = nr % 8, [r, note] = ACORD[CALM.acorduri[m]];
  if (s === 0) { covor(q, note, la, 2.9, 0.8); bas(q, r, la, 1.6, 0.4); }
  if (s % 2 === 0) marimba(q, note[[0, 1, 2, 1][s / 2]] + 12, la, 0.34);
  for (const [k, n] of CALM.melodie[m]) if (k === s) q.nota(hz(n), la, 1.2, 0.12, { tip: 'sine', atac: 0.02, aer: 0.5 });
}
export function calm() {
  if (!gata()) return;
  const acum = ctx.currentTime;
  if (acum - calmPornit > 0.05) spre(sc.calm, CALM.volum, 0.1);
  calmPornit = acum;
  sc.haine.uita(acum);
  if (calmLa < acum - 0.5) { calmLa = acum + 0.05; calmPas -= calmPas % 8; }
  for (; calmLa < acum + 0.25; calmPas++, calmLa += 0.3) pasCalm(sc.haine, calmPas, calmLa);
}

const EFECTE = {
  haina(q, t) { q.fas(t, 0.13, 0.3, 2500); q.nota(523, t + 0.04, 0.12, 0.2); },
  buton(q, t) { q.nota(660, t, 0.09, 0.25, { f2: 880 }); },
  prins(q, t, i) { const n = piesa.trepte[i % 5] + 12 * Math.floor(i / 5); q.nota(hz(72 + n), t, 0.24, 0.42, { taie: 5000, atac: 0.002 }); q.nota(hz(84 + n), t + 0.02, 0.2, 0.14, { tip: 'sine' }); q.nota(hz(91 + n), t, 0.06, 0.07, { tip: 'sine', atac: 0.001 }); },
  dans(q, t) { q.nota(400, t, 0.28, 0.2, { f2: 1200 }); q.fas(t, 0.25, 0.1, 4000); },
  stea(q, t, i) { q.nota(hz(76 + i * 4), t, 0.3, 0.3); q.nota(hz(88 + i * 4), t, 0.25, 0.08, { tip: 'sine' }); },
  ham(q, t) { for (const d of [0, 0.17]) { q.nota(330, t + d, 0.11, 0.35, { tip: 'sawtooth', f2: 150, taie: 1800 }); q.fas(t + d, 0.06, 0.12, 900); } },
  miau(q, t, jos) { const k = jos ? 0.8 : 1; q.nota(620 * k, t, 0.16, 0.16, { tip: 'sawtooth', f2: 900 * k, taie: 2200 }); q.nota(900 * k, t + 0.15, 0.26, 0.15, { tip: 'sawtooth', f2: 480 * k, taie: 2200 }); },
  premiu(q, t) { [72, 76, 79, 84, 88].forEach((n, i) => clopotel(q, n, t + i * 0.09, i === 4 ? 0.7 : 0.25, 1.2)); covor(q, [60, 64, 67], t + 0.36, 0.8, 1.6); q.fas(t + 0.36, 0.6, 0.06, 6000); },
};
const efect = (nume) => (...a) => { if (gata()) { sc.jos.uita(ctx.currentTime); EFECTE[nume](sc.jos, ctx.currentTime, ...a); } };
export const haina = efect('haina');
export const buton = efect('buton');
export const prins = efect('prins');
export const dans = efect('dans');
export const stea = efect('stea');
export const ham = efect('ham');
export const miau = efect('miau');
export const premiu = efect('premiu');

// Pornirea sunetului tine jocul pe loc, asa ca se face pe ecranul de start; prima apasare doar il trezeste.
export function pregateste() {
  if (ctx) return;
  const AC = window.AudioContext ?? window.webkitAudioContext;
  if (!AC) return;
  try { ctx = new AC(); sc = scena(ctx); } catch { ctx = sc = null; }
}
export function deschide() {
  pregateste();
  if (!ctx) return;
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
export function taci(da) { tacut = da; if (sc) sc.iesire.gain.value = da ? 0 : VOLUM; }
const gata = () => ctx?.state === 'running' && !tacut;

// Aceleasi note, redate intr-un fisier in memorie. `efecte`: [[secunda, nume, ...argumente]]
export function randeaza(id, { secunde = 25.2, ultim = 39, efecte = [] } = {}) {
  const c = new OfflineAudioContext(2, Math.ceil(secunde * 44100), 44100), q = scena(c), p = PIESE.find((x) => x.id === id);
  if (p) { q.muzica.gain.value = p.volum; for (let nr = 0; nr <= (ultim + 2) * 4; nr++) pasPodium(q.podium, p, nr, (nr * PAS) / 1000, ultim); }
  q.calm.gain.value = CALM.volum;
  if (id === 'calm') for (let nr = 0; nr * 0.3 < secunde - 0.1; nr++) pasCalm(q.haine, nr, nr * 0.3);
  for (const [la, nume, ...a] of efecte) EFECTE[nume](q.jos, la, ...a);
  return c.startRendering();
}
