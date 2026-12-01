# Euroka

Een budget-app voor alle leeftijden, met een aparte seniorenweergave. In één cirkel ziet u wat vast betaald moet worden, wat u uitgaf aan noodzaken en aan vrije tijd, en wat u nog kan besteden.

## Twee weergaven

| Weergave | Voor wie | Wat is anders |
|---|---|---|
| Standaardweergave | Alle leeftijden | Tekst van 16 px, drie kerncijfers bovenaan het overzicht en de kaart "Uitgaven per soort" |
| Seniorenweergave | Wie het groot en eenvoudig wil | Grote tekst (18, 20 of 24 px, zelf te kiezen), alleen het belangrijkste op het overzicht |

De knop **Seniorenweergave** rechtsboven wisselt tussen de twee. Wie aangemeld is, krijgt de keuze bij zijn account bewaard (kolom `weergave` in de tabel `gebruiker`). Maria, Roger en Godelieve starten in de seniorenweergave, Andre in de standaardweergave.

## Schermen

1. Aanmelden en account maken
2. Overzicht met het cirkeldiagram
3. Inkomsten
4. Uitgaven en vaste kosten, met zoeken en filteren
5. Zichtrekening, maand afsluiten en samen beheren
6. Instellingen en vertrouwenspersoon

Praktijkopdracht "Van idee tot live webapplicatie" (Syntra West, Full Stack Development). Alle gegevens zijn fictief.

## Openen in VS Code

1. Open VS Code, kies **File > Open Folder** en kies deze map.
2. Open een terminal in VS Code (**Terminal > New Terminal**) en voer uit:

   ```
   npm install
   npm run bouw
   ```

3. Open `index.html` in een browser (dubbelklik, of met de extensie Live Server).

De map `dist` is al gebouwd, dus `index.html` werkt ook zonder stap 2. Na elke wijziging in `src` voer je `npm run bouw` opnieuw uit. Tijdens het werken kan je in twee terminals `npm run kijk:ts` en `npm run kijk:css` laten lopen: die bouwen opnieuw bij elke bewaarde wijziging.

**Aanmelden in de demo:** `maria.declercq@voorbeeld.be` of `roger.vanhoutte@voorbeeld.be`, testwachtwoord `demo1234`.

## Mappen en bestanden

| Bestand | Wat staat erin |
|---|---|
| `index.html` | De ene pagina met alle schermen |
| `src/input.css` | Tailwind, de kleuren en de lettertypes |
| `src/types.ts` | Eén type per tabel van de database |
| `src/data.ts` | Testgegevens, laden en bewaren in `localStorage`, nakijken met type guards |
| `src/logica.ts` | Berekeningen, validatie en businessregels (raakt de pagina niet aan) |
| `src/ui.ts` | Schermen tekenen en klikken afhandelen |
| `dist/` | Het gebouwde resultaat: `.js` en `output.css` |
| `img/` | Het eigen logo van Euroka: liggend voor de kop, gestapeld voor het startscherm, en het icoon voor het tabblad |
| `database/` | De PostgreSQL-scripts en het ERD |
| `masterprompt.md` | De opdracht waarmee de app met AI gebouwd werd |

## Technologiekeuzes

| Technologie | Waarom | Hoe werkt ze samen met de rest |
|---|---|---|
| HTML | De structuur van de pagina, met `<label>` bij elk veld | `ui.ts` zoekt elementen op hun `id` |
| Tailwind CSS v4 (CLI) | Snel een consistente, responsieve stijl zonder eigen CSS-bestanden vol regels | De CLI leest `index.html` en `src/` en schrijft `dist/output.css` |
| TypeScript | Fouten vinden vóór de browser ze toont; types die de database volgen | `tsc` zet `src/*.ts` om naar `dist/*.js` |
| `localStorage` | Gegevens blijven bewaard zonder backend | `data.ts` leest en schrijft JSON |
| PostgreSQL | De echte relationele database, los van de frontend | De types in `types.ts` volgen de tabellen |

Er is bewust geen framework, geen bundler en geen `import`/`export`: de `.ts`-bestanden zijn gewone scripts die `index.html` in volgorde laadt (`data.js`, `logica.js`, `ui.js`). De code gebruikt alleen TypeScript uit hoofdstuk 1 tot 10 van de cursus, en SQL uit hoofdstuk 1 tot 9.

## De database

De map `database` bevat drie scripts voor een lokale PostgreSQL-database met de naam `euroka`:

1. Maak de database: `CREATE DATABASE euroka;`
2. Voer `01_structuur.sql` uit (negen tabellen).
3. Voer `02_testgegevens.sql` uit.
4. Voer de query's uit `03_queries.sql` uit, één voor één of allemaal.

In TablePlus open je elk bestand in een query-tab en kies je **Run All**. Met `psql` is het `psql -d euroka -f database/01_structuur.sql`, en zo verder.

Het ERD staat in `database/erd.mmd` (Mermaid).

### Hoe frontend en database later kunnen samenwerken

