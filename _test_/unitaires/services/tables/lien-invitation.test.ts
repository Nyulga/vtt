// Tests du lien d'invitation : <origine>/rejoindre/<code>.
import { describe, expect, it } from "vitest";
import { construireLienInvitation } from "@/services/tables/lien-invitation";

describe("construireLienInvitation", () => {
  it("assemble l'origine, /rejoindre/ et le code", () => {
    expect(construireLienInvitation("https://vtt.exemple", "aB3dE5gH7j")).toBe("https://vtt.exemple/rejoindre/aB3dE5gH7j");
  });

  it("n'ajoute pas de double barre quand l'origine finit par une barre", () => {
    expect(construireLienInvitation("https://vtt.exemple/", "aB3dE5gH7j")).toBe("https://vtt.exemple/rejoindre/aB3dE5gH7j");
  });
});
