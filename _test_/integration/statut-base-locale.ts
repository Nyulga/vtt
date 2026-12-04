// Adresse et clés de la base Supabase LOCALE, lues au moment du test dans `supabase status` (ADR 004).
// Partagé par les tests d'intégration et les parcours de bout en bout : tous visent la base lancée
// par la CLI, jamais la base en ligne. Les clés locales sont celles, identiques pour tous, de la
// base de démonstration ; elles ne sont jamais écrites dans un fichier.
import { execSync } from "node:child_process";

export type StatutBaseLocale = { API_URL: string; PUBLISHABLE_KEY: string; SECRET_KEY: string };

export function lireStatutBaseLocale(): StatutBaseLocale {
  try {
    const sortie = execSync("pnpm exec supabase status -o json", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    return JSON.parse(sortie.slice(sortie.indexOf("{")));
  } catch {
    throw new Error("La base de test locale ne tourne pas : lance Docker, puis `pnpm base:demarrer` (ADR 004).");
  }
}
