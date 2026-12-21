import { Fiche } from '../core/models';

const FICTIF = 'Exemple fictif, à remplacer par une vraie line-up.';

/**
 * Fiches d'exemple de Corrode, écrites en dur en attendant Supabase (étape 3).
 * Les coordonnées sont placées sur la minimap provisoire et seront à reprendre sur la vraie.
 */
export const FICHES_CORRODE: readonly Fiche[] = [
  {
    id: 'corrode-sova-recon-a-main',
    agent: 'sova',
    map: 'corrode',
    side: 'attaque',
    site: 'A',
    titre: 'Recon A main depuis le spawn',
    utilitaires: [{ type: 'recon', depart: { x: 0.22, y: 0.82 }, arrivee: { x: 0.24, y: 0.3 } }],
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
    utilitaires: [{ type: 'shock', depart: { x: 0.68, y: 0.6 }, arrivee: { x: 0.76, y: 0.28 } }],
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
    utilitaires: [{ type: 'recon', depart: { x: 0.5, y: 0.18 }, arrivee: { x: 0.5, y: 0.55 } }],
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
      { type: 'trap', depart: { x: 0.16, y: 0.42 }, arrivee: { x: 0.3, y: 0.42 } },
      { type: 'trap', depart: { x: 0.33, y: 0.3 }, arrivee: { x: 0.33, y: 0.4 } },
      { type: 'cage', arrivee: { x: 0.24, y: 0.36 } },
      { type: 'cam', arrivee: { x: 0.2, y: 0.24 } },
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
      { type: 'trap', depart: { x: 0.7, y: 0.4 }, arrivee: { x: 0.84, y: 0.4 } },
      { type: 'trap', depart: { x: 0.66, y: 0.3 }, arrivee: { x: 0.66, y: 0.42 } },
      { type: 'cage', arrivee: { x: 0.76, y: 0.34 } },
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
      { type: 'cam', arrivee: { x: 0.52, y: 0.4 } },
      { type: 'trap', depart: { x: 0.44, y: 0.5 }, arrivee: { x: 0.56, y: 0.5 } },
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
      { type: 'mur', depart: { x: 0.7, y: 0.46 }, arrivee: { x: 0.82, y: 0.46 } },
      { type: 'slow', arrivee: { x: 0.76, y: 0.54 } },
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
      { type: 'slow', arrivee: { x: 0.18, y: 0.4 } },
      { type: 'slow', arrivee: { x: 0.3, y: 0.34 } },
    ],
    images: [],
    notes: FICTIF,
  },
];
