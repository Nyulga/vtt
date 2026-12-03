// Identité anonyme du visiteur : sans compte ni mot de passe, c'est elle qui fait de lui le meneur
// de ses tables et que les règles d'accès de la base reconnaissent (décision du lot 1).
import type { SupabaseClient } from "@supabase/supabase-js";

// Seule l'absence de session donne une nouvelle identité. Une session illisible (réseau, jeton
// refusé) fait remonter l'erreur : la remplacer en silence ferait perdre au meneur ses tables.
export async function connecterEnAnonymeSiBesoin(client: SupabaseClient): Promise<void> {
  const { data, error: erreurSession } = await client.auth.getClaims();
  if (erreurSession) throw new Error(`Session du visiteur illisible : ${erreurSession.message}`);
  if (data?.claims) return;
  const { error } = await client.auth.signInAnonymously();
  if (error) throw new Error(`Connexion anonyme impossible : ${error.message}`);
}
