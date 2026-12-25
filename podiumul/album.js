import * as D from './desen.js';
import * as G from './gradina.js';
import * as R from './reguli.js';

const PAGINA = { w: 120, h: 124 };
const POZA = { w: 90, h: 106 };
const LOCURI_POZE = 12;

const STEA = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 4.8 : 10, a = -Math.PI / 2 + (i * Math.PI) / 5;
  return `${(12 + Math.cos(a) * r).toFixed(1)},${(12.6 + Math.sin(a) * r).toFixed(1)}`;
}).join(' ');
const stea = (clasa = 'plina') => `<svg class="stea ${clasa}" viewBox="0 0 24 24" aria-hidden="true"><polygon points="${STEA}"/></svg>`;
const noua = (n, din = 9) => Array.from({ length: din }, (_, i) => stea(i < n ? 'plina' : 'goala')).join('');

const PREMII = {
  dungi: ['Haine cu dungi', '<circle cx="12" cy="12" r="9.5" fill="#fff"/><path d="M4.5 17.9L17.9 4.5M2.6 13.5L13.5 2.6M10.5 21.4L21.4 10.5" stroke="#D8344F" stroke-width="2.8"/><circle cx="12" cy="12" r="9.5" fill="none" stroke="#1F2F55" stroke-width="1.5"/>'],
  dans: ['Un dans nou', '<circle cx="12.5" cy="4.5" r="2.8" fill="#1F2F55"/><path d="M12.5 8.5L11.5 14M5 6.5l7 3.5 6.5-5M11.5 14l-4 3.5 1.5 4M11.5 14l5 2.5-.5 5" fill="none" stroke="#1F2F55" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>'],
  labute: ['Haine cu labute', '<g fill="#8A63D2"><ellipse cx="12" cy="16" rx="5" ry="4.2"/><ellipse cx="5" cy="11.5" rx="2" ry="2.7"/><ellipse cx="9.5" cy="7" rx="2.1" ry="2.9"/><ellipse cx="14.5" cy="7" rx="2.1" ry="2.9"/><ellipse cx="19" cy="11.5" rx="2" ry="2.7"/></g>'],
  melodie: ['O melodie noua', D.TEME.concert],
  cer: ['Cer instelat', `<rect x="2" y="2" width="20" height="20" rx="6" fill="#1F2F55"/><path d="M16.5 14.5a6 6 0 1 1-6.5-8.5 5 5 0 0 0 6.5 8.5z" fill="#FFE08A"/><g fill="#fff"><circle cx="16.5" cy="6.5" r="1.2"/><circle cx="19" cy="10.5" r=".8"/><circle cx="5.5" cy="5.5" r=".8"/><circle cx="18" cy="18.5" r=".9"/></g>`],
};

const semnele = (cerere) => ({
  vreme: cerere.find((s) => s === 'ploaie' || s === 'zapada') ?? 'normal',
  loc: cerere.find((s) => s !== 'ploaie' && s !== 'zapada') ?? '',
});
const dinPiese = (piese = []) =>
  Object.fromEntries(piese.filter((p) => R.PIESE[p]).map((p) => [R.PIESE[p].loc, { p, c: R.PIESE[p].culori[0] }]));

let fotograf = null;
export const cuFotograf = (f) => { fotograf = f; };
function tablou({ w, h }, { tinuta, baza, blugi }, i, { vreme, loc }) {
  const x = document.createElement('canvas');
  x.width = w * 2;
  x.height = h * 2;
  const c = x.getContext('2d');
  c.scale(2, 2);
  const jos = h - 9, k = (h - 12) / 178;
  G.fundal(c, w, h, { u: w / 350, m: w / 2 }, Math.round(h * 0.56), vreme, loc);
  D.cerc(c, w / 2, jos + 1, 34 * k, 'rgba(20,24,40,.24)', 6 * k);
  const ea = fotograf?.poza({ tinuta, baza: baza ?? 'gri', blugi }, ['final_1', 'final_2', 'stat'][i], w * 2, h * 2, jos * 2);
  if (ea) c.drawImage(ea, 0, 0, w, h);
  else {
    c.save();
    c.translate(w / 2, jos);
    c.scale(k, k);
    D.papusa(c, i === 2 ? D.stat(0) : D.poza(i, 1, 0), tinuta, { baza: baza ?? 'gri', blugi });
    c.restore();
  }
  c.scale(0.5, 0.5);
  G.vremea(c, w * 2, h * 2, vreme, 400);
  return x;
}

function element(tip, clasa, eticheta, html = '') {
  const e = document.createElement(tip);
  e.className = clasa;
  if (eticheta) {
    e.setAttribute('aria-label', eticheta);
    if (tip !== 'button') e.setAttribute('role', 'img');
  }
  e.innerHTML = html;
  return e;
}

