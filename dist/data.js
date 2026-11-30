"use strict";
// data.ts
// De testgegevens (dezelfde als database/02_testgegevens.sql), en het laden en
// bewaren in localStorage. Wat uit localStorage komt, wordt eerst nagekeken (hoofdstuk 10).
const OPSLAG_SLEUTEL = "euroka-gegevens";
const WEERGAVE_SLEUTEL = "euroka-weergave";
const SESSIE_SLEUTEL = "euroka-aangemeld";
// In deze demo werkt elk account met hetzelfde testwachtwoord.
// Er wordt nergens een echt wachtwoord bewaard.
const TEST_WACHTWOORD = "demo1234";
// Geeft een verse kopie van de testgegevens.
function maakTestgegevens() {
    return {
        gebruikers: [
            { id: 1, voornaam: "Maria", naam: "Declercq", email: "maria.declercq@voorbeeld.be", wachtwoordHash: "fictieve-hash-001", weergave: "eenvoudig", tekstgrootte: "extra groot", alarmBedrag: 200, aangemaaktOp: "2026-09-01" },
            { id: 2, voornaam: "Roger", naam: "Vanhoutte", email: "roger.vanhoutte@voorbeeld.be", wachtwoordHash: "fictieve-hash-002", weergave: "eenvoudig", tekstgrootte: "groot", alarmBedrag: 300, aangemaaktOp: "2026-09-01" },
            { id: 3, voornaam: "Godelieve", naam: "Maes", email: "godelieve.maes@voorbeeld.be", wachtwoordHash: "fictieve-hash-003", weergave: "eenvoudig", tekstgrootte: "groot", alarmBedrag: 250, aangemaaktOp: "2026-09-03" },
            { id: 4, voornaam: "Andre", naam: "Lambrecht", email: "andre.lambrecht@voorbeeld.be", wachtwoordHash: "fictieve-hash-004", weergave: "standaard", tekstgrootte: "normaal", alarmBedrag: 250, aangemaaktOp: "2026-11-20" },
        ],
        rekeningen: [
            { id: 1, naam: "Zichtrekening Maria", beginsaldo: 420, koppelcode: "ROOS-4821", aangemaaktOp: "2026-09-01" },
            { id: 2, naam: "Gezamenlijke rekening Roger en Godelieve", beginsaldo: 1250, koppelcode: "TULP-7305", aangemaaktOp: "2026-09-01" },
            { id: 3, naam: "Zichtrekening Andre", beginsaldo: 0, koppelcode: "EIK-1946", aangemaaktOp: "2026-11-20" },
        ],
        toegangen: [
            { gebruikerId: 1, rekeningId: 1, rol: "eigenaar", sinds: "2026-09-01" },
            { gebruikerId: 2, rekeningId: 2, rol: "eigenaar", sinds: "2026-09-01" },
            { gebruikerId: 3, rekeningId: 2, rol: "partner", sinds: "2026-09-03" },
            { gebruikerId: 4, rekeningId: 3, rol: "eigenaar", sinds: "2026-11-20" },
        ],
        categorieen: [
            { id: 1, naam: "Boodschappen", soort: "noodzaak" },
            { id: 2, naam: "Apotheek en dokter", soort: "noodzaak" },
            { id: 3, naam: "Vervoer", soort: "noodzaak" },
            { id: 4, naam: "Kleding", soort: "noodzaak" },
            { id: 5, naam: "Uit eten", soort: "vrije tijd" },
            { id: 6, naam: "Hobby", soort: "vrije tijd" },
            { id: 7, naam: "Cadeaus", soort: "vrije tijd" },
            { id: 8, naam: "Uitstappen", soort: "vrije tijd" },
            { id: 9, naam: "Tuin", soort: "vrije tijd" },
            { id: 10, naam: "Sport", soort: "vrije tijd" },
        ],
        vertrouwenspersonen: [
            { id: 1, gebruikerId: 1, naam: "Katrien Declercq", relatie: "dochter", telefoon: "0470 12 34 56", magMeekijken: true },
            { id: 2, gebruikerId: 1, naam: "Luc Desmet", relatie: "buur", telefoon: "0471 22 33 44", magMeekijken: false },
            { id: 3, gebruikerId: 2, naam: "Pieter Vanhoutte", relatie: "zoon", telefoon: "0472 98 76 54", magMeekijken: true },
            { id: 4, gebruikerId: 3, naam: "Pieter Vanhoutte", relatie: "zoon", telefoon: "0472 98 76 54", magMeekijken: false },
        ],
        inkomsten: [
            { id: 1, rekeningId: 1, omschrijving: "Pensioen Maria", bedrag: 1650, datum: "2026-10-23" },
            { id: 2, rekeningId: 1, omschrijving: "Pensioen Maria", bedrag: 1650, datum: "2026-11-24" },
            { id: 3, rekeningId: 2, omschrijving: "Pensioen Roger", bedrag: 1890, datum: "2026-10-23" },
            { id: 4, rekeningId: 2, omschrijving: "Pensioen Godelieve", bedrag: 1480, datum: "2026-10-23" },
            { id: 5, rekeningId: 2, omschrijving: "Pensioen Roger", bedrag: 1890, datum: "2026-11-24" },
            { id: 6, rekeningId: 2, omschrijving: "Pensioen Godelieve", bedrag: 1480, datum: "2026-11-24" },
            { id: 7, rekeningId: 2, omschrijving: "Huur garage", bedrag: 75, datum: "2026-11-02" },
        ],
        vasteKosten: [
            { id: 1, rekeningId: 1, naam: "Huur", bedrag: 620, frequentie: "maandelijks", actief: true },
            { id: 2, rekeningId: 1, naam: "Elektriciteit en gas", bedrag: 135, frequentie: "maandelijks", actief: true },
            { id: 3, rekeningId: 1, naam: "Water", bedrag: 28, frequentie: "maandelijks", actief: true },
            { id: 4, rekeningId: 1, naam: "Telefoon en internet", bedrag: 49, frequentie: "maandelijks", actief: true },
            { id: 5, rekeningId: 1, naam: "Ziekenfonds", bedrag: 96, frequentie: "jaarlijks", actief: true },
            { id: 6, rekeningId: 1, naam: "Brandverzekering", bedrag: 228, frequentie: "jaarlijks", actief: true },
            { id: 7, rekeningId: 1, naam: "Krant", bedrag: 32, frequentie: "maandelijks", actief: false },
            { id: 8, rekeningId: 2, naam: "Elektriciteit en gas", bedrag: 160, frequentie: "maandelijks", actief: true },
            { id: 9, rekeningId: 2, naam: "Water", bedrag: 41, frequentie: "maandelijks", actief: true },
            { id: 10, rekeningId: 2, naam: "Telefoon en internet", bedrag: 62, frequentie: "maandelijks", actief: true },
            { id: 11, rekeningId: 2, naam: "Autoverzekering", bedrag: 540, frequentie: "jaarlijks", actief: true },
            { id: 12, rekeningId: 2, naam: "Verkeersbelasting", bedrag: 312, frequentie: "jaarlijks", actief: true },
            { id: 13, rekeningId: 2, naam: "Onroerende voorheffing", bedrag: 780, frequentie: "jaarlijks", actief: true },
        ],
        uitgaven: [
            { id: 1, rekeningId: 1, gebruikerId: 1, categorieId: 1, omschrijving: "Supermarkt", bedrag: 64.35, datum: "2026-11-03" },
            { id: 2, rekeningId: 1, gebruikerId: 1, categorieId: 1, omschrijving: "Bakker", bedrag: 8.2, datum: "2026-11-05" },
            { id: 3, rekeningId: 1, gebruikerId: 1, categorieId: 2, omschrijving: "Apotheek", bedrag: 23.9, datum: "2026-11-06" },
            { id: 4, rekeningId: 1, gebruikerId: 1, categorieId: 1, omschrijving: "Supermarkt", bedrag: 71.1, datum: "2026-11-10" },
            { id: 5, rekeningId: 1, gebruikerId: 1, categorieId: 5, omschrijving: "Koffie met vriendinnen", bedrag: 12.5, datum: "2026-11-12" },
            { id: 6, rekeningId: 1, gebruikerId: 1, categorieId: 6, omschrijving: "Breiwol", bedrag: 27, datum: "2026-11-14" },
            { id: 7, rekeningId: 1, gebruikerId: 1, categorieId: 3, omschrijving: "Buskaart", bedrag: 17, datum: "2026-11-16" },
            { id: 8, rekeningId: 1, gebruikerId: 1, categorieId: 1, omschrijving: "Markt", bedrag: 31.75, datum: "2026-11-18" },
            { id: 9, rekeningId: 1, gebruikerId: 1, categorieId: 7, omschrijving: "Verjaardag kleinzoon", bedrag: 40, datum: "2026-11-20" },
            { id: 10, rekeningId: 1, gebruikerId: 1, categorieId: 2, omschrijving: "Huisarts", bedrag: 30, datum: "2026-11-25" },
            { id: 11, rekeningId: 1, gebruikerId: 1, categorieId: 7, omschrijving: "Cadeaubon via telefoon", bedrag: 450, datum: "2026-11-27" },
            { id: 12, rekeningId: 1, gebruikerId: 1, categorieId: 1, omschrijving: "Supermarkt", bedrag: 58.4, datum: "2026-10-06" },
            { id: 13, rekeningId: 1, gebruikerId: 1, categorieId: 5, omschrijving: "Restaurant", bedrag: 46, datum: "2026-10-18" },
            { id: 14, rekeningId: 2, gebruikerId: 2, categorieId: 1, omschrijving: "Supermarkt", bedrag: 92.6, datum: "2026-11-04" },
            { id: 15, rekeningId: 2, gebruikerId: 3, categorieId: 1, omschrijving: "Supermarkt", bedrag: 48.15, datum: "2026-11-05" },
            { id: 16, rekeningId: 2, gebruikerId: 2, categorieId: 3, omschrijving: "Tanken", bedrag: 68, datum: "2026-11-07" },
            { id: 17, rekeningId: 2, gebruikerId: 2, categorieId: 9, omschrijving: "Tuincentrum", bedrag: 54.9, datum: "2026-11-08" },
            { id: 18, rekeningId: 2, gebruikerId: 3, categorieId: 2, omschrijving: "Apotheek", bedrag: 41.3, datum: "2026-11-09" },
            { id: 19, rekeningId: 2, gebruikerId: 3, categorieId: 6, omschrijving: "Kruiswoordboekjes", bedrag: 9.8, datum: "2026-11-13" },
            { id: 20, rekeningId: 2, gebruikerId: 2, categorieId: 5, omschrijving: "Restaurant", bedrag: 78, datum: "2026-11-15" },
            { id: 21, rekeningId: 2, gebruikerId: 2, categorieId: 1, omschrijving: "Slager", bedrag: 36.4, datum: "2026-11-19" },
            { id: 22, rekeningId: 2, gebruikerId: 3, categorieId: 1, omschrijving: "Supermarkt", bedrag: 52.7, datum: "2026-11-21" },
            { id: 23, rekeningId: 2, gebruikerId: 2, categorieId: 8, omschrijving: "Daguitstap met de seniorenclub", bedrag: 45, datum: "2026-11-22" },
            { id: 24, rekeningId: 2, gebruikerId: 2, categorieId: 4, omschrijving: "Winterjas", bedrag: 129, datum: "2026-11-26" },
            { id: 25, rekeningId: 2, gebruikerId: 3, categorieId: 1, omschrijving: "Supermarkt", bedrag: 88.2, datum: "2026-10-08" },
            { id: 26, rekeningId: 2, gebruikerId: 2, categorieId: 3, omschrijving: "Tanken", bedrag: 71.5, datum: "2026-10-14" },
            { id: 27, rekeningId: 2, gebruikerId: 3, categorieId: 7, omschrijving: "Cadeau kleindochter", bedrag: 35, datum: "2026-10-20" },
        ],
        maandsaldi: [
            { rekeningId: 1, jaar: 2026, maand: 10, overschot: 686.6 },
            { rekeningId: 2, jaar: 2026, maand: 10, overschot: 2776.3 },
        ],
    };
}
// ---------- Nakijken wat uit localStorage komt (hoofdstuk 10) ----------
// Is dit een object waarvan we eigenschappen mogen lezen?
function isObject(waarde) {
    return typeof waarde === "object" && waarde !== null;
}
function isGebruiker(x) {
    return isObject(x) && typeof x.id === "number" && typeof x.voornaam === "string"
        && typeof x.naam === "string" && typeof x.email === "string"
        && typeof x.wachtwoordHash === "string" && typeof x.alarmBedrag === "number"
        && typeof x.aangemaaktOp === "string"
        && (x.weergave === "standaard" || x.weergave === "eenvoudig")
        && (x.tekstgrootte === "normaal" || x.tekstgrootte === "groot" || x.tekstgrootte === "extra groot");
}
function isRekening(x) {
    return isObject(x) && typeof x.id === "number" && typeof x.naam === "string"
        && typeof x.beginsaldo === "number" && typeof x.koppelcode === "string"
        && typeof x.aangemaaktOp === "string";
}
function isToegang(x) {
    return isObject(x) && typeof x.gebruikerId === "number" && typeof x.rekeningId === "number"
        && typeof x.sinds === "string" && (x.rol === "eigenaar" || x.rol === "partner");
}
function isCategorie(x) {
    return isObject(x) && typeof x.id === "number" && typeof x.naam === "string"
        && (x.soort === "noodzaak" || x.soort === "vrije tijd");
}
function isVertrouwenspersoon(x) {
    return isObject(x) && typeof x.id === "number" && typeof x.gebruikerId === "number"
        && typeof x.naam === "string" && typeof x.relatie === "string"
        && typeof x.telefoon === "string" && typeof x.magMeekijken === "boolean";
}
function isInkomst(x) {
    return isObject(x) && typeof x.id === "number" && typeof x.rekeningId === "number"
        && typeof x.omschrijving === "string" && typeof x.bedrag === "number"
        && typeof x.datum === "string";
}
function isVasteKost(x) {
    return isObject(x) && typeof x.id === "number" && typeof x.rekeningId === "number"
        && typeof x.naam === "string" && typeof x.bedrag === "number"
        && typeof x.actief === "boolean"
        && (x.frequentie === "maandelijks" || x.frequentie === "jaarlijks");
}
function isUitgave(x) {
    return isObject(x) && typeof x.id === "number" && typeof x.rekeningId === "number"
        && typeof x.gebruikerId === "number" && typeof x.categorieId === "number"
        && typeof x.omschrijving === "string" && typeof x.bedrag === "number"
        && typeof x.datum === "string";
}
function isMaandsaldo(x) {
    return isObject(x) && typeof x.rekeningId === "number" && typeof x.jaar === "number"
        && typeof x.maand === "number" && typeof x.overschot === "number";
}
// Kijkt na of alles wat we inlazen de juiste vorm heeft.
function isGegevens(x) {
    return isObject(x)
        && Array.isArray(x.gebruikers) && x.gebruikers.every(isGebruiker)
        && Array.isArray(x.rekeningen) && x.rekeningen.every(isRekening)
        && Array.isArray(x.toegangen) && x.toegangen.every(isToegang)
        && Array.isArray(x.categorieen) && x.categorieen.every(isCategorie)
        && Array.isArray(x.vertrouwenspersonen) && x.vertrouwenspersonen.every(isVertrouwenspersoon)
        && Array.isArray(x.inkomsten) && x.inkomsten.every(isInkomst)
        && Array.isArray(x.vasteKosten) && x.vasteKosten.every(isVasteKost)
        && Array.isArray(x.uitgaven) && x.uitgaven.every(isUitgave)
        && Array.isArray(x.maandsaldi) && x.maandsaldi.every(isMaandsaldo);
}
// Leest de gegevens uit localStorage. Staat er niets, dan beginnen we met de testgegevens.
// Is de opslag stuk, dan vallen we terug op de testgegevens en melden we dat.
function laadGegevens() {
    try {
        const tekst = localStorage.getItem(OPSLAG_SLEUTEL);
        if (tekst === null) {
            return { gegevens: maakTestgegevens(), teruggevallen: false };
        }
        const ingelezen = JSON.parse(tekst);
        if (isGegevens(ingelezen)) {
            return { gegevens: ingelezen, teruggevallen: false };
        }
        return { gegevens: maakTestgegevens(), teruggevallen: true };
    }
    catch (e) {
        return { gegevens: maakTestgegevens(), teruggevallen: true };
    }
}
// Bewaart alle gegevens als JSON in localStorage.
function bewaarGegevens(gegevens) {
    try {
        localStorage.setItem(OPSLAG_SLEUTEL, JSON.stringify(gegevens));
        return { ok: true };
    }
    catch (e) {
        return { ok: false, fout: "Bewaren is niet gelukt. Uw browser laat geen opslag toe of de opslag is vol." };
    }
}
// Onthoudt wie aangemeld is (alleen het nummer van het account).
function bewaarSessie(gebruikerId) {
    try {
        if (gebruikerId === null) {
            localStorage.removeItem(SESSIE_SLEUTEL);
        }
        else {
            localStorage.setItem(SESSIE_SLEUTEL, String(gebruikerId));
        }
    }
    catch (e) {
        // Lukt dit niet, dan moet de gebruiker zich de volgende keer opnieuw aanmelden.
    }
}
// Leest wie aangemeld was. Geeft null als er niemand aangemeld was.
function laadSessie() {
    try {
        const tekst = localStorage.getItem(SESSIE_SLEUTEL);
        if (tekst === null) {
            return null;
        }
        const nummer = Number(tekst);
        return Number.isNaN(nummer) ? null : nummer;
    }
    catch (e) {
        return null;
    }
}
// Onthoudt de gekozen weergave van dit toestel, voor wie nog niet aangemeld is.
function bewaarWeergave(weergave) {
    try {
        localStorage.setItem(WEERGAVE_SLEUTEL, weergave);
    }
    catch (e) {
        // Lukt dit niet, dan start de app de volgende keer in de standaardweergave.
    }
}
// Leest de weergave van dit toestel. Zonder keuze is dat de standaardweergave.
function laadWeergave() {
    try {
        return localStorage.getItem(WEERGAVE_SLEUTEL) === "eenvoudig" ? "eenvoudig" : "standaard";
    }
    catch (e) {
        return "standaard";
    }
}
