// Lettre d'invitation du design system : le lien à envoyer aux joueurs et un bouton pour le copier.
// La confirmation vit dans une zone role="status", présente dès le départ : un lecteur d'écran
// n'annonce que les changements d'une zone qu'il connaissait déjà.
"use client";

import { useId, useState } from "react";
import { Bouton } from "./Bouton";
import styles from "./LienInvitation.module.css";

type ProprietesLienInvitation = { lien: string };

const MESSAGE_COPIE = "Lien copié.";
const MESSAGE_ECHEC = "Copie impossible : sélectionne le lien et copie-le à la main.";

export function LienInvitation({ lien }: ProprietesLienInvitation) {
  const idSaisie = useId();
  const [message, setMessage] = useState("");

  // Le presse-papiers peut être refusé (page non sécurisée, permission) : on le dit au lieu d'échouer en silence.
  async function copier() {
    try {
      await navigator.clipboard.writeText(lien);
      setMessage(MESSAGE_COPIE);
    } catch {
      setMessage(MESSAGE_ECHEC);
    }
  }

  return (
    <div className={styles.lettre}>
      <label htmlFor={idSaisie}>Lien d&apos;invitation</label>
      <input id={idSaisie} readOnly value={lien} />
      <Bouton onClick={copier}>Copier le lien</Bouton>
      <p role="status" className={styles.statut}>{message}</p>
    </div>
  );
}
