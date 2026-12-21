import { Fiche } from '../core/models';

const FICTIF = 'Exemple fictif, à remplacer par une vraie line-up.';

/**
 * Fiches d'exemple de Corrode, pour les tests uniquement (les vraies sont dans Supabase).
 * Coordonnées placées sur public/maps/Corrode_minimap.webp (site A en haut, site B en bas).
 */
export const FICHES_EXEMPLE: readonly Fiche[] = [
  {
    id: 'corrode-sova-recon-a-main',
    agent: 'sova',
    map: 'corrode',
    side: 'attaque',
    site: 'A',
    titre: 'Recon A main depuis le spawn',
    utilitaires: [{ type: 'recon', depart: { x: 0.6, y: 0.28 }, arrivee: { x: 0.4, y: 0.19 } }],
    videoUrl: 'https://youtu.be/AAAAAAAAAAA?t=42',
    images: [],
    notes: `${FICTIF} Saut + clic gauche, 2 rebonds.`,
  },
  {
    id: 'corrode-sova-shock-b-plant',
    agent: 'sova',
    map: 'corrode',
    side: 'attaque',
    site: 'B',
    titre: 'Shock post-plant B par défaut',
    utilitaires: [{ type: 'shock', depart: { x: 0.62, y: 0.71 }, arrivee: { x: 0.4, y: 0.76 } }],
    images: [],
    notes: `${FICTIF} Charge complète, 1 rebond.`,
  },
  {
    id: 'corrode-sova-recon-mid-def',
    agent: 'sova',
    map: 'corrode',
    side: 'defense',
    site: 'Mid',
    titre: 'Recon mid au début du round',
    utilitaires: [{ type: 'recon', depart: { x: 0.12, y: 0.5 }, arrivee: { x: 0.58, y: 0.5 } }],
    images: [],
    notes: `${FICTIF} Sans charge, viser le haut de la porte.`,
  },
  {
    id: 'corrode-cypher-setup-a',
    agent: 'cypher',
    map: 'corrode',
    side: 'defense',
    site: 'A',
    titre: 'Setup A, trap à l’entrée principale',
    utilitaires: [
      { type: 'trap', depart: { x: 0.44, y: 0.12 }, arrivee: { x: 0.5, y: 0.12 } },
      { type: 'trap', depart: { x: 0.5, y: 0.2 }, arrivee: { x: 0.5, y: 0.27 } },
      { type: 'cage', arrivee: { x: 0.4, y: 0.22 } },
      { type: 'cam', arrivee: { x: 0.33, y: 0.25 } },
    ],
    images: [],
    notes: FICTIF,
  },
  {
    id: 'corrode-cypher-setup-b',
    agent: 'cypher',
    map: 'corrode',
    side: 'defense',
    site: 'B',
    titre: 'Setup B, traps croisés',
    utilitaires: [
      { type: 'trap', depart: { x: 0.47, y: 0.7 }, arrivee: { x: 0.47, y: 0.78 } },
      { type: 'trap', depart: { x: 0.5, y: 0.8 }, arrivee: { x: 0.56, y: 0.8 } },
      { type: 'cage', arrivee: { x: 0.4, y: 0.74 } },
    ],
    images: [],
    notes: FICTIF,
  },
  {
    id: 'corrode-cypher-cam-mid',
    agent: 'cypher',
    map: 'corrode',
    side: 'defense',
    site: 'Mid',
    titre: 'Caméra mid et trap de flanc',
    utilitaires: [
      { type: 'cam', arrivee: { x: 0.52, y: 0.5 } },
      { type: 'trap', depart: { x: 0.44, y: 0.47 }, arrivee: { x: 0.44, y: 0.55 } },
    ],
    images: [],
    notes: FICTIF,
  },
  {
    id: 'corrode-sage-mur-b',
    agent: 'sage',
    map: 'corrode',
    side: 'defense',
    site: 'B',
    titre: 'Mur B main pour ralentir le rush',
    utilitaires: [
      { type: 'mur', depart: { x: 0.34, y: 0.7 }, arrivee: { x: 0.46, y: 0.7 } },
      { type: 'slow', arrivee: { x: 0.4, y: 0.62 } },
    ],
    images: [],
    notes: FICTIF,
  },
  {
    id: 'corrode-sage-slow-retake-a',
    agent: 'sage',
    map: 'corrode',
    side: 'attaque',
    site: 'A',
    titre: 'Slows pour tenir le post-plant A',
    utilitaires: [
      { type: 'slow', arrivee: { x: 0.33, y: 0.1 } },
      { type: 'slow', arrivee: { x: 0.38, y: 0.27 } },
    ],
    images: [],
    notes: FICTIF,
  },
];
