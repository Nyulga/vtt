// Tests du composant Champ : un libellé toujours relié à sa saisie, et une aide ou une erreur
// annoncées aux lecteurs d'écran (accessibilité minimale, règle 01).
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Champ } from "@/components/design-system/Champ";

afterEach(cleanup);

describe("Champ", () => {
  it("relie le libellé à la saisie", () => {
    render(<Champ libelle="Nom de la table" name="nom" />);

    const saisie = screen.getByLabelText("Nom de la table");

    expect(saisie.tagName).toBe("INPUT");
    expect(saisie.getAttribute("name")).toBe("nom");
  });

  it("annonce l'erreur et marque la saisie comme invalide", () => {
    render(<Champ libelle="Nom de la table" name="nom" erreur="Le nom est obligatoire." />);

    const saisie = screen.getByLabelText("Nom de la table");
    const erreur = screen.getByText("Le nom est obligatoire.");

    expect(saisie.getAttribute("aria-invalid")).toBe("true");
    expect(saisie.getAttribute("aria-describedby")).toContain(erreur.id);
  });

  it("relie l'aide à la saisie, sans la marquer invalide", () => {
    render(<Champ libelle="Nom de la table" name="nom" aide="60 caractères au plus." />);

    const saisie = screen.getByLabelText("Nom de la table");
    const aide = screen.getByText("60 caractères au plus.");

    expect(saisie.getAttribute("aria-invalid")).toBeNull();
    expect(saisie.getAttribute("aria-describedby")).toContain(aide.id);
  });
});
