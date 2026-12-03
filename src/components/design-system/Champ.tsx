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

export function Champ({ libelle, aide, erreur, ...saisie }: ProprietesChamp) {
  const id = useId();
  const idAide = `${id}-aide`;
  const idErreur = `${id}-erreur`;
  const decritPar = [aide && idAide, erreur && idErreur].filter(Boolean).join(" ") || undefined;

  return (
    <div className={styles.champ}>
      <label htmlFor={id}>{libelle}</label>
      <input id={id} aria-invalid={erreur ? true : undefined} aria-describedby={decritPar} {...saisie} />
      {aide && <p id={idAide} className={styles.aide}>{aide}</p>}
      {erreur && <p id={idErreur} className={styles.erreur}>{erreur}</p>}
    </div>
  );
}
