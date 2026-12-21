import { Injectable, inject, signal } from '@angular/core';
import { Agent, Fiche, FiltreFiches, MapId, NouvelleFiche } from './models';
import { versErreur } from './erreurs';
import { SUPABASE } from './supabase';

/** Ligne de la table public.fiches (voir supabase/schema.sql). */
export interface LigneFiche {
  id: string;
  agent: Fiche['agent'];
  map: Fiche['map'];
  side: Fiche['side'];
  site: Fiche['site'] | null;
  titre: string;
  utilitaires: Fiche['utilitaires'];
  video_url: string | null;
  images: string[];
  notes: string | null;
}

export const depuisLigne = (l: LigneFiche): Fiche => ({
  id: l.id,
  agent: l.agent,
  map: l.map,
  side: l.side,
  ...(l.site ? { site: l.site } : {}),
  titre: l.titre,
  utilitaires: l.utilitaires,
  ...(l.video_url ? { videoUrl: l.video_url } : {}),
  images: l.images ?? [],
  ...(l.notes ? { notes: l.notes } : {}),
});

export const versLigne = (f: NouvelleFiche): Omit<LigneFiche, 'id'> => ({
  agent: f.agent,
  map: f.map,
  side: f.side,
  site: f.site ?? null,
  titre: f.titre.trim(),
  utilitaires: f.utilitaires,
  video_url: f.videoUrl?.trim() || null,
  images: f.images,
  notes: f.notes?.trim() || null,
});

const COLONNES = 'id, agent, map, side, site, titre, utilitaires, video_url, images, notes';

/** Accès aux fiches stockées dans Supabase. */
@Injectable({ providedIn: 'root' })
export class FichesService {
  private readonly supabase = inject(SUPABASE);
  private readonly _version = signal(0);

  /** Change après chaque ajout, modification ou suppression : les écrans s'en servent pour recharger. */
  readonly version = this._version.asReadonly();

  async list(filtre: FiltreFiches): Promise<Fiche[]> {
    let requete = this.supabase
      .from('fiches')
      .select(COLONNES)
      .eq('agent', filtre.agent)
      .eq('map', filtre.map)
      .eq('side', filtre.side);
    if (filtre.site) requete = requete.eq('site', filtre.site);
    const { data, error } = await requete.order('created_at');
    if (error) throw versErreur(error);
    return (data as LigneFiche[]).map(depuisLigne);
  }

  async get(id: string): Promise<Fiche | undefined> {
    const { data, error } = await this.supabase
      .from('fiches')
      .select(COLONNES)
      .eq('id', id)
      .maybeSingle();
    if (error) throw versErreur(error);
    return data ? depuisLigne(data as LigneFiche) : undefined;
  }

  /** Nombre de fiches de l'agent pour chaque map (pour les cards de l'accueil). */
  async compterParMap(agent: Agent): Promise<Partial<Record<MapId, number>>> {
    const { data, error } = await this.supabase.from('fiches').select('map').eq('agent', agent);
    if (error) throw versErreur(error);
    const compte: Partial<Record<MapId, number>> = {};
    for (const { map } of data as { map: MapId }[]) compte[map] = (compte[map] ?? 0) + 1;
    return compte;
  }

  async creer(fiche: NouvelleFiche): Promise<Fiche> {
    const { data, error } = await this.supabase
      .from('fiches')
      .insert(versLigne(fiche))
      .select(COLONNES)
      .single();
    if (error) throw versErreur(error);
    this._version.update((v) => v + 1);
    return depuisLigne(data as LigneFiche);
  }

  async modifier(id: string, fiche: NouvelleFiche): Promise<Fiche> {
    const { data, error } = await this.supabase
      .from('fiches')
      .update(versLigne(fiche))
      .eq('id', id)
      .select(COLONNES)
      .single();
    if (error) throw versErreur(error);
    this._version.update((v) => v + 1);
    return depuisLigne(data as LigneFiche);
  }

  async supprimer(id: string): Promise<void> {
    const { error } = await this.supabase.from('fiches').delete().eq('id', id);
    if (error) throw versErreur(error);
    this._version.update((v) => v + 1);
  }
}
