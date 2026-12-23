import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FichesService } from '../../core/fiches.service';
import { Fiche } from '../../core/models';
import { ImagesService } from '../../core/images.service';
import { FichesEnMemoire, ImagesEnMemoire, fournirFakes } from '../../testing/fakes';
import { EditionFiche, FormulaireFiche } from './formulaire-fiche';

let fixture: ComponentFixture<FormulaireFiche>;
let el: HTMLElement;
let fiches: FichesEnMemoire;
let images: ImagesEnMemoire;
let enregistrees: Fiche[];

async function ouvrir(edition: EditionFiche) {
  TestBed.configureTestingModule({
    imports: [FormulaireFiche],
    providers: fournirFakes({ connecte: true }),
  });
  fiches = TestBed.inject(FichesService) as unknown as FichesEnMemoire;
  images = TestBed.inject(ImagesService) as unknown as ImagesEnMemoire;
  fixture = TestBed.createComponent(FormulaireFiche);
  enregistrees = [];
  fixture.componentInstance.enregistree.subscribe((f) => enregistrees.push(f));
  fixture.componentRef.setInput('edition', edition);
  await fixture.whenStable();
  fixture.detectChanges();
  el = fixture.nativeElement as HTMLElement;
}

const bouton = (texte: string) =>
  [...el.querySelectorAll<HTMLButtonElement>('button')].find(
    (b) => b.textContent?.trim() === texte,
  )!;

function saisir(selecteur: string, valeur: string) {
  const champ = el.querySelector<HTMLInputElement | HTMLTextAreaElement>(selecteur)!;
  champ.value = valeur;
  champ.dispatchEvent(new Event('input'));
}

/** Tap sur la minimap : la carte fait 200 × 200 px dans ce test. */
function taper(x: number, y: number) {
  const svg = el.querySelector('app-minimap svg')!;
  svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 200 }) as DOMRect;
  svg.dispatchEvent(new MouseEvent('click', { clientX: x * 200, clientY: y * 200, bubbles: true }));
  fixture.detectChanges();
}

/** Choix de fichiers dans le champ « Ajouter des images ». */
function choisirImages(...noms: string[]) {
  const champ = el.querySelector<HTMLInputElement>('input[type="file"]')!;
  const fichiers = noms.map((n) => new File(['x'], n, { type: 'image/jpeg' }));
  Object.defineProperty(champ, 'files', { value: fichiers, configurable: true });
  champ.dispatchEvent(new Event('change'));
  fixture.detectChanges();
}

/** Remplit le minimum pour pouvoir enregistrer : un titre et une caméra Cypher. */
function remplirCypher() {
  saisir('input[formcontrolname="titre"]', 'Cam A');
  bouton('Caméra').click();
  fixture.detectChanges();
  taper(0.5, 0.5);
}

let apercus = 0;
let liberes: ReturnType<typeof vi.fn<(url: string) => void>>;
beforeEach(() => {
  apercus = 0;
  URL.createObjectURL = () => `blob:apercu-${++apercus}`;
  liberes = vi.fn<(url: string) => void>();
  URL.revokeObjectURL = liberes;
});

async function enregistrer() {
  el.querySelector('form')!.dispatchEvent(new Event('submit'));
  await fixture.whenStable();
  fixture.detectChanges();
}

const NOUVELLE: EditionFiche = { fiche: { map: 'bind', agent: 'sova', side: 'defense' } };

