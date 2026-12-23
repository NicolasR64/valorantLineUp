import { Component, input, output } from '@angular/core';
import { Fiche } from '../../core/models';
import { LIBELLES_UTILITAIRES } from '../../core/referentiel';

@Component({
  selector: 'app-carte-fiche',
  template: `
    <button type="button" class="carte coins" (click)="ouvrir.emit(fiche().id)">
      <span class="titre">{{ fiche().titre }}</span>
      @if (fiche().site; as site) {
        <span class="site">Site {{ site }}</span>
      }
      <span class="pastilles">
        @for (u of fiche().utilitaires; track $index) {
          <span class="pastille">{{ libelles[u.type] }}</span>
        }
      </span>
    </button>
  `,
  styleUrl: './carte-fiche.scss',
})
export class CarteFiche {
  readonly fiche = input.required<Fiche>();
  readonly ouvrir = output<string>();
  protected readonly libelles = LIBELLES_UTILITAIRES;
}
