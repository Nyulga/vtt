// Titre d'écran du design system : un vrai titre HTML (h1 par défaut), pour que la structure
// de la page reste lisible au clavier et aux lecteurs d'écran.
import type { ReactNode } from "react";
import styles from "./TitrePage.module.css";

type ProprietesTitrePage = {
  children: ReactNode;
  niveau?: 1 | 2 | 3;
};

export function TitrePage({ children, niveau = 1 }: ProprietesTitrePage) {
  const Balise = `h${niveau}` as const;
  return <Balise className={styles.titre}>{children}</Balise>;
}
