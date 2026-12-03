// Tests du composant Parchemin : la feuille de fond d'un écran, qui porte son contenu.
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Parchemin } from "@/components/design-system/Parchemin";

afterEach(cleanup);

describe("Parchemin", () => {
  it("affiche son contenu", () => {
    render(
      <Parchemin>
        <p>Bienvenue à la table.</p>
      </Parchemin>,
    );

    expect(screen.getByText("Bienvenue à la table.")).toBeDefined();
  });
});
