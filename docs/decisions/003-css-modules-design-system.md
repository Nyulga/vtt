# ADR 003 — CSS Modules et variables CSS pour le design system

- Status: accepted
- Date: 2026-12-03
- Scope: design

## Context
On ne code aucun écran sans design system. La direction est fixée par la maquette
`docs/design/maquette-grimoire.html`, écrite en CSS simple avec des variables
(couleurs, polices, textures), en mode jour et nuit.

## Decision
- CSS Modules (intégré à Next.js) pour les composants, un fichier `.module.css` par composant.
- Variables CSS pour les tokens, dans `src/components/design-system/tokens.css`, seul fichier
  qui contient des couleurs. Le mode nuit redéfinit les mêmes variables.
- Polices chargées par `next/font`, servies avec l'app.

## Considered options
- Tailwind CSS — rejected because une dépendance de plus, et toute la maquette serait à
  traduire dans sa syntaxe ; les tokens seraient dupliqués entre CSS et configuration.
- CSS-in-JS (styled-components…) — rejected because une dépendance de plus, et un surcoût
  avec les composants serveur de Next.js.

## Consequences
- En bien : aucune dépendance ; la maquette se reprend telle quelle ; une couleur en dur
  se repère par un simple `git grep`.
- En mal : pas de classes utilitaires toutes prêtes ; chaque composant écrit son fichier
  de style.
