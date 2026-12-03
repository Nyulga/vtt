// Polices du grimoire, chargées par next/font : elles sont copiées avec l'app au moment du build,
// le navigateur du joueur n'appelle donc pas Google. Chacune pose une variable --police-* que
// tokens.css reprend dans les tokens --f-*.
import { EB_Garamond, IM_Fell_English, IM_Fell_English_SC, UnifrakturMaguntia } from "next/font/google";

const gothique = UnifrakturMaguntia({ weight: "400", subsets: ["latin"], variable: "--police-gothique" });
const titre = IM_Fell_English_SC({ weight: "400", subsets: ["latin"], variable: "--police-titre" });
const plume = IM_Fell_English({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--police-plume" });
const texte = EB_Garamond({ style: ["normal", "italic"], subsets: ["latin"], variable: "--police-texte" });

// Classes à poser sur <html> pour rendre les quatre variables disponibles partout.
export const classesPolices = [gothique, titre, plume, texte].map((police) => police.variable).join(" ");
