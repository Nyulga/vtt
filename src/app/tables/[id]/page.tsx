// Page d'une table : son nom et son lien d'invitation. Lire les cookies et les en-têtes demande
// une frontière Suspense avec cacheComponents (Next.js 16) : le reste de la page reste statique.
import { headers } from "next/headers";
import { Suspense } from "react";
import { LienInvitation } from "@/components/design-system/LienInvitation";
import { Parchemin } from "@/components/design-system/Parchemin";
import { TitrePage } from "@/components/design-system/TitrePage";
import { TableIntrouvable } from "@/components/tables/TableIntrouvable";
import { servicesTablesDuVisiteur } from "@/composition/visiteur";

export default function PageTable({ params }: PageProps<"/tables/[id]">) {
  return (
    <main>
      <Suspense fallback={<Parchemin><p>Ouverture de la table…</p></Parchemin>}>
        <ContenuTable params={params} />
      </Suspense>
    </main>
  );
}

// L'origine du site (protocole et hôte) sert à bâtir un lien d'invitation valable partout :
// en local, en préproduction ou en production, sans adresse écrite en dur.
async function lireOrigine(): Promise<string> {
  const entetes = await headers();
  const protocole = entetes.get("x-forwarded-proto") ?? "http";
  return `${protocole}://${entetes.get("host")}`;
}

async function ContenuTable({ params }: Pick<PageProps<"/tables/[id]">, "params">) {
  const { id } = await params;
  const services = await servicesTablesDuVisiteur();
  const table = await services.ouvrirTable(id, await lireOrigine());
  if (!table) return <TableIntrouvable />;

  return (
    <Parchemin>
      <TitrePage>{table.nom}</TitrePage>
      <p>Envoie ce lien à tes joueurs pour qu&apos;ils rejoignent ta table.</p>
      <LienInvitation lien={table.lienInvitation} />
    </Parchemin>
  );
}
