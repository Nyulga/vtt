---
paths:
  - "src/app/**"
  - "src/components/**"
---

# Règle 01 · Couche présentation

Relire d'abord `00-principes.md`.

## Rôle
Afficher la table de jeu et transmettre les actions des joueurs. C'est la seule couche qui connaît React et Next.js.

## Autorisé
- Appeler les services, obtenus par `src/composition`.
- S'abonner au temps réel (dés, pions) à travers un service.

## Interdit
- Importer `src/data` ou `@supabase/*`.
- Écrire une règle du jeu dans un composant (calcul de dés, validation de fiche) : elle vit dans un service.
- Écrire une couleur en dur : les composants et les couleurs viennent du design system.
- Injecter en HTML brut un texte saisi par un joueur (`dangerouslySetInnerHTML`).

## Design system (ADR 003, `docs/design-system.md`)
- Un écran assemble les composants de `src/components/design-system/` ; il ne redessine ni bouton, ni champ, ni titre.
- Une couleur, une police ou un espacement passe par un token (`var(--…)`) ; un besoin nouveau devient un token dans `tokens.css`, jamais une valeur en dur.
- Un nouveau composant s'écrit en TDD, son test dans `_test_/unitaires/presentation/design-system/`.

## Accessibilité minimale
- Chaque saisie a un libellé relié (le composant `Champ` le fait).
- Le focus clavier reste visible : aucun `outline: none` sans remplacement.
- Contraste AA entre le texte et son fond, de jour comme de nuit.
- Les animations sont coupées quand l'utilisateur le demande (`base.css`).
- Un écran a un seul `h1` (`TitrePage`).

## Comment vérifier
- `git grep -nE "from ['\"](@/data|.*/data/|@supabase)" -- src/app src/components` est vide.
- `git grep -nE "#[0-9a-fA-F]{3,8}\b" -- "src/app/*.tsx" "src/components/*.tsx"` est vide.
- `git grep -nE "#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|[0-9.]+(rem|px)\b" -- "src/**/*.module.css"` est vide : couleurs et tailles passent par les tokens.
- `git grep -n "outline: none" -- src` est vide.
- `git grep -n dangerouslySetInnerHTML -- src` est vide.
- `pnpm lint` passe : il inclut les contrôles d'accessibilité de jsx-a11y.
