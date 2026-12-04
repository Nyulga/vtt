# Design system · le grimoire

Un grimoire de cuir posé sur une table de taverne, à la bougie. En partie, le livre devient un carnet et la carte se déroule sur la table. La nuit, c'est le « codex nocturne ».

- Maquette de référence : `docs/design/maquette-grimoire.html` (captures dans `docs/design/captures/`).
- Code : `src/components/design-system/`. Outil de styles : CSS Modules et variables CSS (ADR 003).
- Tests : `_test_/unitaires/presentation/design-system/`.

## Tokens

Tous dans `src/components/design-system/tokens.css`, **le seul fichier** du projet qui contient des valeurs de couleur. Le mode nuit suit le réglage de l'ordinateur (`prefers-color-scheme`) et redéfinit les mêmes noms : un composant n'a jamais à savoir s'il fait jour ou nuit.

| Famille | Tokens | Usage |
|---|---|---|
| Table | `--table`, `--table-veine`, `--sur-table` | le fond de l'app et le texte posé dessus |
| Livre | `--cuir`, `--cuir-sombre`, `--or` | couverture, dorures, focus clavier |
| Pages | `--page`, `--page-bord`, `--papier-lettre` | fond des écrans, bords, lettres d'invitation |
| Encres | `--encre`, `--encre-pale`, `--rubrique`, `--succes` | texte, texte secondaire, titres et erreurs, réussite |
| Carte | `--carte-sol`, `--carte-mur`, `--brouillard` | la carte et le brouillard de guerre |
| Joueurs | `--ruban-1` à `--ruban-5`, `--sur-ruban`, `--pion-1` à `--pion-3`, `--pion-monstre` | une couleur par joueur, et le texte sur ces couleurs |
| Ambiance | `--lueur`, `--fibres` | la lueur de bougie, la texture du bois |
| Polices | `--f-gothique`, `--f-titre`, `--f-plume`, `--f-texte` | lettrines, titres, écriture à la plume, texte courant |
| Tailles | `--taille-petite`, `--taille-texte`, `--taille-plume`, `--taille-titre`, `--interligne`, `--interligne-titre` | libellés, texte courant, saisies, titres |
| Espaces | `--espace-1` (4px) à `--espace-5` (44px), `--largeur-page` | marges, écarts, largeur d'une page |
| Traits | `--trait`, `--trait-plume`, `--rayon` | bordures, soulignés de saisie, arrondis |
| Ombres | `--ombre-bouton`, `--ombre-page` | relief des boutons et des pages posées sur la table |

Les polices (UnifrakturMaguntia, IM Fell English SC, IM Fell English, EB Garamond) sont chargées par `next/font` dans `polices.ts` : elles sont servies avec l'app, sans appel à Google depuis le navigateur du joueur.

## Composants

| Composant | Rôle | Propriétés |
|---|---|---|
| `Parchemin` | la page sur laquelle s'écrit chaque écran | `children` |
| `TitrePage` | le titre d'un écran, un vrai `h1` à `h3` | `children`, `niveau` (1 par défaut) |
| `Bouton` | une action ; `plume` pour l'action principale, `bois` pour les actions sur la table | `variante`, `type` (`button` par défaut), et celles d'un `<button>` |
| `Champ` | une saisie avec son libellé, une aide et une erreur reliées | `libelle`, `aide`, `erreur`, et celles d'un `<input>` |
| `LienInvitation` | la lettre d'invitation : le lien en lecture seule (un `Champ`), un bouton « Copier le lien » et la confirmation « Lien copié. » annoncée aux lecteurs d'écran (`role="status"`) | `lien` |
| `LienTexte` | un lien de navigation (rendu par `next/link`), à l'encre de rubrique et souligné ; même couleur une fois visité | `href`, `children`, et celles d'un lien `next/link` |

`base.css` pose le fond de table, le focus clavier visible partout et la coupure des animations quand l'utilisateur la demande.

## Interdit

- Dans le style d'un composant (`*.module.css`) : une couleur (`#…`, `rgb(…)`, `hsl(…)`) ou une taille en `px` ou `rem` écrite en dur. Elle passe par un token ; s'il manque, on l'ajoute dans `tokens.css`. Les unités relatives (`em`, `%`, `ch`, `vw`) restent permises.
- Une police qui ne passe pas par `--f-*`.
- Un écran qui redessine un bouton, un champ ou un titre au lieu d'utiliser le composant.
- Un composant sans test : un nouveau composant s'écrit en TDD, son test d'abord, dans `_test_/unitaires/presentation/design-system/`.

## Ajouter un composant

1. Le prendre dans la maquette, s'il y est.
2. Écrire son test (rôle, libellé, accessibilité), le voir rouge pour la bonne raison.
3. Écrire `Nom.tsx` et `Nom.module.css` avec les seuls tokens, voir le test vert.
4. L'ajouter au tableau des composants ci-dessus.
