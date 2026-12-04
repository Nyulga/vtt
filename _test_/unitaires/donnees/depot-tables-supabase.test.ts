// Tests du dépôt des tables sur Supabase, contre la base locale réelle (ADR 004) : traduction
// des colonnes de la base vers le contrat du service, et cas où trouverParId doit répondre null
// sans erreur, puisque l'id peut venir d'une adresse web tapée à la main.
import { createClient } from "@supabase/supabase-js";
import { describe, expect, inject, it } from "vitest";
import { creerDepotTablesSupabase } from "@/data/tables/depot-tables-supabase";
import { nouveauVisiteur, visiteurSansConnexion, type Visiteur } from "../../integration/visiteurs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const REFUS_CONTRAINTE = "23514";
const REFUS_DROITS = "42501";

// Un code d'invitation de 10 lettres et chiffres, différent à chaque appel (le code est unique en base).
function codeDeTest(): string {
  return crypto.randomUUID().replaceAll("-", "").slice(0, 10);
}

describe("Dépôt des tables Supabase · creer", () => {
  it("renvoie la table créée, traduite en camelCase, avec le visiteur pour meneur", async () => {
    const visiteur = await nouveauVisiteur();
    const codeInvitation = codeDeTest();

    const table = await creerDepotTablesSupabase(visiteur.client).creer({ nom: "La crypte", codeInvitation });

    expect(table).toEqual({ id: expect.stringMatching(UUID), nom: "La crypte", codeInvitation, meneurId: visiteur.id });
  });

  it("lève une erreur claire quand la base refuse la table", async () => {
    const visiteur = await nouveauVisiteur();
    const depot = creerDepotTablesSupabase(visiteur.client);
    const codeInvitation = codeDeTest();
    await depot.creer({ nom: "La crypte", codeInvitation });

    await expect(depot.creer({ nom: "Le donjon", codeInvitation })).rejects.toThrow(/^Création de la table impossible : .*23505/);
  });
});

describe("Dépôt des tables Supabase · trouverParId", () => {
  it("retrouve la table de son meneur, traduite en camelCase", async () => {
    const visiteur = await nouveauVisiteur();
    const depot = creerDepotTablesSupabase(visiteur.client);
    const creee = await depot.creer({ nom: "La crypte", codeInvitation: codeDeTest() });

    expect(await depot.trouverParId(creee.id)).toEqual(creee);
  });

  it("renvoie null pour un id qui n'existe pas", async () => {
    const visiteur = await nouveauVisiteur();

    expect(await creerDepotTablesSupabase(visiteur.client).trouverParId(crypto.randomUUID())).toBeNull();
  });

  it("renvoie null pour la table d'un autre meneur, illisible pour le visiteur", async () => {
    const [meneur, autre] = await Promise.all([nouveauVisiteur(), nouveauVisiteur()]);
    const table = await creerDepotTablesSupabase(meneur.client).creer({ nom: "La crypte", codeInvitation: codeDeTest() });

    expect(await creerDepotTablesSupabase(autre.client).trouverParId(table.id)).toBeNull();
  });

  it.each([["un texte quelconque", "pas-un-uuid"], ["vide", ""], ["un uuid tronqué", crypto.randomUUID().slice(0, 30)]])(
    "renvoie null pour un id qui n'est pas un uuid : %s",
    async (_cas, id) => {
      const visiteur = await nouveauVisiteur();

      expect(await creerDepotTablesSupabase(visiteur.client).trouverParId(id)).toBeNull();
    },
  );

  // Une vraie erreur de lecture (jeton illisible, refusé par l'API) ne doit jamais se confondre avec
  // « table absente » : elle remonte avec son code, sinon une panne passerait pour un lien périmé.
  it("lève l'erreur de la base, avec son code, quand la lecture échoue", async () => {
    const { url, clePublique } = inject("baseLocale");
    const clientAuJetonIllisible = createClient(url, clePublique, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: "Bearer jeton-illisible" } },
    });

    await expect(creerDepotTablesSupabase(clientAuJetonIllisible).trouverParId(crypto.randomUUID())).rejects.toThrow(
      /^Lecture de la table impossible : .*\(code PGRST\d+\)$/,
    );
  });

  // Un visiteur non connecté peut ouvrir le lien d'une table : la base doit lui répondre « rien »
  // sans erreur, pour que l'app n'ait pas à lui créer une identité jetable avant de lire.
  it("renvoie null, sans erreur, à un visiteur non connecté qui cherche une table existante", async () => {
    const meneur = await nouveauVisiteur();
    const table = await creerDepotTablesSupabase(meneur.client).creer({ nom: "La crypte", codeInvitation: codeDeTest() });

    expect(await creerDepotTablesSupabase(visiteurSansConnexion()).trouverParId(table.id)).toBeNull();
  });
});

// La base revérifie le nom, car un client peut l'appeler sans passer par le service qui le nettoie.
describe("Base · contrainte sur le nom d'une table, sans passer par le dépôt", () => {
  it.each([["fait d'espaces", "   "], ["avec des espaces autour", "  La crypte  "]])(
    "refuse un nom %s",
    async (_cas, nom) => {
      const visiteur = await nouveauVisiteur();

      const { error } = await visiteur.client.from("tables").insert({ nom, code_invitation: codeDeTest() });

      expect(error?.code).toBe(REFUS_CONTRAINTE);
    },
  );
});

// id et meneur_id sont fixés par la base : un visiteur connecté n'a le droit d'écrire que le nom
// et le code d'invitation, même en appelant la base sans passer par le dépôt.
describe("Base · colonnes qu'un visiteur connecté peut fournir à la création", () => {
  it.each([
    ["meneur_id, même le sien", (visiteur: Visiteur) => ({ meneur_id: visiteur.id })],
    ["id", () => ({ id: crypto.randomUUID() })],
  ])("refuse une création qui fixe %s", async (_cas, colonneImposee) => {
    const visiteur = await nouveauVisiteur();

    const { error } = await visiteur.client
      .from("tables")
      .insert({ nom: "La crypte", code_invitation: codeDeTest(), ...colonneImposee(visiteur) });

    expect(error?.code).toBe(REFUS_DROITS);
  });

  it("accepte une création qui ne fournit que le nom et le code d'invitation", async () => {
    const visiteur = await nouveauVisiteur();

    const { error } = await visiteur.client.from("tables").insert({ nom: "La crypte", code_invitation: codeDeTest() });

    expect(error).toBeNull();
  });
});
