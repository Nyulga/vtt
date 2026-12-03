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
- **Commit de référence** : `<sha>`

## Étape 1 · <nom de l'étape>

- **Agent** : `<agent>` (<modèle>, effort <effort>)
- **Tests ajoutés** : chacun avec le critère qu'il prouve
- **Sortie rouge** (extrait) :
  ```text
  …
  ```
- **Sortie verte** (extrait) :
  ```text
  …
  ```
- **Commit** : `<sha>`

## Vérification

| Vérificateur | Verdict | Constats corrigés | Issues créées |
|---|---|---|---|
| revue | | | |
| conformite | | | |
| securite | | | |
| non-regression | | | |
