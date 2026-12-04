---
paths:
  - "src/composition/**"
  - "src/proxy.ts"
---

# Règle 04 · Assemblage (composition)

Relire d'abord `00-principes.md`.

## Rôle
Brancher les services sur les implémentations de la couche données, et leur fournir le hasard et l'horloge. C'est le seul endroit qui connaît à la fois `src/services` et `src/data` (ADR 002) : les dépendances sont assemblées à un seul endroit (règle 00, principe D). Il gère aussi la session du visiteur : cookies et identité anonyme (ADR 005).

## Autorisé
- Importer `src/services` et `src/data`, et créer le client Supabase.
- Importer `next/headers` et `next/server`, pour la session seulement : cookies, `connection()`, proxy (ADR 005).

## Interdit
- Porter une règle du jeu, une validation ou un affichage : l'assemblage branche, il ne décide pas.
- Utiliser la clé `service_role` (règle 03).
- Donner une identité pour une simple lecture : seule une action qui écrit en donne une (ADR 005).

## Comment vérifier
- Aucune condition métier dans `src/composition` : chaque fonction se contente de construire et de relier des objets.
- `git grep -n service_role -- src/composition` est vide.
- `git grep -nE "from ['\"]next/" -- src/composition` ne liste que `visiteur.ts` et `session.ts`.
- `git grep -n signInAnonymously -- src` ne liste que `src/composition/identite.ts`.
