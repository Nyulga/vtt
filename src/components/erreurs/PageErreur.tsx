// Écran affiché quand une page plante (session illisible, panne de base) : à la place de la page
// générique de Next.js, un message sobre dans le grimoire. Le message technique de l'erreur n'est
// jamais montré : il pourrait révéler des détails internes à un joueur.
import { Bouton } from "@/components/design-system/Bouton";
import { LienTexte } from "@/components/design-system/LienTexte";
import { Parchemin } from "@/components/design-system/Parchemin";
import { TitrePage } from "@/components/design-system/TitrePage";

type ProprietesPageErreur = { nouvelleTentative: () => void };

export function PageErreur({ nouvelleTentative }: ProprietesPageErreur) {
  return (
    <Parchemin>
      <TitrePage>Une erreur est survenue</TitrePage>
      <p>La page n&apos;a pas pu s&apos;afficher. Réessaie, ou retourne à l&apos;accueil.</p>
      <p><Bouton onClick={nouvelleTentative}>Réessayer</Bouton></p>
      <p><LienTexte href="/">Retour à l&apos;accueil</LienTexte></p>
    </Parchemin>
  );
}
