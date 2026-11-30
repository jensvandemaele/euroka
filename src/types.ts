// types.ts
// Eén type per tabel van de database "euroka" (zie database/01_structuur.sql).
// De namen zijn dezelfde als in SQL, maar in camelCase.

type Tekstgrootte = "normaal" | "groot" | "extra groot";
type Weergave = "standaard" | "eenvoudig";
type Soort = "noodzaak" | "vrije tijd";
type Frequentie = "maandelijks" | "jaarlijks";
type Rol = "eigenaar" | "partner";

interface Gebruiker {
  id: number;
  voornaam: string;
  naam: string;
  email: string;
  wachtwoordHash: string;
  weergave: Weergave;
  tekstgrootte: Tekstgrootte;
  alarmBedrag: number;
  aangemaaktOp: string;
}

interface Rekening {
  id: number;
  naam: string;
  beginsaldo: number;
  koppelcode: string;
  aangemaaktOp: string;
}

interface Toegang {
  gebruikerId: number;
  rekeningId: number;
  rol: Rol;
  sinds: string;
}

interface Categorie {
  id: number;
  naam: string;
  soort: Soort;
}

interface Vertrouwenspersoon {
  id: number;
  gebruikerId: number;
  naam: string;
  relatie: string;
  telefoon: string;
  magMeekijken: boolean;
}

interface Inkomst {
  id: number;
  rekeningId: number;
  omschrijving: string;
  bedrag: number;
  datum: string;
}

interface VasteKost {
  id: number;
  rekeningId: number;
  naam: string;
  bedrag: number;
  frequentie: Frequentie;
  actief: boolean;
}

interface Uitgave {
  id: number;
  rekeningId: number;
  gebruikerId: number;
  categorieId: number;
  omschrijving: string;
  bedrag: number;
  datum: string;
}

interface Maandsaldo {
  rekeningId: number;
  jaar: number;
  maand: number;
  overschot: number;
}

// Alle gegevens van de app samen: één lijst per tabel.
interface Gegevens {
  gebruikers: Gebruiker[];
  rekeningen: Rekening[];
  toegangen: Toegang[];
  categorieen: Categorie[];
  vertrouwenspersonen: Vertrouwenspersoon[];
  inkomsten: Inkomst[];
  vasteKosten: VasteKost[];
  uitgaven: Uitgave[];
  maandsaldi: Maandsaldo[];
}

// Een fout als waarde (les 9.8): gelukt met een getal, of mislukt met een uitleg.
type GetalResultaat = { ok: true; waarde: number } | { ok: false; fout: string };

// Een controle zonder waarde: in orde, of niet in orde met een uitleg.
type Controle = { ok: true } | { ok: false; fout: string };

// De vier delen van het cirkeldiagram, plus de inkomsten.
interface MaandOverzicht {
  inkomsten: number;
  vast: number;
  noodzaak: number;
  vrijeTijd: number;
  nogTeBesteden: number;
}

// Het totaal van de uitgaven in één categorie (voor "Uitgaven per soort").
interface CategorieTotaal {
  naam: string;
  soort: Soort;
  totaal: number;
}
