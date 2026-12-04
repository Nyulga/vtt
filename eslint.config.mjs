// Configuration ESLint du VTT : les règles de Next.js, plus les garde-fous de la règle 00
// (tailles, complexité, imports circulaires, aucune désactivation) et les frontières entre
// couches de l'ADR 002. Lancée par `pnpm lint` et par `pnpm verifier`.
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Limites chiffrées de la règle 00 §3, pour tout le code : app, tests et configuration (#8).
const limitesDuCode = {
  "max-lines": ["error", { max: 250 }],
  "max-lines-per-function": ["error", { max: 60 }],
  complexity: ["error", 8],
  "max-params": ["error", 3],
  "max-depth": ["error", 3],
};

// Frontières entre dossiers de src/ (ADR 002, règles 01 à 04). La règle raisonne sur le fichier
// réellement importé : `@/data/x`, `../data/x` et `@/data` sont tous vus comme src/data.
const zone = (cible, interdits, raison) => ({ target: cible, from: interdits, message: raison });
const frontieresEntreCouches = {
  "import/no-restricted-paths": [
    "error",
    {
      zones: [
        zone(["./src/app", "./src/components"], ["./src/data"], "La présentation passe par les services, jamais par la couche données (règle 01)."),
        zone("./src/services", ["./src/data", "./src/app", "./src/components", "./src/composition"], "Le service ne connaît ni la couche données ni l'interface : il définit ses contrats (règle 02)."),
        zone("./src/data", ["./src/app", "./src/components", "./src/composition"], "La couche données ne connaît que les contrats du service (règle 03)."),
        zone("./src/composition", ["./src/app", "./src/components"], "L'assemblage branche les services sur les données, rien d'autre (règle 04)."),
      ],
    },
  ],
};

// Librairies qu'une couche n'a pas le droit d'importer.
const interdireLibrairies = (motifs, raison) => ({
  "no-restricted-imports": ["error", { patterns: [{ group: motifs, message: raison }] }],
});
const reactEtNext = ["react", "react-dom", "react/*", "next", "next/*"];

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
  { files: ["**/*.{ts,tsx,mts,mjs}"], rules: limitesDuCode },
  { files: ["src/**/*.{ts,tsx}"], rules: frontieresEntreCouches },
  {
    files: ["src/app/**", "src/components/**"],
    rules: interdireLibrairies(["@supabase/*"], "Seule la couche données importe Supabase (règle 01)."),
  },
  {
    files: ["src/services/**"],
    rules: interdireLibrairies([...reactEtNext, "@supabase/*"], "Le service ne connaît ni React, ni Next.js, ni Supabase (règle 02)."),
  },
  {
    files: ["src/data/**"],
    rules: interdireLibrairies(reactEtNext, "La couche données ne connaît ni React ni Next.js (règle 03)."),
  },
  {
    files: ["src/composition/**"],
    rules: interdireLibrairies(["react", "react-dom", "react/*"], "L'assemblage ne dessine rien (règle 04)."),
  },
]);
