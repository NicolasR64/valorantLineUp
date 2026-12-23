import { fermerDialog, ouvrirDialog } from '../dialog';
import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { FichesService } from '../../core/fiches.service';
import { ImagesService, MAX_IMAGES, urlImage } from '../../core/images.service';
import {
  Agent,
  Fiche,
  MapId,
  NouvelleFiche,
  Point,
  Side,
  Site,
  TypeUtilitaire,
  Utilitaire,
} from '../../core/models';
import {
  AGENTS,
  A_DEUX_POINTS,
  LIBELLES_UTILITAIRES,
  SIDES,
  UTILITAIRES_PAR_AGENT,
  estAgent,
  estSite,
  infoMap,
} from '../../core/referentiel';
import { urlIntegrationYoutube } from '../../core/youtube';
import { ChoixSegmente, OptionChoix } from '../choix-segmente/choix-segmente';
import { LecteurVideo } from '../lecteur-video/lecteur-video';
import { Minimap } from '../minimap/minimap';

/** Ce que le formulaire édite : une fiche existante (avec id) ou une nouvelle, pré-remplie. */
export interface EditionFiche {
  id?: string;
  fiche: Partial<NouvelleFiche> & Pick<NouvelleFiche, 'map' | 'agent' | 'side'>;
}

const MAX_UTILITAIRES = 12;

/** Image affichée dans le formulaire : déjà stockée (chemin) ou choisie sur l'appareil (fichier). */
type ImageFormulaire = { chemin: string; apercu: string } | { fichier: File; apercu: string };

const titreValide = (c: AbstractControl<string>): ValidationErrors | null =>
  c.value.trim() ? null : { required: true };

const lienYoutubeValide = (c: AbstractControl<string>): ValidationErrors | null =>
  !c.value.trim() || urlIntegrationYoutube(c.value.trim()) ? null : { youtube: true };

@Component({
  selector: 'app-formulaire-fiche',
  imports: [ReactiveFormsModule, ChoixSegmente, Minimap, LecteurVideo],
  templateUrl: './formulaire-fiche.html',
  styleUrl: './formulaire-fiche.scss',
})
export class FormulaireFiche {
  readonly edition = input<EditionFiche | null>(null);
  readonly fermer = output<void>();
  readonly enregistree = output<Fiche>();

