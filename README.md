# Roční shrnutí ŠAVŠ 2026 – sběr podkladů

Formulář na GitHub Pages, do kterého kolegové zadají jeden až tři výsledky. Odeslané podklady se ukládají do Google Tabulky, kde je editorka upraví a vybere do shrnutí.

- `index.html` – formulář (GitHub Pages)
- `apps-script/Code.gs` – skript, který přijímá podklady a zapisuje je do tabulky

## 1. Google Tabulka a skript (jednou, asi 10 minut)

1. Na drive.google.com založte novou Google Tabulku, třeba „Roční shrnutí 2026 – podklady“.
2. V tabulce otevřete **Rozšíření → Apps Script**.
3. Smažte obsah souboru `Kód.gs` a vložte celý obsah souboru `apps-script/Code.gs`. Uložte (Ctrl+S).
4. Vpravo nahoře klikněte na **Nasadit → Nové nasazení**.
   - Typ: **Webová aplikace** (ikona ozubeného kola u „Vyberte typ“).
   - Spustit jako: **Já**.
   - Kdo má přístup: **Kdokoli**.
   - Klikněte na **Nasadit** a povolte přístup. Google ukáže varování „Aplikace není ověřena“: klikněte na **Rozšířené → Přejít na … (nebezpečné)**. U vlastního skriptu je to běžné.
5. Zkopírujte **adresu webové aplikace** (končí `/exec`).
6. Tabulku obnovte (F5). V liště přibude menu **Roční shrnutí**. Klikněte na **Připravit tabulku (jen poprvé)**.

## 2. Formulář na GitHub Pages

1. V souboru `index.html` nahraďte `SEM_VLOZTE_ADRESU_WEBOVE_APLIKACE` adresou z bodu 5.
2. Do seznamu `PRACOVISTE` můžete doplnit schválená pracoviště pro našeptávač (jedno na řádek, v uvozovkách, s čárkou).
3. V repozitáři na GitHubu: **Settings → Pages → Source: Deploy from a branch → Branch: main / (root) → Save**.
4. Za minutu až dvě bude formulář na adrese `https://<uživatel>.github.io/<repozitář>/`. Tento odkaz pošlete kolegům.

## 3. Práce editorky

Tabulku jí nasdílejte jako běžný Google soubor (Sdílet → Editor). Kolegové s odkazem na formulář tabulku nevidí.

- List **Podklady**: každý bod je jeden řádek. Sloupec **Konečné znění** je předvyplněný spojením názvu, popisu, přínosu a údaje a editorka ho přepisuje.
- **Zařadit do shrnutí**: zaškrtnutím bod vyberete.
- Filtrovat podle pracoviště: Data → Vytvořit filtr.
- **Roční shrnutí → Sestavit vybrané body**: na listu **Výstup** vzniknou zaškrtnuté body jako odrážky seskupené podle pracovišť. Buňky od řádku 3 označte a zkopírujte. Menu lze spustit kdykoli znovu.

## Dobré vědět

- Odeslat může kdokoli, kdo má odkaz. Jméno píše přispěvatel sám. Skryté pole odfiltruje roboty.
- Opakované odeslání téhož formuláře (dvojklik, výpadek sítě) se uloží jen jednou.
- Úprava skriptu se projeví až po **Nasadit → Spravovat nasazení → upravit → Verze: Nová verze**. Adresa zůstane stejná.
- Skript běží pod účtem, který ho nasadil. Pokud tento účet ztratí přístup, sběr přestane fungovat.
