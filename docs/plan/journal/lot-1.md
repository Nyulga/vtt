# Journal · Lot 1 · Créer une table et obtenir son lien

Tenu par le coordinateur du skill `lot`, dans `docs/plan/journal/lot-1.md`. Une section par étape validée.

- Issue : #1
- Commit de départ : `35e04a2`

## Tests d'intégration

- **Fichier** : `_test_/integration/lot-1.test.ts`
- **Tests** : un par critère d'acceptation, plus un test de refus par politique RLS
- **Sortie rouge** (extrait, `pnpm exec vitest run --project integration`) :
  ```text
  × crée la table, et le visiteur en est le meneur
  × donne au meneur qui ouvre sa table un lien vers /rejoindre/<code>
  × donne un lien différent à chaque table
  × refuse un nom vide / fait d'espaces / de 61 caractères, sans créer de table
  × accepte un nom de 60 caractères tout juste, sans les espaces autour
  × refuse à un autre visiteur de lire la table du meneur
  × refuse à un autre visiteur de modifier ou supprimer la table du meneur
  × refuse de créer une table au nom d'un autre meneur
  × refuse toute création à un visiteur qui n'est pas connecté
  × refuse dans la base elle-même un nom de plus de 60 caractères
  TypeError: creerServicesTables is not a function          (5 tests : fonction absente)
  AssertionError: expected { code: 'PGRST205', … } to be null (table `tables` absente)
  AssertionError: expected 'PGRST205' to be '42501'
  AssertionError: expected 'PGRST205' to be '23514'
  Tests  12 failed (12)
  ```
- **Préparation** : connexion anonyme activée dans `supabase/config.jsonc` (décision du plan), `@supabase/supabase-js` ajouté, projet Vitest `integration` qui remet la base locale à zéro avant la série (`_test_/integration/preparer-base.ts`).
- **Commit de référence** : `24687ce`

## Étape 1 · Service des tables

- **Agent** : `dev-service` (Sonnet, effort élevé)
- **Fichiers** : `src/services/tables/` (`contrat-tables.ts`, `hasard.ts`, `nom-de-table.ts`, `code-invitation.ts`, `lien-invitation.ts`, `service-tables.ts`) ; tests dans `_test_/unitaires/services/tables/` avec un dépôt en mémoire et un hasard prévisible.
- **Tests ajoutés** (24) : validation du nom (critère 3 : vide, espaces, 60, 61, espaces autour retirés, dépôt non appelé), code d'invitation de 10 lettres et chiffres tiré du hasard injecté et lien `<origine>/rejoindre/<code>` (critère 2), création avec le meneur et ouverture d'une table absente (critère 1).
- **Sortie rouge** (extrait, signatures seules avant le code) :
  ```text
  Tests  21 failed | 3 passed (24)
  AssertionError: expected { ok: true, nom: '' } to deeply equal { ok: false, …(1) }
  AssertionError: expected '' to match /^[A-Za-z0-9]{10}$/
  AssertionError: expected { id: '', nom: '', meneurId: '', …(1) } to be null
  ```
- **Sortie verte** :
  ```text
  Test Files  4 passed (4)
       Tests  24 passed (24)
  ```
- **Contrôle du coordinateur** : lint et doublons verts ; aucun `Math.random(`, `Date.now(`, `new Date(` dans `src/services` ; cassage exprès de la limite de 60 → 3 tests rouges. `pnpm types` garde une erreur attendue (`@/composition/tables` sans `creerServicesTables`, étape 3) et les tests d'intégration restent rouges jusqu'aux étapes 2 et 3.
- **Commit** : voir ci-dessous (`feat(lot-1): service des tables`).

## Étape 2 · Données des tables

