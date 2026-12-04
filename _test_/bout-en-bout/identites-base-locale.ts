// Compte les identités (comptes anonymes compris) de la base Supabase LOCALE, pour vérifier qu'une
// page n'en crée pas en douce (ADR 005). Il faut pour cela l'API d'administration : sa clé secrète
// est celle, publique et identique pour tous, de la base locale de démonstration. Elle est lue au
// moment du test dans `supabase status`, jamais écrite dans un fichier, jamais dans `src` (règle 03),
// et ne sert jamais contre la base en ligne (ADR 004).
import { execSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

type StatutBase = { API_URL: string; SECRET_KEY: string };

function lireStatutBase(): StatutBase {
  const sortie = execSync("pnpm exec supabase status -o json", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  return JSON.parse(sortie.slice(sortie.indexOf("{")));
}

export async function compterIdentites(): Promise<number> {
  const statut = lireStatutBase();
  const administration = createClient(statut.API_URL, statut.SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await administration.auth.admin.listUsers({ page: 1, perPage: 1 });
  if (error) throw new Error(`Comptage des identités impossible : ${error.message}`);
  return data.total;
}
