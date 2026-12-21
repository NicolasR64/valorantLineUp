import { Component, ElementRef, computed, effect, input, output, viewChild } from '@angular/core';
import { Fiche } from '../../core/models';
import { LIBELLES_UTILITAIRES, infoAgent, infoMap, nomSide } from '../../core/referentiel';
import { LecteurVideo } from '../lecteur-video/lecteur-video';

/** Détail d'une fiche dans une fenêtre modale, avec la vidéo. Échap ou clic sur le fond la ferme. */
@Component({
  selector: 'app-modale-fiche',
  imports: [LecteurVideo],
  templateUrl: './modale-fiche.html',
  styleUrl: './modale-fiche.scss',
})
export class ModaleFiche {
  readonly fiche = input<Fiche>();
  readonly fermer = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly libelles = LIBELLES_UTILITAIRES;

  protected readonly meta = computed(() => {
    const f = this.fiche();
    if (!f) return '';
    return [infoAgent(f.agent).nom, infoMap(f.map).nom, nomSide(f.side), f.site && `Site ${f.site}`]
      .filter(Boolean)
      .join(' · ');
  });

  constructor() {
    effect(() => {
      const d = this.dialog().nativeElement;
      if (this.fiche() && !d.open) {
        if (typeof d.showModal === 'function') d.showModal();
        else d.setAttribute('open', '');
      } else if (!this.fiche() && d.open) {
        d.close();
      }
    });
  }

  protected fermerDialog(): void {
    const d = this.dialog().nativeElement;
    if (typeof d.close === 'function' && d.open) d.close();
    else this.fermer.emit();
  }

  /** Un clic directement sur l'élément <dialog> est un clic sur le fond. */
  protected clicFond(evenement: MouseEvent): void {
    if (evenement.target === this.dialog().nativeElement) this.fermerDialog();
  }
}
