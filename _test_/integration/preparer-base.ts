// Préparation commune des tests d'intégration (ADR 004) : vérifie que la base Supabase locale
// tourne, la remet à zéro en rejouant supabase/migrations/, puis transmet aux tests son adresse
// et sa clé publique. Jamais la base en ligne : on ne lit que la base lancée par la CLI.
import { execSync } from "node:child_process";
import type { TestProject } from "vitest/node";
import { lireStatutBaseLocale } from "./statut-base-locale";

type EchecCommande = { status?: number | null; stdout?: string; stderr?: string };

// Si la remise à zéro échoue (un autre lancement remet déjà la base à zéro, un service est
// arrêté…), le message donne le code de sortie et les deux sorties de la CLI : la cause peut être
// dans l'une ou l'autre, et sans elle on ne sait pas quoi faire (issue #23).
function decrireEchec(erreur: EchecCommande): string {
  return [
    `code de sortie : ${erreur.status ?? "inconnu"}`,
    `sortie d'erreur : ${erreur.stderr?.trim() || "vide"}`,
    `sortie standard : ${erreur.stdout?.trim() || "vide"}`,
  ].join("\n");
}

function remettreBaseAZero(): void {
  try {
    execSync("pnpm exec supabase db reset", { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (erreur) {
    const cause = decrireEchec(erreur as EchecCommande);
    throw new Error(`Remise à zéro de la base locale impossible (pnpm base:reinitialiser) :\n${cause}`);
  }
}

export default function preparerBase(project: TestProject) {
  const statut = lireStatutBaseLocale();
  remettreBaseAZero();
  project.provide("baseLocale", { url: statut.API_URL, clePublique: statut.PUBLISHABLE_KEY });
}

declare module "vitest" {
  export interface ProvidedContext {
    baseLocale: { url: string; clePublique: string };
  }
}
