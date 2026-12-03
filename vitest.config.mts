// Configuration des tests (Vitest). Tous les tests vivent dans _test_/ (règle 00 §6) :
// ceux de la présentation tournent dans un faux navigateur (jsdom), les autres dans Node.
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  test: {
    passWithNoTests: true,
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
          name: "node",
          environment: "node",
          include: ["_test_/**/*.test.{ts,tsx}"],
          exclude: ["_test_/unitaires/presentation/**"],
        },
      },
    ],
  },
});
