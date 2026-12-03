// Faux dépôt de tables, en mémoire, pour les tests du service : il respecte le contrat
// DepotTables sans base ni réseau. Il retient aussi le nombre d'appels à creer, pour prouver
// que le service ne sollicite pas la couche données quand l'entrée est invalide.
import type { DepotTables, NouvelleTable, Table } from "@/services/tables/contrat-tables";

export const MENEUR_DU_FAUX_DEPOT = "meneur-1";

export class DepotTablesEnMemoire implements DepotTables {
  readonly tables: Table[] = [];
  appelsACreer = 0;

  async creer(nouvelle: NouvelleTable): Promise<Table> {
    this.appelsACreer += 1;
    const table: Table = { id: `table-${this.tables.length + 1}`, meneurId: MENEUR_DU_FAUX_DEPOT, ...nouvelle };
    this.tables.push(table);
    return table;
  }

  async trouverParId(id: string): Promise<Table | null> {
    return this.tables.find((table) => table.id === id) ?? null;
  }
}

// Hasard prévisible : rend les valeurs données, en boucle, toujours dans [0, 1).
export function hasardPrevisible(valeurs: number[]): () => number {
  let rang = 0;
  return () => valeurs[rang++ % valeurs.length];
}
