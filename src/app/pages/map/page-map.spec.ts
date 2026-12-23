import { FichesService } from '../../core/fiches.service';
import { Fiche } from '../../core/models';
import { FichesEnMemoire, ImagesEnMemoire, fournirFakes } from '../../testing/fakes';
import { ImagesService } from '../../core/images.service';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Preferences } from '../../core/preferences';
import { PageMap } from './page-map';

afterEach(() => vi.restoreAllMocks());

async function afficher(map = 'corrode', fiche?: string, connecte = false) {
  TestBed.configureTestingModule({
    imports: [PageMap],
    providers: [provideRouter([]), ...fournirFakes({ connecte })],
  });
  const fixture = TestBed.createComponent(PageMap);
  fixture.componentRef.setInput('map', map);
  if (fiche) fixture.componentRef.setInput('fiche', fiche);
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
}

const rafraichir = async (fixture: Awaited<ReturnType<typeof afficher>>) => {
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
};

describe('PageMap', () => {
  beforeEach(() => localStorage.clear());

  it('shows the minimap and the cards of the selected agent and side', async () => {
    const el = (await afficher()).nativeElement as HTMLElement;
    expect(el.querySelector('app-minimap img')?.getAttribute('src')).toBe(
      'maps/Corrode_minimap.webp',
    );
    expect(el.querySelectorAll('g.trace').length).toBe(2); // Sova, attaque
    expect(el.querySelectorAll('app-carte-fiche').length).toBe(2);
    expect(el.querySelector('[aria-label="Site"]')).toBeNull();
  });

  it('follows the agent chosen in the side menu and the side toggle', async () => {
    const fixture = await afficher();
    const prefs = TestBed.inject(Preferences);
    prefs.choisirAgent('cypher');
    prefs.choisirSide('defense');
    const el = await rafraichir(fixture);
    expect(el.querySelectorAll('app-carte-fiche').length).toBe(3);
    expect(el.querySelector('[aria-label="Site"]')).not.toBeNull();
  });

  it('filters Cypher setups by site', async () => {
    const fixture = await afficher();
    const prefs = TestBed.inject(Preferences);
    prefs.choisirAgent('cypher');
    prefs.choisirSide('defense');
    let el = await rafraichir(fixture);
    const boutonB = [...el.querySelectorAll<HTMLButtonElement>('[aria-label="Site"] button')].find(
      (b) => b.textContent?.trim() === 'B',
    )!;
    boutonB.click();
    el = await rafraichir(fixture);
    expect(el.querySelectorAll('app-carte-fiche').length).toBe(1);
  });

  it('says when the minimap is missing and when there is nothing to show', async () => {
    const el = (await afficher('summit')).nativeElement as HTMLElement;
    expect(el.textContent).toContain("La minimap de Summit n'est pas encore ajoutée.");
    expect(el.textContent).toContain('Aucune line-up Sova pour ce filtre.');
  });

  it('opens the fiche given in ?fiche= in the modal', async () => {
    const el = (await afficher('corrode', 'corrode-sova-shock-b-plant'))
      .nativeElement as HTMLElement;
    expect(el.querySelector('dialog')!.open).toBe(true);
    expect(el.querySelector('dialog h2')?.textContent).toContain('Shock post-plant B');
  });

  it('hides the add, edit and delete buttons when signed out', async () => {
    const el = (await afficher('corrode', 'corrode-sova-shock-b-plant'))
      .nativeElement as HTMLElement;
    expect(el.querySelector('button.ajouter')).toBeNull();
    expect(el.querySelector('dialog .actions')).toBeNull();
  });

  it('opens the form pre-filled from the page when adding', async () => {
    const fixture = await afficher('corrode', undefined, true);
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('button.ajouter')!.click();
    const rendu = await rafraichir(fixture);
    const formulaire = rendu.querySelector('app-formulaire-fiche dialog')!;
    expect((formulaire as HTMLDialogElement).open).toBe(true);
    expect(formulaire.querySelector('h2')?.textContent).toContain('Nouvelle line-up · Corrode');
  });

  it('opens the form with the fiche when editing', async () => {
    const fixture = await afficher('corrode', 'corrode-sova-shock-b-plant', true);
    const el = fixture.nativeElement as HTMLElement;
    [...el.querySelectorAll<HTMLButtonElement>('dialog .actions button')]
      .find((b) => b.textContent?.trim() === 'Modifier')!
      .click();
    const rendu = await rafraichir(fixture);
    expect(rendu.querySelector('app-formulaire-fiche h2')?.textContent).toContain(
      'Modifier la line-up',
    );
    expect(
      rendu.querySelector<HTMLInputElement>('app-formulaire-fiche input[formcontrolname="titre"]')!
        .value,
    ).toBe('Shock post-plant B par défaut');
  });

  it('deletes after confirmation, with its images', async () => {
    const fixture = await afficher('corrode', undefined, true);
    const fiches = TestBed.inject(FichesService) as unknown as FichesEnMemoire;
    const images = TestBed.inject(ImagesService) as unknown as ImagesEnMemoire;
    const fiche = fiches.fiches.find((f) => f.id === 'corrode-sova-shock-b-plant')!;
    fiche.images = ['u1/plant.webp'];
    const confirmer = vi.spyOn(window, 'confirm').mockReturnValue(true);
    await (
      fixture.componentInstance as unknown as { supprimer(f: Fiche): Promise<void> }
    ).supprimer(fiche);
    const rendu = await rafraichir(fixture);
    expect(confirmer).toHaveBeenCalled();
    expect(fiches.fiches.some((f) => f.id === 'corrode-sova-shock-b-plant')).toBe(false);
    expect(rendu.querySelectorAll('app-carte-fiche').length).toBe(1);
    expect(images.supprimees).toEqual(['u1/plant.webp']);
  });

  it('deletes nothing when the confirmation is refused', async () => {
    const fixture = await afficher('corrode', undefined, true);
    const fiches = TestBed.inject(FichesService) as unknown as FichesEnMemoire;
    const images = TestBed.inject(ImagesService) as unknown as ImagesEnMemoire;
    const fiche = fiches.fiches.find((f) => f.id === 'corrode-sova-shock-b-plant')!;
    fiche.images = ['u1/plant.webp'];
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    await (
      fixture.componentInstance as unknown as { supprimer(f: Fiche): Promise<void> }
    ).supprimer(fiche);
    expect(fiches.fiches.some((f) => f.id === 'corrode-sova-shock-b-plant')).toBe(true);
    expect(images.supprimees).toEqual([]);
  });
});
