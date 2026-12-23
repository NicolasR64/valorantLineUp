import { Agent } from './models';

/** Présentation visuelle d'un agent dans le menu de gauche ; aucune donnée métier ici. */
export interface PresentationAgent {
  /** Variables CSS du dégradé de l'agent, définies dans styles.scss d'après sa tête. */
  couleurs: readonly [string, string];
  /** Tête de l'agent (icône carrée), dans public/agents/ sous le nom du wiki Valorant. */
  icone: string;
}

/** Silhouette affichée tant que la tête d'un agent n'est pas encore ajoutée. */
export const SILHOUETTE = 'agents/silhouette.svg';

export const PRESENTATION_AGENTS: Readonly<Record<Agent, PresentationAgent>> = {
  sova: { couleurs: ['var(--sova-1)', 'var(--sova-2)'], icone: 'agents/Sova_icon.webp' },
  cypher: { couleurs: ['var(--cypher-1)', 'var(--cypher-2)'], icone: 'agents/Cypher_icon.webp' },
  sage: { couleurs: ['var(--sage-1)', 'var(--sage-2)'], icone: 'agents/Sage_icon.webp' },
};

/** À brancher sur (error) d'une image d'agent : remplace l'image absente par la silhouette. */
export function imageParDefaut(evenement: Event): void {
  const img = evenement.target as HTMLImageElement;
  if (!img.src.endsWith(SILHOUETTE)) img.src = SILHOUETTE;
}
