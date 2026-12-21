import { Component, computed, inject, input, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FichesService } from '../../core/fiches.service';
import { LIBELLES_UTILITAIRES, infoAgent, infoMap, nomSide } from '../../core/referentiel';
import { LecteurVideo } from '../../shared/lecteur-video/lecteur-video';

@Component({
  selector: 'app-page-fiche',
  imports: [RouterLink, LecteurVideo],
  templateUrl: './page-fiche.html',
  styleUrl: './page-fiche.scss',
})
export class PageFiche {
  readonly id = input.required<string>();
  private readonly fichesService = inject(FichesService);

  protected readonly libelles = LIBELLES_UTILITAIRES;
  protected readonly fiche = resource({
    params: () => this.id(),
    loader: ({ params }) => this.fichesService.get(params),
  });

  protected readonly details = computed(() => {
    const f = this.fiche.value();
    if (!f) return null;
    return {
      agent: infoAgent(f.agent).nom,
      map: infoMap(f.map).nom,
      side: nomSide(f.side),
      retour: ['/', f.agent, f.map, f.side],
    };
  });
}
