import { Injectable, signal } from '@angular/core';
import { Agent, Side } from './models';
import { estAgent, estSide } from './referentiel';

const CLE = 'valorant-lineup.preferences';

interface PreferencesStockees {
  agent: Agent;
  side: Side;
}

export const PREFERENCES_PAR_DEFAUT: Readonly<PreferencesStockees> = {
  agent: 'sova',
  side: 'attaque',
};

/** Agent choisi dans le menu de gauche et side choisi sur la map, mémorisés entre les visites. */
@Injectable({ providedIn: 'root' })
export class Preferences {
  private readonly _agent = signal<Agent>(PREFERENCES_PAR_DEFAUT.agent);
  private readonly _side = signal<Side>(PREFERENCES_PAR_DEFAUT.side);
  readonly agent = this._agent.asReadonly();
  readonly side = this._side.asReadonly();

  constructor() {
    const stockees = lire();
    if (estAgent(stockees['agent'])) this._agent.set(stockees['agent']);
    if (estSide(stockees['side'])) this._side.set(stockees['side']);
  }

  choisirAgent(agent: Agent): void {
    this._agent.set(agent);
    this.enregistrer();
  }

  choisirSide(side: Side): void {
    this._side.set(side);
    this.enregistrer();
  }

  private enregistrer(): void {
    try {
      localStorage.setItem(CLE, JSON.stringify({ agent: this._agent(), side: this._side() }));
    } catch {
      // Stockage indisponible (navigation privée, quota) : on ne mémorise pas.
    }
  }
}

function lire(): Record<string, unknown> {
  try {
    const brut: unknown = JSON.parse(localStorage.getItem(CLE) ?? '{}');
    return brut && typeof brut === 'object' && !Array.isArray(brut)
      ? (brut as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}
