// Tests de la validation du nom d'une table (lot 1, critère 3).
import { describe, expect, it } from "vitest";
import { validerNom } from "@/services/tables/nom-de-table";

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
