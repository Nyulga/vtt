// Configuration des tests de bout en bout (Playwright) : un vrai navigateur parcourt l'app servie
// par `next dev`, contre la base Supabase locale (ADR 004). Le mode développement est voulu : c'est
// lui qui signale en console les erreurs de rendu de Next.js, que ces tests refusent.
import { defineConfig, devices } from "@playwright/test";
import { lireStatutBaseLocale } from "./_test_/integration/statut-base-locale";

// Un port à part, pour ne pas gêner un `pnpm dev` déjà lancé sur le port 3000.
const PORT_BOUT_EN_BOUT = 3200;
const ADRESSE = `http://localhost:${PORT_BOUT_EN_BOUT}`;

// L'app des parcours vise toujours la base locale, quoi que contienne `.env.local` : une variable
// déjà donnée au serveur l'emporte sur ce fichier. Sans cela, l'app pourrait écrire en ligne
// pendant que les parcours lisent la base locale, et réussir à tort.
const BASE_LOCALE = lireStatutBaseLocale();

export default defineConfig({
  testDir: "_test_/bout-en-bout",
  testMatch: "**/*.parcours.ts",
  // Les parcours partagent la base locale : un seul à la fois, dans l'ordre.
  workers: 1,
  // La première visite compile la page à la volée : on laisse au serveur de développement le temps.
  timeout: 60_000,
  use: { ...devices["Desktop Chrome"], baseURL: ADRESSE },
  webServer: {
    command: `pnpm dev --port ${PORT_BOUT_EN_BOUT}`,
    url: ADRESSE,
    reuseExistingServer: false,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: BASE_LOCALE.API_URL,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: BASE_LOCALE.PUBLISHABLE_KEY,
    },
    timeout: 120_000,
  },
});
