// Rafraîchissement de la session Supabase à chaque requête, appelé par src/proxy.ts.
// Les composants serveur ne peuvent pas écrire de cookie : sans ce passage, l'identité anonyme
// du meneur expirerait au bout d'une heure et il perdrait l'accès à ses tables.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { lireConfigurationSupabase } from "./configuration-supabase";
import { OPTIONS_COOKIES_SESSION } from "./cookies-session";

export async function rafraichirSession(requete: NextRequest): Promise<NextResponse> {
  let reponse = NextResponse.next({ request: requete });
  const { url, clePublique } = lireConfigurationSupabase();
  const client = createServerClient(url, clePublique, {
    cookieOptions: OPTIONS_COOKIES_SESSION,
    cookies: {
      getAll: () => requete.cookies.getAll(),
      // Le jeton rafraîchi part vers les composants serveur (requête) et vers le navigateur
      // (réponse), avec les en-têtes qui empêchent un cache partagé de garder la session.
      setAll: (aEcrire, entetes) => {
        aEcrire.forEach(({ name, value }) => requete.cookies.set(name, value));
        reponse = NextResponse.next({ request: requete });
        aEcrire.forEach(({ name, value, options }) => reponse.cookies.set(name, value, options));
        Object.entries(entetes).forEach(([nom, valeur]) => reponse.headers.set(nom, valeur));
      },
    },
  });
  await client.auth.getClaims();
  return reponse;
}
