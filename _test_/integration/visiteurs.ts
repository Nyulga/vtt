// Visiteurs des tests d'intégration : chacun est un vrai client Supabase sur la base locale.
// Un visiteur connecté reçoit une identité anonyme distincte, comme deux navigateurs différents.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { inject } from "vitest";

export type Visiteur = { client: SupabaseClient; id: string };

function nouveauClient(): SupabaseClient {
  const { url, clePublique } = inject("baseLocale");
  return createClient(url, clePublique, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function nouveauVisiteur(): Promise<Visiteur> {
  const client = nouveauClient();
  const { data, error } = await client.auth.signInAnonymously();
  if (error || !data.user) throw new Error(`Connexion anonyme impossible : ${error?.message}`);
  return { client, id: data.user.id };
}

// Un visiteur qui n'a jamais été connecté : ses requêtes arrivent avec le rôle `anon`.
export function visiteurSansConnexion(): SupabaseClient {
  return nouveauClient();
}