function pagina(cerere, salvat, i) {
  const nume = cerere.join(' cu ');
  if (!salvat) return element('div', 'pagina goala', `${nume}, inca nejucat`, cerere.map((s) => D.temaSvg(s, 34)).join(''));
  const p = element('div', 'pagina', `${nume}, ${salvat.stele} din ${salvat.din ?? 9} stele`);
  p.append(
    tablou(PAGINA, { tinuta: salvat.tinuta ?? dinPiese(salvat.piese), baza: salvat.baza, blugi: salvat.blugi }, i % 3, semnele(cerere)),
    element('div', 'cerute', '', cerere.map((s) => D.temaSvg(s, 20)).join('')),
    element('div', 'sir', '', noua(salvat.stele, salvat.din)),
  );
  return p;
}

function drum(total, premii) {
  const d = element('div', 'drum');
  premii.forEach(({ id, stele }, i) => {
    const [nume, desen] = PREMII[id], are = total >= stele, inainte = premii[i - 1]?.stele ?? 0;
    const parcurs = Math.min(1, Math.max(0, (total - inainte) / (stele - inainte)));
    d.append(element('div', `premiu${are ? ' castigat' : ''}`, `${nume}, la ${stele} de stele, ${are ? 'castigat' : 'inca nu'}`,
      `<i><i style="width:${Math.round(parcurs * 100)}%"></i></i><span><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">${desen}</svg></span><b>${stele}${stea()}</b>`));
  });
  return d;
}

function goleste(gazda) {
  for (const x of gazda.querySelectorAll('canvas')) x.width = x.height = 0;
  gazda.replaceChildren();
}

export const poza = (p) => tablou(POZA, p, p.fel ?? 0, { vreme: 'normal', loc: '' });
export const desenPremiu = (id) => `<svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true">${PREMII[id][1]}</svg><span>${PREMII[id][0]}!</span>`;

export const CE_JUDECA = [
  '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M8 3L2 7l2.500 4.500L7 10v11h10V10l2.500 1.500L22 7l-6-4c-1 2.300-7 2.300-8 0z" fill="#4FA3E0" stroke="#1F2F55" stroke-width="2" stroke-linejoin="round"/></svg>',
  null,
  `<svg viewBox="0 0 24 24" width="24" height="24">${PREMII.dans[1]}</svg>`,
];

export function arataAlbum(gazda, { album, poze, total, premii, liber, noutate }, { inchide, podiumLiber }) {
  goleste(gazda);
  const radacina = element('div', 'album');
  radacina.tabIndex = -1;
  const pleaca = (unde) => { goleste(gazda); unde(); };

  const cap = element('header', 'cap');
  const x = element('button', 'rotund', 'Inchide albumul', '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>');
  x.addEventListener('click', () => pleaca(inchide));
  cap.append(x, element('div', 'total', `${total} din 99 de stele`, `${stea()}<b>${total}</b>`));

  const pagini = element('div', 'pagini');
  pagini.append(...[...R.SIMPLE, ...R.PERECHI].map((c, i) => pagina(c, album[R.cheie(c)], i)));

  const libere = element('div', 'libere');
  if (liber) {
    const b = element('button', 'portocaliu', 'Podium liber', '<svg viewBox="0 0 64 32" width="104" height="52"><path d="M8 21h16l5 7H3z" fill="#FFF6E4"/><path d="M8 21h16v-2.5H8z" fill="#FFE0B0"/><path d="M16 2l2.3 4.8 5.2.7-3.8 3.7.9 5.2-4.6-2.5-4.6 2.5.9-5.2-3.8-3.7 5.2-.7z" fill="#FFF6E4"/><path d="M38 11h4.5l2-3.5h7l2 3.5H58a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H38a2 2 0 0 1-2-2V13a2 2 0 0 1 2-2z" fill="#FFF6E4"/><circle cx="48" cy="19" r="5.5" fill="#F08A3C"/><circle cx="48" cy="19" r="3" fill="#FFF6E4"/></svg>');
    b.addEventListener('click', () => pleaca(podiumLiber));
    libere.append(b);
  }
  const rand = element('div', 'poze');
  for (let i = 0; i < LOCURI_POZE; i++) {
    const p = element('div', poze[i] ? 'poza' : 'poza goala', poze[i] ? `Poza ${i + 1}` : '');
    if (poze[i]) p.append(poza(poze[i]));
    rand.append(p);
  }
  libere.append(rand);

  radacina.append(cap, drum(total, premii), pagini, libere);
  radacina.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') pleaca(inchide);
  });
  gazda.append(radacina);
  if (liber && noutate === 'liber') { libere.classList.add('nou'); radacina.scrollTop = libere.offsetTop - cap.offsetHeight - 8; }
  x.focus({ preventScroll: true });
}
