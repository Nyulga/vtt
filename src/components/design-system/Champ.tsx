// Champ de saisie du design system : un libellé toujours relié à la saisie, et une aide ou une
// erreur annoncées aux lecteurs d'écran par aria-describedby (accessibilité minimale, règle 01).
"use client";

import { useId, type InputHTMLAttributes } from "react";
import styles from "./Champ.module.css";

type ProprietesChamp = InputHTMLAttributes<HTMLInputElement> & {
  libelle: string;
  aide?: string;
  erreur?: string;
};

// L'id et la description reçus sont gardés : les écraser casserait le lien entre le libellé,
// la saisie et les messages, sans que rien ne le signale.
export function Champ({ libelle, aide, erreur, id, "aria-describedby": descriptionRecue, ...saisie }: ProprietesChamp) {
  const idGenere = useId();
  const idSaisie = id ?? idGenere;
  const idAide = `${idSaisie}-aide`;
  const idErreur = `${idSaisie}-erreur`;
  const decritPar = [descriptionRecue, aide && idAide, erreur && idErreur].filter(Boolean).join(" ") || undefined;

  return (
    <div className={styles.champ}>
      <label htmlFor={idSaisie}>{libelle}</label>
      <input {...saisie} id={idSaisie} aria-invalid={erreur ? true : undefined} aria-describedby={decritPar} />
      {aide && <p id={idAide} className={styles.aide}>{aide}</p>}
      {erreur && <p id={idErreur} className={styles.erreur}>{erreur}</p>}
    </div>
  );
}
