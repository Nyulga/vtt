// Dépôt des tables sur Supabase : implémente le contrat DepotTables du service (ADR 002, règle 03).
// Il stocke et relit, sans rien décider : le nom est validé par le service, et ce qui est permis
// (qui lit, qui crée) est tranché par les politiques RLS de la base.
import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";
import type { DepotTables, NouvelleTable, Table } from "@/services/tables/contrat-tables";

// Une ligne de public.tables telle que la base la renvoie, en snake_case.
type LigneTable = { id: string; nom: string; code_invitation: string; meneur_id: string };

const COLONNES = "id, nom, code_invitation, meneur_id";

// Format d'un uuid. L'id vient d'une adresse web : un id mal formé ne peut désigner aucune table,
// on répond donc « absente » sans interroger la base, qui le refuserait avec une erreur de type.
const FORMAT_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function versTable(ligne: LigneTable): Table {
  return { id: ligne.id, nom: ligne.nom, codeInvitation: ligne.code_invitation, meneurId: ligne.meneur_id };
}

// Une erreur de la base n'est jamais avalée : elle remonte avec l'action en cours et son code
// Postgres, pour qu'on sache tout de suite ce qui a échoué et pourquoi.
function erreurDeLaBase(action: string, erreur: PostgrestError): Error {
  return new Error(`${action} impossible : ${erreur.message} (code ${erreur.code})`);
}

export function creerDepotTablesSupabase(client: SupabaseClient): DepotTables {
  return {
    // meneur_id n'est pas envoyé : la base le fixe à l'identité du visiteur connecté.
    async creer(nouvelle: NouvelleTable): Promise<Table> {
      const { data, error } = await client
        .from("tables")
        .insert({ nom: nouvelle.nom, code_invitation: nouvelle.codeInvitation })
        .select(COLONNES)
        .single<LigneTable>();
      if (error) throw erreurDeLaBase("Création de la table", error);
      return versTable(data);
    },

    // Une table absente et une table qu'une politique RLS cache donnent toutes deux zéro ligne :
    // maybeSingle répond alors null, sans erreur, comme le veut le contrat.
    async trouverParId(id: string): Promise<Table | null> {
      if (!FORMAT_UUID.test(id)) return null;
      const { data, error } = await client.from("tables").select(COLONNES).eq("id", id).maybeSingle<LigneTable>();
      if (error) throw erreurDeLaBase("Lecture de la table", error);
      return data ? versTable(data) : null;
    },
  };
}
