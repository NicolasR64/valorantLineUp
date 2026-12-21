import { Component, computed, input, output, signal } from '@angular/core';
import { Fiche, Point, TypeUtilitaire } from '../../core/models';
import { LIBELLES_UTILITAIRES } from '../../core/referentiel';

interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  fleche: boolean;
  type: TypeUtilitaire;
}

interface Marque {
  x: number;
  y: number;
  type: TypeUtilitaire;
}

interface Trace {
  id: string;
  titre: string;
  segments: Segment[];
  marques: Marque[];
}

/** Types tracés comme une flèche départ → arrivée (darts de Sova). */
const AVEC_FLECHE: readonly TypeUtilitaire[] = ['recon', 'shock'];

/**
 * Minimap avec un calque SVG pour les line-ups. Le repère du SVG suit les proportions
 * de l'image (largeur 100), donc les coordonnées 0-1 restent justes à toute taille d'écran.
 */
@Component({
  selector: 'app-minimap',
  templateUrl: './minimap.html',
  styleUrl: './minimap.scss',
})
export class Minimap {
  readonly image = input.required<string>();
  readonly nomMap = input.required<string>();
  readonly fiches = input.required<readonly Fiche[]>();
  readonly ouvrir = output<string>();

  /** Mode édition (formulaire) : un tap sur la carte émet sa position au lieu d'ouvrir une fiche. */
  readonly edition = input(false);
  /** Premier point d'un utilitaire à deux points, en attente du second. */
  readonly enAttente = input<Point>();
  readonly pointe = output<Point>();

  /** Hauteur du repère pour une largeur de 100, mise à jour au chargement de l'image. */
  protected readonly hauteur = signal(100);
  protected readonly libelles = LIBELLES_UTILITAIRES;

  protected readonly traces = computed<Trace[]>(() => {
    const h = this.hauteur();
    const p = (pt: Point) => ({ x: pt.x * 100, y: pt.y * h });
    return this.fiches().map((f) => {
      const segments: Segment[] = [];
      const marques: Marque[] = [];
      for (const u of f.utilitaires) {
        if (u.depart && u.arrivee) {
          const a = p(u.depart);
          const b = p(u.arrivee);
          segments.push({
            x1: a.x,
            y1: a.y,
            x2: b.x,
            y2: b.y,
            fleche: AVEC_FLECHE.includes(u.type),
            type: u.type,
          });
          if (AVEC_FLECHE.includes(u.type)) marques.push({ ...a, type: u.type });
        } else {
          const pos = u.arrivee ?? u.depart;
          if (pos) marques.push({ ...p(pos), type: u.type });
        }
      }
      return { id: f.id, titre: f.titre, segments, marques };
    });
  });

  protected readonly attente = computed(() => {
    const p = this.enAttente();
    return p ? { x: p.x * 100, y: p.y * this.hauteur() } : null;
  });

  protected surClic(evenement: MouseEvent, svg: Element): void {
    if (!this.edition()) return;
    const cadre = svg.getBoundingClientRect();
    if (cadre.width === 0 || cadre.height === 0) return;
    const borne = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000;
    this.pointe.emit({
      x: borne((evenement.clientX - cadre.left) / cadre.width),
      y: borne((evenement.clientY - cadre.top) / cadre.height),
    });
  }

  protected ouvrirTrace(id: string): void {
    if (!this.edition()) this.ouvrir.emit(id);
  }

  protected surChargement(img: HTMLImageElement): void {
    if (img.naturalWidth > 0) this.hauteur.set((img.naturalHeight / img.naturalWidth) * 100);
  }
}
