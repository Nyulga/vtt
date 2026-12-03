// Préparation commune des tests d'intégration (ADR 004) : vérifie que la base Supabase locale
// tourne, la remet à zéro en rejouant supabase/migrations/, puis transmet aux tests son adresse
// et sa clé publique. Jamais la base en ligne : on ne lit que la base lancée par la CLI.
import { execSync } from "node:child_process";
import type { TestProject } from "vitest/node";

type StatutBase = { API_URL: string; PUBLISHABLE_KEY: string };

function lireStatutBase(): StatutBase {
  try {
    const sortie = execSync("pnpm exec supabase status -o json", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    return JSON.parse(sortie.slice(sortie.indexOf("{")));
  } catch {
    throw new Error("La base de test locale ne tourne pas : lance Docker, puis `pnpm base:demarrer` (ADR 004).");
  }
}

// Si la remise à zéro échoue (un autre lancement remet déjà la base à zéro, un service est
// arrêté…), le message donne la sortie d'erreur de la CLI : sans elle, on ne sait pas quoi faire.
function remettreBaseAZero(): void {
  try {
    execSync("pnpm exec supabase db reset", { encoding: "utf8", stdio: ["ignore", "ignore", "pipe"] });
  } catch (erreur) {
    const sortieErreur = (erreur as { stderr?: string }).stderr?.trim() || "aucune sortie d'erreur";
    throw new Error(`Remise à zéro de la base locale impossible (pnpm base:reinitialiser) :\n${sortieErreur}`);
  }
}

export default function preparerBase(project: TestProject) {
  const statut = lireStatutBase();
  remettreBaseAZero();
  project.provide("baseLocale", { url: statut.API_URL, clePublique: statut.PUBLISHABLE_KEY });
}

declare module "vitest" {
  export interface ProvidedContext {
    baseLocale: { url: string; clePublique: string };
  }
}
