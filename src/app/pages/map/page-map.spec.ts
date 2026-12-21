import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Preferences } from '../../core/preferences';
import { PageMap } from './page-map';

async function afficher(map = 'corrode', fiche?: string) {
  TestBed.configureTestingModule({ imports: [PageMap], providers: [provideRouter([])] });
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
      'maps/corrode-minimap-provisoire.svg',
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
    const el = (await afficher('haven')).nativeElement as HTMLElement;
    expect(el.textContent).toContain("La minimap de Haven n'est pas encore ajoutée.");
    expect(el.textContent).toContain('Aucune line-up Sova pour ce filtre.');
  });

  it('opens the fiche given in ?fiche= in the modal', async () => {
    const el = (await afficher('corrode', 'corrode-sova-shock-b-plant'))
      .nativeElement as HTMLElement;
    expect(el.querySelector('dialog')!.open).toBe(true);
    expect(el.querySelector('dialog h2')?.textContent).toContain('Shock post-plant B');
  });
});
