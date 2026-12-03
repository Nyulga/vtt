// Configuration ESLint du VTT : les règles de Next.js, plus les garde-fous de la règle 00
// (tailles, complexité, imports circulaires, aucune désactivation) et les frontières entre
// couches de l'ADR 002. Lancée par `pnpm lint` et par `pnpm verifier`.
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Limites chiffrées de la règle 00 §3, pour tout le code de l'app.
const limitesDuCode = {
  "max-lines": ["error", { max: 250 }],
  "max-lines-per-function": ["error", { max: 60 }],
  complexity: ["error", 8],
  "max-params": ["error", 3],
  "max-depth": ["error", 3],
};

// Une couche n'importe que ce qu'elle a le droit d'appeler (ADR 002, règles 01 à 04).
const interdire = (motifs, raison) => ({
  "no-restricted-imports": ["error", { patterns: [{ group: motifs, message: raison }] }],
});

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
  {
    // Aucun commentaire ne peut désactiver une règle (règle 00 §3).
    linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: "error" },
    rules: {
      "import/no-cycle": "error",
      "max-lines": ["error", { max: 250 }],
      "@typescript-eslint/ban-ts-comment": ["error", { "ts-expect-error": true, "ts-ignore": true, "ts-nocheck": true }],
    },
  },
  { files: ["src/**/*.{ts,tsx}"], rules: limitesDuCode },
  {
    files: ["src/app/**", "src/components/**"],
    rules: interdire(["@/data", "@/data/*", "**/data/**", "@supabase/*"], "La présentation passe par les services (règle 01)."),
  },
  {
    files: ["src/services/**"],
    rules: interdire(
      ["react", "react-dom", "next", "next/*", "@supabase/*", "@/data/*", "@/app/*", "@/components/*", "@/composition/*"],
      "Le service ne connaît ni React, ni Next.js, ni Supabase (règle 02).",
    ),
  },
  {
    files: ["src/data/**"],
    rules: interdire(["react", "react-dom", "next", "next/*", "@/app/*", "@/components/*", "@/composition/*"], "La couche données ne connaît que les contrats du service (règle 03)."),
  },
  {
    files: ["src/composition/**"],
    rules: interdire(["react", "react-dom", "@/app/*", "@/components/*"], "L'assemblage branche les services sur les données, rien d'autre (règle 04)."),
  },
]);
