import { Agent, MapId, Side, Site, TypeUtilitaire } from './models';

export interface InfoAgent {
  id: Agent;
  nom: string;
  /** Sova : line-ups ; Cypher et Sage : setups, filtrables par site. */
  vue: 'lineups' | 'setups';
}

export interface InfoMap {
  id: MapId;
  nom: string;
  sites: readonly Site[];
  /** Image de la card d'accueil ; à défaut, ILLUSTRATION_PAR_DEFAUT. */
  illustration?: string;
  /** Minimap sur laquelle on place les line-ups ; absente tant qu'elle n'est pas fournie. */
  minimap?: string;
}

/** Image provisoire utilisée par toutes les maps qui n'ont pas encore la leur. */
export const ILLUSTRATION_PAR_DEFAUT = 'maps/illustration-provisoire.svg';

export const AGENTS: readonly InfoAgent[] = [
  { id: 'sova', nom: 'Sova', vue: 'lineups' },
  { id: 'cypher', nom: 'Cypher', vue: 'setups' },
  { id: 'sage', nom: 'Sage', vue: 'setups' },
];

const AB: readonly Site[] = ['A', 'B', 'Mid'];
const ABC: readonly Site[] = ['A', 'B', 'C', 'Mid'];

/** Images d'une map, rangées dans public/maps/ sous les noms du wiki Valorant. */
const images = (nom: string) => ({
  illustration: `maps/Loading_Screen_${nom}.webp`,
  minimap: `maps/${nom}_minimap.webp`,
});

/** Maps du jeu avec sites (source : valorant-api.com, 21/12/2026), par ordre alphabétique. */
export const MAPS: readonly InfoMap[] = [
  { id: 'abyss', nom: 'Abyss', sites: AB, ...images('Abyss') },
  { id: 'ascent', nom: 'Ascent', sites: AB, ...images('Ascent') },
  { id: 'bind', nom: 'Bind', sites: AB, ...images('Bind') },
  { id: 'breeze', nom: 'Breeze', sites: AB, ...images('Breeze') },
  { id: 'corrode', nom: 'Corrode', sites: AB, ...images('Corrode') },
  { id: 'fracture', nom: 'Fracture', sites: AB, ...images('Fracture') },
  { id: 'haven', nom: 'Haven', sites: ABC, ...images('Haven') },
  { id: 'icebox', nom: 'Icebox', sites: AB, ...images('Icebox') },
  { id: 'lotus', nom: 'Lotus', sites: ABC, ...images('Lotus') },
  { id: 'pearl', nom: 'Pearl', sites: AB, ...images('Pearl') },
  { id: 'split', nom: 'Split', sites: AB, ...images('Split') },
  // Images de Summit pas encore ajoutées : image provisoire et pas de minimap.
  { id: 'summit', nom: 'Summit', sites: AB },
  { id: 'sunset', nom: 'Sunset', sites: AB, ...images('Sunset') },
];

export const SIDES: readonly { id: Side; nom: string }[] = [
  { id: 'attaque', nom: 'Attaque' },
  { id: 'defense', nom: 'Défense' },
];

export const LIBELLES_UTILITAIRES: Readonly<Record<TypeUtilitaire, string>> = {
  recon: 'Recon dart',
  shock: 'Shock dart',
  trap: 'Trapwire',
  cam: 'Caméra',
  cage: 'Cyber cage',
  mur: 'Mur',
  slow: 'Slow orb',
};

export const estAgent = (v: unknown): v is Agent => AGENTS.some((a) => a.id === v);
export const estMap = (v: unknown): v is MapId => MAPS.some((m) => m.id === v);
export const estSide = (v: unknown): v is Side => SIDES.some((s) => s.id === v);
export const estSite = (v: unknown): v is Site =>
  v === 'A' || v === 'B' || v === 'C' || v === 'Mid';

export const infoAgent = (id: Agent): InfoAgent => AGENTS.find((a) => a.id === id)!;
export const infoMap = (id: MapId): InfoMap => MAPS.find((m) => m.id === id)!;
export const nomSide = (id: Side): string => SIDES.find((s) => s.id === id)!.nom;

/** Utilitaires proposés dans le formulaire pour chaque agent. */
export const UTILITAIRES_PAR_AGENT: Readonly<Record<Agent, readonly TypeUtilitaire[]>> = {
  sova: ['recon', 'shock'],
  cypher: ['trap', 'cam', 'cage'],
  sage: ['mur', 'slow'],
};

/** Utilitaires placés avec deux points (départ puis arrivée, ou les deux ancrages). */
export const A_DEUX_POINTS: readonly TypeUtilitaire[] = ['recon', 'shock', 'trap', 'mur'];
