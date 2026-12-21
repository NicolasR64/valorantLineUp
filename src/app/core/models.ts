export type Agent = 'sova' | 'cypher' | 'sage';
export type MapId =
  | 'abyss'
  | 'ascent'
  | 'bind'
  | 'breeze'
  | 'corrode'
  | 'fracture'
  | 'haven'
  | 'icebox'
  | 'lotus'
  | 'pearl'
  | 'split'
  | 'summit'
  | 'sunset';
export type Side = 'attaque' | 'defense';
export type Site = 'A' | 'B' | 'C' | 'Mid';
export type TypeUtilitaire = 'recon' | 'shock' | 'trap' | 'cam' | 'cage' | 'mur' | 'slow';

/** Position sur l'image de la minimap, en fraction de sa taille (0 à 1). */
export interface Point {
  x: number;
  y: number;
}

/**
 * Un utilitaire placé sur la minimap.
 * Dart Sova : départ (où se placer) et arrivée (où il tombe), reliés par une flèche.
 * Trapwire : départ et arrivée sont les deux ancrages du fil.
 * Autres (cam, cage, mur, slow) : seule l'arrivée compte.
 */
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

/** Fiche à enregistrer (l'identifiant est attribué par la base). */
export type NouvelleFiche = Omit<Fiche, 'id'>;
