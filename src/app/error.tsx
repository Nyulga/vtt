// Page d'erreur de l'application (convention Next.js 16 : composant client recevant `error` et
// `retry`). `error` est volontairement ignoré : son message technique ne doit pas atteindre l'écran.
"use client";

import { PageErreur } from "@/components/erreurs/PageErreur";

export default function Erreur({ retry }: { error: unknown; retry: () => void }) {
  return <PageErreur nouvelleTentative={retry} />;
}
