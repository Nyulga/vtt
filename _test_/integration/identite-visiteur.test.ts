// Tests de l'identité anonyme du visiteur (lot 1, constats de la vérification) : seule la création
// d'une table donne une identité ; ouvrir une table n'en crée pas ; une session illisible n'est
// jamais remplacée en silence. Sur la base locale (ADR 004), à travers l'assemblage.
import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { connecterEnAnonymeSiBesoin } from "@/composition/identite";
import { creerServicesTables } from "@/composition/tables";
import { nouveauVisiteur, visiteurSansConnexion } from "./visiteurs";

const ORIGINE = "https://vtt.exemple";

async function identiteDe(client: SupabaseClient): Promise<string | undefined> {
  const { data } = await client.auth.getSession();
  return data.session?.user.id;
}

describe("Identité du visiteur · lecture d'une table", () => {
  it("laisse un visiteur sans session ouvrir une table sans lui créer d'identité, et ne lui montre rien", async () => {
    const meneur = await nouveauVisiteur();
    const creation = await creerServicesTables(meneur.client).creerTable("La crypte");
    if (!creation.ok) throw new Error(creation.erreur);
    const inconnu = visiteurSansConnexion();

    const table = await creerServicesTables(inconnu).ouvrirTable(creation.table.id, ORIGINE);

    expect(table).toBeNull();
    expect(await identiteDe(inconnu)).toBeUndefined();
  });
});

describe("Identité du visiteur · connexion anonyme avant une création", () => {
  it("donne une identité à un visiteur qui n'en a pas", async () => {
    const inconnu = visiteurSansConnexion();

    await connecterEnAnonymeSiBesoin(inconnu);

    expect(await identiteDe(inconnu)).toEqual(expect.any(String));
  });

  it("garde l'identité d'un visiteur déjà connecté, qui reste le meneur de ses tables", async () => {
    const visiteur = await nouveauVisiteur();

    await connecterEnAnonymeSiBesoin(visiteur.client);

    expect(await identiteDe(visiteur.client)).toBe(visiteur.id);
  });

  it("ne remplace pas une session illisible par une nouvelle identité : l'erreur remonte", async () => {
    const seConnecter = vi.fn(async () => ({ data: {}, error: null }));
    const clientEnPanne = {
      auth: {
        getClaims: async () => ({ data: null, error: new Error("réseau indisponible") }),
        signInAnonymously: seConnecter,
      },
    } as unknown as SupabaseClient;

    await expect(connecterEnAnonymeSiBesoin(clientEnPanne)).rejects.toThrow("réseau indisponible");
    expect(seConnecter).not.toHaveBeenCalled();
  });
});
