// Tests de la page d'erreur : message sobre, nouvelle tentative, retour à l'accueil, et jamais
// le message technique de l'erreur à l'écran (il pourrait révéler des détails internes).
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Erreur from "@/app/error";
import { PageErreur } from "@/components/erreurs/PageErreur";

afterEach(cleanup);

describe("PageErreur", () => {
  it("a un seul titre de niveau 1", () => {
    render(<PageErreur nouvelleTentative={() => undefined} />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Une erreur est survenue");
  });

  it("explique la situation en une phrase", () => {
    render(<PageErreur nouvelleTentative={() => undefined} />);

    expect(screen.getByText("La page n'a pas pu s'afficher. Réessaie, ou retourne à l'accueil.")).toBeTruthy();
  });

  it("relance la page quand on clique sur Réessayer", () => {
    const nouvelleTentative = vi.fn();
    render(<PageErreur nouvelleTentative={nouvelleTentative} />);

    fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));

    expect(nouvelleTentative).toHaveBeenCalledTimes(1);
  });

  it("propose un lien de retour à l'accueil", () => {
    render(<PageErreur nouvelleTentative={() => undefined} />);

    expect(screen.getByRole("link", { name: "Retour à l'accueil" }).getAttribute("href")).toBe("/");
  });
});

describe("app/error.tsx", () => {
  it("n'affiche jamais le message technique et branche Réessayer sur retry", () => {
    const retry = vi.fn();
    render(<Erreur error={new Error("connexion refusée sur db.interne:5432")} retry={retry} />);

    expect(screen.queryByText(/db\.interne/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
