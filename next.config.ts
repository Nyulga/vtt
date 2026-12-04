// Configuration de Next.js pour le VTT (16.4.6, documentation vérifiée avec Context7, issue #10).
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components : une page est statique par défaut ; ce qui lit la session ou la base attend
  // derrière une frontière <Suspense> et après `connection()` (ADR 005). Défaut de create-next-app.
  cacheComponents: true,
  // Préchargement partiel : un lien ne précharge que la coquille statique de sa page, jamais le
  // contenu dynamique. Les données de la table (joueurs, dés, pions des lots 2 à 5) sont donc
  // toujours lues à l'ouverture, jamais servies depuis un préchargement périmé. Exige
  // cacheComponents ; à laisser explicite, sinon Next.js avertit. Les deux options deviendront le
  // comportement par défaut à la prochaine version majeure, et disparaîtront alors.
  partialPrefetching: true,
};

export default nextConfig;
