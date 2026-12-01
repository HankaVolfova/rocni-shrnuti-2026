/** @OnlyCurrentDoc */
/**
 * Roční shrnutí ŠAVŠ 2026 – příjem podkladů do Google Tabulky.
 * Vložte do Rozšíření → Apps Script v tabulce a nasaďte jako webovou aplikaci
 * (Spustit jako: já, Přístup: kdokoli). Podrobný postup je v README.md.
 */

const LIST_PODKLADY = 'Podklady';
const LIST_VYSTUP = 'Výstup';
const HLAVICKA = ['Odesláno', 'Autor', 'Pracoviště nebo oblast', 'Název výsledku', 'Co se podařilo',
  'Přínos', 'Údaj nebo příklad', 'Odkaz', 'Konečné znění', 'Zařadit do shrnutí', 'ID podání'];
const SL = { zneni: 9, zaradit: 10, id: 11 };   // čísla sloupců (od 1)
const MAX_DELKA = 4000;

// ---------- příjem z webu ----------
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (data.web) return odpoved({ ok: true });                       // skryté pole vyplnil robot
    const chyba = zkontroluj(data);
    if (chyba) return odpoved({ ok: false, error: chyba });

    lock.waitLock(20000);
    const sh = list();
    const id = String(data.id).slice(0, 80);
    // Stejné ID už uložené → jde o opakovaný pokus, nic nepřidáváme
    if (sh.getLastRow() > 1 && sh.getRange(2, SL.id, sh.getLastRow() - 1, 1)
        .createTextFinder(id).matchEntireCell(true).findNext()) {
      return odpoved({ ok: true, duplicita: true });
    }
    const ted = new Date();
    const radky = data.body.map(b => [
      ted, bezpecne(data.jmeno), bezpecne(data.pracoviste), bezpecne(b.nazev), bezpecne(b.co),
      bezpecne(b.prinos), bezpecne(b.udaj), bezpecne(b.odkaz), bezpecne(sablona(b)), false, id
    ]);
    const start = sh.getLastRow() + 1;
    sh.getRange(start, 1, radky.length, HLAVICKA.length).setValues(radky);
    sh.getRange(start, SL.zaradit, radky.length, 1).insertCheckboxes();
    return odpoved({ ok: true });
  } catch (err) {
    return odpoved({ ok: false, error: 'Uložení se nezdařilo. Zkuste to prosím znovu.' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function doGet() {
  return ContentService.createTextOutput('Sběr podkladů k ročnímu shrnutí ŠAVŠ 2026 je v provozu.');
}

function zkontroluj(d) {
  if (!d || typeof d !== 'object') return 'Neplatná data.';
  if (!d.id) return 'Chybí identifikátor odeslání.';
  if (!txt(d.jmeno)) return 'Vyplňte jméno a příjmení.';
  if (!txt(d.pracoviste)) return 'Vyplňte pracoviště nebo oblast.';
  if (!Array.isArray(d.body) || d.body.length < 1 || d.body.length > 3) return 'Uveďte jeden až tři výsledky.';
  for (const b of d.body) {
    if (!txt(b.nazev) || !txt(b.co) || !txt(b.prinos)) return 'U každého výsledku vyplňte název, co se podařilo a přínos.';
    if ([b.nazev, b.co, b.prinos, b.udaj, b.odkaz].some(v => String(v || '').length > MAX_DELKA)) return 'Některý text je příliš dlouhý.';
  }
  return '';
}

const txt = v => String(v || '').trim();
const veta = v => { v = txt(v); return !v ? '' : /[.!?…]$/.test(v) ? v : v + '.'; };
const sablona = b => [veta(b.nazev), veta(b.co), veta(b.prinos), veta(b.udaj)].filter(Boolean).join(' ');
// Zabrání tomu, aby text začínající = + - @ tabulka spustila jako vzorec
const bezpecne = v => { v = txt(v); return /^[=+\-@]/.test(v) ? "'" + v : v; };
const odpoved = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function list() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(LIST_PODKLADY);
  if (!sh) { sh = ss.insertSheet(LIST_PODKLADY); }
  if (sh.getLastRow() === 0) nastavList(sh);
  return sh;
}

function nastavList(sh) {
  sh.getRange(1, 1, 1, HLAVICKA.length).setValues([HLAVICKA])
    .setFontWeight('bold').setBackground('#06403B').setFontColor('#FBF9F7').setWrap(true);
  sh.setFrozenRows(1);
  const sirky = [130, 160, 180, 200, 320, 320, 240, 200, 420, 90, 120];
  sirky.forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.getRange('A:A').setNumberFormat('d. M. yyyy H:mm');
  sh.getRange('B:I').setWrap(true).setVerticalAlignment('top');
  sh.getRange(1, SL.zneni, 1, 1).setBackground('#00968B');
  sh.hideColumns(SL.id);
}

// ---------- menu pro editorku ----------
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Roční shrnutí')
    .addItem('Sestavit vybrané body', 'sestavVybrane')
    .addSeparator()
    .addItem('Připravit tabulku (jen poprvé)', 'pripravit')
    .addToUi();
}

function pripravit() {
  list();
  SpreadsheetApp.getUi().alert('Tabulka je připravená. Pokračujte nasazením webové aplikace podle README.');
}

function sestavVybrane() {
  const ss = SpreadsheetApp.getActive();
  const sh = list();
  const n = sh.getLastRow() - 1;
  const data = n > 0 ? sh.getRange(2, 1, n, HLAVICKA.length).getValues() : [];
  const vybrane = data.filter(r => r[SL.zaradit - 1] === true && txt(r[SL.zneni - 1]));
  const skupiny = {};
  vybrane.forEach(r => (skupiny[txt(r[2])] = skupiny[txt(r[2])] || []).push(r));
  const nazvy = Object.keys(skupiny).sort((a, b) => a.localeCompare(b, 'cs'));

  const radky = [];
  nazvy.forEach((g, gi) => {
    if (gi) radky.push(['']);
    radky.push([g]);
    skupiny[g].sort((a, b) => a[0] - b[0]).forEach(r => radky.push(['• ' + txt(r[SL.zneni - 1]).replace(/^'/, '')]));
  });

  let out = ss.getSheetByName(LIST_VYSTUP);
  if (!out) out = ss.insertSheet(LIST_VYSTUP);
  out.clear();
  out.setColumnWidth(1, 900);
  out.getRange('A1').setValue('Vybrané body do ročního shrnutí (' + vybrane.length + ') – sestaveno ' +
    Utilities.formatDate(new Date(), 'Europe/Prague', 'd. M. yyyy H:mm') + '. Označte buňky ve sloupci A od řádku 3 a zkopírujte.')
    .setFontColor('#716F6C');
  if (radky.length) {
    const rng = out.getRange(3, 1, radky.length, 1);
    rng.setNumberFormat('@').setValues(radky).setWrap(true).setFontWeight('normal');
    radky.forEach((r, i) => { if (r[0] && !String(r[0]).startsWith('• ')) out.getRange(3 + i, 1).setFontWeight('bold'); });
  } else {
    out.getRange('A3').setValue('Zatím není zaškrtnutý žádný bod ve sloupci „Zařadit do shrnutí“.');
  }
  ss.setActiveSheet(out);
}
