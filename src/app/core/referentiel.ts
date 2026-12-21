import { Agent, MapId, Side, Site, TypeUtilitaire } from './models';

export interface InfoAgent {
  id: Agent;
  nom: string;
  /** Sova : liste de line-ups ; Cypher et Sage : setups filtrables par site. */
  vue: 'lineups' | 'setups';
}

export interface InfoMap {
  id: MapId;
  nom: string;
  sites: readonly Site[];
}

export const AGENTS: readonly InfoAgent[] = [
  { id: 'sova', nom: 'Sova', vue: 'lineups' },
  { id: 'cypher', nom: 'Cypher', vue: 'setups' },
  { id: 'sage', nom: 'Sage', vue: 'setups' },
];

export const MAPS: readonly InfoMap[] = [
  { id: 'corrode', nom: 'Corrode', sites: ['A', 'B', 'Mid'] },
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
