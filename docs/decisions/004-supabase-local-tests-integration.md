# ADR 004 — Supabase local (Docker) pour les tests d'intégration

- Status: accepted
- Date: 2026-12-03
- Scope: données, tests

## Context
La règle 00 §6 exige, pour chaque lot, des tests d'intégration qui traversent le service
et la vraie couche données. La règle 03 interdit d'utiliser la base réelle pour les tests.
Il faut donc une base de test isolée, que la CI puisse lancer elle aussi.

## Decision
- Les tests d'intégration tournent contre une copie de Supabase lancée en local dans Docker,
  par la CLI Supabase installée comme dépendance de développement (`pnpm add -D supabase`).
  Sa version est fixée par le fichier de verrouillage, la même pour tous et pour la CI.
- Le dossier `supabase/` (configuration et `migrations/`) est la seule source de la structure
  de la base : chaque changement est une migration, rejouée à l'identique en local, en CI
  et sur le projet en ligne.
- Chaque série de tests part d'une base remise à zéro (`supabase db reset`), sans donnée
  laissée par une série précédente.
- La CI démarre la même base locale avant les tests : aucun secret de base n'est confié à GitHub.
- Les clés de la base locale sont des valeurs publiques de développement ; les clés du projet
  en ligne restent dans `.env.local`, jamais dans le dépôt.

## Considered options
- Une seconde base Supabase en ligne — rejected because les données de test s'y accumulent,
  chaque requête passe par internet, la CI aurait besoin de ses clés, et le plan gratuit
  met en pause un projet inactif.
- Les branches de base Supabase — rejected because elles demandent, sauf erreur, un plan payant
  (non vérifié), pour un besoin que la base locale couvre déjà.
- Des faux (fakes) de la couche données seulement — rejected because la règle 00 exige
  la vraie couche données dans les tests d'intégration ; les fakes restent pour les tests
  unitaires du service (ADR 002).

## Consequences
- En bien : tests isolés et rapides, sans réseau ; CI sans secret ; structure de la base
  versionnée et rejouable ; RLS testée sur un vrai Postgres.
- En mal : Docker doit tourner pour lancer les tests d'intégration (quelques Go de mémoire) ;
  le premier démarrage télécharge les images ; la CI met plus de temps.