Nu werkt de frontend met een kopie van de testgegevens in `localStorage`. Later kan een backend (bijvoorbeeld Express met Prisma) de functies `laadGegevens` en `bewaarGegevens` in `data.ts` vervangen door aanvragen naar een API. De rest van de frontend hoeft daarvoor niet te veranderen, omdat de types dezelfde vorm hebben als de tabellen.

## Controle tegen de leerstof

De code is nagekeken tegen de lessen van Groenhuis Academy zelf: alle 112 lessen van TypeScript hoofdstuk 1 tot 10 en alle 99 lessen van SQL hoofdstuk 1 tot 9. Voor elke constructie in de code is opgezocht in welke les ze voor het eerst voorkomt. De oefeningen bij de lessen zijn niet doorzocht.

Bij die controle zijn zeven dingen herschreven, omdat ze niet in de lessen stonden:

| Stond er | Staat er nu | Les |
|---|---|---|
| `continue` in een lus | een `if` rond de inhoud van de lus | 1.7 |
| `Math.round` | `Math.floor(getal + 0.5)` in de functie `rondGeheel` | 1.9 |
| `.replace(",", ".")` | `.replaceAll(",", ".")` | 4.9 |
| `lijstA.concat(lijstB)` | `[...lijstA, ...lijstB]` | 3.7 |
| sorteren met `a < b ? 1 : -1` | `b.localeCompare(a)` voor tekst, `b - a` voor getallen | 4.8 |
| `{ ok: true }` en `{ ok: false, fout }` | het Result-type uit de cursus: `{ soort: "ok" }` en `{ soort: "fout", reden }` | 9.8 |
| een hulpfunctie met `Record<string, unknown>` | per eigenschap `"naam" in x && typeof x.naam === "string"` | 10.4 |

In SQL is één query herschreven: het afsluiten van een maand (query 15) gebruikte `WITH` vóór een `INSERT`. Dat staat niet in de lessen. De query gebruikt nu `INSERT … SELECT` (les 5.2) met subquery's in de `SELECT` (les 7.10).

### Wat buiten de lessen valt en toch nodig is

De cursus werkt in de terminal, niet in een webpagina. Deze onderdelen staan in geen enkele les van hoofdstuk 1 tot 10, en een frontend kan niet zonder:

| Onderdeel | Waarvoor | Waar |
|---|---|---|
| De DOM: `document.getElementById`, `createElement`, `append`, `replaceChildren`, `textContent`, `classList`, `setAttribute`, `removeAttribute`, `style`, `addEventListener`, `preventDefault`, `value`, `focus` | de pagina lezen, tekenen en op klikken reageren | alleen in `src/ui.ts` |
| `localStorage.getItem`, `setItem`, `removeItem` | gegevens bewaren zonder backend | alleen in `src/data.ts` |
| `Number(tekst)` en `Number.isNaN` | van een tekst een getal maken: een ingetikt bedrag, een nummer uit een keuzelijst, de dag en maand uit een datum | `src/logica.ts`, `src/ui.ts` en één keer in `src/data.ts` |
| `new Date()` met `getFullYear`, `getMonth`, `getDate` | de datum van vandaag | alleen in de functie `vandaag` in `src/logica.ts` |

Er is geen `import`, `export`, `async`, `await`, `Promise`, `fetch`, `setTimeout`, eigen generic, `enum`, `any` of bibliotheek gebruikt.

## Businessregels

1. **Jaarlijkse kost.** Een vaste kost die één keer per jaar betaald wordt, telt elke maand voor een twaalfde mee (`bedragPerMaand`, query 7).
2. **"Klopt dit?"-controle.** Bij een uitgave boven het eigen alarmbedrag vraagt de app om bevestiging en toont ze het nummer van de vertrouwenspersoon (`isGrootBedrag`, query 10).
3. **Nog te besteden.** Inkomsten min vaste kosten min uitgaven. Komt een maand door een nieuwe uitgave in het rood, dan waarschuwt de app eerst (`berekenMaand`, query 8).
4. **Maand afsluiten.** Het overschot van een voorbije maand gaat één keer naar de zichtrekening (`magAfsluiten`, query 15).
5. **Toegang.** Een gebruiker ziet alleen rekeningen waartoe hij toegang heeft. Verbinden kan alleen met een bestaande koppelcode, en niet twee keer (`zoekRekeningMetCode`, query 14).

### Wat de database niet bewaakt

- Dat een rekening minstens één eigenaar heeft.
- Dat wie een uitgave invoert, ook toegang heeft tot die rekening.
- Dat een maand pas afgesloten wordt als ze voorbij is.

De frontend kijkt deze regels na. In een echte toepassing doet de backend dat.

## Beperkingen

- Aanmelden is gesimuleerd: elk account werkt met hetzelfde testwachtwoord. Dit is geen echte beveiliging.
- De gegevens staan alleen in de browser waarin u werkt. Een andere browser of een ander toestel begint opnieuw met de testgegevens.
- "Mag meekijken" bij de vertrouwenspersoon wordt bewaard, maar er is nog geen apart scherm waar die persoon kan meekijken.
- De testgegevens zijn van oktober en november 2026. In een latere maand begint het overzicht leeg; kies dan bovenaan de maand november 2026.

## Publiceren (gratis)

