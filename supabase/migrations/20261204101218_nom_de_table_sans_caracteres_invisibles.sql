-- Issue #18 · Le nom d'une table ne contient aucun caractère invisible ni de sens d'écriture.
-- La migration 20261203114539_tables.sql est déjà fusionnée : on ne la modifie pas, on ajoute
-- une contrainte ici (règle 03). Aucune table créée, donc aucune politique RLS à ajouter.
--
-- Pourquoi : ces caractères permettraient d'afficher un nom qui en imite un autre (usurpation).
-- Le service les refuse déjà ; la base les refuse aussi, car un client peut appeler l'API
-- Supabase sans passer par lui.
--
-- LA LISTE DOIT RESTER EN ACCORD avec PLAGES_CARACTERES_INVISIBLES (src/services/tables/nom-de-table.ts) :
-- toute plage ajoutée ou retirée d'un côté l'est de l'autre, dans une nouvelle migration.
-- Un test d'intégration (_test_/integration/nom-de-table-base.test.ts) parcourt la liste du service
-- et casse si les deux divergent.
--
-- Plages refusées, bornes comprises (expression régulière Postgres, échappements \uXXXX) :
--   U+0001-U+001F  contrôles C0 (U+0000 est omis : Postgres ne peut pas le stocker dans un text)
--   U+007F-U+009F  DEL et contrôles C1
--   U+00AD         tiret conditionnel
--   U+061C         marque de lettre arabe
--   U+180E         séparateur de voyelle mongol
--   U+200B         espace de largeur nulle
--   U+200E-U+200F  marques de sens d'écriture
--   U+202A-U+202E  formatage bidirectionnel
--   U+2060-U+2064  joint de mot et opérateurs invisibles
--   U+2066-U+2069  isolats bidirectionnels
--   U+FEFF         marque d'ordre des octets
-- U+200C et U+200D sont volontairement permis : ce sont les liants des emoji composés et de
-- certaines écritures.
alter table public.tables
  add constraint tables_nom_sans_caracteres_invisibles
  check (nom !~ '[\u0001-\u001f\u007f-\u009f\u00ad\u061c\u180e\u200b\u200e\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]');
