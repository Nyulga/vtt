// Types et contrat des tables de jeu : ce que le service attend de la couche données.
// Le service définit le contrat, la couche données l'implémente (ADR 002, règle 02), pour que
// le métier ne dépende jamais de la base.

export type Table = {
  id: string;
  nom: string;
  codeInvitation: string;
  meneurId: string;
};

// Ce que le service fournit pour créer une table. Le meneur n'y figure pas : c'est la base qui
// le fixe à l'identité du visiteur connecté, afin qu'on ne puisse pas créer une table au nom d'un autre.
export type NouvelleTable = {
  nom: string;
  codeInvitation: string;
};

export interface DepotTables {
  creer(nouvelle: NouvelleTable): Promise<Table>;
  // Renvoie null si la table n'existe pas ou n'est pas lisible par le visiteur : les deux cas
  // sont indiscernables, pour ne pas révéler l'existence d'une table à qui n'y a pas droit.
  trouverParId(id: string): Promise<Table | null>;
}
