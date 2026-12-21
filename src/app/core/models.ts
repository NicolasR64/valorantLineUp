export type Agent = 'sova' | 'cypher' | 'sage';
export type MapId = 'corrode';
export type Side = 'attaque' | 'defense';
export type Site = 'A' | 'B' | 'C' | 'Mid';
export type TypeUtilitaire = 'recon' | 'shock' | 'trap' | 'cam' | 'cage' | 'mur' | 'slow';

/** Position sur l'image de la map, en fraction de sa taille (0 à 1). */
export interface Point {
  x: number;
  y: number;
}

export interface Utilitaire {
  type: TypeUtilitaire;
  image?: string;
  depart?: Point;
  arrivee?: Point;
}

export interface Fiche {
  id: string;
  agent: Agent;
  map: MapId;
  side: Side;
  site?: Site;
  titre: string;
  utilitaires: Utilitaire[];
  videoUrl?: string;
  images: string[];
  notes?: string;
}

export interface FiltreFiches {
  agent: Agent;
  map: MapId;
  side: Side;
  site?: Site;
}
