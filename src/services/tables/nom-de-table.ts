// Validation du nom d'une table : seule porte d'entrée du nom vers la couche données (règle 02).

// La base refuse aussi plus de 60 caractères (règle d'accès, lot 1) : la valeur doit rester la même des deux côtés.
export const LONGUEUR_MAX_NOM = 60;

// Plages de points de code refusées dans un nom, bornes comprises : [début, fin].
// Ces caractères sont invisibles ou inversent le sens d'écriture ; à l'affichage (lot 2) ils permettraient
// d'usurper un autre nom. La base refuse la même liste (migration 20261204101218) : garder les deux en accord.
// U+200C et U+200D sont volontairement absents : ce sont les liants nécessaires aux emoji composés
// (ex. 👨\u200d👩\u200d👧) et à certaines écritures. Restent aussi permis les sélecteurs de variante
// U+FE00 à U+FE0F et les étiquettes U+E0000 à U+E007F (emoji U+2764 U+FE0F, drapeaux à étiquettes).
export const PLAGES_CARACTERES_INVISIBLES: readonly (readonly [number, number])[] = [
  [0x0000, 0x001f], // contrôles C0
  [0x007f, 0x009f], // DEL et contrôles C1
  [0x00ad, 0x00ad], // tiret conditionnel
  [0x034f, 0x034f], // joint de graphème
  [0x061c, 0x061c], // marque de lettre arabe
  [0x115f, 0x1160], // remplissages hangul initial et médian
  [0x17b4, 0x17b5], // voyelles khmères inhérentes invisibles
  [0x180b, 0x180f], // sélecteurs de variante mongols et séparateur de voyelle mongol (U+180E)
  [0x200b, 0x200b], // espace de largeur nulle
  [0x200e, 0x200f], // marques de sens gauche-droite et droite-gauche
  [0x202a, 0x202e], // formatage bidirectionnel (dont l'inversion U+202E)
  [0x2060, 0x2064], // joint de mot et opérateurs invisibles
  [0x2066, 0x206f], // isolats bidirectionnels et formatage abandonné (U+206A à U+206F)
  [0x2800, 0x2800], // braille vide
  [0x3164, 0x3164], // remplissage hangul
  [0xfeff, 0xfeff], // marque d'ordre des octets (espace insécable de largeur nulle)
  [0xffa0, 0xffa0], // remplissage hangul demi-chasse
  [0xfff9, 0xfffb], // annotations interlinéaires
  [0x1bca0, 0x1bca3], // formatage sténographique
  [0x1d173, 0x1d17a], // formatage musical
];

export const ERREUR_NOM_VIDE = "Donne un nom à ta table.";
export const ERREUR_NOM_CARACTERES_INVISIBLES = "Le nom contient des caractères invisibles.";
export const ERREUR_NOM_TROP_LONG = `Le nom ne doit pas dépasser ${LONGUEUR_MAX_NOM} caractères.`;

export type ResultatNom = { ok: true; nom: string } | { ok: false; erreur: string };

function estInvisible(pointDeCode: number): boolean {
  return PLAGES_CARACTERES_INVISIBLES.some(([debut, fin]) => pointDeCode >= debut && pointDeCode <= fin);
}

// On retire les espaces autour avant de juger : un nom fait d'espaces serait invisible dans la liste
// des tables, et des espaces de fin ne doivent pas faire dépasser la limite.
// La longueur compte des points de code (comme `char_length` côté base), pas des unités UTF-16 :
// sinon un emoji compterait double et un nom de 35 emoji serait refusé à tort.
export function validerNom(nom: string): ResultatNom {
  const nomNettoye = nom.trim();
  if (nomNettoye === "") return { ok: false, erreur: ERREUR_NOM_VIDE };
  const pointsDeCode = Array.from(nomNettoye, (caractere) => caractere.codePointAt(0) ?? 0);
  if (pointsDeCode.some(estInvisible)) return { ok: false, erreur: ERREUR_NOM_CARACTERES_INVISIBLES };
  if (pointsDeCode.length > LONGUEUR_MAX_NOM) return { ok: false, erreur: ERREUR_NOM_TROP_LONG };
  return { ok: true, nom: nomNettoye };
}