  private readonly fichesService = inject(FichesService);
  private readonly imagesService = inject(ImagesService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly form = inject(NonNullableFormBuilder).group({
    agent: ['sova' as Agent],
    side: ['attaque' as Side],
    site: ['' as Site | ''],
    titre: ['', [titreValide, Validators.maxLength(120)]],
    videoUrl: ['', [lienYoutubeValide, Validators.maxLength(500)]],
    notes: ['', [Validators.maxLength(2000)]],
  });

  protected readonly maxImages = MAX_IMAGES;
  protected readonly libelles = LIBELLES_UTILITAIRES;
  protected readonly optionsAgent: OptionChoix[] = AGENTS.map((a) => ({
    valeur: a.id,
    libelle: a.nom,
  }));
  protected readonly optionsSide: OptionChoix[] = SIDES.map((s) => ({
    valeur: s.id,
    libelle: s.nom,
  }));

  protected readonly agent = signal<Agent>('sova');
  protected readonly map = signal<MapId>('corrode');
  protected readonly utilitaires = signal<Utilitaire[]>([]);
  protected readonly typeChoisi = signal<TypeUtilitaire | null>(null);
  protected readonly enAttente = signal<Point | undefined>(undefined);
  protected readonly envoi = signal(false);
  protected readonly erreur = signal<string | null>(null);
  protected readonly tentative = signal(false);
  protected readonly images = signal<ImageFormulaire[]>([]);
  /** Images déjà stockées que l'utilisateur a retirées : supprimées après l'enregistrement. */
  private retirees: string[] = [];

  private readonly side = toSignal(this.form.controls.side.valueChanges, {
    initialValue: 'attaque' as Side,
  });
  private readonly lien = toSignal(this.form.controls.videoUrl.valueChanges, { initialValue: '' });

  protected readonly modification = computed(() => !!this.edition()?.id);
  protected readonly infoMap = computed(() => infoMap(this.map()));
  protected readonly optionsType = computed<OptionChoix[]>(() =>
    UTILITAIRES_PAR_AGENT[this.agent()].map((t) => ({ valeur: t, libelle: this.libelles[t] })),
  );
  protected readonly optionsSite = computed<OptionChoix[]>(() => [
    { valeur: '', libelle: 'Aucun' },
    ...this.infoMap().sites.map((s) => ({ valeur: s, libelle: s })),
  ]);
  protected readonly apercuVideo = computed(() => {
    const lien = this.lien().trim();
    return lien && urlIntegrationYoutube(lien) ? lien : undefined;
  });

  /** Fiche fictive qui sert à dessiner les utilitaires déjà posés sur la minimap. */
  protected readonly apercu = computed<Fiche[]>(() => [
    {
      id: 'apercu',
      agent: this.agent(),
      map: this.map(),
      side: this.side(),
      titre: 'Aperçu',
      utilitaires: this.utilitaires(),
      images: [],
    },
  ]);

  protected readonly consigne = computed(() => {
    const type = this.typeChoisi();
    if (!type) return 'Choisis un utilitaire ci-dessus.';
    const nom = this.libelles[type];
    if (!A_DEUX_POINTS.includes(type)) return `Tape sur la minimap pour placer : ${nom}.`;
    if (this.enAttente())
      return type === 'trap' || type === 'mur'
        ? `Tape la seconde extrémité : ${nom}.`
        : `Tape le point d’arrivée : ${nom}.`;
    return type === 'trap' || type === 'mur'
      ? `Tape la première extrémité : ${nom}.`
      : `Tape le point de départ (où te placer) : ${nom}.`;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.libererApercus());
    effect(() => {
      const edition = this.edition();
      const d = this.dialog().nativeElement;
      if (edition) {
        // Sans untracked, l'effet suivrait les signaux lus pendant la remise à zéro
        // (dont images) et se relancerait à chaque écriture : boucle infinie.
        untracked(() => this.initialiser(edition));
        if (!d.open) {
          ouvrirDialog(d);
        }
      } else {
        fermerDialog(d);
      }
    });
  }

  private initialiser({ fiche }: EditionFiche): void {
    this.form.reset({
      agent: fiche.agent,
      side: fiche.side,
      site: fiche.site ?? '',
      titre: fiche.titre ?? '',
      videoUrl: fiche.videoUrl ?? '',
      notes: fiche.notes ?? '',
    });
    this.agent.set(fiche.agent);
    this.map.set(fiche.map);
    this.libererApercus();
    this.images.set((fiche.images ?? []).map((chemin) => ({ chemin, apercu: urlImage(chemin) })));
    this.retirees = [];
    this.utilitaires.set(structuredClone(fiche.utilitaires ?? []));
    this.typeChoisi.set(UTILITAIRES_PAR_AGENT[fiche.agent][0]);
    this.enAttente.set(undefined);
    this.envoi.set(false);
    this.erreur.set(null);
    this.tentative.set(false);
  }

  /** Changer d'agent retire les utilitaires posés : ils ne correspondent plus. */
  protected changerAgent(valeur: string): void {
    if (!estAgent(valeur)) return;
    const agent = valeur;
    if (agent === this.agent()) return;
    this.form.controls.agent.setValue(agent);
    this.agent.set(agent);
    this.utilitaires.set([]);
    this.typeChoisi.set(UTILITAIRES_PAR_AGENT[agent][0]);
    this.enAttente.set(undefined);
  }

  protected choisirSide(side: string): void {
    this.form.controls.side.setValue(side as Side);
  }

  protected choisirSite(site: string): void {
    this.form.controls.site.setValue(estSite(site) ? site : '');
  }

  protected choisirType(valeur: string): void {
    const type = valeur as TypeUtilitaire;
    this.typeChoisi.set(type);
    this.enAttente.set(undefined);
  }

  protected poser(point: Point): void {
    const type = this.typeChoisi();
    if (!type) return;
    if (this.utilitaires().length >= MAX_UTILITAIRES) {
      this.erreur.set(`${MAX_UTILITAIRES} utilitaires au maximum.`);
      return;
    }
    if (A_DEUX_POINTS.includes(type)) {
      const depart = this.enAttente();
      if (!depart) {
        this.enAttente.set(point);
        return;
      }
      this.utilitaires.update((u) => [...u, { type, depart, arrivee: point }]);
      this.enAttente.set(undefined);
    } else {
      this.utilitaires.update((u) => [...u, { type, arrivee: point }]);
    }
    this.erreur.set(null);
  }

  /** Pour une map sans minimap : l'utilitaire est ajouté sans position. */
  protected ajouterSansPosition(): void {
    const type = this.typeChoisi();
    if (type && this.utilitaires().length < MAX_UTILITAIRES)
      this.utilitaires.update((u) => [...u, { type }]);
  }

  protected retirer(index: number): void {
    this.utilitaires.update((u) => u.filter((_, i) => i !== index));
  }

  /** Images choisies sur l'appareil : gardées en local jusqu'à l'enregistrement. */
  protected ajouterImages(champ: HTMLInputElement): void {
    const fichiers = [...(champ.files ?? [])].filter((f) => f.type.startsWith('image/'));
    champ.value = '';
    const place = MAX_IMAGES - this.images().length;
    if (fichiers.length > place) this.erreur.set(`${MAX_IMAGES} images au maximum.`);
    else this.erreur.set(null);
    const ajout = fichiers
      .slice(0, Math.max(0, place))
      .map((fichier) => ({ fichier, apercu: URL.createObjectURL(fichier) }));
    this.images.update((i) => [...i, ...ajout]);
  }

  protected retirerImage(index: number): void {
    const image = this.images()[index];
    if (!image) return;
    if ('chemin' in image) this.retirees.push(image.chemin);
    else URL.revokeObjectURL(image.apercu);
    this.images.update((i) => i.filter((_, n) => n !== index));
  }

  private libererApercus(): void {
    for (const image of this.images()) if ('fichier' in image) URL.revokeObjectURL(image.apercu);
  }

  /** Compresse et envoie les nouvelles images ; en cas d'échec, retire celles déjà envoyées. */
  private async envoyerImages(): Promise<{ chemins: string[]; envoyees: string[] }> {
    const chemins: string[] = [];
    const envoyees: string[] = [];
    try {
      for (const image of this.images()) {
        if ('chemin' in image) {
          chemins.push(image.chemin);
        } else {
          const chemin = await this.imagesService.envoyer(
            await this.imagesService.compresser(image.fichier),
          );
          envoyees.push(chemin);
          chemins.push(chemin);
        }
      }
    } catch (e) {
      void this.imagesService.supprimer(envoyees).catch(() => undefined);
      throw e;
    }
    return { chemins, envoyees };
  }

  protected annuler(): void {
    fermerDialog(this.dialog().nativeElement);
  }

  protected async enregistrer(): Promise<void> {
    this.tentative.set(true);
    this.form.markAllAsTouched();
    const edition = this.edition();
    if (
      !edition ||
      this.form.invalid ||
      this.utilitaires().length === 0 ||
      this.enAttente() ||
      this.envoi()
    )
      return;

    this.envoi.set(true);
    this.erreur.set(null);
    let images: { chemins: string[]; envoyees: string[] };
    try {
      images = await this.envoyerImages();
    } catch (e) {
      this.erreur.set(
        `Envoi des images impossible : ${e instanceof Error ? e.message : 'erreur inconnue'}`,
      );
      this.envoi.set(false);
      return;
    }

    const v = this.form.getRawValue();
    const fiche: NouvelleFiche = {
      agent: v.agent,
      map: this.map(),
      side: v.side,
      ...(v.site ? { site: v.site } : {}),
      titre: v.titre,
      utilitaires: this.utilitaires(),
      ...(v.videoUrl.trim() ? { videoUrl: v.videoUrl } : {}),
      images: images.chemins,
      ...(v.notes.trim() ? { notes: v.notes } : {}),
    };

    try {
      const enregistree = edition.id
        ? await this.fichesService.modifier(edition.id, fiche)
        : await this.fichesService.creer(fiche);
      // Les images retirées ne sont plus référencées : on les supprime, sans bloquer si ça échoue.
      void this.imagesService.supprimer(this.retirees).catch(() => undefined);
      this.retirees = [];
      this.enregistree.emit(enregistree);
      this.annuler();
    } catch (e) {
      void this.imagesService.supprimer(images.envoyees).catch(() => undefined);
      this.erreur.set(
        `Enregistrement impossible : ${e instanceof Error ? e.message : 'erreur inconnue'}`,
      );
    } finally {
      this.envoi.set(false);
    }
  }
}
