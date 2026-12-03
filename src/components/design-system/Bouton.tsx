// Bouton du design system, en deux styles tirés de la maquette du grimoire :
// « plume » (l'action principale, à l'encre rouge) et « bois » (les actions posées sur la table).
import type { ButtonHTMLAttributes } from "react";
import styles from "./Bouton.module.css";

type ProprietesBouton = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: "plume" | "bois";
};

// Par défaut, type="button" : un bouton dans un formulaire ne le soumet pas par accident.
export function Bouton({ variante = "plume", type = "button", className, ...reste }: ProprietesBouton) {
  const classes = [styles[variante], className].filter(Boolean).join(" ");
  return <button type={type} className={classes} {...reste} />;
}
