// Tests du formulaire de création : il affiche l'erreur du service sous le champ et garde la saisie.
import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { FormulaireCreationTable, type EtatFormulaire } from "@/components/tables/FormulaireCreationTable";

afterEach(cleanup);

// Une action qui renvoie ce que renverrait le serveur : on teste l'affichage, pas le serveur.
async function actionEnErreur(_etat: EtatFormulaire, donnees: FormData): Promise<EtatFormulaire> {
  return { erreur: "Le nom ne doit pas dépasser 60 caractères.", nom: String(donnees.get("nom")) };
}

describe("FormulaireCreationTable", () => {
  it("propose le champ « Nom de la table » et le bouton « Créer la table »", () => {
    render(<FormulaireCreationTable action={actionEnErreur} />);

    expect(screen.getByLabelText("Nom de la table")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Créer la table" })).toBeTruthy();
  });

  it("n'affiche aucune erreur au départ", () => {
    render(<FormulaireCreationTable action={actionEnErreur} />);

    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByLabelText("Nom de la table").getAttribute("aria-invalid")).toBeNull();
  });

  it("affiche l'erreur reçue sous le champ et garde la saisie", async () => {
    render(<FormulaireCreationTable action={actionEnErreur} />);
    const saisie = screen.getByLabelText("Nom de la table") as HTMLInputElement;

    fireEvent.change(saisie, { target: { value: "La Crypte oubliée" } });
    await act(async () => {
      fireEvent.submit(saisie.form as HTMLFormElement);
    });

    expect(screen.getByText("Le nom ne doit pas dépasser 60 caractères.")).toBeTruthy();
    expect(saisie.getAttribute("aria-invalid")).toBe("true");
    expect((screen.getByLabelText("Nom de la table") as HTMLInputElement).value).toBe("La Crypte oubliée");
  });
});
