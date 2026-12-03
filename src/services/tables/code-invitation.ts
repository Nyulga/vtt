// Code d'invitation d'une table : la partie secrète du lien que le meneur partage à ses joueurs.
import type { Hasard } from "./hasard";

export const LONGUEUR_CODE = 10;

// Lettres et chiffres seulement : le code se copie dans une adresse web sans aucun caractère à échapper.
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

// Le hasard est injecté : les tests rendent le code prévisible, et l'assemblage fournit un hasard
// non devinable en production (règle 02). L'unicité est garantie par la base, pas par ce tirage.
export function genererCodeInvitation(hasard: Hasard): string {
  const tirerUnCaractere = () => ALPHABET[Math.floor(hasard() * ALPHABET.length)];
  return Array.from({ length: LONGUEUR_CODE }, tirerUnCaractere).join("");
}
