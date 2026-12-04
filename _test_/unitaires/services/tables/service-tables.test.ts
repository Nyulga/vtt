// Tests du service des tables (lot 1) : création validée, puis ouverture avec lien d'invitation.
import { beforeEach, describe, expect, it } from "vitest";
import { creerServiceTables } from "@/services/tables/service-tables";
import { DepotTablesEnMemoire, MENEUR_DU_FAUX_DEPOT, hasardPrevisible } from "./depot-tables-en-memoire";

const ORIGINE = "https://vtt.exemple";
const HASARD = [0.1, 0.4, 0.8, 0.25, 0.6];

describe("creerTable", () => {
  let depot: DepotTablesEnMemoire;
  let service: ReturnType<typeof creerServiceTables>;

  beforeEach(() => {
    depot = new DepotTablesEnMemoire();
    service = creerServiceTables({ depot, hasard: hasardPrevisible(HASARD) });
  });

  it("crée la table avec le nom donné et un code d'invitation", async () => {
    const resultat = await service.creerTable("La crypte");

    expect(resultat.ok).toBe(true);
    if (!resultat.ok) return;
    expect(resultat.table.nom).toBe("La crypte");
    expect(resultat.table.meneurId).toBe(MENEUR_DU_FAUX_DEPOT);
    expect(resultat.table.codeInvitation).toMatch(/^[A-Za-z0-9]{10}$/);
    expect(depot.tables).toHaveLength(1);
  });

  it("enregistre le nom sans les espaces autour", async () => {
    await service.creerTable("  La crypte  ");

    expect(depot.tables[0].nom).toBe("La crypte");
  });

  it("tire le code d'invitation avec le hasard injecté", async () => {
    const autre = creerServiceTables({ depot: new DepotTablesEnMemoire(), hasard: hasardPrevisible(HASARD) });

    const [a, b] = await Promise.all([service.creerTable("A"), autre.creerTable("A")]);

    expect(a.ok && b.ok && a.table.codeInvitation === b.table.codeInvitation).toBe(true);
  });

  it.each([
    ["vide", "", "Donne un nom à ta table."],
    ["fait d'espaces", "   ", "Donne un nom à ta table."],
    ["de 61 caractères", "a".repeat(61), "Le nom ne doit pas dépasser 60 caractères."],
  ])("refuse un nom %s sans appeler le dépôt", async (_cas, nom, erreur) => {
    const resultat = await service.creerTable(nom);

    expect(resultat).toEqual({ ok: false, erreur });
    expect(depot.appelsACreer).toBe(0);
  });

  it("accepte un nom de 60 caractères tout juste", async () => {
    const resultat = await service.creerTable("a".repeat(60));

    expect(resultat.ok).toBe(true);
    expect(depot.appelsACreer).toBe(1);
  });
});

describe("ouvrirTable", () => {
  it("donne le nom, le meneur et le lien d'invitation de la table", async () => {
    const depot = new DepotTablesEnMemoire();
    const service = creerServiceTables({ depot, hasard: hasardPrevisible(HASARD) });
    const creation = await service.creerTable("La crypte");
    if (!creation.ok) throw new Error(creation.erreur);

    const table = await service.ouvrirTable(creation.table.id, ORIGINE);

    expect(table).toEqual({
      id: creation.table.id,
      nom: "La crypte",
      meneurId: MENEUR_DU_FAUX_DEPOT,
      lienInvitation: `${ORIGINE}/rejoindre/${creation.table.codeInvitation}`,
    });
  });

  it("rend null quand la table n'existe pas", async () => {
    const service = creerServiceTables({ depot: new DepotTablesEnMemoire(), hasard: hasardPrevisible(HASARD) });

    expect(await service.ouvrirTable("absente", ORIGINE)).toBeNull();
  });
});