- **Agent** : `dev-donnees` (Opus, effort élevé : un cran au-dessus, l'étape porte les autorisations)
- **Fichiers** : migration `supabase/migrations/20261203114539_tables.sql` (table `public.tables`, RLS refusée par défaut, `select` et `insert` pour le seul meneur, rien pour `anon`) ; `src/data/tables/depot-tables-supabase.ts` (`creerDepotTablesSupabase(client): DepotTables`) ; tests dans `_test_/unitaires/donnees/`. Projet Vitest `base-locale` qui regroupe tous les tests sur la base (une seule remise à zéro).
- **Tests ajoutés** (11) : traduction des champs, erreur de la base remontée (code en double), `trouverParId` sur id absent, d'un autre meneur, non-uuid, lecture refusée ; la base refuse un nom fait d'espaces ou entouré d'espaces (`23514`).
- **Sortie rouge** (extraits) :
  ```text
  TypeError: creerDepotTablesSupabase is not a function      Tests  9 failed (9)
  × refuse un nom fait d'espaces / avec des espaces autour
  AssertionError: expected undefined to be '23514'           Tests  2 failed | 9 passed (11)
  ```
- **Sortie verte** (`vitest --project base-locale`) :
  ```text
  ✓ 11 tests de données   ✓ 5 tests RLS de lot-1.test.ts
  × 7 tests de critères : TypeError: creerServicesTables is not a function (assemblage, étape 3)
  Tests  7 failed | 16 passed (23)
  ```
- **Contrôle du coordinateur** : aucun `skip` ni `only` dans `_test_/` (l'agent avait laissé un bloc `describe.skip` par erreur, retiré) ; règle 03 : 1 `create table`, 1 `enable row level security`, 2 `create policy` dans la même migration, `@supabase` seulement dans `src/data`, aucun `service_role` ; lint et doublons verts ; 36 tests node et présentation verts.
- **Correction pendant l'étape** : la contrainte du nom vérifiait la longueur brute, un nom fait d'espaces passait la base ; elle exige maintenant un nom nettoyé (`nom = btrim(nom)`), test vu rouge puis vert.
- **Commit** : voir ci-dessous (`feat(lot-1): données des tables`).

## Étape 3 · Assemblage

- **Auteur** : le coordinateur (règle 04, quelques lignes de branchement)
- **Fichiers** : `src/composition/tables.ts` (`creerServicesTables(client)` : service + dépôt Supabase + hasard cryptographique) ; `src/composition/visiteur.ts` (client Supabase du visiteur tiré de ses cookies, connexion anonyme à la première action, `servicesTablesDuVisiteur()` pour l'écran) ; `src/composition/session.ts` et `src/proxy.ts` (rafraîchissement de la session à chaque requête, doc Supabase et Next.js 16 consultées) ; `src/composition/configuration-supabase.ts` ; `.env.example` sans valeurs. Dépendance ajoutée : `@supabase/ssr` 0.12.7 (MIT, aucune vulnérabilité).
- **Sortie verte** (les 12 tests d'intégration figés passent) :
  ```text
  vitest --project base-locale     Tests  23 passed (23)
  pnpm verifier                    Test Files  10 passed (10)   Tests  59 passed (59)
  git diff 24687ce -- _test_/integration/   (vide : tests figés inchangés)
  ```
- **Commit** : voir ci-dessous (`feat(lot-1): assemblage des tables`).

## Étape 4 · Présentation

- **Agent** : `dev-presentation` (Sonnet, effort moyen)
- **Fichiers** : accueil `src/app/page.tsx` et action serveur `src/app/actions-tables.ts` ; page `src/app/tables/[id]/page.tsx` (contenu sous `<Suspense>`, exigé par `cacheComponents`) ; `src/components/tables/FormulaireCreationTable.tsx`, `TableIntrouvable.tsx` ; nouveau composant du design system `LienInvitation` (lien en lecture seule, « Copier le lien », confirmation « Lien copié. » en `role="status"`), ajouté à `docs/design-system.md`.
- **Tests ajoutés** (10) : `LienInvitation` (lien et libellé, copie dans le presse-papiers et annonce, annonce vide au départ, copie refusée), formulaire (champ et bouton, aucune erreur au départ, erreur affichée et saisie gardée), table introuvable (message, un seul `h1`, retour à l'accueil).
- **Sortie rouge** (extrait) :
  ```text
  Tests  10 failed | 12 passed (22)
  TestingLibraryElementError: Unable to find a label with the text of: Lien d'invitation
  TestingLibraryElementError: Unable to find an accessible element with the role "status"
  ```
- **Sortie verte** : `pnpm verifier` → `Test Files 13 passed (13)`, `Tests 69 passed (69)` ; `pnpm build` → `/tables/[id]` en rendu partiel.
- **Commit** : `feat(lot-1): écrans de création et de la table`.

## Test de fumée (navigateur, Playwright)

- Nom fait d'espaces → « Donne un nom à ta table. » sous le champ, aucune table créée (capture `lot1-1-erreur.png`).
- « La crypte » → redirection vers `/tables/<id>`, titre « La crypte », lien `http://localhost:3100/rejoindre/hFkhB9TVd7`, clic sur « Copier le lien » → annonce « Lien copié. » et presse-papiers égal au lien (capture `lot1-2-table.png`). Aller-retour écriture puis lecture : fait.
- Cookies effacés (autre visiteur) → « Table introuvable » (capture `lot1-3-autre-visiteur.png`).
- **Bug trouvé** : la console signalait `Route "/tables/[id]": Next.js encountered the unstable value Date.now() while prerendering`, levé par le client Supabase (`__loadSession`). Corrigé dans l'assemblage par `await connection()` avant la création du client (doc Next.js 16). Reproduction : ce test de fumée, rouge avant (1 erreur en console), vert après (console sans erreur, parcours refait). Pas de test automatique possible sans test de bout en bout : voir les issues.
- Constats notés pour la vérification : lien « Retour à l'accueil » sans style du design system (violet du navigateur) ; un inconnu qui ouvre `/tables/<id>` reçoit une identité anonyme à chaque visite.

## Corrections après la vérification (accord de l'utilisateur)

Constats importants de `revue`, `conformite`, `securite` et `non-regression` ; mineurs envoyés en issues (#11 à #19).

- **A · Identité jetable à chaque visite** : nouvelle migration `20261203124648_…` (`dev-donnees`, Opus) : lecture accordée à `anon` (la RLS ne lui montre aucune ligne) et création limitée aux colonnes `nom` et `code_invitation`. Assemblage : `servicesTablesEnLecture()` (page de la table, sans identité) et `servicesTablesEnEcriture()` (action de création). Rouge : `Lecture de la table impossible : permission denied for table tables (code 42501)` et deux insertions qui passaient (`expected undefined to be '42501'`) ; vert : 26 tests données et intégration.
- **B · Cookies de session lisibles** : `OPTIONS_COOKIES_SESSION` (`httpOnly`, `secure`, `sameSite: lax`) partagé par le client du visiteur et le proxy. Rouge (parcours de bout en bout) : `"httpOnly": false`, `"secure": false` sur `sb-127-auth-token` ; vert après correction.
- **C · Session remplacée en silence** : `connecterEnAnonymeSiBesoin` (déplacée dans `src/composition/identite.ts`) fait remonter une session illisible au lieu de créer une identité. Rouge : `AssertionError: promise resolved "undefined" instead of rejecting` ; vert.
- **D · Test de reproduction de 007c433** : parcours de bout en bout Playwright (`_test_/bout-en-bout/`, dans `pnpm verifier` et la CI) qui échouent sur toute erreur en console. Sans `await connection()`, le premier parcours échoue sur l'erreur `Date.now()` ; avec, il passe. CI verte (run 47108710228).
- **F · Lien sans style** : composant `LienTexte` du design system (`dev-presentation`, Sonnet). Son premier rouge était une erreur d'import (composant absent) ; cassage exprès par le coordinateur : sans la classe de style, `AssertionError: expected '' to contain 'lien'`.
- **G · Cause cachée quand la base ne se remet pas à zéro** : `preparer-base.ts` donne la sortie d'erreur de la CLI (accord de l'utilisateur) ; collision reproduite par deux lancements simultanés.
- **Test remplacé** (accord donné avec A) : « lève une erreur claire quand la base refuse la lecture elle-même » décrivait l'ancien comportement ; il devient « renvoie null, sans erreur, à un visiteur non connecté ».
- **Sortie verte** : `pnpm verifier` → `Test Files 15 passed (15)`, `Tests 78 passed (78)`, `4 passed` (bout en bout).

## Deuxième passage et suivants (revue)

Après les corrections, `conformite`, `securite` et `non-regression` n'ont plus de constat important. `revue` en a rendu un par passage, chacun corrigé avec son rouge et son vert :

- **Test de A sans preuve** : le test d'intégration passait par le service, sans la page ; son assertion `identiteDe(inconnu)` ne pouvait pas échouer. Nouveau parcours « ne crée aucune identité quand un visiteur sans session ouvre une table », qui compte les identités de la base locale (API d'administration, clé locale lue dans `supabase status`, jamais écrite ; accord de l'utilisateur). Rouge en remettant `servicesTablesEnEcriture` dans la page : `Expected: 37` / `Received: 38` ; vert une fois la page remise. Assertion vide retirée (accord). Commit `589e706`.
- **Faux vert si `.env.local` vise la base en ligne** : `playwright.config.ts` impose à l'app des parcours l'adresse et la clé publique de `supabase status` ; lecture du statut partagée (`_test_/integration/statut-base-locale.ts`) ; compteur qui refuse 0. Rouge avec `NEXT_PUBLIC_SUPABASE_URL` factice : 5 parcours ✘ (`Connexion anonyme impossible : fetch failed`) ; vert avec la même adresse : 5 ✓. Commit `8e133be`.
- **Mineurs du dernier passage** : statut incomplet refusé (vu déclenché : « `supabase status` ne donne pas : CHAMP_RENOMME. ») et commentaire périmé de la CI. Commit `f049a26`.
- **Sortie verte** : `pnpm verifier` → `Test Files 15 passed (15)`, `Tests 78 passed (78)`, `5 passed` (bout en bout). Tests figés : `git diff 24687ce -- _test_/integration/lot-1.test.ts` vide.

## Vérification

| Vérificateur | Verdict | Constats corrigés | Issues créées |
|---|---|---|---|
| revue | conforme (4ᵉ passage) | constats du 1er passage (voir « Corrections ») ; test de A sans preuve ; faux vert des parcours ; statut incomplet et commentaire de la CI | #21, #22, #23 |
| conformite | conforme (2ᵉ passage) | constats du 1er passage (voir « Corrections ») | parmi #11 à #19 |
| securite | aucun risque bloquant (2ᵉ passage) | constats du 1er passage (voir « Corrections ») | parmi #11 à #19, #20 ; #16 complétée |
| non-regression | aucune régression (2ᵉ passage) | constats du 1er passage (voir « Corrections ») | parmi #11 à #19 |

CI verte sur chaque correction (runs 47307445661, 47309971545 ; dernier push : voir le bilan).
