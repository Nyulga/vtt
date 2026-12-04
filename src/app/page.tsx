// Accueil : le visiteur donne un nom à sa table, l'action serveur la crée et l'envoie sur sa page.
import { Parchemin } from "@/components/design-system/Parchemin";
import { TitrePage } from "@/components/design-system/TitrePage";
import { FormulaireCreationTable } from "@/components/tables/FormulaireCreationTable";
import { creerTableDepuisFormulaire } from "./actions-tables";

export default function Accueil() {
  return (
    <main>
      <Parchemin>
        <TitrePage>Table de jeu virtuelle</TitrePage>
        <p>Nomme ta table : c&apos;est le nom que tes joueurs liront sur l&apos;invitation. Tu en deviendras le meneur.</p>
        <FormulaireCreationTable action={creerTableDepuisFormulaire} />
      </Parchemin>
    </main>
  );
}
