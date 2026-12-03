// Tests du composant TitrePage : un vrai titre, au niveau demandé, pour la navigation au clavier
// et aux lecteurs d'écran.
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TitrePage } from "@/components/design-system/TitrePage";

afterEach(cleanup);

describe("TitrePage", () => {
  it("est un titre de niveau 1 par défaut", () => {
    render(<TitrePage>La crypte</TitrePage>);

    expect(screen.getByRole("heading", { level: 1, name: "La crypte" })).toBeDefined();
  });

  it("prend le niveau demandé", () => {
    render(<TitrePage niveau={2}>Convives</TitrePage>);

    expect(screen.getByRole("heading", { level: 2, name: "Convives" })).toBeDefined();
  });
});
