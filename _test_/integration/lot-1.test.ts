// Tests d'intégration du lot 1 · Créer une table et obtenir son lien (lots.md, issue #1).
// Un test par critère d'acceptation, à travers l'assemblage, le service et la vraie couche
// données sur la base locale (ADR 004) ; puis un test de refus par règle d'accès (RLS, règle 03),
// directement contre la base, sans passer par le service.
import { describe, expect, it } from "vitest";
import { creerServicesTables } from "@/composition/tables";
import { nouveauVisiteur, visiteurSansConnexion, type Visiteur } from "./visiteurs";

const ORIGINE = "https://vtt.exemple";
const LIEN_INVITATION = /^https:\/\/vtt\.exemple\/rejoindre\/[A-Za-z0-9]{10}$/;
const NOM_VIDE = "Donne un nom à ta table.";
const NOM_TROP_LONG = "Le nom ne doit pas dépasser 60 caractères.";
const REFUS_RLS = "42501";
const REFUS_CONTRAINTE = "23514";

async function nombreDeTables(visiteur: Visiteur): Promise<number> {
  const { count, error } = await visiteur.client.from("tables").select("id", { count: "exact", head: true });
  if (error) throw new Error(`Lecture des tables impossible : ${error.message}`);
  return count ?? 0;
}

// Un code d'invitation de 10 lettres et chiffres, différent à chaque appel (le code est unique en base).
function codeDeTest(): string {
  return crypto.randomUUID().replaceAll("-", "").slice(0, 10);
}

// Le meneur A crée sa table directement dans la base : point de départ des tests de refus.
async function tableDirecteDe(meneur: Visiteur): Promise<string> {
  const { data, error } = await meneur.client
    .from("tables")
    .insert({ nom: "La crypte", code_invitation: codeDeTest() })
    .select("id, meneur_id")
    .single();
  expect(error).toBeNull();
  expect(data?.meneur_id).toBe(meneur.id);
  return data!.id;
}

describe("Lot 1 · critère 1 : créer une table nommée « La crypte »", () => {
  it("crée la table, et le visiteur en est le meneur", async () => {
    const visiteur = await nouveauVisiteur();

    const resultat = await creerServicesTables(visiteur.client).creerTable("La crypte");

    expect(resultat.ok).toBe(true);
    if (!resultat.ok) return;
    expect(resultat.table.nom).toBe("La crypte");
    expect(resultat.table.meneurId).toBe(visiteur.id);
    expect(await nombreDeTables(visiteur)).toBe(1);
  });
});

describe("Lot 1 · critère 2 : le meneur voit un lien d'invitation unique", () => {
  it("donne au meneur qui ouvre sa table un lien vers /rejoindre/<code>", async () => {
    const visiteur = await nouveauVisiteur();
    const services = creerServicesTables(visiteur.client);
    const creation = await services.creerTable("La crypte");
    if (!creation.ok) throw new Error(creation.erreur);

    const table = await services.ouvrirTable(creation.table.id, ORIGINE);

    expect(table?.nom).toBe("La crypte");
    expect(table?.lienInvitation).toMatch(LIEN_INVITATION);
  });

  it("donne un lien différent à chaque table", async () => {
    const visiteur = await nouveauVisiteur();
    const services = creerServicesTables(visiteur.client);
    const premiere = await services.creerTable("La crypte");
    const seconde = await services.creerTable("La crypte");
    if (!premiere.ok || !seconde.ok) throw new Error("Création impossible");

    const liens = await Promise.all([
      services.ouvrirTable(premiere.table.id, ORIGINE),
      services.ouvrirTable(seconde.table.id, ORIGINE),
    ]);

    expect(liens[0]?.lienInvitation).toMatch(LIEN_INVITATION);
    expect(liens[0]?.lienInvitation).not.toBe(liens[1]?.lienInvitation);
  });
});

describe("Lot 1 · critère 3 : un nom vide ou trop long est refusé avec sa raison", () => {
  it.each([
    ["vide", "", NOM_VIDE],
    ["fait d'espaces", "   ", NOM_VIDE],
    ["de 61 caractères", "a".repeat(61), NOM_TROP_LONG],
  ])("refuse un nom %s, sans créer de table", async (_cas, nom, message) => {
    const visiteur = await nouveauVisiteur();

    const resultat = await creerServicesTables(visiteur.client).creerTable(nom);

    expect(resultat).toEqual({ ok: false, erreur: message });
    expect(await nombreDeTables(visiteur)).toBe(0);
  });

  it("accepte un nom de 60 caractères tout juste, sans les espaces autour", async () => {
    const visiteur = await nouveauVisiteur();
    const nom = "b".repeat(60);

    const resultat = await creerServicesTables(visiteur.client).creerTable(`  ${nom}  `);

    expect(resultat.ok && resultat.table.nom).toBe(nom);
  });
});

describe("Lot 1 · règles d'accès de la base (RLS), sans passer par le service", () => {
  it("refuse à un autre visiteur de lire la table du meneur", async () => {
    const [meneur, autre] = await Promise.all([nouveauVisiteur(), nouveauVisiteur()]);
    const id = await tableDirecteDe(meneur);

    const { data, error } = await autre.client.from("tables").select("id").eq("id", id);

    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("refuse à un autre visiteur de modifier ou supprimer la table du meneur", async () => {
    const [meneur, autre] = await Promise.all([nouveauVisiteur(), nouveauVisiteur()]);
    const id = await tableDirecteDe(meneur);

    await autre.client.from("tables").update({ nom: "Volée" }).eq("id", id);
    await autre.client.from("tables").delete().eq("id", id);

    const { data } = await meneur.client.from("tables").select("nom").eq("id", id).single();
    expect(data?.nom).toBe("La crypte");
  });

  it("refuse de créer une table au nom d'un autre meneur", async () => {
    const [meneur, autre] = await Promise.all([nouveauVisiteur(), nouveauVisiteur()]);

    const { error } = await autre.client
      .from("tables")
      .insert({ nom: "Usurpée", code_invitation: codeDeTest(), meneur_id: meneur.id });

    expect(error?.code).toBe(REFUS_RLS);
  });

  it("refuse toute création à un visiteur qui n'est pas connecté", async () => {
    const { error } = await visiteurSansConnexion()
      .from("tables")
      .insert({ nom: "Sans meneur", code_invitation: codeDeTest() });

    expect(error?.code).toBe(REFUS_RLS);
  });

  it("refuse dans la base elle-même un nom de plus de 60 caractères", async () => {
    const meneur = await nouveauVisiteur();

    const { error } = await meneur.client.from("tables").insert({ nom: "c".repeat(61), code_invitation: codeDeTest() });

    expect(error?.code).toBe(REFUS_CONTRAINTE);
  });
});
