-- 03_queries.sql
-- De query's die de app nodig heeft.

-- 1. Aanmelden: het account bij een e-mailadres zoeken.
-- De app vergelijkt daarna de hash, nooit het wachtwoord zelf.
SELECT id, voornaam, wachtwoord_hash, weergave, tekstgrootte
FROM gebruiker
WHERE email = 'maria.declercq@voorbeeld.be';

-- 2. Welke rekeningen ziet Godelieve na het aanmelden?
SELECT r.id, r.naam, t.rol
FROM toegang t
INNER JOIN rekening r ON r.id = t.rekening_id
WHERE t.gebruiker_id = 3
ORDER BY r.naam;

-- 3. Wie heeft toegang tot de gezamenlijke rekening?
SELECT g.voornaam, g.naam, t.rol, t.sinds
FROM toegang t
INNER JOIN gebruiker g ON g.id = t.gebruiker_id
WHERE t.rekening_id = 2
ORDER BY t.sinds;

-- 4. Raadplegen: de uitgaven van rekening 2 in november, met wie ze invoerde.
SELECT u.datum, u.omschrijving, c.naam AS categorie, c.soort, u.bedrag, g.voornaam AS door
FROM uitgave u
INNER JOIN categorie c ON c.id = u.categorie_id
INNER JOIN gebruiker g ON g.id = u.gebruiker_id
WHERE u.rekening_id = 2
  AND u.datum BETWEEN '2026-11-01' AND '2026-11-30'
ORDER BY u.datum;

-- 5. Zoeken: uitgaven met 'super' in de omschrijving.
SELECT datum, omschrijving, bedrag
FROM uitgave
WHERE rekening_id = 1 AND omschrijving ILIKE '%super%'
ORDER BY datum;

-- 6. Dashboard: totaal en aantal per categorie in november.
SELECT c.naam AS categorie, count(u.id) AS aantal, sum(u.bedrag) AS totaal
FROM uitgave u
INNER JOIN categorie c ON c.id = u.categorie_id
WHERE u.rekening_id = 1
  AND u.datum BETWEEN '2026-11-01' AND '2026-11-30'
GROUP BY c.naam
ORDER BY totaal DESC;

-- 7. Businessregel 1: een jaarlijkse kost telt elke maand voor een twaalfde.
SELECT naam, frequentie, bedrag,
  CASE WHEN frequentie = 'jaarlijks' THEN round(bedrag / 12, 2) ELSE bedrag END AS per_maand
FROM vaste_kost
WHERE rekening_id = 2 AND actief = true
ORDER BY per_maand DESC;

-- 8. Het cirkeldiagram per rekening: vast, noodzaak, vrije tijd, nog te besteden.
-- Elke som staat in een eigen WITH, anders tel je dubbel (les 7.13).
WITH ink AS (
  SELECT rekening_id, sum(bedrag) AS totaal
  FROM inkomst
  WHERE datum BETWEEN '2026-11-01' AND '2026-11-30'
  GROUP BY rekening_id
),
vast AS (
  SELECT rekening_id,
    sum(CASE WHEN frequentie = 'jaarlijks' THEN bedrag / 12 ELSE bedrag END) AS totaal
  FROM vaste_kost
  WHERE actief = true
  GROUP BY rekening_id
),
uit AS (
  SELECT u.rekening_id,
    sum(CASE WHEN c.soort = 'noodzaak' THEN u.bedrag ELSE 0 END) AS noodzaak,
    sum(CASE WHEN c.soort = 'vrije tijd' THEN u.bedrag ELSE 0 END) AS vrije_tijd
  FROM uitgave u
  INNER JOIN categorie c ON c.id = u.categorie_id
  WHERE u.datum BETWEEN '2026-11-01' AND '2026-11-30'
  GROUP BY u.rekening_id
)
SELECT r.naam,
  coalesce(ink.totaal, 0) AS inkomsten,
  round(coalesce(vast.totaal, 0), 2) AS vast,
  coalesce(uit.noodzaak, 0) AS noodzaak,
  coalesce(uit.vrije_tijd, 0) AS vrije_tijd,
  round(coalesce(ink.totaal, 0) - coalesce(vast.totaal, 0)
    - coalesce(uit.noodzaak, 0) - coalesce(uit.vrije_tijd, 0), 2) AS nog_te_besteden
FROM rekening r
LEFT JOIN ink ON ink.rekening_id = r.id
LEFT JOIN vast ON vast.rekening_id = r.id
LEFT JOIN uit ON uit.rekening_id = r.id
ORDER BY r.id;

-- 9. De zichtrekening: beginsaldo plus het overschot van elke afgesloten maand.
SELECT r.naam, r.beginsaldo,
  coalesce(sum(m.overschot), 0) AS overgebleven,
  r.beginsaldo + coalesce(sum(m.overschot), 0) AS saldo
FROM rekening r
LEFT JOIN maandsaldo m ON m.rekening_id = r.id
GROUP BY r.id
ORDER BY r.id;

-- 10. Businessregel 2: de "klopt dit?"-controle.
-- Een uitgave boven het alarmbedrag van wie ze invoerde, met wie hij kan bellen.
SELECT g.voornaam, u.datum, u.omschrijving, u.bedrag, g.alarm_bedrag,
  v.naam AS bel_eerst, v.telefoon
