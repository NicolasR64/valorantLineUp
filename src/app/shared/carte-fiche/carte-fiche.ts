import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Fiche } from '../../core/models';
import { LIBELLES_UTILITAIRES } from '../../core/referentiel';

@Component({
  selector: 'app-carte-fiche',
  imports: [RouterLink],
  template: `
    <a class="carte" [routerLink]="['/fiche', fiche().id]">
      <span class="titre">{{ fiche().titre }}</span>
      @if (fiche().site; as site) {
        <span class="site">Site {{ site }}</span>
      }
      <span class="pastilles">
        @for (u of fiche().utilitaires; track $index) {
          <span class="pastille">{{ libelles[u.type] }}</span>
        }
      </span>
    </a>
  `,
  styleUrl: './carte-fiche.scss',
})
export class CarteFiche {
  readonly fiche = input.required<Fiche>();
  protected readonly libelles = LIBELLES_UTILITAIRES;
}
