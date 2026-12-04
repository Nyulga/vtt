// Assemblage côté Next.js : construit le client Supabase du visiteur à partir de ses cookies et lui
// donne les services. L'écran n'importe jamais Supabase (règle 01) : il passe par ces fonctions.
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { lireConfigurationSupabase } from "./configuration-supabase";
import { OPTIONS_COOKIES_SESSION } from "./cookies-session";
import { connecterEnAnonymeSiBesoin } from "./identite";
import { creerServicesTables } from "./tables";

async function creerClientDuVisiteur(): Promise<SupabaseClient> {
  // Le client Supabase lit l'heure dès sa création pour juger la session. Avec cacheComponents,
  // Next.js 16 refuse l'heure pendant le pré-rendu : on attend d'abord une vraie requête
  // (doc Next.js « connection », message blocking-prerender-current-time).
  await connection();
  const magasin = await cookies();
  const { url, clePublique } = lireConfigurationSupabase();
  return createServerClient(url, clePublique, {
    cookieOptions: OPTIONS_COOKIES_SESSION,
    cookies: {
      getAll: () => magasin.getAll(),
      setAll: (aEcrire) => {
        // Un composant serveur n'a pas le droit d'écrire un cookie : Next.js lève alors une erreur.
        // C'est attendu (doc Supabase « Creating a client », Next.js) : le proxy (src/proxy.ts)
        // réécrit la session à chaque requête. Une action serveur, elle, écrit bien le cookie.
        try {
          aEcrire.forEach(({ name, value, options }) => magasin.set(name, value, options));
        } catch {
          return;
        }
      },
    },
  });
}

// Lire une table ne donne aucune identité : un inconnu qui ouvre un lien ne crée pas de compte
// jetable, il ne voit simplement aucune table (règles d'accès de la base).
export async function servicesTablesEnLecture() {
  return creerServicesTables(await creerClientDuVisiteur());
}

// Créer une table demande une identité : le visiteur qui n'en a pas en reçoit une, anonyme,
// qui fait de lui le meneur. Seule une action serveur peut écrire son cookie.
export async function servicesTablesEnEcriture() {
  const client = await creerClientDuVisiteur();
  await connecterEnAnonymeSiBesoin(client);
  return creerServicesTables(client);
}
