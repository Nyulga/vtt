# ADR 005 — Identité anonyme du visiteur et session côté Next.js

- Status: accepted
- Date: 2026-12-03
- Scope: identité, session, assemblage

## Context
`INTENT.md` : on rejoint une table par un lien, sans compte. Le lot 1 exige pourtant de reconnaître
le meneur d'une visite à l'autre, et les règles d'accès de la base (RLS, règle 03) ont besoin
d'une identité. La vérification du lot 1 a montré deux pièges : des identités jetables créées à
chaque visite, et des cookies de session lisibles par les scripts de la page.

## Decision
- Connexion anonyme Supabase : une identité sans e-mail ni mot de passe ; la base fixe
  `meneur_id = auth.uid()`.
- Seule une action qui écrit (créer une table) donne une identité (`servicesTablesEnEcriture`) ;
  lire n'en donne jamais (`servicesTablesEnLecture`) : le rôle `anon` peut lire, la RLS ne lui
  montre rien.
- Une session illisible fait remonter l'erreur : elle n'est jamais remplacée en silence.
- La session vit dans des cookies `httpOnly`, `secure`, `sameSite: lax` (`OPTIONS_COOKIES_SESSION`),
  rafraîchis à chaque requête par `src/proxy.ts`.
- L'assemblage importe Next.js pour ce seul usage : `next/headers` (cookies) et `next/server`
  (`connection`, proxy). La présentation n'importe toujours pas Supabase.

## Considered options
- Jeton maison dans le navigateur — rejected because la base ne peut pas s'en servir dans ses
  règles d'accès, et un script de la page peut le lire.
- Comptes par e-mail — rejected because hors d'`INTENT.md` (on rejoint par un lien) et frein à l'entrée.
- Client Supabase dans le navigateur — rejected because son cookie ne peut pas être `httpOnly`.

## Consequences
- En bien : des règles d'accès fondées sur une vraie identité, aucun secret, la même identité
  pour les lots 2 à 6.
- En mal : effacer ses cookies fait perdre le rôle de meneur, sans récupération ; quota de
  connexions anonymes et anti-robot à régler avant la mise en ligne (#16) ; le proxy ajoute un
  appel à chaque requête.
