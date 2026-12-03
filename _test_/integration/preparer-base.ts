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

export default function preparerBase(project: TestProject) {
  const statut = lireStatutBase();
  execSync("pnpm exec supabase db reset", { stdio: "ignore" });
  project.provide("baseLocale", { url: statut.API_URL, clePublique: statut.PUBLISHABLE_KEY });
}

declare module "vitest" {
  export interface ProvidedContext {
    baseLocale: { url: string; clePublique: string };
  }
}
