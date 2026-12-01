"use strict";
// ui.ts
// Tekent de schermen en handelt klikken en formulieren af.
// De berekeningen zelf staan in logica.ts, de gegevens in data.ts.
// ---------- De toestand van de app ----------
const gestart = laadGegevens();
let gegevens = gestart.gegevens;
let aangemeldId = null; // wie is aangemeld?
let rekeningId = null; // welke rekening is gekozen?
let gekozenMaand = maandVan(vandaag());
let weergave = laadWeergave(); // standaard, of de seniorenweergave
// Bij wijzigen onthouden we welke rij in het formulier staat. null betekent: een nieuwe rij.
let bewerkUitgaveId = null;
let bewerkInkomstId = null;
let bewerkVastId = null;
let bewerkVertrouwenId = null;
// Wat er moet gebeuren als de gebruiker in het bevestigingsscherm op "ja" klikt.
let dialoogActie = null;
const SCHERMEN = ["aanmelden", "overzicht", "inkomsten", "uitgaven", "rekening", "instellingen"];
// ---------- Hulpfuncties voor de pagina ----------
// Zoekt een element op zijn id. Bestaat het niet, dan is er een fout in de HTML.
function element(id) {
    const gevonden = document.getElementById(id);
    if (gevonden === null) {
        throw new Error(`Het element met id "${id}" ontbreekt in index.html.`);
    }
    return gevonden;
}
// Leest wat de gebruiker in een veld of keuzelijst invulde.
function leesVeld(id) {
    const veld = element(id);
    if (veld instanceof HTMLInputElement || veld instanceof HTMLSelectElement) {
        return veld.value.trim();
    }
    return "";
}
// Zet een waarde in een veld of keuzelijst.
function vulVeld(id, waarde) {
    const veld = element(id);
    if (veld instanceof HTMLInputElement || veld instanceof HTMLSelectElement) {
        veld.value = waarde;
    }
}
// Zet de cursor in een veld, zodat de gebruiker meteen kan verbeteren.
function focusOp(id) {
    const veld = element(id);
    if (veld instanceof HTMLInputElement || veld instanceof HTMLSelectElement) {
        veld.focus();
    }
}
// Toont of verbergt een element.
function toon(id, zichtbaar) {
    element(id).classList.toggle("hidden", !zichtbaar);
}
// Maakt een nieuw element met klassen en tekst. De tekst gaat altijd via textContent.
function maak(tag, klassen, tekst) {
    const nieuw = document.createElement(tag);
    nieuw.setAttribute("class", klassen);
    nieuw.textContent = tekst;
    return nieuw;
}
// Maakt een knop die bij een klik een functie uitvoert.
function maakKnop(tekst, klassen, bijKlik) {
    const knop = maak("button", klassen, tekst);
    knop.setAttribute("type", "button");
    knop.addEventListener("click", bijKlik);
    return knop;
}
// Vult een keuzelijst met opties. Elke optie is een tuple: [waarde, tekst].
function vulKeuzelijst(id, opties, gekozen) {
    const lijst = element(id);
    lijst.replaceChildren();
    for (const [waarde, tekst] of opties) {
        const optie = maak("option", "", tekst);
        optie.setAttribute("value", waarde);
        lijst.append(optie);
    }
    vulVeld(id, gekozen);
}
// Toont een foutmelding bij een formulier, of verbergt ze met een lege tekst.
function toonFout(id, tekst) {
    element(id).textContent = tekst;
    toon(id, tekst !== "");
}
// Toont bovenaan een bevestiging (goed) of een probleem (fout).
function toonMelding(tekst, soort) {
    const melding = element("melding");
    melding.textContent = tekst;
    melding.classList.remove("hidden", "border-goed", "text-goed", "border-fout", "text-fout");
    if (soort === "goed") {
        melding.classList.add("border-goed", "text-goed");
    }
    else {
        melding.classList.add("border-fout", "text-fout");
    }
}
function verbergMelding() {
    element("melding").classList.add("hidden");
}
// ---------- Het bevestigingsscherm ----------
// Opent het bevestigingsscherm. Klikt de gebruiker op "ja", dan wordt bijJa uitgevoerd.
function openDialoog(titel, tekst, extra, jaTekst, bijJa) {
    element("dialoog-titel").textContent = titel;
    element("dialoog-tekst").textContent = tekst;
    element("dialoog-extra").textContent = extra;
    toon("dialoog-extra", extra !== "");
    element("dialoog-ja").textContent = jaTekst;
    dialoogActie = bijJa;
    element("dialoog").classList.remove("hidden");
    element("dialoog").classList.add("flex");
    element("dialoog-nee").focus();
}
function sluitDialoog() {
    element("dialoog").classList.add("hidden");
    element("dialoog").classList.remove("flex");
    dialoogActie = null;
}
// ---------- Wie en welke rekening ----------
// Geeft de aangemelde gebruiker, of undefined als niemand aangemeld is.
function huidigeGebruiker() {
    return gegevens.gebruikers.find((g) => g.id === aangemeldId);
}
// Bewaart de gegevens en tekent alles opnieuw. Geeft false als bewaren mislukte.
function bewaarEnTeken(bevestiging) {
    const resultaat = bewaarGegevens(gegevens);
    tekenAlles();
    if (resultaat.soort === "fout") {
        toonMelding(resultaat.reden, "fout");
        return false;
    }
    toonMelding(bevestiging, "goed");
    return true;
}
// Past de tekstgrootte van de hele pagina aan.
function pasTekstgrootteToe(grootte) {
    const pagina = element("pagina");
    pagina.classList.remove("tekst-groot", "tekst-extra");
    switch (grootte) {
        case "groot":
            pagina.classList.add("tekst-groot");
            break;
        case "extra groot":
            pagina.classList.add("tekst-extra");
            break;
        case "normaal":
            break;
    }
}
// ---------- De twee weergaven ----------
// Zet de pagina in de standaardweergave of in de seniorenweergave.
// De klasse "eenvoudig" op <html> doet het werk: zie src/input.css.
function pasWeergaveToe() {
    element("pagina").classList.toggle("eenvoudig", weergave === "eenvoudig");
    element("knop-weergave").textContent = weergave === "eenvoudig" ? "Standaardweergave" : "Seniorenweergave";
}
// Wisselt van weergave. Wie aangemeld is, krijgt de keuze bij zijn account bewaard.
function wisselWeergave() {
    weergave = weergave === "eenvoudig" ? "standaard" : "eenvoudig";
    bewaarWeergave(weergave);
    pasWeergaveToe();
    const gebruiker = huidigeGebruiker();
    if (gebruiker === undefined) {
        return;
    }
    const aangepast = { ...gebruiker, weergave: weergave };
    gegevens.gebruikers = gegevens.gebruikers.map((g) => (g.id === aangepast.id ? aangepast : g));
    bewaarEnTeken(weergave === "eenvoudig"
        ? "De seniorenweergave staat aan: grote tekst en alleen het belangrijkste."
        : "De standaardweergave staat aan.");
}
// ---------- Schermen wisselen ----------
// Toont één scherm en verbergt de andere.
function toonScherm(naam) {
    for (const scherm of SCHERMEN) {
        toon(`scherm-${scherm}`, scherm === naam);
        if (scherm !== "aanmelden") {
            const knop = element(`nav-${scherm}`);
            knop.classList.toggle("navknop-actief", scherm === naam);
            if (scherm === naam) {
                knop.setAttribute("aria-current", "page");
            }
            else {
                knop.removeAttribute("aria-current");
            }
        }
    }
}
// Zet de app in de toestand "aangemeld" of "niet aangemeld".
function toonAangemeld(isAangemeld) {
    element("kop-aangemeld").classList.toggle("hidden", !isAangemeld);
    element("kop-aangemeld").classList.toggle("flex", isAangemeld);
    element("navigatie").classList.toggle("hidden", !isAangemeld);
    element("navigatie").classList.toggle("grid", isAangemeld);
}
// ---------- Aanmelden, account maken en afmelden ----------
// Meldt een gebruiker aan en kiest zijn eerste rekening.
function startSessie(gebruiker) {
    aangemeldId = gebruiker.id;
    bewaarSessie(gebruiker.id);
    const rekeningen = rekeningenVan(gegevens, gebruiker.id);
    rekeningId = rekeningen.length > 0 ? rekeningen[0].id : null;
    gekozenMaand = maandVan(vandaag());
    weergave = gebruiker.weergave;
    bewaarWeergave(weergave);
    pasWeergaveToe();
    pasTekstgrootteToe(gebruiker.tekstgrootte);
    toonAangemeld(true);
    tekenAlles();
    toonScherm("overzicht");
}
function meldAan() {
    const email = leesVeld("aanmeld-email").toLowerCase();
    const wachtwoord = leesVeld("aanmeld-wachtwoord");
    const gebruiker = gegevens.gebruikers.find((g) => g.email.toLowerCase() === email);
    if (gebruiker === undefined || wachtwoord !== TEST_WACHTWOORD) {
        toonFout("fout-aanmelden", "Het e-mailadres of het testwachtwoord klopt niet. Het testwachtwoord is demo1234.");
        focusOp("aanmeld-email");
        return;
    }
    toonFout("fout-aanmelden", "");
    vulVeld("aanmeld-wachtwoord", "");
    startSessie(gebruiker);
    toonMelding(`Welkom, ${gebruiker.voornaam}. U bent aangemeld.`, "goed");
}
function maakAccount() {
    const voornaam = leesVeld("registreer-voornaam");
    const naam = leesVeld("registreer-naam");
    const email = leesVeld("registreer-email").toLowerCase();
    const controles = [
        [controleerTekst(voornaam, "Vul uw voornaam in."), "registreer-voornaam"],
        [controleerTekst(naam, "Vul uw familienaam in."), "registreer-naam"],
        [controleerEmail(email, gegevens.gebruikers), "registreer-email"],
    ];
    for (const [controle, veld] of controles) {
        if (controle.soort === "fout") {
            toonFout("fout-registreren", controle.reden);
            focusOp(veld);
            return;
        }
    }
    toonFout("fout-registreren", "");
    // Zoals query 13: een account, een eigen zichtrekening en de toegang als eigenaar.
    const gebruiker = {
        id: volgendId(gegevens.gebruikers.map((g) => g.id)),
        voornaam: voornaam,
        naam: naam,
        email: email,
        wachtwoordHash: "fictieve-hash-demo",
        weergave: weergave,
        tekstgrootte: "groot",
        alarmBedrag: 250,
        aangemaaktOp: vandaag(),
    };
    const nieuweRekeningId = volgendId(gegevens.rekeningen.map((r) => r.id));
    const rekening = {
        id: nieuweRekeningId,
        naam: `Zichtrekening ${voornaam}`,
        beginsaldo: 0,
        koppelcode: maakKoppelcode(nieuweRekeningId),
        aangemaaktOp: vandaag(),
    };
    gegevens.gebruikers.push(gebruiker);
    gegevens.rekeningen.push(rekening);
    gegevens.toegangen.push({ gebruikerId: gebruiker.id, rekeningId: rekening.id, rol: "eigenaar", sinds: vandaag() });
    vulVeld("registreer-voornaam", "");
    vulVeld("registreer-naam", "");
    vulVeld("registreer-email", "");
    startSessie(gebruiker);
    bewaarEnTeken(`Welkom, ${voornaam}. Uw account en uw zichtrekening zijn gemaakt.`);
}
function meldAf() {
    aangemeldId = null;
    rekeningId = null;
    bewaarSessie(null);
    pasTekstgrootteToe("normaal");
    toonAangemeld(false);
    toonScherm("aanmelden");
    toonMelding("U bent afgemeld.", "goed");
}
// ---------- De kop: rekening kiezen ----------
function tekenKop() {
    if (aangemeldId === null) {
        return;
    }
    const opties = rekeningenVan(gegevens, aangemeldId)
        .map((r) => [String(r.id), r.naam]);
    vulKeuzelijst("kies-rekening", opties, String(rekeningId));
}
// ---------- Scherm: overzicht ----------
function tekenOverzicht() {
    if (rekeningId === null) {
        return;
    }
    const maanden = maandenMetGegevens(gegevens, rekeningId, vandaag());
    if (!maanden.includes(gekozenMaand)) {
        gekozenMaand = maanden[0];
    }
    vulKeuzelijst("kies-maand", maanden.map((m) => [m, formatteerMaand(m)]), gekozenMaand);
    const overzicht = berekenMaand(gegevens, rekeningId, gekozenMaand);
    element("overzicht-titel").textContent = `Uw maand ${formatteerMaand(gekozenMaand)}`;
    // Het grote getal, of een duidelijke melding bij een tekort.
    const bedrag = element("overzicht-bedrag");
    if (overzicht.nogTeBesteden >= 0) {
        element("overzicht-zin").textContent = "U kan deze maand nog besteden";
        bedrag.textContent = formatteerBedrag(overzicht.nogTeBesteden);
        bedrag.classList.add("text-over");
        bedrag.classList.remove("text-fout");
        toonFout("overzicht-tekort", "");
    }
    else {
        element("overzicht-zin").textContent = "U gaf deze maand meer uit dan er binnenkwam";
        bedrag.textContent = formatteerBedrag(-overzicht.nogTeBesteden);
        bedrag.classList.add("text-fout");
        bedrag.classList.remove("text-over");
        toonFout("overzicht-tekort", `U komt deze maand ${formatteerBedrag(-overzicht.nogTeBesteden)} te kort.`);
    }
    // Het cirkeldiagram en de legende.
    const delen = maakDiagramDelen(overzicht);
    element("cirkel").style.background = maakCirkelCss(delen);
    element("cirkel-midden").textContent = formatteerBedrag(overzicht.inkomsten);
    const legende = element("legende");
    legende.replaceChildren();
    for (const deel of delen) {
        // Op een smal scherm mag het bedrag onder de naam komen (flex-wrap).
        const rij = maak("li", "flex flex-wrap items-center gap-x-3 gap-y-1", "");
        const blokje = maak("span", "h-6 w-6 shrink-0 rounded-md", "");
        blokje.style.background = deel.kleur;
        rij.append(blokje);
        rij.append(maak("span", "min-w-0 grow basis-32", deel.naam));
        rij.append(maak("span", "ml-auto whitespace-nowrap font-bold", `${formatteerBedrag(deel.bedrag)} (${rondGeheel(deel.procent)}%)`));
        legende.append(rij);
    }
    element("overzicht-saldo").textContent = formatteerBedrag(berekenSaldo(gegevens, rekeningId));
    // Alleen zichtbaar in de standaardweergave: drie kerncijfers en de uitgaven per soort.
    element("tegel-inkomsten").textContent = formatteerBedrag(overzicht.inkomsten);
    element("tegel-vast").textContent = formatteerBedrag(overzicht.vast);
    element("tegel-uitgegeven").textContent = formatteerBedrag(overzicht.noodzaak + overzicht.vrijeTijd);
    const perCategorie = element("per-categorie");
    perCategorie.replaceChildren();
    const totalen = totaalPerCategorie(gegevens, rekeningId, gekozenMaand);
    if (totalen.length === 0) {
        perCategorie.append(maak("p", "text-zacht", "Deze maand zijn er nog geen uitgaven."));
    }
    for (const totaal of totalen) {
        // De breedte van de balk is het aandeel tegenover de grootste categorie.
        const procent = rondGeheel((totaal.totaal / totalen[0].totaal) * 100);
        const blok = maak("div", "", "");
        const regel = maak("div", "flex flex-wrap justify-between gap-x-3", "");
        regel.append(maak("span", "", `${totaal.naam} (${totaal.soort})`));
        regel.append(maak("span", "ml-auto shrink-0 font-bold", formatteerBedrag(totaal.totaal)));
        const balk = maak("div", "balk mt-1", "");
        const vulling = maak("div", "balk-vulling", "");
        vulling.style.width = `${procent}%`;
        vulling.style.background = totaal.soort === "noodzaak" ? "#6cb4ff" : "#ff8fc7";
        balk.append(vulling);
        blok.append(regel);
        blok.append(balk);
        perCategorie.append(blok);
    }
    // De laatste vijf uitgaven van deze rekening.
    const laatste = gegevens.uitgaven
        .filter((u) => u.rekeningId === rekeningId)
        .sort((a, b) => b.datum.localeCompare(a.datum))
        .slice(0, 5);
    const lijst = element("laatste-uitgaven");
    lijst.replaceChildren();
    if (laatste.length === 0) {
        lijst.append(maak("p", "text-zacht", "U voerde nog geen uitgaven in."));
    }
    for (const uitgave of laatste) {
        const rij = maak("div", "flex flex-wrap justify-between gap-x-3 gap-y-1 border-b border-rand pb-2", "");
        rij.append(maak("span", "", `${formatteerDatum(uitgave.datum)}: ${uitgave.omschrijving}`));
        rij.append(maak("span", "ml-auto shrink-0 font-bold", formatteerBedrag(uitgave.bedrag)));
        lijst.append(rij);
    }
}
// ---------- Scherm: uitgaven ----------
// Maakt één rij voor een lijst: tekst links, bedrag en knoppen rechts.
function maakRij(titel, ondertitel, bedrag, bijWijzig, bijVerwijder) {
    const rij = maak("div", "rij", "");
    const links = maak("div", "grow", "");
    links.append(maak("p", "font-bold", titel));
    links.append(maak("p", "text-zacht", ondertitel));
    rij.append(links);
    if (bedrag !== "") {
        rij.append(maak("p", "shrink-0 text-xl font-bold", bedrag));
    }
    const knoppen = maak("div", "flex flex-wrap gap-2", "");
    knoppen.append(maakKnop("Wijzigen", "knop-tweede", bijWijzig));
    knoppen.append(maakKnop("Verwijderen", "knop-gevaar", bijVerwijder));
    rij.append(knoppen);
    return rij;
}
// Zet het formulier voor uitgaven terug op "nieuwe uitgave".
function leegUitgaveFormulier() {
    bewerkUitgaveId = null;
    vulVeld("uitgave-omschrijving", "");
    vulVeld("uitgave-bedrag", "");
    vulVeld("uitgave-datum", vandaag());
    element("uitgave-titel").textContent = "Nieuwe uitgave";
    element("uitgave-bewaar").textContent = "Uitgave bewaren";
    toon("uitgave-annuleer", false);
    toonFout("fout-uitgave", "");
}
function tekenUitgaven() {
    if (rekeningId === null) {
        return;
    }
    // De keuzelijsten met categorieën: in het formulier en in de filter.
    const categorieOpties = gegevens.categorieen
        .map((c) => [String(c.id), `${c.naam} (${c.soort})`]);
    const gekozenCategorie = leesVeld("uitgave-categorie");
    vulKeuzelijst("uitgave-categorie", categorieOpties, gekozenCategorie === "" ? "1" : gekozenCategorie);
    const filterCategorie = leesVeld("filter-categorie");
    const alleCategorieen = [["", "Alle soorten"]];
    vulKeuzelijst("filter-categorie", [...alleCategorieen, ...categorieOpties], filterCategorie);
    const filterMaand = leesVeld("filter-maand");
    const alleMaanden = [["", "Alle maanden"]];
    const maandOpties = maandenMetGegevens(gegevens, rekeningId, vandaag())
        .map((m) => [m, formatteerMaand(m)]);
    vulKeuzelijst("filter-maand", [...alleMaanden, ...maandOpties], filterMaand);
    // Zoeken en filteren.
    const zoek = leesVeld("filter-zoek").toLowerCase();
    const soort = leesVeld("filter-soort");
    const gefilterd = gegevens.uitgaven.filter((u) => {
        const categorie = gegevens.categorieen.find((c) => c.id === u.categorieId);
        return u.rekeningId === rekeningId
            && u.omschrijving.toLowerCase().includes(zoek)
            && (soort === "" || (categorie !== undefined && categorie.soort === soort))
            && (filterCategorie === "" || String(u.categorieId) === filterCategorie)
            && (filterMaand === "" || maandVan(u.datum) === filterMaand);
    }).sort((a, b) => b.datum.localeCompare(a.datum));
    const totaal = gefilterd.reduce((som, u) => som + u.bedrag, 0);
    element("uitgaven-teller").textContent =
        `${gefilterd.length} ${gefilterd.length === 1 ? "uitgave" : "uitgaven"}, samen ${formatteerBedrag(totaal)}`;
    const lijst = element("lijst-uitgaven");
    lijst.replaceChildren();
    if (gefilterd.length === 0) {
        lijst.append(maak("p", "text-zacht", "Geen uitgaven gevonden. Pas uw zoekopdracht aan of voeg een uitgave toe."));
    }
    for (const uitgave of gefilterd) {
        const categorie = gegevens.categorieen.find((c) => c.id === uitgave.categorieId);
        const door = gegevens.gebruikers.find((g) => g.id === uitgave.gebruikerId);
        const ondertitel = `${formatteerDatum(uitgave.datum)} · ${categorie?.naam ?? "Onbekend"} · ingevoerd door ${door?.voornaam ?? "onbekend"}`;
        lijst.append(maakRij(uitgave.omschrijving, ondertitel, formatteerBedrag(uitgave.bedrag), () => bewerkUitgave(uitgave), () => verwijderUitgave(uitgave)));
    }
}
// Klapt de filters open of dicht. De knop zegt altijd wat een klik doet.
function wisselFilters() {
    const paneel = element("filter-paneel");
    const wasDicht = paneel.classList.contains("hidden");
    paneel.classList.toggle("hidden", !wasDicht);
    paneel.classList.toggle("grid", wasDicht);
    const knop = element("knop-filters");
    knop.textContent = wasDicht ? "Filters verbergen" : "Filters tonen";
    knop.setAttribute("aria-expanded", wasDicht ? "true" : "false");
}
// Zet een bestaande uitgave in het formulier om ze te wijzigen.
function bewerkUitgave(uitgave) {
    bewerkUitgaveId = uitgave.id;
    vulVeld("uitgave-omschrijving", uitgave.omschrijving);
    vulVeld("uitgave-bedrag", uitgave.bedrag.toFixed(2).replaceAll(".", ","));
    vulVeld("uitgave-categorie", String(uitgave.categorieId));
    vulVeld("uitgave-datum", uitgave.datum);
    element("uitgave-titel").textContent = "Uitgave wijzigen";
    element("uitgave-bewaar").textContent = "Wijziging bewaren";
    toon("uitgave-annuleer", true);
    focusOp("uitgave-omschrijving");
}
function verwijderUitgave(uitgave) {
    openDialoog("Uitgave verwijderen?", `Wilt u "${uitgave.omschrijving}" van ${formatteerBedrag(uitgave.bedrag)} verwijderen? Dit kan u niet ongedaan maken.`, "", "Ja, verwijderen", () => {
        gegevens.uitgaven = gegevens.uitgaven.filter((u) => u.id !== uitgave.id);
        leegUitgaveFormulier();
        bewaarEnTeken("Uw uitgave is verwijderd.");
    });
}
// Leest en controleert het formulier. Daarna volgen de twee waarschuwingen.
function verwerkUitgaveFormulier() {
    const gebruiker = huidigeGebruiker();
    if (gebruiker === undefined || rekeningId === null) {
        return;
    }
    const omschrijving = leesVeld("uitgave-omschrijving");
    const bedrag = leesBedrag(leesVeld("uitgave-bedrag"));
    const categorieId = Number(leesVeld("uitgave-categorie"));
    const datum = leesVeld("uitgave-datum");
    const tekstControle = controleerTekst(omschrijving, "Vul in wat u kocht, bijvoorbeeld bakker.");
    if (tekstControle.soort === "fout") {
        toonFout("fout-uitgave", tekstControle.reden);
        focusOp("uitgave-omschrijving");
        return;
    }
    if (bedrag.soort === "fout") {
        toonFout("fout-uitgave", bedrag.reden);
        focusOp("uitgave-bedrag");
        return;
    }
    if (!gegevens.categorieen.some((c) => c.id === categorieId)) {
        toonFout("fout-uitgave", "Kies een soort uitgave.");
        focusOp("uitgave-categorie");
        return;
    }
    const datumControle = controleerDatum(datum, vandaag());
    if (datumControle.soort === "fout") {
        toonFout("fout-uitgave", datumControle.reden);
        focusOp("uitgave-datum");
        return;
    }
    toonFout("fout-uitgave", "");
    const uitgave = {
        id: bewerkUitgaveId ?? volgendId(gegevens.uitgaven.map((u) => u.id)),
        rekeningId: rekeningId,
        gebruikerId: gebruiker.id,
        categorieId: categorieId,
        omschrijving: omschrijving,
        bedrag: bedrag.waarde,
        datum: datum,
    };
    controleerGrootBedrag(uitgave, gebruiker);
}
// Businessregel 2: bij een groot bedrag vragen we eerst "Klopt dit?".
function controleerGrootBedrag(uitgave, gebruiker) {
    if (!isGrootBedrag(uitgave.bedrag, gebruiker)) {
        controleerTekort(uitgave);
        return;
    }
    const persoon = gegevens.vertrouwenspersonen.find((v) => v.gebruikerId === gebruiker.id);
    const extra = persoon === undefined
        ? "U heeft nog geen vertrouwenspersoon. Voeg er een toe bij Instellingen, zodat u bij twijfel iemand kan bellen."
        : `Twijfelt u? Bel eerst ${persoon.naam} (${persoon.relatie}): ${persoon.telefoon}`;
    openDialoog("Dit is een groot bedrag. Klopt dit?", `U wil ${formatteerBedrag(uitgave.bedrag)} bewaren voor "${uitgave.omschrijving}". Oplichters vragen vaak om snel veel geld te betalen. Neem uw tijd.`, extra, "Ja, bewaren", () => controleerTekort(uitgave));
}
// Businessregel 3: komt de maand door deze uitgave in het rood, dan waarschuwen we eerst.
function controleerTekort(uitgave) {
    const maand = maandVan(uitgave.datum);
    const zonderDeze = { ...gegevens, uitgaven: gegevens.uitgaven.filter((u) => u.id !== uitgave.id) };
    const over = berekenMaand(zonderDeze, uitgave.rekeningId, maand).nogTeBesteden - uitgave.bedrag;
    if (over >= 0) {
        bewaarUitgave(uitgave);
        return;
    }
    openDialoog("U geeft meer uit dan er binnenkwam", `Met deze uitgave komt u in ${formatteerMaand(maand)} ${formatteerBedrag(-over)} te kort. Wilt u ze toch bewaren?`, "", "Ja, toch bewaren", () => bewaarUitgave(uitgave));
}
// Voegt de uitgave toe, of vervangt de oude bij een wijziging.
function bewaarUitgave(uitgave) {
    const wasWijziging = gegevens.uitgaven.some((u) => u.id === uitgave.id);
    gegevens.uitgaven = gegevens.uitgaven.filter((u) => u.id !== uitgave.id);
    gegevens.uitgaven.push(uitgave);
    leegUitgaveFormulier();
    bewaarEnTeken(wasWijziging ? "Uw wijziging is bewaard." : "Uw uitgave is bewaard.");
}
// ---------- Scherm: inkomsten ----------
function leegInkomstFormulier() {
    bewerkInkomstId = null;
    vulVeld("inkomst-omschrijving", "");
    vulVeld("inkomst-bedrag", "");
    vulVeld("inkomst-datum", vandaag());
    element("inkomst-titel").textContent = "Nieuwe inkomst";
    element("inkomst-bewaar").textContent = "Inkomst bewaren";
    toon("inkomst-annuleer", false);
    toonFout("fout-inkomst", "");
}
function tekenInkomsten() {
    const lijst = element("lijst-inkomsten");
    lijst.replaceChildren();
    const inkomsten = gegevens.inkomsten
        .filter((i) => i.rekeningId === rekeningId)
        .sort((a, b) => b.datum.localeCompare(a.datum));
    if (inkomsten.length === 0) {
        lijst.append(maak("p", "text-zacht", "U voerde nog geen inkomsten in."));
    }
    for (const inkomst of inkomsten) {
        lijst.append(maakRij(inkomst.omschrijving, formatteerDatum(inkomst.datum), formatteerBedrag(inkomst.bedrag), () => {
            bewerkInkomstId = inkomst.id;
            vulVeld("inkomst-omschrijving", inkomst.omschrijving);
            vulVeld("inkomst-bedrag", inkomst.bedrag.toFixed(2).replaceAll(".", ","));
            vulVeld("inkomst-datum", inkomst.datum);
            element("inkomst-titel").textContent = "Inkomst wijzigen";
            element("inkomst-bewaar").textContent = "Wijziging bewaren";
            toon("inkomst-annuleer", true);
            focusOp("inkomst-omschrijving");
        }, () => openDialoog("Inkomst verwijderen?", `Wilt u "${inkomst.omschrijving}" van ${formatteerBedrag(inkomst.bedrag)} verwijderen? Dit kan u niet ongedaan maken.`, "", "Ja, verwijderen", () => {
            gegevens.inkomsten = gegevens.inkomsten.filter((i) => i.id !== inkomst.id);
            leegInkomstFormulier();
            bewaarEnTeken("Uw inkomst is verwijderd.");
        })));
    }
}
function verwerkInkomstFormulier() {
    if (rekeningId === null) {
        return;
    }
    const omschrijving = leesVeld("inkomst-omschrijving");
    const bedrag = leesBedrag(leesVeld("inkomst-bedrag"));
    const datum = leesVeld("inkomst-datum");
    const tekstControle = controleerTekst(omschrijving, "Vul in wat er binnenkwam, bijvoorbeeld pensioen.");
    if (tekstControle.soort === "fout") {
        toonFout("fout-inkomst", tekstControle.reden);
        focusOp("inkomst-omschrijving");
        return;
    }
    if (bedrag.soort === "fout") {
        toonFout("fout-inkomst", bedrag.reden);
        focusOp("inkomst-bedrag");
        return;
    }
    const datumControle = controleerDatum(datum, vandaag());
    if (datumControle.soort === "fout") {
        toonFout("fout-inkomst", datumControle.reden);
        focusOp("inkomst-datum");
        return;
    }
    const inkomst = {
        id: bewerkInkomstId ?? volgendId(gegevens.inkomsten.map((i) => i.id)),
        rekeningId: rekeningId,
        omschrijving: omschrijving,
        bedrag: bedrag.waarde,
        datum: datum,
    };
    const wasWijziging = bewerkInkomstId !== null;
    gegevens.inkomsten = gegevens.inkomsten.filter((i) => i.id !== inkomst.id);
    gegevens.inkomsten.push(inkomst);
    leegInkomstFormulier();
    bewaarEnTeken(wasWijziging ? "Uw wijziging is bewaard." : "Uw inkomst is bewaard.");
}
// ---------- Scherm: vaste kosten ----------
function leegVastFormulier() {
    bewerkVastId = null;
    vulVeld("vast-naam", "");
    vulVeld("vast-bedrag", "");
    vulVeld("vast-frequentie", "maandelijks");
    vulVeld("vast-actief", "ja");
    element("vast-titel").textContent = "Nieuwe vaste kost";
    element("vast-bewaar").textContent = "Vaste kost bewaren";
    toon("vast-annuleer", false);
    toonFout("fout-vast", "");
}
function tekenVasteKosten() {
    const lijst = element("lijst-vast");
    lijst.replaceChildren();
    const kosten = gegevens.vasteKosten.filter((k) => k.rekeningId === rekeningId);
    const perMaand = kosten.filter((k) => k.actief).reduce((som, k) => som + bedragPerMaand(k), 0);
    const actief = kosten.filter((k) => k.actief).length;
    element("vast-totaal").textContent =
        `${actief} ${actief === 1 ? "vaste kost" : "vaste kosten"}, samen ${formatteerBedrag(perMaand)} per maand`;
    if (kosten.length === 0) {
        lijst.append(maak("p", "text-zacht", "U voerde nog geen vaste kosten in."));
    }
    for (const kost of kosten) {
        // Bij een jaarlijkse kost tonen we ook het bedrag per maand (businessregel 1).
        let ondertitel = kost.frequentie === "jaarlijks"
            ? `Eén keer per jaar ${formatteerBedrag(kost.bedrag)}. Dat is ${formatteerBedrag(bedragPerMaand(kost))} per maand.`
            : "Elke maand";
        if (!kost.actief) {
            ondertitel += " · gestopt, telt niet meer mee";
        }
        lijst.append(maakRij(kost.naam, ondertitel, formatteerBedrag(bedragPerMaand(kost)), () => {
            bewerkVastId = kost.id;
            vulVeld("vast-naam", kost.naam);
            vulVeld("vast-bedrag", kost.bedrag.toFixed(2).replaceAll(".", ","));
            vulVeld("vast-frequentie", kost.frequentie);
            vulVeld("vast-actief", kost.actief ? "ja" : "nee");
            element("vast-titel").textContent = "Vaste kost wijzigen";
            element("vast-bewaar").textContent = "Wijziging bewaren";
            toon("vast-annuleer", true);
            focusOp("vast-naam");
        }, () => openDialoog("Vaste kost verwijderen?", `Wilt u "${kost.naam}" verwijderen? Dit kan u niet ongedaan maken.`, "", "Ja, verwijderen", () => {
            gegevens.vasteKosten = gegevens.vasteKosten.filter((k) => k.id !== kost.id);
            leegVastFormulier();
            bewaarEnTeken("Uw vaste kost is verwijderd.");
        })));
    }
}
function verwerkVastFormulier() {
    if (rekeningId === null) {
        return;
    }
    const naam = leesVeld("vast-naam");
    const bedrag = leesBedrag(leesVeld("vast-bedrag"));
    const frequentie = leesVeld("vast-frequentie");
    const tekstControle = controleerTekst(naam, "Vul in welke kost het is, bijvoorbeeld huur.");
    if (tekstControle.soort === "fout") {
        toonFout("fout-vast", tekstControle.reden);
        focusOp("vast-naam");
        return;
    }
    if (bedrag.soort === "fout") {
        toonFout("fout-vast", bedrag.reden);
        focusOp("vast-bedrag");
        return;
    }
    if (frequentie !== "maandelijks" && frequentie !== "jaarlijks") {
        toonFout("fout-vast", "Kies hoe vaak u dit betaalt.");
        focusOp("vast-frequentie");
        return;
    }
    const kost = {
        id: bewerkVastId ?? volgendId(gegevens.vasteKosten.map((k) => k.id)),
        rekeningId: rekeningId,
        naam: naam,
        bedrag: bedrag.waarde,
        frequentie: frequentie,
        actief: leesVeld("vast-actief") === "ja",
    };
    const wasWijziging = bewerkVastId !== null;
    // Bij een wijziging blijft de kost op dezelfde plaats in de lijst staan.
    if (wasWijziging) {
        gegevens.vasteKosten = gegevens.vasteKosten.map((k) => (k.id === kost.id ? kost : k));
    }
    else {
        gegevens.vasteKosten.push(kost);
    }
    leegVastFormulier();
    bewaarEnTeken(wasWijziging ? "Uw wijziging is bewaard." : "Uw vaste kost is bewaard.");
}
// ---------- Scherm: zichtrekening en samen beheren ----------
function tekenRekening() {
    if (rekeningId === null) {
        return;
    }
    const huidigeRekeningId = rekeningId;
    const rekening = gegevens.rekeningen.find((r) => r.id === huidigeRekeningId);
    if (rekening === undefined) {
        return;
    }
    element("rekening-naam").textContent = rekening.naam;
    element("rekening-saldo").textContent = formatteerBedrag(berekenSaldo(gegevens, rekening.id));
    element("rekening-code").textContent = rekening.koppelcode;
    // Alleen maanden die voorbij zijn en nog niet afgesloten zijn, kan u afsluiten.
    const afTeSluiten = maandenMetGegevens(gegevens, rekening.id, vandaag())
        .filter((m) => magAfsluiten(gegevens, rekening.id, m, vandaag()).soort === "ok");
    const opties = afTeSluiten.map((m) => [m, `${formatteerMaand(m)}: ${formatteerBedrag(berekenMaand(gegevens, rekening.id, m).nogTeBesteden)} over`]);
    if (opties.length === 0) {
        opties.push(["", "Er is geen maand om af te sluiten"]);
    }
    vulKeuzelijst("afsluit-maand", opties, opties[0][0]);
    const lijst = element("lijst-maandsaldi");
    lijst.replaceChildren();
    const saldi = gegevens.maandsaldi
        .filter((m) => m.rekeningId === rekening.id)
        .sort((a, b) => (b.jaar * 100 + b.maand) - (a.jaar * 100 + a.maand));
    if (saldi.length === 0) {
        lijst.append(maak("p", "text-zacht", "U sloot nog geen maand af."));
    }
    for (const saldo of saldi) {
        const rij = maak("div", "flex flex-wrap justify-between gap-x-3 gap-y-1 border-b border-rand pb-2", "");
        rij.append(maak("span", "", formatteerMaand(`${saldo.jaar}-${tweeCijfers(saldo.maand)}`)));
        rij.append(maak("span", "ml-auto font-bold", formatteerBedrag(saldo.overschot)));
        lijst.append(rij);
    }
    const toegangLijst = element("lijst-toegang");
    toegangLijst.replaceChildren();
    for (const toegang of gegevens.toegangen.filter((t) => t.rekeningId === rekening.id)) {
        const persoon = gegevens.gebruikers.find((g) => g.id === toegang.gebruikerId);
        if (persoon !== undefined) {
            const rij = maak("div", "flex flex-wrap justify-between gap-x-3 gap-y-1 border-b border-rand pb-2", "");
            rij.append(maak("span", "", `${persoon.voornaam} ${persoon.naam}`));
            rij.append(maak("span", "ml-auto font-bold", `${toegang.rol}, sinds ${formatteerDatum(toegang.sinds)}`));
            toegangLijst.append(rij);
        }
    }
}
// Businessregel 4: het overschot van een voorbije maand gaat naar de zichtrekening.
function sluitMaandAf() {
    if (rekeningId === null) {
        return;
    }
    const huidigeRekeningId = rekeningId;
    const maand = leesVeld("afsluit-maand");
    if (maand === "") {
        toonFout("fout-afsluiten", "Er is geen maand om af te sluiten. Een maand moet eerst voorbij zijn.");
        return;
    }
    const controle = magAfsluiten(gegevens, huidigeRekeningId, maand, vandaag());
    if (controle.soort === "fout") {
        toonFout("fout-afsluiten", controle.reden);
        return;
    }
    toonFout("fout-afsluiten", "");
    const overschot = berekenMaand(gegevens, huidigeRekeningId, maand).nogTeBesteden;
    openDialoog(`${formatteerMaand(maand)} afsluiten?`, `Er bleef ${formatteerBedrag(overschot)} over. Dat bedrag komt op uw zichtrekening. Een afgesloten maand kan u niet opnieuw afsluiten.`, "", "Ja, afsluiten", () => {
        const delen = maand.split("-");
        gegevens.maandsaldi.push({
            rekeningId: huidigeRekeningId,
            jaar: Number(delen[0]),
            maand: Number(delen[1]),
            overschot: overschot,
        });
        bewaarEnTeken(`${formatteerMaand(maand)} is afgesloten. ${formatteerBedrag(overschot)} staat op uw zichtrekening.`);
    });
}
// Businessregel 5: verbinden met de rekening van een partner via de koppelcode.
function verbindMetRekening() {
    if (aangemeldId === null) {
        return;
    }
    const resultaat = zoekRekeningMetCode(gegevens, aangemeldId, leesVeld("koppel-code"));
    if (resultaat.soort === "fout") {
        toonFout("fout-koppelen", resultaat.reden);
        focusOp("koppel-code");
        return;
    }
    toonFout("fout-koppelen", "");
    gegevens.toegangen.push({ gebruikerId: aangemeldId, rekeningId: resultaat.waarde, rol: "partner", sinds: vandaag() });
    rekeningId = resultaat.waarde;
    vulVeld("koppel-code", "");
    bewaarEnTeken("U bent verbonden. U ziet nu de gedeelde rekening.");
}
// ---------- Scherm: vertrouwenspersoon en instellingen ----------
function leegVertrouwenFormulier() {
    bewerkVertrouwenId = null;
    vulVeld("vertrouwen-naam", "");
    vulVeld("vertrouwen-relatie", "");
    vulVeld("vertrouwen-telefoon", "");
    vulVeld("vertrouwen-meekijken", "nee");
    element("vertrouwen-titel").textContent = "Vertrouwenspersoon";
    element("vertrouwen-bewaar").textContent = "Vertrouwenspersoon bewaren";
    toon("vertrouwen-annuleer", false);
    toonFout("fout-vertrouwen", "");
}
function tekenInstellingen() {
    const gebruiker = huidigeGebruiker();
    if (gebruiker === undefined) {
        return;
    }
    vulVeld("instelling-tekst", gebruiker.tekstgrootte);
    vulVeld("instelling-alarm", gebruiker.alarmBedrag.toFixed(2).replaceAll(".", ","));
    const lijst = element("lijst-vertrouwen");
    lijst.replaceChildren();
    const personen = gegevens.vertrouwenspersonen.filter((v) => v.gebruikerId === gebruiker.id);
    if (personen.length === 0) {
        lijst.append(maak("p", "font-bold text-amber", "U heeft nog geen vertrouwenspersoon. Voeg er een toe, zodat u bij een groot bedrag iemand kan bellen."));
    }
    for (const persoon of personen) {
        const ondertitel = `${persoon.relatie} · ${persoon.telefoon} · ${persoon.magMeekijken ? "mag meekijken" : "mag niet meekijken"}`;
        lijst.append(maakRij(persoon.naam, ondertitel, "", () => {
            bewerkVertrouwenId = persoon.id;
            vulVeld("vertrouwen-naam", persoon.naam);
            vulVeld("vertrouwen-relatie", persoon.relatie);
            vulVeld("vertrouwen-telefoon", persoon.telefoon);
            vulVeld("vertrouwen-meekijken", persoon.magMeekijken ? "ja" : "nee");
            element("vertrouwen-titel").textContent = "Vertrouwenspersoon wijzigen";
            element("vertrouwen-bewaar").textContent = "Wijziging bewaren";
            toon("vertrouwen-annuleer", true);
            focusOp("vertrouwen-naam");
        }, () => openDialoog("Vertrouwenspersoon verwijderen?", `Wilt u ${persoon.naam} verwijderen als vertrouwenspersoon? Dit kan u niet ongedaan maken.`, "", "Ja, verwijderen", () => {
            gegevens.vertrouwenspersonen = gegevens.vertrouwenspersonen.filter((v) => v.id !== persoon.id);
            leegVertrouwenFormulier();
            bewaarEnTeken("De vertrouwenspersoon is verwijderd.");
        })));
    }
}
function verwerkVertrouwenFormulier() {
    if (aangemeldId === null) {
        return;
    }
    const naam = leesVeld("vertrouwen-naam");
    const relatie = leesVeld("vertrouwen-relatie");
    const telefoon = leesVeld("vertrouwen-telefoon");
    const controles = [
        [controleerTekst(naam, "Vul de naam in."), "vertrouwen-naam"],
        [controleerTekst(relatie, "Vul in wie dit voor u is, bijvoorbeeld dochter."), "vertrouwen-relatie"],
        [controleerTekst(telefoon, "Vul het telefoonnummer in."), "vertrouwen-telefoon"],
    ];
    for (const [controle, veld] of controles) {
        if (controle.soort === "fout") {
            toonFout("fout-vertrouwen", controle.reden);
            focusOp(veld);
            return;
        }
    }
    const persoon = {
        id: bewerkVertrouwenId ?? volgendId(gegevens.vertrouwenspersonen.map((v) => v.id)),
        gebruikerId: aangemeldId,
        naam: naam,
        relatie: relatie,
        telefoon: telefoon,
        magMeekijken: leesVeld("vertrouwen-meekijken") === "ja",
    };
    const wasWijziging = bewerkVertrouwenId !== null;
    if (wasWijziging) {
        gegevens.vertrouwenspersonen = gegevens.vertrouwenspersonen.map((v) => (v.id === persoon.id ? persoon : v));
    }
    else {
        gegevens.vertrouwenspersonen.push(persoon);
    }
    leegVertrouwenFormulier();
    bewaarEnTeken(wasWijziging ? "Uw wijziging is bewaard." : "Uw vertrouwenspersoon is bewaard.");
}
function bewaarVoorkeuren() {
    const gebruiker = huidigeGebruiker();
    if (gebruiker === undefined) {
        return;
    }
    const grootte = leesVeld("instelling-tekst");
    const alarm = leesBedrag(leesVeld("instelling-alarm"));
    if (grootte !== "normaal" && grootte !== "groot" && grootte !== "extra groot") {
        toonFout("fout-instellingen", "Kies een grootte voor de tekst.");
        return;
    }
    if (alarm.soort === "fout") {
        toonFout("fout-instellingen", alarm.reden);
        focusOp("instelling-alarm");
        return;
    }
    toonFout("fout-instellingen", "");
    // We maken een kopie van de gebruiker met de nieuwe voorkeuren (les 3.7).
    const aangepast = { ...gebruiker, tekstgrootte: grootte, alarmBedrag: alarm.waarde };
    gegevens.gebruikers = gegevens.gebruikers.map((g) => (g.id === aangepast.id ? aangepast : g));
    pasTekstgrootteToe(grootte);
    bewaarEnTeken("Uw voorkeuren zijn bewaard.");
}
function zetTestgegevensTerug() {
    openDialoog("Testgegevens terugzetten?", "Alles wat u zelf toevoegde of wijzigde, verdwijnt. U wordt afgemeld.", "", "Ja, terugzetten", () => {
        gegevens = maakTestgegevens();
        const resultaat = bewaarGegevens(gegevens);
        meldAf();
        if (resultaat.soort === "ok") {
            toonMelding("De testgegevens zijn teruggezet.", "goed");
        }
        else {
            toonMelding(resultaat.reden, "fout");
        }
    });
}
// ---------- Alles tekenen ----------
// Tekent alle schermen opnieuw met de gegevens van nu.
function tekenAlles() {
    if (aangemeldId === null || rekeningId === null) {
        return;
    }
    tekenKop();
    tekenOverzicht();
    tekenUitgaven();
    tekenInkomsten();
    tekenVasteKosten();
    tekenRekening();
    tekenInstellingen();
}
// ---------- Klikken en formulieren koppelen ----------
// Koppelt een formulier aan een functie. preventDefault houdt de pagina op haar plaats.
function bijVerzenden(id, actie) {
    element(id).addEventListener("submit", (gebeurtenis) => {
        gebeurtenis.preventDefault();
        verbergMelding();
        actie();
    });
}
function bijKlik(id, actie) {
    element(id).addEventListener("click", actie);
}
function koppelAlles() {
    bijVerzenden("formulier-aanmelden", meldAan);
    bijVerzenden("formulier-registreren", maakAccount);
    bijVerzenden("formulier-uitgave", verwerkUitgaveFormulier);
    bijVerzenden("formulier-inkomst", verwerkInkomstFormulier);
    bijVerzenden("formulier-vast", verwerkVastFormulier);
    bijVerzenden("formulier-afsluiten", sluitMaandAf);
    bijVerzenden("formulier-koppelen", verbindMetRekening);
    bijVerzenden("formulier-vertrouwen", verwerkVertrouwenFormulier);
    bijVerzenden("formulier-instellingen", bewaarVoorkeuren);
    bijKlik("knop-afmelden", meldAf);
    bijKlik("knop-weergave", wisselWeergave);
    bijKlik("knop-filters", wisselFilters);
    bijKlik("knop-terugzetten", zetTestgegevensTerug);
    bijKlik("uitgave-annuleer", leegUitgaveFormulier);
    bijKlik("inkomst-annuleer", leegInkomstFormulier);
    bijKlik("vast-annuleer", leegVastFormulier);
    bijKlik("vertrouwen-annuleer", leegVertrouwenFormulier);
    bijKlik("knop-naar-uitgaven", () => {
        toonScherm("uitgaven");
        focusOp("uitgave-omschrijving");
    });
    // De vijf knoppen van het menu.
    for (const scherm of SCHERMEN) {
        if (scherm !== "aanmelden") {
            bijKlik(`nav-${scherm}`, () => {
                verbergMelding();
                toonScherm(scherm);
            });
        }
    }
    // Het bevestigingsscherm: eerst sluiten, dan de actie uitvoeren.
    // De actie mag zelf een nieuw bevestigingsscherm openen.
    bijKlik("dialoog-ja", () => {
        const actie = dialoogActie;
        sluitDialoog();
        if (actie !== null) {
            actie();
        }
    });
    bijKlik("dialoog-nee", sluitDialoog);
    // Een andere rekening of maand kiezen.
    element("kies-rekening").addEventListener("input", () => {
        rekeningId = Number(leesVeld("kies-rekening"));
        leegUitgaveFormulier();
        leegInkomstFormulier();
        leegVastFormulier();
        tekenAlles();
    });
    element("kies-maand").addEventListener("input", () => {
        gekozenMaand = leesVeld("kies-maand");
        tekenOverzicht();
    });
    // Zoeken en filteren werkt meteen terwijl de gebruiker typt of kiest.
    for (const id of ["filter-zoek", "filter-soort", "filter-categorie", "filter-maand"]) {
        element(id).addEventListener("input", tekenUitgaven);
    }
}
// ---------- De app starten ----------
function startApp() {
    koppelAlles();
    pasWeergaveToe();
    leegUitgaveFormulier();
    leegInkomstFormulier();
    leegVastFormulier();
    leegVertrouwenFormulier();
    // Was er nog iemand aangemeld, dan gaan we meteen naar het overzicht.
    const vorigeId = laadSessie();
    const gebruiker = gegevens.gebruikers.find((g) => g.id === vorigeId);
    if (gebruiker !== undefined) {
        startSessie(gebruiker);
    }
    else {
        toonAangemeld(false);
        toonScherm("aanmelden");
    }
    if (gestart.teruggevallen) {
        toonMelding("Uw bewaarde gegevens konden niet gelezen worden. De app toont daarom de testgegevens.", "fout");
    }
}
startApp();
