// Action serveur de création d'une table : la frontière entre le formulaire et le service.
// Elle appelle le service, puis redirige vers la table créée (décision du lot 1).
"use server";

import { redirect } from "next/navigation";
import { servicesTablesEnEcriture } from "@/composition/visiteur";
import type { EtatFormulaire } from "@/components/tables/FormulaireCreationTable";

export async function creerTableDepuisFormulaire(_etat: EtatFormulaire, donnees: FormData): Promise<EtatFormulaire> {
  const nom = String(donnees.get("nom") ?? "");
  const services = await servicesTablesEnEcriture();
  const resultat = await services.creerTable(nom);
  if (!resultat.ok) return { erreur: resultat.erreur, nom };
  redirect(`/tables/${resultat.table.id}`);
}
