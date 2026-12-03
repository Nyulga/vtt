// Formulaire de création d'une table. Il ne décide de rien : il envoie le nom à l'action serveur
// et affiche le message d'erreur du service tel quel (règle 01 : aucune règle du jeu dans l'écran).
"use client";

import { useActionState } from "react";
import { Bouton } from "@/components/design-system/Bouton";
import { Champ } from "@/components/design-system/Champ";

export type EtatFormulaire = { erreur?: string; nom: string };

type ProprietesFormulaire = {
  action: (etat: EtatFormulaire, donnees: FormData) => Promise<EtatFormulaire>;
};

const ETAT_INITIAL: EtatFormulaire = { nom: "" };

export function FormulaireCreationTable({ action }: ProprietesFormulaire) {
  const [etat, envoyer, enCours] = useActionState(action, ETAT_INITIAL);

  // Après un envoi, React vide les champs non contrôlés : la saisie rendue par l'action revient
  // par defaultValue, ce qui la conserve quand le service refuse le nom.
  return (
    <form action={envoyer}>
      <Champ libelle="Nom de la table" name="nom" defaultValue={etat.nom} erreur={etat.erreur} autoComplete="off" />
      <Bouton type="submit" disabled={enCours}>Créer la table</Bouton>
    </form>
  );
}
