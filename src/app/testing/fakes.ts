import { Injectable, Provider, computed, signal } from '@angular/core';
import { User } from '@supabase/supabase-js';
import { AuthService } from '../core/auth.service';
import { FichesService } from '../core/fiches.service';
import { ImagesService } from '../core/images.service';
import { Agent, Fiche, FiltreFiches, MapId, NouvelleFiche } from '../core/models';
import { SUPABASE } from '../core/supabase';
import { FICHES_EXEMPLE } from './fiches-exemple';

/** Doublure de FichesService : mêmes méthodes, données en mémoire, aucun appel réseau. */
@Injectable()
export class FichesEnMemoire implements Pick<
  FichesService,
  'version' | 'list' | 'get' | 'compterParMap' | 'creer' | 'modifier' | 'supprimer'
> {
  fiches: Fiche[] = structuredClone([...FICHES_EXEMPLE]);
  private readonly _version = signal(0);
  readonly version = this._version.asReadonly();
  private compteur = 0;

  async list(f: FiltreFiches): Promise<Fiche[]> {
    return this.fiches.filter(
      (x) =>
        x.agent === f.agent &&
        x.map === f.map &&
        x.side === f.side &&
        (!f.site || x.site === f.site),
    );
  }

  async get(id: string): Promise<Fiche | undefined> {
    return this.fiches.find((x) => x.id === id);
  }

  async compterParMap(agent: Agent): Promise<Partial<Record<MapId, number>>> {
    const compte: Partial<Record<MapId, number>> = {};
    for (const f of this.fiches) if (f.agent === agent) compte[f.map] = (compte[f.map] ?? 0) + 1;
    return compte;
  }

  async creer(fiche: NouvelleFiche): Promise<Fiche> {
    const creee = { ...structuredClone(fiche), id: `nouvelle-${++this.compteur}` };
    this.fiches.push(creee);
    this._version.update((v) => v + 1);
    return creee;
  }

  async modifier(id: string, fiche: NouvelleFiche): Promise<Fiche> {
    const index = this.fiches.findIndex((x) => x.id === id);
    if (index < 0) throw new Error('Fiche introuvable');
    this.fiches[index] = { ...structuredClone(fiche), id };
    this._version.update((v) => v + 1);
    return this.fiches[index];
  }

  async supprimer(id: string): Promise<void> {
    this.fiches = this.fiches.filter((x) => x.id !== id);
    this._version.update((v) => v + 1);
  }
}

/** Doublure d'AuthService. */
@Injectable()
export class AuthFactice implements Pick<
  AuthService,
  'utilisateur' | 'connecte' | 'envoyerLien' | 'verifierCode' | 'deconnecter'
> {
  readonly _utilisateur = signal<User | null>(null);
  readonly utilisateur = this._utilisateur.asReadonly();
  readonly connecte = computed(() => this._utilisateur() !== null);
  liensEnvoyes: string[] = [];

  connecter(email = 'moi@exemple.test'): void {
    this._utilisateur.set({ id: 'u1', email } as User);
  }

  async envoyerLien(email: string): Promise<void> {
    this.liensEnvoyes.push(email);
  }

  async verifierCode(email: string, code: string): Promise<void> {
    if (code !== '123456') throw new Error('Code invalide ou expiré');
    this.connecter(email);
  }

  async deconnecter(): Promise<void> {
    this._utilisateur.set(null);
  }
}

/** Doublure d'ImagesService : pas de compression ni de réseau, envois et suppressions notés. */
@Injectable()
export class ImagesEnMemoire implements Pick<
  ImagesService,
  'compresser' | 'envoyer' | 'supprimer'
> {
  envoyees: string[] = [];
  /** Noms des fichiers envoyés, dans l'ordre (la doublure ne compresse pas). */
  fichiersEnvoyes: string[] = [];
  supprimees: string[] = [];
  /** Nombre d'envois qui réussissent encore ; ensuite, tous les envois échouent. Infini par défaut. */
  envoisAvantEchec = Infinity;
  private compteur = 0;

  async compresser(fichier: File): Promise<Blob> {
    return fichier;
  }

  async envoyer(image: Blob): Promise<string> {
    if (this.envoisAvantEchec <= 0) throw new Error('Réseau indisponible');
    this.envoisAvantEchec--;
    const chemin = `u1/image-${++this.compteur}.webp`;
    this.envoyees.push(chemin);
    this.fichiersEnvoyes.push(image instanceof File ? image.name : '(blob)');
    return chemin;
  }

  async supprimer(chemins: readonly string[]): Promise<void> {
    this.supprimees.push(...chemins);
  }
}

/** Fournit les doublures ; options.connecte simule un utilisateur connecté. */
export function fournirFakes(options: { connecte?: boolean } = {}): Provider[] {
  return [
    { provide: SUPABASE, useValue: null },
    { provide: FichesService, useClass: FichesEnMemoire },
    { provide: ImagesService, useClass: ImagesEnMemoire },
    {
      provide: AuthService,
      useFactory: () => {
        const auth = new AuthFactice();
        if (options.connecte) auth.connecter();
        return auth;
      },
    },
  ];
}
