# VTT

> Lis d'abord `INTENT.md` : il fixe le but du projet et ses contraintes. En cas de doute, il fait référence.

Une table de jeu virtuelle (VTT) : une app web pour jouer à des jeux de rôle en ligne, avec cartes, pions et dés partagés.
Pour un meneur de jeu et ses joueurs, chacun depuis son navigateur.

## Commandes

- Lancer l'app en local : `pnpm dev` (http://localhost:3000)
- Tests : `pnpm test` (Vitest ; échoue si aucun test n'est trouvé)
- Un seul fichier de test : `pnpm test _test_/<chemin>.test.ts`
- Lint : `pnpm lint`
- Build : `pnpm build`
- Tests de bout en bout (vrai navigateur, `next dev` sur le port 3200 branché sur la base locale de `supabase status` quoi que dise `.env.local`, échouent sur toute erreur en console) : `pnpm bout-en-bout`
- Base de test locale (Docker doit tourner, ADR 004) : `pnpm base:demarrer`, `pnpm base:reinitialiser` (remet à zéro et rejoue `supabase/migrations/`), `pnpm base:arreter`. Jamais la base en ligne pour les tests.
- Types seuls : `pnpm types` · doublons seuls : `pnpm duplication`
- CI : GitHub relance `pnpm verifier` et `pnpm build` à chaque push sur `dev` et chaque PR vers `main` (`.github/workflows/verifier.yml`) ; `gh run list --limit 1` donne le dernier résultat.
- Vérification complète, à lancer avant chaque commit : `pnpm verifier` (lint avec tailles, complexité, frontières entre couches, imports circulaires et aucune désactivation ; types ; doublons ≤ 2 % ; tests ; parcours de bout en bout). La base locale doit tourner.

## Outils MCP

- `supabase` et `playwright` sont déclarés dans `.mcp.json` : ils arrivent avec le dépôt.
- `context7` (documentation à jour des librairies, règle 00 §1) s'installe une fois par développeur, hors du dépôt, pour que chacun garde sa propre clé :
  `claude mcp add --scope user --transport http context7 https://mcp.context7.com/mcp`
  Une clé personnelle (gratuite, sur context7.com) relève la limite d'usage ; elle ne va jamais dans un fichier suivi par Git.

## Architecture

- Trois couches : présentation, service, données (ADR 002). Les règles de chaque couche sont dans `.claude/rules/`, avec `00-principes.md` qui s'applique partout. Avant de coder dans une couche, relis sa règle.
- Les décisions d'architecture sont dans `docs/decisions/`. Lis-les avant de proposer un choix d'architecture.
- Tous les tests vivent dans `_test_/` : `_test_/integration/`, `_test_/unitaires/<couche>/` et `_test_/bout-en-bout/` (fichiers `*.parcours.ts`, Playwright).

## Façon de travailler

- On ne code aucun écran sans le design system : `docs/design-system.md`, code dans `src/components/design-system/`.
- Le travail est découpé en lots dans `lots.md`. Un lot se traite avec le skill `lot` (`/lot N`) : tests d'intégration écrits et vus rouges d'abord, puis le code. Ne démarre jamais un lot de toi-même.
- Travail en parallèle : un worktree par lot indépendant, créé par le skill `/worktree` dans `.claude/worktrees/`.
- Vérification de chaque lot par quatre agents en parallèle : `revue`, `conformite`, `securite`, `non-regression`.
- Idées, bugs et constats hors lot : une issue GitHub, via le skill ou l'agent `backlog`.
- Messages de commit au format du skill `git-conventional`.
- Ne commite et ne pousse jamais sans que je le demande. Exception : `/lot N` vaut accord pour commiter et pousser à chaque étape, sur `dev` uniquement.
- `main` ne reçoit que des PR `dev` → `main`, vérifiées, ouvertes avec mon accord et fusionnées par moi.
