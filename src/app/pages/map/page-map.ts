import { Component, computed, effect, inject, input, resource, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { FichesService } from '../../core/fiches.service';
import { ImagesService } from '../../core/images.service';
import { Fiche, MapId, Site } from '../../core/models';
import { Preferences } from '../../core/preferences';
import { SIDES, estSide, estSite, infoAgent, infoMap } from '../../core/referentiel';
import { CarteFiche } from '../../shared/carte-fiche/carte-fiche';
import { EditionFiche, FormulaireFiche } from '../../shared/formulaire-fiche/formulaire-fiche';
import { ChoixSegmente, OptionChoix } from '../../shared/choix-segmente/choix-segmente';
import { Minimap } from '../../shared/minimap/minimap';
import { ModaleFiche } from '../../shared/modale-fiche/modale-fiche';

@Component({
  selector: 'app-page-map',
  imports: [RouterLink, ChoixSegmente, CarteFiche, Minimap, ModaleFiche, FormulaireFiche],
  templateUrl: './page-map.html',
  styleUrl: './page-map.scss',
})
export class PageMap {
  /** Paramètre de route, déjà validé par mapValide. */
  readonly map = input.required<MapId>();
  /** Paramètre de requête ?fiche=<id> : la fiche ouverte en modale. */
  readonly fiche = input<string>();

  private readonly router = inject(Router);
  private readonly fichesService = inject(FichesService);
  private readonly imagesService = inject(ImagesService);
  protected readonly preferences = inject(Preferences);
  protected readonly auth = inject(AuthService);

  /** Fiche en cours d'ajout ou de modification (formulaire ouvert), sinon null. */
  protected readonly edition = signal<EditionFiche | null>(null);
  protected readonly erreurSuppression = signal<string | null>(null);

  protected readonly info = computed(() => infoMap(this.map()));
  protected readonly agent = computed(() => infoAgent(this.preferences.agent()));
  protected readonly optionsSide: OptionChoix[] = SIDES.map((s) => ({
    valeur: s.id,
    libelle: s.nom,
  }));
  protected readonly optionsSite = computed<OptionChoix[]>(() => [
    { valeur: '', libelle: 'Tous' },
    ...this.info().sites.map((s) => ({ valeur: s, libelle: s })),
  ]);

  /** Filtre de site, pour les setups (Cypher, Sage) uniquement. */
  private readonly site = signal<Site | undefined>(undefined);
  protected readonly siteActif = computed(() => {
    const site = this.site();
    return this.agent().vue === 'setups' && site && this.info().sites.includes(site)
      ? site
      : undefined;
  });

  protected readonly fiches = resource({
    params: () => ({
      agent: this.preferences.agent(),
      map: this.map(),
      side: this.preferences.side(),
      site: this.siteActif(),
      version: this.fichesService.version(),
    }),
    loader: ({ params: { version: _, ...filtre } }) => this.fichesService.list(filtre),
  });

  protected readonly ficheOuverte = resource({
    params: () =>
      this.fiche() ? { id: this.fiche()!, version: this.fichesService.version() } : undefined,
    loader: ({ params }) => this.fichesService.get(params.id),
  });

  constructor() {
    // Changer de map remet le filtre de site à « Tous ».
    effect(() => {
      this.map();
      this.site.set(undefined);
    });
  }

  protected choisirSide(side: string): void {
    if (estSide(side)) this.preferences.choisirSide(side);
  }

  protected choisirSite(site: string): void {
    this.site.set(estSite(site) ? site : undefined);
  }

  protected ouvrir(id: string): void {
    void this.router.navigate(['/map', this.map()], { queryParams: { fiche: id } });
  }

  protected fermer(): void {
    if (this.fiche()) void this.router.navigate(['/map', this.map()]);
  }

  protected ajouter(): void {
    this.edition.set({
      fiche: { map: this.map(), agent: this.preferences.agent(), side: this.preferences.side() },
    });
  }

  protected modifier(fiche: Fiche): void {
    const { id, ...valeurs } = fiche;
    this.edition.set({ id, fiche: valeurs });
  }

  /** Après un enregistrement, on affiche le bon agent et le bon side, puis la fiche. */
  protected enregistree(fiche: Fiche): void {
    this.preferences.choisirAgent(fiche.agent);
    this.preferences.choisirSide(fiche.side);
    this.ouvrir(fiche.id);
  }

  protected async supprimer(fiche: Fiche): Promise<void> {
    if (!confirm(`Supprimer « ${fiche.titre} » ? Cette action est définitive.`)) return;
    this.erreurSuppression.set(null);
    try {
      await this.fichesService.supprimer(fiche.id);
      // Les images de la fiche ne servent plus : on les retire du stockage, sans bloquer si ça échoue.
      void this.imagesService.supprimer(fiche.images).catch(() => undefined);
      this.fermer();
    } catch (e) {
      this.erreurSuppression.set(
        `Suppression impossible : ${e instanceof Error ? e.message : 'erreur inconnue'}`,
      );
    }
  }
}
