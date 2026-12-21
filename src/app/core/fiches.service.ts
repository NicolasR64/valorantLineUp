import { Injectable } from '@angular/core';
import { FICHES_CORRODE } from '../data/fiches-corrode';
import { Fiche, FiltreFiches } from './models';

/**
 * Accès aux fiches. Asynchrone dès maintenant : à l'étape 3, seul l'intérieur
 * de ce service passera sur Supabase, sans toucher aux écrans.
 */
@Injectable({ providedIn: 'root' })
export class FichesService {
  private readonly fiches: readonly Fiche[] = FICHES_CORRODE;

  async list(filtre: FiltreFiches): Promise<Fiche[]> {
    return this.fiches.filter(
      (f) =>
        f.agent === filtre.agent &&
        f.map === filtre.map &&
        f.side === filtre.side &&
        (!filtre.site || f.site === filtre.site),
    );
  }

  async get(id: string): Promise<Fiche | undefined> {
    return this.fiches.find((f) => f.id === id);
  }
}
