// Tests de la validation du nom d'une table (lot 1, critère 3).
import { describe, expect, it } from "vitest";
import { ERREUR_NOM_CARACTERES_INVISIBLES, validerNom } from "@/services/tables/nom-de-table";

const NOM_VIDE = "Donne un nom à ta table.";
const NOM_TROP_LONG = "Le nom ne doit pas dépasser 60 caractères.";

describe("validerNom", () => {
  it.each([
    ["vide", ""],
    ["fait d'espaces", "   "],
    ["fait de tabulations et de retours", " \t\n "],
  ])("refuse un nom %s", (_cas, nom) => {
    expect(validerNom(nom)).toEqual({ ok: false, erreur: NOM_VIDE });
  });

  it("accepte un nom de 60 caractères tout juste", () => {
    const nom = "a".repeat(60);
    expect(validerNom(nom)).toEqual({ ok: true, nom });
  });

  it("refuse un nom de 61 caractères", () => {
    expect(validerNom("a".repeat(61))).toEqual({ ok: false, erreur: NOM_TROP_LONG });
  });

  it("retire les espaces autour du nom", () => {
    expect(validerNom("  La crypte  ")).toEqual({ ok: true, nom: "La crypte" });
  });

  it("compte la longueur après avoir retiré les espaces autour", () => {
    expect(validerNom(`  ${"a".repeat(60)}  `)).toEqual({ ok: true, nom: "a".repeat(60) });
  });

  it("garde les espaces à l'intérieur du nom", () => {
    expect(validerNom("La  crypte")).toEqual({ ok: true, nom: "La  crypte" });
  });
});

// Issue #11 : la base compte des caractères (points de code), pas des unités UTF-16.
describe("validerNom : longueur en points de code", () => {
  it("accepte 60 emoji (120 unités UTF-16)", () => {
    const nom = "😀".repeat(60);
    expect(validerNom(nom)).toEqual({ ok: true, nom });
  });

  it("refuse 61 emoji", () => {
    expect(validerNom("😀".repeat(61))).toEqual({ ok: false, erreur: NOM_TROP_LONG });
  });
});

// Issue #18 : caractères invisibles ou qui inversent le sens d'écriture, risque d'usurpation à l'affichage.
describe("validerNom : caractères invisibles", () => {
  it.each([
    ["un contrôle (U+0007)", "Cr\u0007ypte"],
    ["un contrôle C1 (U+0085)", "Cr\u0085ypte"],
    ["DEL (U+007F)", "Cr\u007Fypte"],
    ["une inversion du sens d'écriture (U+202E)", "Cr\u202eypte"],
    ["une marque de sens (U+200F)", "Cr\u200fypte"],
    ["un isolat de sens (U+2067)", "Cr\u2067ypte"],
    ["une marque de lettre arabe (U+061C)", "Cr\u061cypte"],
    ["une espace de largeur nulle (U+200B)", "Cr\u200bypte"],
    ["un tiret conditionnel (U+00AD)", "Cr\u00adypte"],
    ["un séparateur invisible (U+2063)", "Cr\u2063ypte"],
    ["un BOM (U+FEFF)", "Cr\ufeffypte"],
    ["un invisible placé en bordure", "\u200bcrypte"],
  ])("refuse un nom contenant %s", (_cas, nom) => {
    expect(validerNom(nom)).toEqual({ ok: false, erreur: ERREUR_NOM_CARACTERES_INVISIBLES });
  });

  it("refuse un nom fait uniquement d'invisibles, comme invisible", () => {
    expect(validerNom("\u200b\u200b")).toEqual({ ok: false, erreur: ERREUR_NOM_CARACTERES_INVISIBLES });
  });

  it("juge d'abord le nom vide, avant les invisibles", () => {
    expect(validerNom("   ")).toEqual({ ok: false, erreur: NOM_VIDE });
  });

  it("juge les invisibles avant la longueur", () => {
    expect(validerNom(`${"a".repeat(61)}\u200b`)).toEqual({ ok: false, erreur: ERREUR_NOM_CARACTERES_INVISIBLES });
  });

  it("accepte un emoji composé, qui contient des liants U+200D", () => {
    const nom = "Famille 👨\u200d👩\u200d👧";
    expect(validerNom(nom)).toEqual({ ok: true, nom });
  });

  it("accepte le liant sans chasse U+200C", () => {
    const nom = "می\u200cخواهم";
    expect(validerNom(nom)).toEqual({ ok: true, nom });
  });
});
