// Tests du code d'invitation : 10 lettres et chiffres, tirés avec le hasard injecté.
import { describe, expect, it } from "vitest";
import { genererCodeInvitation } from "@/services/tables/code-invitation";
import { hasardPrevisible } from "./depot-tables-en-memoire";

describe("genererCodeInvitation", () => {
  it("fait 10 caractères, lettres et chiffres seulement", () => {
    const code = genererCodeInvitation(hasardPrevisible([0.1, 0.5, 0.99, 0.3]));
    expect(code).toMatch(/^[A-Za-z0-9]{10}$/);
  });

  it("est entièrement déterminé par le hasard injecté", () => {
    const hasard = () => hasardPrevisible([0.2, 0.7, 0.4, 0.9, 0.05]);
    expect(genererCodeInvitation(hasard())).toBe(genererCodeInvitation(hasard()));
  });

  it("change quand le hasard change", () => {
    const un = genererCodeInvitation(hasardPrevisible([0.1, 0.2, 0.3]));
    const autre = genererCodeInvitation(hasardPrevisible([0.6, 0.7, 0.8]));
    expect(un).not.toBe(autre);
  });

  it("utilise tout l'alphabet, du premier au dernier caractère", () => {
    expect(genererCodeInvitation(() => 0)).toBe("A".repeat(10));
    expect(genererCodeInvitation(() => 0.999999)).toBe("9".repeat(10));
  });

  it("rend des caractères différents quand le hasard monte", () => {
    const code = genererCodeInvitation(hasardPrevisible([0.5 / 62, 1.5 / 62, 26.5 / 62, 52.5 / 62]));
    expect(code.slice(0, 4)).toBe("ABa0");
  });
});