FROM uitgave u
INNER JOIN gebruiker g ON g.id = u.gebruiker_id
LEFT JOIN vertrouwenspersoon v ON v.gebruiker_id = g.id
WHERE u.bedrag > g.alarm_bedrag
ORDER BY u.bedrag DESC;

-- 11. Gebruikers zonder vertrouwenspersoon: de app vraagt hen er een toe te voegen.
SELECT g.voornaam, g.naam
FROM gebruiker g
WHERE NOT EXISTS (
  SELECT 1 FROM vertrouwenspersoon v WHERE v.gebruiker_id = g.id
);

-- 12. Categorieën die nog nooit gebruikt zijn.
SELECT c.naam
FROM categorie c
LEFT JOIN uitgave u ON u.categorie_id = c.id
WHERE u.id IS NULL
ORDER BY c.naam;

-- De volgende blokken wijzigen gegevens. Ze staan in een transactie met
-- ROLLBACK, zodat de testgegevens na het tonen ongewijzigd blijven.

-- 13. Een account maken, met een eigen zichtrekening.
BEGIN;
INSERT INTO gebruiker (voornaam, naam, email, wachtwoord_hash)
VALUES ('Jeanne', 'Callens', 'jeanne.callens@voorbeeld.be', 'fictieve-hash-005')
RETURNING id, voornaam, weergave, tekstgrootte, alarm_bedrag;
INSERT INTO rekening (naam, koppelcode)
VALUES ('Zichtrekening Jeanne', 'BERK-5527')
RETURNING id, naam, beginsaldo;
INSERT INTO toegang (gebruiker_id, rekening_id, rol, sinds)
SELECT g.id, r.id, 'eigenaar', '2026-11-30'
FROM gebruiker g
CROSS JOIN rekening r
WHERE g.email = 'jeanne.callens@voorbeeld.be' AND r.koppelcode = 'BERK-5527'
RETURNING gebruiker_id, rekening_id, rol;
ROLLBACK;

-- 14. Verbinden: Andre tikt de koppelcode van Maria en wordt partner op haar rekening.
BEGIN;
INSERT INTO toegang (gebruiker_id, rekening_id, rol, sinds)
SELECT 4, r.id, 'partner', '2026-11-30'
FROM rekening r
WHERE r.koppelcode = 'ROOS-4821'
RETURNING gebruiker_id, rekening_id, rol;
ROLLBACK;

-- 15. November afsluiten: het overgebleven geld gaat naar de zichtrekening.
-- INSERT ... SELECT (les 5.2) maakt één rij per rekening. Elke som is een
-- subquery in de SELECT (les 7.10), zodat geen enkele som dubbel telt (les 7.13).
BEGIN;
INSERT INTO maandsaldo (rekening_id, jaar, maand, overschot)
SELECT r.id, 2026, 11,
  round(
    coalesce((SELECT sum(i.bedrag) FROM inkomst i
              WHERE i.rekening_id = r.id
                AND i.datum BETWEEN '2026-11-01' AND '2026-11-30'), 0)
    - coalesce((SELECT sum(CASE WHEN v.frequentie = 'jaarlijks' THEN v.bedrag / 12 ELSE v.bedrag END)
                FROM vaste_kost v
                WHERE v.rekening_id = r.id AND v.actief = true), 0)
    - coalesce((SELECT sum(u.bedrag) FROM uitgave u
                WHERE u.rekening_id = r.id
                  AND u.datum BETWEEN '2026-11-01' AND '2026-11-30'), 0)
  , 2)
FROM rekening r
RETURNING rekening_id, jaar, maand, overschot;
ROLLBACK;

-- 16. Een uitgave toevoegen, wijzigen en verwijderen.
BEGIN;
INSERT INTO uitgave (rekening_id, gebruiker_id, categorie_id, omschrijving, bedrag, datum)
VALUES (1, 1, 1, 'Bakker', 6.40, '2026-11-28')
RETURNING id, omschrijving, bedrag;
UPDATE uitgave SET bedrag = 7.40
WHERE rekening_id = 1 AND omschrijving = 'Bakker' AND datum = '2026-11-28';
DELETE FROM uitgave
WHERE rekening_id = 1 AND omschrijving = 'Bakker' AND datum = '2026-11-28';
ROLLBACK;

-- 17. De integriteitsregels testen. Elke regel hieronder moet een fout geven.
-- Haal de twee streepjes weg, voer één regel uit en lees de foutmelding.
-- INSERT INTO uitgave (rekening_id, gebruiker_id, categorie_id, omschrijving, bedrag, datum) VALUES (1, 1, 1, 'Test', -5, '2026-11-28');
-- INSERT INTO uitgave (rekening_id, gebruiker_id, categorie_id, omschrijving, bedrag, datum) VALUES (1, 1, 99, 'Test', 5, '2026-11-28');
-- INSERT INTO gebruiker (voornaam, naam, email, wachtwoord_hash) VALUES ('Maria', 'Dubbel', 'maria.declercq@voorbeeld.be', 'fictieve-hash-006');
-- INSERT INTO toegang (gebruiker_id, rekening_id, rol, sinds) VALUES (3, 2, 'partner', '2026-11-30');
-- INSERT INTO maandsaldo (rekening_id, jaar, maand, overschot) VALUES (1, 2026, 10, 50);
-- INSERT INTO maandsaldo (rekening_id, jaar, maand, overschot) VALUES (1, 2026, 13, 50);
-- DELETE FROM gebruiker WHERE id = 1;
