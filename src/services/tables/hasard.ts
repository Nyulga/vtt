// Source de hasard injectée dans le service, au lieu de lire Math.random directement (règle 02).
// Elle rend un nombre dans [0, 1), comme Math.random, ce qui rend les tests prévisibles.

export type Hasard = () => number;
