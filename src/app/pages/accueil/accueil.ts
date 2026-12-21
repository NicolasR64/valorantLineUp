import { Component, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FichesService } from '../../core/fiches.service';
import { Preferences } from '../../core/preferences';
import { ILLUSTRATION_PAR_DEFAUT, MAPS, infoAgent } from '../../core/referentiel';

@Component({
  selector: 'app-accueil',
  imports: [RouterLink],
  templateUrl: './accueil.html',
  styleUrl: './accueil.scss',
})
export class Accueil {
  private readonly preferences = inject(Preferences);
  private readonly fichesService = inject(FichesService);

  protected readonly maps = MAPS;
  protected readonly illustrationParDefaut = ILLUSTRATION_PAR_DEFAUT;
  protected readonly nomAgent = () => infoAgent(this.preferences.agent()).nom;

  protected readonly comptes = resource({
    params: () => ({ agent: this.preferences.agent(), version: this.fichesService.version() }),
    loader: ({ params }) => this.fichesService.compterParMap(params.agent),
  });
}
