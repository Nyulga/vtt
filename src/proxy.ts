// Proxy Next.js (convention de Next.js 16, anciennement « middleware ») : passe avant chaque page
// pour garder la session du visiteur à jour. La logique vit dans l'assemblage (src/composition/session.ts).
import type { NextRequest } from "next/server";
import { rafraichirSession } from "@/composition/session";

export function proxy(requete: NextRequest) {
  return rafraichirSession(requete);
}

// Les fichiers statiques et les préchargements n'ont pas besoin de la session.
export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
