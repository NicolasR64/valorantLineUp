import { Component, input, output } from '@angular/core';

export interface OptionChoix {
  valeur: string;
  libelle: string;
}

/** Groupe de gros boutons à choix unique, pensé pour le doigt. */
@Component({
  selector: 'app-choix-segmente',
  template: `
    <div class="groupe" role="group" [attr.aria-label]="libelle()">
      @for (option of options(); track option.valeur) {
        <button
          type="button"
          [class.actif]="option.valeur === valeur()"
          [attr.aria-pressed]="option.valeur === valeur()"
          (click)="choix.emit(option.valeur)"
        >
          {{ option.libelle }}
        </button>
      }
    </div>
  `,
  styleUrl: './choix-segmente.scss',
})
export class ChoixSegmente {
  readonly libelle = input.required<string>();
  readonly options = input.required<readonly OptionChoix[]>();
  readonly valeur = input<string>();
  readonly choix = output<string>();
}
