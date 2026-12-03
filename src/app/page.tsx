// Page d'accueil provisoire : elle montre le design system en place, sans aucune fonctionnalité.
// Le lot 1 la remplace par la création d'une table (lots.md).
import { Parchemin } from "@/components/design-system/Parchemin";
import { TitrePage } from "@/components/design-system/TitrePage";

export default function Accueil() {
  return (
    <main>
      <Parchemin>
        <TitrePage>Table de jeu virtuelle</TitrePage>
        <p>Le grimoire est prêt. Les tables de jeu arrivent bientôt.</p>
      </Parchemin>
    </main>
  );
}
