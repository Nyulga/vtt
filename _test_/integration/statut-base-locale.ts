// Adresse et clés de la base Supabase LOCALE, lues au moment du test dans `supabase status` (ADR 004).
// Partagé par les tests d'intégration et les parcours de bout en bout : tous visent la base lancée
// par la CLI, jamais la base en ligne. Les clés locales sont celles, identiques pour tous, de la
// base de démonstration ; elles ne sont jamais écrites dans un fichier.
import { execSync } from "node:child_process";

export type StatutBaseLocale = { API_URL: string; PUBLISHABLE_KEY: string; SECRET_KEY: string };

const CHAMPS_ATTENDUS = ["API_URL", "PUBLISHABLE_KEY", "SECRET_KEY"] as const;

function lireSortieStatut(): Record<string, unknown> {
  try {
    const sortie = execSync("pnpm exec supabase status -o json", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    return JSON.parse(sortie.slice(sortie.indexOf("{")));
  } catch {
    throw new Error("La base de test locale ne tourne pas : lance Docker, puis `pnpm base:demarrer` (ADR 004).");
  }
}

// Un champ absent (CLI qui le renomme) laisserait la valeur vide : l'app des parcours retomberait
// alors en silence sur `.env.local`. On s'arrête plutôt, en nommant le champ.
export function lireStatutBaseLocale(): StatutBaseLocale {
  const statut = lireSortieStatut();
  const manquants = CHAMPS_ATTENDUS.filter((champ) => typeof statut[champ] !== "string" || statut[champ] === "");
  if (manquants.length > 0) throw new Error(`\`supabase status\` ne donne pas : ${manquants.join(", ")}.`);
  return statut as StatutBaseLocale;
}
