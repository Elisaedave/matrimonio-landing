/**
 * RSVP di Elisa e Davide: riceve le risposte dal sito e le scrive nel foglio, UNA RIGA PER PERSONA.
 * Include anche la grafica del foglio: da eseguire una volta con "preparaFoglio".
 * Va incollato in Estensioni > Apps Script dal foglio stesso (script "collegato").
 * Istruzioni passo per passo: apps-script/README.md
 */
var NOME_FOGLIO = "Risposte";
var NOME_RIEPILOGO = "Riepilogo";
var INTESTAZIONI = [
  "Data invio", "Chi ha risposto", "Nome", "Cognome", "Presenza",
  "Allergie e intolleranze", "Canzone per ballare", "Gruppo"
];
var ALLERGENI = ["Glutine", "Lattosio", "Frutta a guscio", "Uova", "Pesce e crostacei", "Soia", "Vegetariano", "Vegano", "Menu bambini"];

// Palette del sito
var C = {
  rosaProfondo: "#A8716A", rosa: "#EDCDC4", rosaChiaro: "#F7E6E0",
  carta: "#FBF5EE", bianco: "#FFFDF9", testo: "#4A3F3C", testo2: "#7B6A64",
  siFondo: "#E3EBD9", siTesto: "#4C6B3A", noFondo: "#F6DDD8", noTesto: "#A14A3B", linea: "#E8D6CE"
};

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var foglio = ss.getSheetByName(NOME_FOGLIO);
    if (!foglio) { preparaFoglio(); foglio = ss.getSheetByName(NOME_FOGLIO); }
    var quando = Utilities.formatDate(new Date(), "Europe/Rome", "yyyy-MM-dd HH:mm:ss");
    var persone = (d.persone || []).slice(0, 12); // massimo ragionevole per un invio
    var righe = persone.map(function (p, i) {
      return [
        quando,
        testo(d.chiHaRisposto),
        testo(p.nome),
        testo(p.cognome),
        testo(d.presenza),
        testo(p.allergie),
        i === 0 ? testo(d.canzone) : "", // la canzone una volta sola per gruppo
        testo(d.gruppo),
      ];
    });
    if (righe.length) {
      var prima = Math.max(foglio.getLastRow() + 1, 2);
      foglio.getRange(prima, 1, righe.length, INTESTAZIONI.length).setValues(righe);
    }
    return risposta({ ok: true, righe: righe.length });
  } catch (err) {
    return risposta({ ok: false, errore: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return risposta({ ok: true, servizio: "RSVP Elisa e Davide" });
}

// Toglie caratteri che Fogli interpreterebbe come formula (=, +, -, @) all'inizio.
function testo(v) {
  var s = String(v == null ? "" : v).slice(0, 1000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function risposta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ------------------------------------------------------------------ */
/*  Grafica del foglio: si esegue una volta da "Esegui → preparaFoglio" */
/* ------------------------------------------------------------------ */

function preparaFoglio() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone("Europe/Rome");
  var r = preparaRisposte_(ss);
  preparaRiepilogo_(ss);
  ss.setActiveSheet(ss.getSheetByName(NOME_RIEPILOGO));
  ss.moveActiveSheet(1);
  return r;
}

function preparaRisposte_(ss) {
  var f = ss.getSheetByName(NOME_FOGLIO);
  if (!f) {
    var primo = ss.getSheets()[0];
    if (primo && primo.getLastRow() === 0 && primo.getName() !== NOME_RIEPILOGO) { f = primo; f.setName(NOME_FOGLIO); }
    else f = ss.insertSheet(NOME_FOGLIO);
  }
  f.setTabColor(C.rosaProfondo);
  var n = INTESTAZIONI.length;

  // dimensioni: poche righe in più del necessario
  if (f.getMaxColumns() > n) f.deleteColumns(n + 1, f.getMaxColumns() - n);
  if (f.getMaxRows() < 300) f.insertRowsAfter(f.getMaxRows(), 300 - f.getMaxRows());

  f.getRange(1, 1, 1, n).setValues([INTESTAZIONI]);
  var tutto = f.getRange(1, 1, f.getMaxRows(), n);
  tutto.setFontFamily("Lora").setFontSize(10).setFontColor(C.testo).setVerticalAlignment("middle");

  var testa = f.getRange(1, 1, 1, n);
  testa.setBackground(C.rosaProfondo).setFontColor("#FFFDF9").setFontWeight("bold").setFontSize(10)
    .setHorizontalAlignment("left").setVerticalAlignment("middle").setWrap(true);
  f.setRowHeight(1, 38);
  f.setFrozenRows(1);
  f.setFrozenColumns(0);

  // larghezze
  var larg = [140, 170, 120, 130, 90, 280, 210, 100];
  larg.forEach(function (w, i) { f.setColumnWidth(i + 1, w); });

  // righe alternate (si applicano anche alle righe future)
  f.getBandings().forEach(function (b) { b.remove(); });
  var bandi = f.getRange(1, 1, f.getMaxRows(), n).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false);
  bandi.setHeaderRowColor(C.rosaProfondo).setFirstRowColor(C.bianco).setSecondRowColor(C.carta);

  // testo
  f.getRange(2, 6, f.getMaxRows() - 1, 1).setWrap(true);   // allergie a capo
  f.getRange(2, 7, f.getMaxRows() - 1, 1).setWrap(true);   // canzone
  f.getRange(2, 5, f.getMaxRows() - 1, 1).setHorizontalAlignment("center").setFontWeight("bold");
  f.getRange(2, 8, f.getMaxRows() - 1, 1).setFontColor(C.testo2).setFontSize(9);
  f.getRange(2, 1, f.getMaxRows() - 1, 1).setFontColor(C.testo2).setFontSize(9);

  // Sì / No colorati
  var colonna = f.getRange(2, 5, f.getMaxRows() - 1, 1);
  f.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Sì").setBackground(C.siFondo).setFontColor(C.siTesto).setRanges([colonna]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("No").setBackground(C.noFondo).setFontColor(C.noTesto).setRanges([colonna]).build()
  ]);

  // filtro sulla testata
  if (f.getFilter()) f.getFilter().remove();
  f.getRange(1, 1, f.getMaxRows(), n).createFilter();

  // bordo sotto la testata e linee sottili
  f.getRange(1, 1, f.getMaxRows(), n).setBorder(false, false, true, false, false, true, C.linea, SpreadsheetApp.BorderStyle.SOLID);
  return f;
}

