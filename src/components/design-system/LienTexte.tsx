// Lien de navigation du design system, en « bouton-texte » de la maquette : encre de rubrique,
// souligné décalé. Il remplace le lien nu du navigateur, dont la couleur (violet une fois visité)
// n'est pas garantie lisible sur le parchemin.
import Link from "next/link";
import type { ComponentProps } from "react";
import styles from "./LienTexte.module.css";

type ProprietesLienTexte = ComponentProps<typeof Link>;

export function LienTexte({ className, ...reste }: ProprietesLienTexte) {
  const classes = [styles.lien, className].filter(Boolean).join(" ");
  return <Link className={classes} {...reste} />;
}
