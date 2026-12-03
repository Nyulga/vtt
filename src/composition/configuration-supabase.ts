// Adresse et clé publique du projet Supabase, lues dans l'environnement (.env.local en local,
// réglages de l'hébergeur en ligne). Jamais de clé écrite dans le code (règle 00, CLAUDE.md).
export type ConfigurationSupabase = { url: string; clePublique: string };

export function lireConfigurationSupabase(): ConfigurationSupabase {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clePublique = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !clePublique) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY manquent : voir .env.example.");
  }
  return { url, clePublique };
}
