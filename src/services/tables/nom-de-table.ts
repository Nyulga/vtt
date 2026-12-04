// Validation du nom d'une table : seule porte d'entrée du nom vers la couche données (règle 02).

// La base refuse aussi plus de 60 caractères (règle d'accès, lot 1) : la valeur doit rester la même des deux côtés.
export const LONGUEUR_MAX_NOM = 60;

export const ERREUR_NOM_VIDE = "Donne un nom à ta table.";
export const ERREUR_NOM_TROP_LONG = `Le nom ne doit pas dépasser ${LONGUEUR_MAX_NOM} caractères.`;

export type ResultatNom = { ok: true; nom: string } | { ok: false; erreur: string };

// On retire les espaces autour avant de juger : un nom fait d'espaces serait invisible dans la liste
// des tables, et des espaces de fin ne doivent pas faire dépasser la limite.
export function validerNom(nom: string): ResultatNom {
  const nomNettoye = nom.trim();
  if (nomNettoye === "") return { ok: false, erreur: ERREUR_NOM_VIDE };
  if (nomNettoye.length > LONGUEUR_MAX_NOM) return { ok: false, erreur: ERREUR_NOM_TROP_LONG };
  return { ok: true, nom: nomNettoye };
}
