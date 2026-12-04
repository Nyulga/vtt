// Compte les identités (comptes anonymes compris) de la base Supabase LOCALE, pour vérifier qu'une
// page n'en crée pas en douce (ADR 005). Il faut pour cela l'API d'administration : sa clé secrète
// est celle de la base locale de démonstration, lue au moment du test (statut-base-locale.ts),
// jamais dans `src` (règle 03), jamais contre la base en ligne (ADR 004).
import { createClient } from "@supabase/supabase-js";
import { lireStatutBaseLocale } from "../integration/statut-base-locale";

export async function compterIdentites(): Promise<number> {
  const statut = lireStatutBaseLocale();
  const administration = createClient(statut.API_URL, statut.SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await administration.auth.admin.listUsers({ page: 1, perPage: 1 });
  if (error) throw new Error(`Comptage des identités impossible : ${error.message}`);
  // Le total vient d'un en-tête de la réponse ; s'il disparaissait, la librairie rendrait 0 et
  // toute comparaison resterait vraie. On compte toujours après une création : 0 est donc une panne.
  if (data.total === 0) throw new Error("Comptage des identités impossible : la base locale annonce 0 identité.");
  return data.total;
}
