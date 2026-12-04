-- Lot 1 · Créer une table et obtenir son lien (lots.md, issue #1) : correction des droits sur
-- public.tables après la vérification du lot. La migration 20261203114539_tables.sql est déjà
-- commitée : on ne la modifie pas, on ajuste ses droits ici (règle 03). Aucune politique RLS
-- n'est ajoutée : le refus par défaut reste la règle.

-- Lecture sans connexion : un visiteur qui ouvre le lien d'une table n'est pas forcément connecté.
-- Sans ce droit, la base lui répond par une erreur (42501), et l'app devait le connecter en anonyme
-- avant de lire, créant une identité jetable à chaque visite et épuisant le quota de connexions
-- anonymes. Avec ce droit, la lecture aboutit, mais aucune politique ne vise le rôle anon : la RLS
-- ne lui montre aucune ligne, et le dépôt répond « table absente » sans erreur.
grant select on table public.tables to anon;

-- Création limitée aux colonnes que le visiteur choisit vraiment : le nom et le code d'invitation.
-- id et meneur_id sont fixés par la base (valeurs par défaut) ; les fournir est désormais refusé
-- par les droits eux-mêmes, en plus de la politique qui vérifie le meneur. Le droit par colonne
-- n'a d'effet qu'une fois le droit sur toute la table retiré (documentation Postgres, GRANT).
-- Le retour de la ligne créée (insert … returning) reste permis par le droit select existant.
revoke insert on table public.tables from authenticated;
grant insert (nom, code_invitation) on table public.tables to authenticated;
