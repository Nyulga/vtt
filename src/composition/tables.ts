// Assemblage du lot 1 : branche le service des tables sur la couche données Supabase et sur un
// hasard non devinable (règle 04). C'est le seul endroit qui connaît à la fois src/services et src/data.
import type { SupabaseClient } from "@supabase/supabase-js";
import { creerDepotTablesSupabase } from "@/data/tables/depot-tables-supabase";
import type { Hasard } from "@/services/tables/hasard";
import { creerServiceTables } from "@/services/tables/service-tables";

const PLAGE_UINT32 = 2 ** 32;

// Le code d'invitation sert de clé d'accès à une table : il est tiré par le générateur
// cryptographique du moteur JavaScript, et non par Math.random, qui est prévisible.
const hasardCryptographique: Hasard = () => crypto.getRandomValues(new Uint32Array(1))[0] / PLAGE_UINT32;

// Le client porte l'identité du visiteur : la base s'en sert pour fixer le meneur et filtrer
// ce qu'il a le droit de lire (RLS, migration du lot 1).
export function creerServicesTables(client: SupabaseClient) {
  return creerServiceTables({ depot: creerDepotTablesSupabase(client), hasard: hasardCryptographique });
}
