// Tests du LienInvitation : le lien s'affiche, se copie dans le presse-papiers, et la copie est
// confirmée d'une façon annoncée aux lecteurs d'écran (accessibilité minimale, règle 01).
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LienInvitation } from "@/components/design-system/LienInvitation";

const LIEN = "http://localhost:3000/invitation/abc123";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function simulerPressePapiers(ecrire: (texte: string) => Promise<void>) {
  vi.stubGlobal("navigator", { clipboard: { writeText: ecrire } });
}

describe("LienInvitation", () => {
  it("montre le lien dans un champ en lecture seule, avec son libellé", () => {
    render(<LienInvitation lien={LIEN} />);

    const champ = screen.getByLabelText("Lien d'invitation") as HTMLInputElement;

    expect(champ.value).toBe(LIEN);
    expect(champ.readOnly).toBe(true);
  });

  it("copie le lien dans le presse-papiers et le confirme dans une zone annoncée", async () => {
    const ecrire = vi.fn(() => Promise.resolve());
    simulerPressePapiers(ecrire);
    render(<LienInvitation lien={LIEN} />);

    fireEvent.click(screen.getByRole("button", { name: "Copier le lien" }));

    expect(await screen.findByText("Lien copié.")).toBeTruthy();
    expect(ecrire).toHaveBeenCalledWith(LIEN);
    expect(screen.getByRole("status").textContent).toBe("Lien copié.");
  });

  it("n'annonce rien tant que le lien n'est pas copié", () => {
    render(<LienInvitation lien={LIEN} />);

    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("dit quand la copie est refusée par le navigateur", async () => {
    simulerPressePapiers(() => Promise.reject(new Error("refusé")));
    render(<LienInvitation lien={LIEN} />);

    fireEvent.click(screen.getByRole("button", { name: "Copier le lien" }));

    expect(await screen.findByText("Copie impossible : sélectionne le lien et copie-le à la main.")).toBeTruthy();
  });
});
