-- 02_testgegevens.sql
-- Fictieve testgegevens. Eerst de ouders, dan de kinderen.
-- De hashes zijn verzonnen: er staat nergens een echt wachtwoord.

INSERT INTO gebruiker (voornaam, naam, email, wachtwoord_hash, weergave, tekstgrootte, alarm_bedrag) VALUES
  ('Maria', 'Declercq', 'maria.declercq@voorbeeld.be', 'fictieve-hash-001', 'eenvoudig', 'extra groot', 200),
  ('Roger', 'Vanhoutte', 'roger.vanhoutte@voorbeeld.be', 'fictieve-hash-002', 'eenvoudig', 'groot', 300),
  ('Godelieve', 'Maes', 'godelieve.maes@voorbeeld.be', 'fictieve-hash-003', 'eenvoudig', 'groot', 250),
  ('Andre', 'Lambrecht', 'andre.lambrecht@voorbeeld.be', 'fictieve-hash-004', 'standaard', 'normaal', 250);

INSERT INTO rekening (naam, beginsaldo, koppelcode) VALUES
  ('Zichtrekening Maria', 420.00, 'ROOS-4821'),
  ('Gezamenlijke rekening Roger en Godelieve', 1250.00, 'TULP-7305'),
  ('Zichtrekening Andre', 0.00, 'EIK-1946');

INSERT INTO categorie (naam, soort) VALUES
  ('Boodschappen', 'noodzaak'),
  ('Apotheek en dokter', 'noodzaak'),
  ('Vervoer', 'noodzaak'),
  ('Kleding', 'noodzaak'),
  ('Uit eten', 'vrije tijd'),
  ('Hobby', 'vrije tijd'),
  ('Cadeaus', 'vrije tijd'),
  ('Uitstappen', 'vrije tijd'),
  ('Tuin', 'vrije tijd'),
  ('Sport', 'vrije tijd');

INSERT INTO vertrouwenspersoon (gebruiker_id, naam, relatie, telefoon, mag_meekijken) VALUES
  (1, 'Katrien Declercq', 'dochter', '0470 12 34 56', true),
  (1, 'Luc Desmet', 'buur', '0471 22 33 44', false),
  (2, 'Pieter Vanhoutte', 'zoon', '0472 98 76 54', true),
  (3, 'Pieter Vanhoutte', 'zoon', '0472 98 76 54', false);

-- Roger en Godelieve zijn getrouwd en delen rekening 2.
INSERT INTO toegang (gebruiker_id, rekening_id, rol, sinds) VALUES
  (1, 1, 'eigenaar', '2026-09-01'),
  (2, 2, 'eigenaar', '2026-09-01'),
  (3, 2, 'partner', '2026-09-03'),
  (4, 3, 'eigenaar', '2026-11-20');

INSERT INTO inkomst (rekening_id, omschrijving, bedrag, datum) VALUES
  (1, 'Pensioen Maria', 1650.00, '2026-10-23'),
  (1, 'Pensioen Maria', 1650.00, '2026-11-24'),
  (2, 'Pensioen Roger', 1890.00, '2026-10-23'),
  (2, 'Pensioen Godelieve', 1480.00, '2026-10-23'),
  (2, 'Pensioen Roger', 1890.00, '2026-11-24'),
  (2, 'Pensioen Godelieve', 1480.00, '2026-11-24'),
  (2, 'Huur garage', 75.00, '2026-11-02');

INSERT INTO vaste_kost (rekening_id, naam, bedrag, frequentie, actief) VALUES
  (1, 'Huur', 620.00, 'maandelijks', true),
  (1, 'Elektriciteit en gas', 135.00, 'maandelijks', true),
  (1, 'Water', 28.00, 'maandelijks', true),
  (1, 'Telefoon en internet', 49.00, 'maandelijks', true),
  (1, 'Ziekenfonds', 96.00, 'jaarlijks', true),
  (1, 'Brandverzekering', 228.00, 'jaarlijks', true),
  (1, 'Krant', 32.00, 'maandelijks', false),
  (2, 'Elektriciteit en gas', 160.00, 'maandelijks', true),
  (2, 'Water', 41.00, 'maandelijks', true),
  (2, 'Telefoon en internet', 62.00, 'maandelijks', true),
  (2, 'Autoverzekering', 540.00, 'jaarlijks', true),
  (2, 'Verkeersbelasting', 312.00, 'jaarlijks', true),
  (2, 'Onroerende voorheffing', 780.00, 'jaarlijks', true);

INSERT INTO uitgave (rekening_id, gebruiker_id, categorie_id, omschrijving, bedrag, datum) VALUES
  (1, 1, 1, 'Supermarkt', 64.35, '2026-11-03'),
  (1, 1, 1, 'Bakker', 8.20, '2026-11-05'),
  (1, 1, 2, 'Apotheek', 23.90, '2026-11-06'),
  (1, 1, 1, 'Supermarkt', 71.10, '2026-11-10'),
  (1, 1, 5, 'Koffie met vriendinnen', 12.50, '2026-11-12'),
  (1, 1, 6, 'Breiwol', 27.00, '2026-11-14'),
  (1, 1, 3, 'Buskaart', 17.00, '2026-11-16'),
  (1, 1, 1, 'Markt', 31.75, '2026-11-18'),
  (1, 1, 7, 'Verjaardag kleinzoon', 40.00, '2026-11-20'),
  (1, 1, 2, 'Huisarts', 30.00, '2026-11-25'),
  (1, 1, 7, 'Cadeaubon via telefoon', 450.00, '2026-11-27'),
  (1, 1, 1, 'Supermarkt', 58.40, '2026-10-06'),
  (1, 1, 5, 'Restaurant', 46.00, '2026-10-18'),
  (2, 2, 1, 'Supermarkt', 92.60, '2026-11-04'),
  (2, 3, 1, 'Supermarkt', 48.15, '2026-11-05'),
  (2, 2, 3, 'Tanken', 68.00, '2026-11-07'),
  (2, 2, 9, 'Tuincentrum', 54.90, '2026-11-08'),
  (2, 3, 2, 'Apotheek', 41.30, '2026-11-09'),
  (2, 3, 6, 'Kruiswoordboekjes', 9.80, '2026-11-13'),
  (2, 2, 5, 'Restaurant', 78.00, '2026-11-15'),
  (2, 2, 1, 'Slager', 36.40, '2026-11-19'),
  (2, 3, 1, 'Supermarkt', 52.70, '2026-11-21'),
  (2, 2, 8, 'Daguitstap met de seniorenclub', 45.00, '2026-11-22'),
  (2, 2, 4, 'Winterjas', 129.00, '2026-11-26'),
  (2, 3, 1, 'Supermarkt', 88.20, '2026-10-08'),
  (2, 2, 3, 'Tanken', 71.50, '2026-10-14'),
  (2, 3, 7, 'Cadeau kleindochter', 35.00, '2026-10-20');

-- Oktober is al afgesloten: het overschot staat op de zichtrekening.
INSERT INTO maandsaldo (rekening_id, jaar, maand, overschot) VALUES
  (1, 2026, 10, 686.60),
  (2, 2026, 10, 2776.30);