describe('FormulaireFiche', () => {
  it('opens pre-filled with the map, agent and side', async () => {
    await ouvrir(NOUVELLE);
    expect(el.querySelector('dialog')!.open).toBe(true);
    expect(el.querySelector('h2')?.textContent).toContain('Nouvelle line-up · Bind');
    expect(el.querySelector('[aria-label="Agent"] .actif')?.textContent?.trim()).toBe('Sova');
    expect(el.querySelector('[aria-label="Site"] .actif')?.textContent?.trim()).toBe('Aucun');
    expect(el.querySelector('[aria-label="Side"] .actif')?.textContent?.trim()).toBe('Défense');
  });

  it('places a Sova dart with two taps, then saves the new fiche', async () => {
    await ouvrir(NOUVELLE);
    expect(el.querySelector('.consigne')?.textContent).toContain('point de départ');
    taper(0.25, 0.5);
    expect(el.querySelector('.consigne')?.textContent).toContain('point d’arrivée');
    expect(el.querySelector('circle.attente')).not.toBeNull();
    taper(0.75, 0.25);
    expect(el.querySelectorAll('.poses li').length).toBe(1);
    expect(el.querySelector('line.trait.recon')).not.toBeNull();

    saisir('input[formcontrolname="titre"]', '  Recon B  ');
    saisir('input[formcontrolname="videoUrl"]', 'https://youtu.be/AbCdEfGhIjK?t=12');
    await enregistrer();

    expect(enregistrees.length).toBe(1);
    const creee = fiches.fiches.find((f) => f.id === enregistrees[0].id)!;
    expect(creee).toMatchObject({
      agent: 'sova',
      map: 'bind',
      side: 'defense',
      titre: '  Recon B  ',
      videoUrl: 'https://youtu.be/AbCdEfGhIjK?t=12',
      utilitaires: [{ type: 'recon', depart: { x: 0.25, y: 0.5 }, arrivee: { x: 0.75, y: 0.25 } }],
    });
  });

  it('places single-point utilities with one tap and lets them be removed', async () => {
    await ouvrir({ fiche: { map: 'bind', agent: 'cypher', side: 'defense' } });
    bouton('Caméra').click();
    fixture.detectChanges();
    taper(0.5, 0.5);
    expect(el.querySelectorAll('.poses li').length).toBe(1);
    bouton('Retirer').click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.poses li').length).toBe(0);
  });

  it('refuses to save without title or utility, or with a bad link', async () => {
    await ouvrir(NOUVELLE);
    saisir('input[formcontrolname="videoUrl"]', 'https://exemple.com/video');
    await enregistrer();
    expect(enregistrees.length).toBe(0);
    expect(el.textContent).toContain('Le titre est obligatoire');
    expect(el.textContent).toContain('Place au moins un utilitaire.');
    expect(el.textContent).toContain("Ce n'est pas un lien YouTube valide.");
  });

  it('clears placed utilities when the agent changes', async () => {
    await ouvrir(NOUVELLE);
    taper(0.1, 0.1);
    taper(0.2, 0.2);
    bouton('Sage').click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.poses li').length).toBe(0);
    expect(bouton('Mur')).toBeDefined();
  });

  it('edits an existing fiche', async () => {
    await ouvrir({
      id: 'corrode-sage-mur-b',
      fiche: {
        agent: 'sage',
        map: 'corrode',
        side: 'defense',
        site: 'B',
        titre: 'Mur B',
        utilitaires: [{ type: 'mur', depart: { x: 0.3, y: 0.7 }, arrivee: { x: 0.4, y: 0.7 } }],
        images: [],
      },
    });
    expect(el.querySelector('h2')?.textContent).toContain('Modifier la line-up');
    saisir('input[formcontrolname="titre"]', 'Mur B main');
    await enregistrer();
    expect(fiches.fiches.find((f) => f.id === 'corrode-sage-mur-b')).toMatchObject({
      titre: 'Mur B main',
      site: 'B',
    });
  });

  it('chooses the site with tabs', async () => {
    await ouvrir({ fiche: { map: 'bind', agent: 'cypher', side: 'defense' } });
    remplirCypher();
    bouton('B').click();
    fixture.detectChanges();
    await enregistrer();
    expect(fiches.fiches.find((f) => f.id === enregistrees[0].id)?.site).toBe('B');
  });

  it('keeps chosen images local until save, then uploads them', async () => {
    await ouvrir({ fiche: { map: 'bind', agent: 'cypher', side: 'defense' } });
    choisirImages('a.jpg', 'b.jpg', 'c.jpg');
    expect(el.querySelectorAll('.vignettes li').length).toBe(3);
    expect(el.querySelector('.vignettes img')?.getAttribute('src')).toBe('blob:apercu-1');
    el.querySelector<HTMLButtonElement>('.vignettes .retirer')!.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.vignettes li').length).toBe(2);
    expect(liberes).toHaveBeenCalledWith('blob:apercu-1');
    expect(images.envoyees).toEqual([]);

    remplirCypher();
    await enregistrer();
    expect(images.fichiersEnvoyes).toEqual(['b.jpg', 'c.jpg']);
    expect(images.envoyees).toEqual(['u1/image-1.webp', 'u1/image-2.webp']);
    expect(fiches.fiches.find((f) => f.id === enregistrees[0].id)?.images).toEqual(images.envoyees);
  });

  it('uploads nothing when cancelled', async () => {
    await ouvrir({ fiche: { map: 'bind', agent: 'cypher', side: 'defense' } });
    let fermee = false;
    fixture.componentInstance.fermer.subscribe(() => (fermee = true));
    choisirImages('a.jpg');
    remplirCypher();
    bouton('Annuler').click();
    // Selon l'environnement, close() déclenche l'événement « close » de façon synchrone ou non.
    el.querySelector('dialog')!.dispatchEvent(new Event('close'));
    await fixture.whenStable();
    expect(el.querySelector('dialog')!.open).toBe(false);
    expect(fermee).toBe(true);
    expect(images.envoyees).toEqual([]);
    expect(enregistrees.length).toBe(0);
  });

  it('limits images to 10', async () => {
    await ouvrir({ fiche: { map: 'bind', agent: 'cypher', side: 'defense' } });
    choisirImages(...Array.from({ length: 12 }, (_, i) => `${i}.jpg`));
    expect(el.querySelectorAll('.vignettes li').length).toBe(10);
    expect(el.textContent).toContain('10 images au maximum.');
    expect(el.querySelector<HTMLInputElement>('input[type="file"]')!.disabled).toBe(true);
  });

  it('deletes images removed from an existing fiche after saving', async () => {
    await ouvrir({
      id: 'corrode-sage-mur-b',
      fiche: {
        agent: 'sage',
        map: 'corrode',
        side: 'defense',
        titre: 'Mur B',
        utilitaires: [{ type: 'mur', depart: { x: 0.3, y: 0.7 }, arrivee: { x: 0.4, y: 0.7 } }],
        images: ['u1/ancienne-a.webp', 'u1/ancienne-b.webp'],
      },
    });
    expect(el.querySelectorAll('.vignettes li').length).toBe(2);
    el.querySelector<HTMLButtonElement>('.vignettes .retirer')!.click();
    fixture.detectChanges();
    expect(images.supprimees).toEqual([]);
    await enregistrer();
    expect(images.supprimees).toEqual(['u1/ancienne-a.webp']);
    expect(fiches.fiches.find((f) => f.id === 'corrode-sage-mur-b')?.images).toEqual([
      'u1/ancienne-b.webp',
    ]);
  });

  it('does not save the fiche when an image upload fails, and removes those already sent', async () => {
    await ouvrir({ fiche: { map: 'bind', agent: 'cypher', side: 'defense' } });
    choisirImages('a.jpg', 'b.jpg');
    remplirCypher();
    images.envoisAvantEchec = 1;
    await enregistrer();
    expect(enregistrees.length).toBe(0);
    expect(fiches.fiches.some((f) => f.titre === 'Cam A')).toBe(false);
    expect(images.supprimees).toEqual(['u1/image-1.webp']);
    expect(el.querySelector('.erreur')?.textContent).toContain('Envoi des images impossible');
    expect(bouton('Enregistrer').disabled).toBe(false);
  });

  it('removes the uploaded images when saving the fiche fails', async () => {
    await ouvrir({ fiche: { map: 'bind', agent: 'cypher', side: 'defense' } });
    choisirImages('a.jpg');
    remplirCypher();
    fiches.creer = async () => {
      throw new Error('Base indisponible');
    };
    await enregistrer();
    expect(enregistrees.length).toBe(0);
    expect(images.envoyees).toEqual(['u1/image-1.webp']);
    expect(images.supprimees).toEqual(['u1/image-1.webp']);
    expect(el.querySelector('.erreur')?.textContent).toContain('Enregistrement impossible');
  });
});
