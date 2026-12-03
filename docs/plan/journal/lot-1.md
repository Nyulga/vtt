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

## Vérification

| Vérificateur | Verdict | Constats corrigés | Issues créées |
|---|---|---|---|
| revue | | | |
| conformite | | | |
| securite | | | |
| non-regression | | | |
