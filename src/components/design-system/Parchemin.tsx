// Parchemin du design system : la page du grimoire sur laquelle s'écrit chaque écran.
// Il porte le fond, l'encre et le texte courant ; les écrans n'ont pas à les redéfinir.
import type { ReactNode } from "react";
import styles from "./Parchemin.module.css";

type ProprietesParchemin = {
  children: ReactNode;
};

export function Parchemin({ children }: ProprietesParchemin) {
  return <section className={styles.parchemin}>{children}</section>;
}
