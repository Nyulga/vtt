// Tests du composant Bouton : par défaut il ne soumet pas de formulaire par accident.
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Bouton } from "@/components/design-system/Bouton";

afterEach(cleanup);

describe("Bouton", () => {
  it("est un simple bouton par défaut, avec son libellé", () => {
    render(<Bouton>Créer la table</Bouton>);

    const bouton = screen.getByRole("button", { name: "Créer la table" });

    expect(bouton.getAttribute("type")).toBe("button");
  });

  it("soumet le formulaire quand on le demande", () => {
    render(<Bouton type="submit">Lancer</Bouton>);

    expect(screen.getByRole("button", { name: "Lancer" }).getAttribute("type")).toBe("submit");
  });

  it("garde son rôle de bouton dans le style bois", () => {
    render(<Bouton variante="bois">Fermer le grimoire</Bouton>);

    expect(screen.getByRole("button", { name: "Fermer le grimoire" })).toBeDefined();
  });
});
