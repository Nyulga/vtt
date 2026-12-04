// Test de l'écran d'une table absente ou qui n'est pas au visiteur : message clair et retour à l'accueil.
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TableIntrouvable } from "@/components/tables/TableIntrouvable";

afterEach(cleanup);

describe("TableIntrouvable", () => {
  it("explique que la table n'existe pas ou n'est pas au visiteur", () => {
    render(<TableIntrouvable />);

    expect(screen.getByText("Cette table n'existe pas, ou elle n'est pas à toi.")).toBeTruthy();
  });

  it("a un seul titre de niveau 1", () => {
    render(<TableIntrouvable />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("propose un lien de retour à l'accueil", () => {
    render(<TableIntrouvable />);

    expect(screen.getByRole("link", { name: "Retour à l'accueil" }).getAttribute("href")).toBe("/");
  });
});
