// Configuration des tests de bout en bout (Playwright) : un vrai navigateur parcourt l'app servie
// par `next dev`, contre la base Supabase locale (ADR 004). Le mode développement est voulu : c'est
// lui qui signale en console les erreurs de rendu de Next.js, que ces tests refusent.
import { defineConfig, devices } from "@playwright/test";

// Un port à part, pour ne pas gêner un `pnpm dev` déjà lancé sur le port 3000.
const PORT_BOUT_EN_BOUT = 3200;
const ADRESSE = `http://localhost:${PORT_BOUT_EN_BOUT}`;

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
    timeout: 120_000,
  },
});