function sep_(ss) {
  // Con il foglio in italiano (e in altre lingue europee) le formule usano il punto e virgola.
  return /^(en|ja|ko|zh|he|th)/i.test(ss.getSpreadsheetLocale() || "en") ? "," : ";";
}

function preparaRiepilogo_(ss) {
  var s = ss.getSheetByName(NOME_RIEPILOGO) || ss.insertSheet(NOME_RIEPILOGO);
  var P = sep_(ss);
  var F = function (f) { return f.replace(/§/g, P); };
  s.clear();
  s.clearConditionalFormatRules();
  s.setTabColor(C.rosa);
  s.setHiddenGridlines(true);
  if (s.getMaxColumns() < 8) s.insertColumnsAfter(s.getMaxColumns(), 8 - s.getMaxColumns());
  s.getRange(1, 1, s.getMaxRows(), s.getMaxColumns()).setFontFamily("Lora").setFontColor(C.testo).setBackground(C.carta).setVerticalAlignment("middle");
  [24, 230, 120, 40, 230, 120, 40, 24].forEach(function (w, i) { s.setColumnWidth(i + 1, w); });

  // titolo
  s.getRange("B2:F2").merge().setValue("Elisa & Davide").setFontFamily("Playfair Display").setFontSize(30).setFontColor(C.rosaProfondo).setHorizontalAlignment("center");
  s.getRange("B3:F3").merge().setValue("Riepilogo delle risposte · 28 maggio 2027").setFontSize(11).setFontColor(C.testo2).setHorizontalAlignment("center");
  s.setRowHeight(2, 54); s.setRowHeight(3, 26); s.setRowHeight(4, 18);

  var R = "Risposte!";
  var schede = [
    ["Persone che ci saranno", '=COUNTIF(' + R + 'E2:E§"Sì")'],
    ["Persone che non vengono", '=COUNTIF(' + R + 'E2:E§"No")'],
    ["Gruppi che hanno risposto", '=SUMPRODUCT((' + R + 'H2:H300<>"")/COUNTIF(' + R + 'H2:H300§' + R + 'H2:H300&""))'],
    ["Con allergie o esigenze", '=COUNTIFS(' + R + 'E2:E§"Sì"§' + R + 'F2:F§"<>")'],
    ["Canzoni proposte", '=COUNTA(' + R + 'G2:G)'],
    ["Ultimo invio", '=IFERROR(INDEX(' + R + 'A2:A§COUNTA(' + R + 'A2:A))§"–")']
  ];
  var riga = 5;
  schede.forEach(function (c, i) {
    var col = (i % 2 === 0) ? 2 : 5;
    if (i % 2 === 0 && i > 0) riga += 3;
    var cella = s.getRange(riga, col, 2, 2);
    cella.setBackground(C.bianco).setBorder(true, true, true, true, false, false, C.linea, SpreadsheetApp.BorderStyle.SOLID);
    s.getRange(riga, col).setValue(c[0]).setFontSize(10).setFontColor(C.testo2);
    var valore = s.getRange(riga, col + 1, 2, 1).merge().setFormula(F(c[1])).setFontFamily("Playfair Display").setFontSize(24).setFontColor(C.rosaProfondo).setHorizontalAlignment("center");
    if (c[0] === "Ultimo invio") valore.setNumberFormat("dd/mm/yyyy hh:mm").setFontSize(13);
    s.getRange(riga, col, 2, 1).merge().setValue(c[0]).setFontSize(10).setFontColor(C.testo2).setWrap(true);
    s.setRowHeight(riga, 26); s.setRowHeight(riga + 1, 26); s.setRowHeight(riga + 2, 14);
  });

  // allergie e menù
  var inizio = riga + 4;
  s.getRange(inizio, 2, 1, 5).merge().setValue("Per il catering").setFontFamily("Playfair Display").setFontSize(16).setFontColor(C.rosaProfondo);
  s.setRowHeight(inizio, 34);
  var testata = s.getRange(inizio + 1, 2, 1, 2);
  testata.setValues([["Allergia o esigenza", "Persone"]]).setBackground(C.rosaProfondo).setFontColor("#FFFDF9").setFontWeight("bold");
  ALLERGENI.forEach(function (a, i) {
    var r = inizio + 2 + i;
    s.getRange(r, 2).setValue(a);
    s.getRange(r, 3).setFormula(F('=COUNTIFS(' + R + 'E2:E§"Sì"§' + R + 'F2:F§"*' + a + '*")')).setHorizontalAlignment("center").setFontWeight("bold").setFontColor(C.rosaProfondo);
    s.getRange(r, 2, 1, 2).setBackground(i % 2 ? C.carta : C.bianco).setBorder(false, false, true, false, false, false, C.linea, SpreadsheetApp.BorderStyle.SOLID);
    s.setRowHeight(r, 26);
  });

  // elenco canzoni a fianco
  s.getRange(inizio + 1, 5, 1, 2).merge().setValue("Canzoni per ballare").setBackground(C.rosaProfondo).setFontColor("#FFFDF9").setFontWeight("bold");
  s.getRange(inizio + 2, 5).setFormula(F('=IFERROR(FILTER(' + R + 'G2:G§' + R + 'G2:G<>"")§"")')).setWrap(true).setVerticalAlignment("top");
  s.getRange(inizio + 2, 5, ALLERGENI.length, 2).setBackground(C.bianco);
  return s;
}