1. Zet het project in een GitHub-repository (ook de map `dist`).
2. Ga in de repository naar **Settings > Pages**, kies de branch `main` en de map `/ (root)`.
3. Na een minuut staat de app online op `https://<gebruikersnaam>.github.io/<repository>/`.

## Kosten

| Dienst | Kost | Limiet of aandachtspunt |
|---|---|---|
| GitHub en GitHub Pages | € 0 | Een gratis account publiceert alleen vanuit een publieke repository |
| Tailwind CSS, TypeScript | € 0 | Open source |
| Google Fonts (Anton, Atkinson Hyperlegible) | € 0 | Open licentie (OFL); de lettertypes laden van de servers van Google |
| PostgreSQL | € 0 | Draait lokaal |
| TablePlus | € 0 | De gratis versie laat maar twee tabs toe |

Totaal: € 0.

## Testlijst

Uitgevoerd in Chrome op 1280 px, 768 px en 375 px breed, met de testgegevens. Vul de laatste kolom zelf aan voor een tweede browser.

| Nr | Wat | Stappen | Verwacht | Resultaat |
|---|---|---|---|---|
| 1 | Aanmelden, fout wachtwoord | Maria, wachtwoord `fout` | Foutmelding met het testwachtwoord | In orde |
| 2 | Aanmelden | Maria, `demo1234` | Overzicht november 2026 in de seniorenweergave, nog te besteden € 15,20 | In orde |
| 3 | Cirkeldiagram | Overzicht van Maria | Vast € 859,00, noodzaak € 246,30, vrije tijd € 529,50, saldo € 1.106,60 | In orde |
| 4 | Validatie leeg | Uitgave bewaren zonder invullen | "Vul in wat u kocht, bijvoorbeeld bakker." | In orde |
| 5 | Validatie bedrag | Bedrag `abc` | Melding over cijfers en komma | In orde |
| 6 | Uitgave toevoegen | Bakker, 6,40 | Bevestiging, teller van 13 naar 14 | In orde |
| 7 | "Klopt dit?" | Uitgave van 300 bij Maria (alarm 200) | Scherm met Katrien Declercq en haar nummer | In orde |
| 8 | Tekort | Na "Ja" in test 7 | Waarschuwing: € 291,20 te kort | In orde |
| 9 | Zoeken | `super` | 3 uitgaven, samen € 193,85 | In orde |
| 10 | Filteren | Alleen vrije tijd | 5 uitgaven | In orde |
| 11 | Wijzigen en verwijderen | Bakker naar 7,40, daarna verwijderen | Twee bevestigingen, teller terug op 13 | In orde |
| 12 | Maand afsluiten te vroeg | Op 30 november 2026 | Geen maand om af te sluiten | In orde |
| 13 | Maand afsluiten | Op 2 december 2026, november | Saldo van € 1.106,60 naar € 1.121,80 | In orde |
| 14 | Koppelcode fout | `xxxx` | "Deze koppelcode bestaat niet." | In orde |
| 15 | Verbinden | `tulp-7305` als Maria | Gezamenlijke rekening, saldo € 4.026,30, nog te besteden € 2.390,15 | In orde |
| 16 | Tekstgrootte | Seniorenweergave, normaal kiezen | Tekst wordt 18 px | In orde |
| 17 | Herladen | Pagina herladen | Nog aangemeld, gegevens bewaard | In orde |
| 18 | Kapotte opslag | `localStorage` met ongeldige tekst, en met een fout type, een ontbrekende eigenschap of een ontbrekende lijst | Melding, testgegevens getoond | In orde |
| 19 | Account maken, bestaand e-mailadres | E-mail van Maria | "Met dit e-mailadres bestaat al een account." | In orde |
| 20 | Account maken | Jeanne Callens | Nieuw account met eigen zichtrekening | In orde |
| 21 | Smartphone | 375 px breed | Eén kolom, niet horizontaal scrollen | In orde |
| 22 | Tweede browser (Firefox of Safari) | Tests 1 tot 21 | Zelfde resultaat | Nog te testen |
| 23 | Tablet | 768 px breed | Twee kolommen, niet horizontaal scrollen | In orde |
| 24 | Inkomsten en vaste kosten | Inkomst toevoegen en verwijderen; vaste kost van € 120 per jaar toevoegen, wijzigen, verwijderen | Bevestigingen; vast totaal € 869,00, dan € 864,00, dan weer € 859,00 | In orde |
| 25 | Vertrouwenspersoon | Toevoegen en verwijderen | Twee bevestigingen | In orde |
| 26 | Weergave wisselen | Knop Seniorenweergave zonder aan te melden | Tekst van 16 px naar 18 px, knop heet nu Standaardweergave | In orde |
| 27 | Weergave per account | Andre aanmelden, daarna Maria | Andre standaard (16 px), Maria seniorenweergave (24 px) | In orde |
| 28 | Standaardweergave | Maria, knop Standaardweergave | Kerncijfers € 1.650,00, € 859,00, € 775,80 en zes soorten uitgaven | In orde |
| 29 | Weergave onthouden | Pagina herladen | Zelfde weergave als vóór het herladen | In orde |
