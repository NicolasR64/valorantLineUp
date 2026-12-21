/** Convertit une erreur Supabase (objet simple avec message) en vraie Error lisible. */
export function versErreur(erreur: unknown): Error {
  if (erreur instanceof Error) return erreur;
  if (
    erreur &&
    typeof erreur === 'object' &&
    'message' in erreur &&
    typeof erreur.message === 'string'
  ) {
    return new Error(erreur.message);
  }
  return new Error('Erreur inconnue');
}
