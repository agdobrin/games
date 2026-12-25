// ../../../comun/src/personaj-3.json
var personaj_3_default = {
  eticheta: "Joaca cu al treilea",
  podiumul: {
    maneci: "#7b3b50",
    guler: "#7b3b50",
    maneca: [
      [
        0.08,
        1.001
      ],
      [
        0.951,
        0.309
      ]
    ],
    blugi: null,
    fusta: "fusta",
    papusa: {
      par: "lung",
      culoarePar: [
        "#543E30",
        "#7A5E4A"
      ],
      piele: "#F0BB9A",
      ochelari: null,
      cercei: true,
      marime: 0.966
    }
  }
};

// ../../../comun/src/personaje.js
var PERSONAJE = {
  1: {
    eticheta: "Joaca cu fata",
    podiumul: { maneci: null, guler: null, maneca: null, blugi: null, fusta: "fusta", papusa: { par: "lung", culoarePar: ["#3B2318", "#5A3826"], piele: "#EDBE97", ochelari: "#B9283C", cercei: true, marime: 1 } }
  },
  2: {
    eticheta: "Joaca cu baiatul",
    podiumul: { maneci: "#2B3A55", guler: "#2B3A55", maneca: [[0.078, 1.045], [0.951, 0.309]], blugi: ["#B59A72", "#6B7052", "#2E3A55"], fusta: "pantaloni scurti", papusa: { par: "scurt", culoarePar: ["#3B2318", "#5A3826"], piele: "#EDBE97", ochelari: null, cercei: false, marime: 0.955 } }
  },
  3: personaj_3_default
};
var ORDINE = ["1", "3", "2"];
var cunoscut = (id, altfel = "1") => ORDINE.includes(String(id)) ? String(id) : altfel;
export {
  ORDINE,
  PERSONAJE,
  cunoscut
};
