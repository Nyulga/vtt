// Service des tables : la seule couche qui décide de ce qui est permis pour créer et ouvrir une table.
// Il ne dépend que du contrat DepotTables et d'un hasard injecté (ADR 002, règle 02).
import { genererCodeInvitation } from "./code-invitation";
import type { DepotTables, Table } from "./contrat-tables";
import type { Hasard } from "./hasard";
import { construireLienInvitation } from "./lien-invitation";
import { validerNom } from "./nom-de-table";

export type ResultatCreation = { ok: true; table: Table } | { ok: false; erreur: string };
export type TableOuverte = { id: string; nom: string; meneurId: string; lienInvitation: string };

export type DependancesServiceTables = { depot: DepotTables; hasard: Hasard };

export function creerServiceTables({ depot, hasard }: DependancesServiceTables) {
  return {
    // Le nom est validé ici, avant la couche données : un nom invalide ne doit jamais l'atteindre.
    async creerTable(nom: string): Promise<ResultatCreation> {
      const validation = validerNom(nom);
      if (!validation.ok) return validation;
      const table = await depot.creer({ nom: validation.nom, codeInvitation: genererCodeInvitation(hasard) });
      return { ok: true, table };
    },

    // null quand la table est absente ou illisible pour le visiteur : le service ne les distingue pas.
    async ouvrirTable(id: string, origine: string): Promise<TableOuverte | null> {
      const table = await depot.trouverParId(id);
      if (!table) return null;
      const lienInvitation = construireLienInvitation(origine, table.codeInvitation);
      return { id: table.id, nom: table.nom, meneurId: table.meneurId, lienInvitation };
    },
  };
}

export type ServiceTables = ReturnType<typeof creerServiceTables>;
