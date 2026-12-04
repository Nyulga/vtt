// Configuration des tests (Vitest). Tous les tests vivent dans _test_/ (règle 00 §6) :
// ceux de la présentation tournent dans un faux navigateur (jsdom), les tests d'intégration
// contre la base Supabase locale (ADR 004), les autres dans Node.
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  test: {
    projects: [
      {
        test: {
          name: "presentation",
          environment: "jsdom",
          include: ["_test_/unitaires/presentation/**/*.test.{ts,tsx}"],
        },
      },
      {
        test: {
          // Un seul projet pour tout ce qui touche la base : sa remise à zéro ne doit tourner qu'une fois.
          name: "base-locale",
          environment: "node",
          include: ["_test_/integration/**/*.test.ts", "_test_/unitaires/donnees/**/*.test.ts"],
          globalSetup: ["_test_/integration/preparer-base.ts"],
          // Les visiteurs passent par le réseau local : on laisse aux requêtes le temps d'aboutir.
          testTimeout: 20_000,
        },
      },
      {
        test: {
          name: "node",
          environment: "node",
          include: ["_test_/**/*.test.{ts,tsx}"],
          exclude: ["_test_/unitaires/presentation/**", "_test_/integration/**", "_test_/unitaires/donnees/**"],
        },
      },
    ],
  },
});
