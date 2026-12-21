import { Injectable } from '@angular/core';
import { Agent, MapId, Side } from './models';
import { estMap, estSide } from './referentiel';

export interface FiltresMemorises {
  map: MapId;
  side: Side;
}

export const FILTRES_PAR_DEFAUT: Readonly<FiltresMemorises> = { map: 'corrode', side: 'attaque' };

const CLE = 'valorant-lineup.filtres';

/** Retient la dernière map et le dernier side choisis pour chaque agent. */
@Injectable({ providedIn: 'root' })
export class FiltresMemoire {
  lire(agent: Agent): FiltresMemorises {
    const valeur = this.tout()[agent];
    if (valeur && typeof valeur === 'object') {
      const { map, side } = valeur as Record<string, unknown>;
      if (estMap(map) && estSide(side)) return { map, side };
    }
    return { ...FILTRES_PAR_DEFAUT };
  }

  ecrire(agent: Agent, filtres: FiltresMemorises): void {
    try {
      localStorage.setItem(CLE, JSON.stringify({ ...this.tout(), [agent]: filtres }));
    } catch {
      // Stockage indisponible (navigation privée, quota) : on ne mémorise pas.
    }
  }

  private tout(): Record<string, unknown> {
    try {
      const brut: unknown = JSON.parse(localStorage.getItem(CLE) ?? '{}');
      return brut && typeof brut === 'object' && !Array.isArray(brut)
        ? (brut as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
}
