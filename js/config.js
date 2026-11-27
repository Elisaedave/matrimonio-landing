// Indirizzi e interruttori del sito: si cambiano solo qui.
window.CONFIG = {
  // Indirizzo del web app di Apps Script che scrive sul foglio Google (vedi apps-script/README.md).
  rsvpEndpoint: "https://script.google.com/macros/s/AKfycbwVLNmzNpJQZG9fRJjL_dT76gk5w1g5xCkGnTjhBUC-wgGmmjGXuUmhNYuJ1cUlLl6N-Q/exec",
  // Pagina dell'agenzia viaggi per la luna di miele. Vuoto = bottone ancora spento.
  agenziaUrl: "https://www.malabarviaggi.com/liste/wedding-list",
  // Album condiviso per le foto degli ospiti (Google Foto, Drive...). Vuoto = sezione nascosta.
  albumUrl: "",
  // L'album compare dal giorno delle nozze (anteprima: aggiungere ?album all'indirizzo).
  dataAlbum: "2027-05-28",

  luoghi: {
    chiesa: {
      nome: "Chiesa Beata Vergine Assunta",
      indirizzo: "Via Nobili Calvi, 2, Montesolaro (CO)",
      ricerca: "Chiesa Beata Vergine Assunta, Via Nobili Calvi 2, Montesolaro CO",
    },
    villa: {
      nome: "Villa Mattioli",
      indirizzo: "Via Rapazzini, 2, 20855 Lesmo (MB)",
      ricerca: "Villa Mattioli, Via Rapazzini 2, 20855 Lesmo MB",
    },
  },
};
