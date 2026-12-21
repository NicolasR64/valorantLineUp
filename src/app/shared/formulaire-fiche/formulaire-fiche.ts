import { fermerDialog, ouvrirDialog } from '../dialog';
import {
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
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
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly form = inject(NonNullableFormBuilder).group({
    agent: ['sova' as Agent],
    side: ['attaque' as Side],
    site: ['' as Site | ''],
    titre: ['', [titreValide, Validators.maxLength(120)]],
    videoUrl: ['', [lienYoutubeValide, Validators.maxLength(500)]],
    notes: ['', [Validators.maxLength(2000)]],
  });

  protected readonly agents = AGENTS;
  protected readonly libelles = LIBELLES_UTILITAIRES;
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

  private readonly side = toSignal(this.form.controls.side.valueChanges, {
    initialValue: 'attaque' as Side,
  });
  private readonly lien = toSignal(this.form.controls.videoUrl.valueChanges, { initialValue: '' });

  protected readonly modification = computed(() => !!this.edition()?.id);
  protected readonly infoMap = computed(() => infoMap(this.map()));
  protected readonly typesAgent = computed(() => UTILITAIRES_PAR_AGENT[this.agent()]);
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
    effect(() => {
      const edition = this.edition();
      const d = this.dialog().nativeElement;
      if (edition) {
        this.initialiser(edition);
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
    this.agent.set(agent);
    this.utilitaires.set([]);
    this.typeChoisi.set(UTILITAIRES_PAR_AGENT[agent][0]);
    this.enAttente.set(undefined);
  }

  protected choisirSide(side: string): void {
    this.form.controls.side.setValue(side as Side);
  }

  protected choisirType(type: TypeUtilitaire): void {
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

    const v = this.form.getRawValue();
    const fiche: NouvelleFiche = {
      agent: v.agent,
      map: this.map(),
      side: v.side,
      ...(v.site ? { site: v.site } : {}),
      titre: v.titre,
      utilitaires: this.utilitaires(),
      ...(v.videoUrl.trim() ? { videoUrl: v.videoUrl } : {}),
      images: edition.fiche.images ?? [],
      ...(v.notes.trim() ? { notes: v.notes } : {}),
    };

    this.envoi.set(true);
    this.erreur.set(null);
    try {
      const enregistree = edition.id
        ? await this.fichesService.modifier(edition.id, fiche)
        : await this.fichesService.creer(fiche);
      this.enregistree.emit(enregistree);
      this.annuler();
    } catch (e) {
      this.erreur.set(
        `Enregistrement impossible : ${e instanceof Error ? e.message : 'erreur inconnue'}`,
      );
    } finally {
      this.envoi.set(false);
    }
  }
}
