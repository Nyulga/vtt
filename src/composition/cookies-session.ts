// Options des cookies de session Supabase (ADR 005), partagées par le client du visiteur et par le proxy.
// L'identité anonyme est la seule preuve d'être le meneur : un script de la page ne doit pas
// pouvoir la lire (httpOnly), et elle ne circule qu'en HTTPS (secure ; les navigateurs acceptent
// localhost en développement). Les valeurs par défaut de @supabase/ssr laissent les deux ouverts.
import type { CookieOptionsWithName } from "@supabase/ssr";

export const OPTIONS_COOKIES_SESSION: CookieOptionsWithName = { httpOnly: true, secure: true, sameSite: "lax" };
