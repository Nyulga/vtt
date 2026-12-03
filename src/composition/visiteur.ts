// Assemblage côté Next.js : construit le client Supabase du visiteur à partir de ses cookies et lui
// donne les services. L'écran n'importe jamais Supabase (règle 01) : il passe par ces fonctions.
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { lireConfigurationSupabase } from "./configuration-supabase";
import { creerServicesTables } from "./tables";

async function creerClientDuVisiteur(): Promise<SupabaseClient> {
  // Le client Supabase lit l'heure dès sa création pour juger la session. Avec cacheComponents,
  // Next.js 16 refuse l'heure pendant le pré-rendu : on attend d'abord une vraie requête
  // (doc Next.js « connection », message blocking-prerender-current-time).
  await connection();
  const magasin = await cookies();
  const { url, clePublique } = lireConfigurationSupabase();
  return createServerClient(url, clePublique, {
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

// Le visiteur reçoit une identité anonyme à sa première action (décision du lot 1) : c'est elle
// qui fait de lui le meneur de ses tables et que les règles d'accès de la base reconnaissent.
async function connecterEnAnonymeSiBesoin(client: SupabaseClient): Promise<void> {
  const { data } = await client.auth.getClaims();
  if (data?.claims) return;
  const { error } = await client.auth.signInAnonymously();
  if (error) throw new Error(`Connexion anonyme impossible : ${error.message}`);
}

export async function servicesTablesDuVisiteur() {
  const client = await creerClientDuVisiteur();
  await connecterEnAnonymeSiBesoin(client);
  return creerServicesTables(client);
}
