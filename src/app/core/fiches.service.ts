import { Injectable } from '@angular/core';
import { FICHES_CORRODE } from '../data/fiches-corrode';
import { Agent, Fiche, FiltreFiches, MapId } from './models';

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

  /** Nombre de fiches de l'agent pour chaque map (pour les cards de l'accueil). */
  async compterParMap(agent: Agent): Promise<Partial<Record<MapId, number>>> {
    const compte: Partial<Record<MapId, number>> = {};
    for (const f of this.fiches) {
      if (f.agent === agent) compte[f.map] = (compte[f.map] ?? 0) + 1;
    }
    return compte;
  }
}
