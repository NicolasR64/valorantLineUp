import { fermerDialog, ouvrirDialog } from '../dialog';
import {
  Component,
  ElementRef,
  computed,
  effect,
  input,
  linkedSignal,
  output,
  viewChild,
} from '@angular/core';
import { urlImage } from '../../core/images.service';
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
  /** Affiche les boutons Modifier et Supprimer (utilisateur connecté). */
  readonly modifiable = input(false);
  readonly modifier = output<Fiche>();
  readonly supprimer = output<Fiche>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly libelles = LIBELLES_UTILITAIRES;
  protected readonly urlImage = urlImage;
  /** Image affichée en grand (URL), sinon null ; revient à null quand la fiche change. */
  protected readonly agrandie = linkedSignal<Fiche | undefined, string | null>({
    source: this.fiche,
    computation: () => null,
  });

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
        ouvrirDialog(d);
      } else if (!this.fiche()) {
        fermerDialog(d);
      }
    });
  }

  protected fermerDialog(): void {
    fermerDialog(this.dialog().nativeElement);
  }

  /** Un clic directement sur l'élément <dialog> est un clic sur le fond. */
  protected clicFond(evenement: MouseEvent): void {
    if (evenement.target === this.dialog().nativeElement) this.fermerDialog();
  }
}
