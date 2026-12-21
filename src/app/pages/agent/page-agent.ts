import { Component, computed, effect, inject, input, resource } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FichesService } from '../../core/fiches.service';
import { FiltresMemoire } from '../../core/filtres-memoire';
import { Agent, MapId, Side } from '../../core/models';
import { MAPS, SIDES, estSite, infoAgent, infoMap } from '../../core/referentiel';
import { CarteFiche } from '../../shared/carte-fiche/carte-fiche';
import { ChoixSegmente, OptionChoix } from '../../shared/choix-segmente/choix-segmente';

@Component({
  selector: 'app-page-agent',
  imports: [RouterLink, ChoixSegmente, CarteFiche],
  templateUrl: './page-agent.html',
  styleUrl: './page-agent.scss',
})
export class PageAgent {
  // Paramètres de route, déjà validés par paramsValides.
  readonly agent = input.required<Agent>();
  readonly map = input.required<MapId>();
  readonly side = input.required<Side>();
  /** Paramètre de requête ?site=, optionnel. */
  readonly site = input<string>();

  private readonly router = inject(Router);
  private readonly fichesService = inject(FichesService);
  private readonly memoire = inject(FiltresMemoire);

  protected readonly info = computed(() => infoAgent(this.agent()));
  protected readonly optionsMap: OptionChoix[] = MAPS.map((m) => ({
    valeur: m.id,
    libelle: m.nom,
  }));
  protected readonly optionsSide: OptionChoix[] = SIDES.map((s) => ({
    valeur: s.id,
    libelle: s.nom,
  }));
  protected readonly optionsSite = computed<OptionChoix[]>(() => [
    { valeur: '', libelle: 'Tous' },
    ...infoMap(this.map()).sites.map((s) => ({ valeur: s, libelle: s })),
  ]);

  /** Le filtre de site ne s'applique qu'aux setups (Cypher, Sage). */
  protected readonly siteActif = computed(() => {
    const site = this.site();
    return this.info().vue === 'setups' && estSite(site) && infoMap(this.map()).sites.includes(site)
      ? site
      : undefined;
  });

  protected readonly fiches = resource({
    params: () => ({
      agent: this.agent(),
      map: this.map(),
      side: this.side(),
      site: this.siteActif(),
    }),
    loader: ({ params }) => this.fichesService.list(params),
  });

  constructor() {
    effect(() => this.memoire.ecrire(this.agent(), { map: this.map(), side: this.side() }));
  }

  protected choisirMap(map: string): void {
    void this.router.navigate(['/', this.agent(), map, this.side()]);
  }

  protected choisirSide(side: string): void {
    void this.router.navigate(['/', this.agent(), this.map(), side], {
      queryParams: { site: this.siteActif() ?? null },
    });
  }

  protected choisirSite(site: string): void {
    void this.router.navigate(['/', this.agent(), this.map(), this.side()], {
      queryParams: { site: site || null },
    });
  }
}
