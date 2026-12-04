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

// Constat de revue de l'issue #18 : des caractères de remplissage, invisibles à l'écran, donnaient un nom vide.
// Les caractères sont écrits en échappements : un invisible tel quel serait introuvable dans la source.
describe("validerNom : caractères de remplissage invisibles", () => {
  it.each([
    ["un joint de graphème (U+034F)", "Cr\u034fypte"],
    ["un remplissage hangul initial (U+115F)", "Cr\u115fypte"],
    ["un remplissage hangul médian (U+1160)", "Cr\u1160ypte"],
    ["une voyelle khmère invisible (U+17B4)", "Cr\u17b4ypte"],
    ["une voyelle khmère invisible (U+17B5)", "Cr\u17b5ypte"],
    ["un sélecteur de variante mongol (U+180B)", "Cr\u180bypte"],
    ["un sélecteur de variante mongol (U+180C)", "Cr\u180cypte"],
    ["un sélecteur de variante mongol (U+180D)", "Cr\u180dypte"],
    ["un séparateur de voyelle mongol (U+180E)", "Cr\u180eypte"],
    ["un sélecteur de variante mongol (U+180F)", "Cr\u180fypte"],
    ["un braille vide (U+2800)", "Cr\u2800ypte"],
    ["un remplissage hangul (U+3164)", "Cr\u3164ypte"],
    ["un remplissage hangul demi-chasse (U+FFA0)", "Cr\uffa0ypte"],
  ])("refuse un nom contenant %s", (_cas, nom) => {
    expect(validerNom(nom)).toEqual({ ok: false, erreur: ERREUR_NOM_CARACTERES_INVISIBLES });
  });

  it("refuse un nom fait du seul remplissage hangul U+3164", () => {
    expect(validerNom("\u3164")).toEqual({ ok: false, erreur: ERREUR_NOM_CARACTERES_INVISIBLES });
  });

  it("garde acceptés les voisins visibles des plages (U+1810, U+2801)", () => {
    // Chiffre mongol zéro et braille point 1 : visibles, donc légitimes.
    expect(validerNom("\u1810")).toEqual({ ok: true, nom: "\u1810" });
    expect(validerNom("\u2801")).toEqual({ ok: true, nom: "\u2801" });
  });
});

// Issue #18, option A : on ferme la famille connue des caractères de formatage invisibles.
// Seules les bornes de chaque plage sont testées ; tout est en échappements, jamais d'invisible écrit tel quel.
describe("validerNom : autres caractères de formatage invisibles", () => {
  it.each([
    ["un formatage abandonné, borne basse (U+206A)", "Cr\u206aypte"],
    ["un formatage abandonné, borne haute (U+206F)", "Cr\u206fypte"],
    ["une annotation interlinéaire, borne basse (U+FFF9)", "Cr\ufff9ypte"],
    ["une annotation interlinéaire, borne haute (U+FFFB)", "Cr\ufffbypte"],
    ["un formatage sténographique, borne basse (U+1BCA0)", "Cr\u{1BCA0}ypte"],
    ["un formatage sténographique, borne haute (U+1BCA3)", "Cr\u{1BCA3}ypte"],
    ["un formatage musical, borne basse (U+1D173)", "Cr\u{1D173}ypte"],
    ["un formatage musical, borne haute (U+1D17A)", "Cr\u{1D17A}ypte"],
  ])("refuse un nom contenant %s", (_cas, nom) => {
    expect(validerNom(nom)).toEqual({ ok: false, erreur: ERREUR_NOM_CARACTERES_INVISIBLES });
  });

  it("garde acceptés les voisins visibles des plages (U+2070, U+FFFC, U+1BC9F, U+1BCA4, U+1D172, U+1D17B)", () => {
    // Exposant zéro, caractère de remplacement d'objet, puis les voisins hors plage des deux écritures spéciales.
    for (const voisin of ["\u2070", "\ufffc", "\u{1BC9F}", "\u{1BCA4}", "\u{1D172}", "\u{1D17B}"]) {
      expect(validerNom(voisin)).toEqual({ ok: true, nom: voisin });
    }
  });

  it("compte un caractère hors BMP pour un seul : 60 caractères sténographiques visibles passent", () => {
    // U+1BC9F est visible (point de code hors BMP, deux unités UTF-16) : la limite compte des points de code.
    const nom = "\u{1BC9F}".repeat(60);
    expect(validerNom(nom)).toEqual({ ok: true, nom });
    expect(validerNom(`${nom}\u{1BC9F}`)).toEqual({ ok: false, erreur: NOM_TROP_LONG });
  });
});

// Ces caractères sont invisibles mais indispensables aux emoji : les refuser casserait des noms légitimes.
describe("validerNom : caractères invisibles légitimes pour les emoji", () => {
  it.each([
    ["un emoji avec sélecteur de variante (U+2764 U+FE0F)", "\u2764\ufe0f"],
    ["tous les sélecteurs de variante U+FE00 à U+FE0F", "a\ufe00\ufe01\ufe0e\ufe0f"],
    ["un drapeau à étiquettes (Écosse)", "\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}"],
    ["les bornes des étiquettes U+E0000 et U+E007F", "a\u{E0000}\u{E007F}"],
  ])("accepte %s", (_cas, nom) => {
    expect(validerNom(nom)).toEqual({ ok: true, nom });
  });
});
