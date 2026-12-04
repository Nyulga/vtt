// Code d'invitation d'une table : la partie secrète du lien que le meneur partage à ses joueurs.
import type { Hasard } from "./hasard";

// La base refuse tout autre format (contrainte `{10}` de supabase/migrations/20261203114539_tables.sql) :
// changer cette valeur impose une nouvelle migration. Le test _test_/integration/nom-de-table-base.test.ts
// casse si les deux divergent.
export const LONGUEUR_CODE = 10;

// Lettres et chiffres seulement : le code se copie dans une adresse web sans aucun caractère à échapper.
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

// Le hasard est injecté : les tests rendent le code prévisible, et l'assemblage fournit un hasard
// non devinable en production (règle 02). L'unicité est garantie par la base, pas par ce tirage.
export function genererCodeInvitation(hasard: Hasard): string {
  const tirerUnCaractere = () => ALPHABET[Math.floor(hasard() * ALPHABET.length)];
  return Array.from({ length: LONGUEUR_CODE }, tirerUnCaractere).join("");
}
