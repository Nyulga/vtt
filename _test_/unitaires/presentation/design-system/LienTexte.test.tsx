// Tests du composant LienTexte : un vrai lien de navigation, stylé par le design system
// (et non par le violet du navigateur).
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { LienTexte } from "@/components/design-system/LienTexte";

afterEach(cleanup);

describe("LienTexte", () => {
  it("est un lien avec son texte et sa destination", () => {
    render(<LienTexte href="/accueil">Retour</LienTexte>);

    const lien = screen.getByRole("link", { name: "Retour" });
    expect(lien.getAttribute("href")).toBe("/accueil");
  });

  it("porte la classe de style du design system", () => {
    render(<LienTexte href="/">Retour</LienTexte>);

    expect(screen.getByRole("link").className).toContain("lien");
  });
});
