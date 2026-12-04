// Tests de la base seule, sans passer par le service ni le dépôt : un client peut appeler l'API
// Supabase directement, la base doit donc refuser d'elle-même un nom aux caractères invisibles
// (issue #18) et un code d'invitation d'une autre longueur que celle du service (issue #15).
import { beforeAll, describe, expect, it } from "vitest";
import { LONGUEUR_CODE } from "@/services/tables/code-invitation";
import { PLAGES_CARACTERES_INVISIBLES } from "@/services/tables/nom-de-table";
import { nouveauVisiteur, type Visiteur } from "./visiteurs";

const REFUS_CONTRAINTE = "23514";
const POINT_DE_CODE_NUL = 0x0000;

// Un seul visiteur pour tout le fichier : chaque connexion anonyme compte dans le quota de la base.
let visiteur: Visiteur;
beforeAll(async () => {
  visiteur = await nouveauVisiteur();
});

// Un code d'invitation de la longueur voulue, différent à chaque appel (le code est unique en base).
function codeDeLongueur(longueur: number): string {
  return crypto.randomUUID().replaceAll("-", "").padEnd(longueur, "a").slice(0, longueur);
}

// Écrit directement dans la base et renvoie le code de l'erreur, ou null si la ligne est acceptée.
async function codeDeLErreur(nom: string, code = codeDeLongueur(LONGUEUR_CODE)): Promise<string | null> {
  const { error } = await visiteur.client.from("tables").insert({ nom, code_invitation: code });
  return error?.code ?? null;
}

// Le caractère est placé entre deux lettres : le nom ne peut pas être rogné par btrim.
function nomAvec(pointDeCode: number): string {
  return `La${String.fromCodePoint(pointDeCode)}crypte`;
}

function notationUnicode(pointDeCode: number): string {
  return `U+${pointDeCode.toString(16).toUpperCase().padStart(4, "0")}`;
}

// Bornes de chaque plage de la liste du service. U+0000 est exclu : Postgres ne peut pas stocker
// ce caractère dans un texte, il n'a donc rien à refuser.
const BORNES_DES_PLAGES = [
  ...new Set(PLAGES_CARACTERES_INVISIBLES.flat().filter((pointDeCode) => pointDeCode !== POINT_DE_CODE_NUL)),
];

describe("Base · caractères invisibles dans le nom d'une table", () => {
  it.each([
    ["un contrôle C0 (tabulation)", 0x0009],
    ["DEL", 0x007f],
    ["un contrôle C1", 0x0085],
    ["un tiret conditionnel", 0x00ad],
    ["la marque de lettre arabe", 0x061c],
    ["un séparateur de voyelle mongol", 0x180e],
    ["une espace de largeur nulle", 0x200b],
    ["une marque de sens d'écriture", 0x200f],
    ["l'inversion du sens d'écriture", 0x202e],
    ["un joint de mot", 0x2060],
    ["un isolat bidirectionnel", 0x2066],
    ["la marque d'ordre des octets", 0xfeff],
  ])("refuse un nom avec %s", async (_cas, pointDeCode) => {
    expect(await codeDeLErreur(nomAvec(pointDeCode))).toBe(REFUS_CONTRAINTE);
  });

  it("accepte un emoji composé avec le liant U+200D", async () => {
    expect(await codeDeLErreur("Famille 👨\u200d👩\u200d👧")).toBeNull();
  });

  // Le sélecteur de variante U+FE0F est permis : sans lui, l'emoji coeur s'afficherait en texte.
  it("accepte l'emoji coeur avec son sélecteur de variante", async () => {
    expect(await codeDeLErreur("Coeur ❤\uFE0F")).toBeNull();
  });

  it("accepte un nom avec le liant U+200C", async () => {
    expect(await codeDeLErreur(nomAvec(0x200c))).toBeNull();
  });

  // Garde la liste de la base liée à celle du service : si l'une change sans l'autre, ce test casse.
  it.each(BORNES_DES_PLAGES.map((pointDeCode) => [notationUnicode(pointDeCode), pointDeCode] as const))(
    "refuse la borne %s d'une plage du service",
    async (_notation, pointDeCode) => {
      expect(await codeDeLErreur(nomAvec(pointDeCode))).toBe(REFUS_CONTRAINTE);
    },
  );

  // Le caractère juste en dehors d'une plage (sauf s'il est dans une autre) reste permis : la base
  // ne doit pas refuser plus large que le service.
  it("accepte le caractère juste avant et juste après chaque plage du service", async () => {
    const estRefuse = (pointDeCode: number) =>
      PLAGES_CARACTERES_INVISIBLES.some(([debut, fin]) => pointDeCode >= debut && pointDeCode <= fin);
    const voisins = new Set(PLAGES_CARACTERES_INVISIBLES.flatMap(([debut, fin]) => [debut - 1, fin + 1]));
    const permis = [...voisins].filter((pointDeCode) => pointDeCode > 0x20 && !estRefuse(pointDeCode));

    const codes = await Promise.all(permis.map((pointDeCode) => codeDeLErreur(nomAvec(pointDeCode))));

    expect(codes).toEqual(permis.map(() => null));
  });
});

// LONGUEUR_CODE (service) et le {10} de la contrainte de la base doivent rester égaux.
describe("Base · longueur du code d'invitation", () => {
  it("accepte un code de LONGUEUR_CODE caractères", async () => {
    expect(await codeDeLErreur("La crypte", codeDeLongueur(LONGUEUR_CODE))).toBeNull();
  });

  it("refuse un code d'un caractère de plus", async () => {
    expect(await codeDeLErreur("La crypte", codeDeLongueur(LONGUEUR_CODE + 1))).toBe(REFUS_CONTRAINTE);
  });
});
