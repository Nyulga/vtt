// Écran d'une table absente ou qui n'est pas au visiteur : le service ne distingue pas les deux
// cas (il rend null), l'écran non plus, pour ne rien révéler sur les tables des autres.
import Link from "next/link";
import { Parchemin } from "@/components/design-system/Parchemin";
import { TitrePage } from "@/components/design-system/TitrePage";

export function TableIntrouvable() {
  return (
    <Parchemin>
      <TitrePage>Table introuvable</TitrePage>
      <p>Cette table n&apos;existe pas, ou elle n&apos;est pas à toi.</p>
      <p><Link href="/">Retour à l&apos;accueil</Link></p>
    </Parchemin>
  );
}
