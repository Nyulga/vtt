// Tests du composant Champ : un libellé toujours relié à sa saisie, et une aide ou une erreur
// annoncées aux lecteurs d'écran (accessibilité minimale, règle 01).
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Champ } from "@/components/design-system/Champ";

afterEach(cleanup);

// Ce qu'un lecteur d'écran annonce en plus du libellé : le texte des éléments que désigne
// aria-describedby, dans l'ordre.
function descriptionAnnoncee(saisie: HTMLElement): string[] {
  const ids = saisie.getAttribute("aria-describedby")?.split(" ") ?? [];
  return ids.map((id) => document.getElementById(id)?.textContent ?? `(id introuvable : ${id})`);
}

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

    expect(saisie.getAttribute("aria-invalid")).toBe("true");
    expect(descriptionAnnoncee(saisie)).toEqual(["Le nom est obligatoire."]);
  });

  it("annonce l'aide, sans marquer la saisie invalide", () => {
    render(<Champ libelle="Nom de la table" name="nom" aide="60 caractères au plus." />);

    const saisie = screen.getByLabelText("Nom de la table");

    expect(saisie.getAttribute("aria-invalid")).toBeNull();
    expect(descriptionAnnoncee(saisie)).toEqual(["60 caractères au plus."]);
  });

  it("annonce l'aide puis l'erreur quand il y a les deux", () => {
    render(<Champ libelle="Nom" name="nom" aide="60 caractères au plus." erreur="Trop long." />);

    expect(descriptionAnnoncee(screen.getByLabelText("Nom"))).toEqual(["60 caractères au plus.", "Trop long."]);
  });

  it("garde le libellé relié quand on lui donne son propre id", () => {
    render(<Champ libelle="Nom de la table" name="nom" id="nom-table" />);

    expect(screen.getByLabelText("Nom de la table").id).toBe("nom-table");
  });

  it("ajoute ses descriptions à celle qu'on lui passe, sans la perdre", () => {
    render(
      <>
        <p id="consigne">Choisis un nom que tes joueurs reconnaîtront.</p>
        <Champ libelle="Nom" name="nom" aria-describedby="consigne" erreur="Trop long." />
      </>,
    );

    expect(descriptionAnnoncee(screen.getByLabelText("Nom"))).toEqual([
      "Choisis un nom que tes joueurs reconnaîtront.",
      "Trop long.",
    ]);
  });
});
