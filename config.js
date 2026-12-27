// I TUOI DATI: scrivi tra le virgolette e salva. Quello che resta vuoto non compare sul sito.
const CONFIG = {
  whatsapp: "+39 345 3250505",    // con il prefisso +39
  instagram: "cartomantemilano",   // solo il nome utente, senza @
  email: "isabelcartomante@outlook.com",
  partitaIva: "",
  calendario: {
    dalle: "08:00",
    ultima: "22:30",  // inizio dell'ultima lettura
    ogni: 30,         // minuti
    chiuso: []        // giorni in cui non ricevi. Esempio: ["2027-08-15", "2027-12-25"]
  },
  prezzi: {        // Esempio: "40 €, 45 minuti"
    carte: "",
    mano: "",
    sciamanica: "",
    matrice: "",
    pendoloRisposte: "",
    pendoloChakra: "",
    evento: ""
  },
  // RECENSIONI: una riga per ogni recensione ricevuta, con la virgola alla fine. Voto da 1 a 5. Esempio:
  // { nome: "Nome", lettura: "Cartomanzia", voto: 5, testo: "Il testo della recensione" },
  recensioni: [
  ]
};
