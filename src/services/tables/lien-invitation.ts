// Lien d'invitation d'une table : l'adresse que le meneur copie et envoie à ses joueurs.

// L'origine arrive en paramètre : le service ne sait pas sur quel domaine l'app est servie.
// On retire la barre finale de l'origine pour ne jamais produire « // » dans l'adresse.
export function construireLienInvitation(origine: string, code: string): string {
  return `${origine.replace(/\/+$/, "")}/rejoindre/${code}`;
}
