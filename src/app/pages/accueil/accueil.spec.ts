import { fournirFakes } from '../../testing/fakes';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Preferences } from '../../core/preferences';
import { MAPS } from '../../core/referentiel';
import { Accueil } from './accueil';

describe('Accueil', () => {
  beforeEach(() => localStorage.clear());

  async function afficher() {
    TestBed.configureTestingModule({
      imports: [Accueil],
      providers: [provideRouter([]), ...fournirFakes()],
    });
    const fixture = TestBed.createComponent(Accueil);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('shows one card per map, with an illustration and a link', async () => {
    const el = (await afficher()).nativeElement as HTMLElement;
    const cards = el.querySelectorAll('a.map');
    expect(cards.length).toBe(MAPS.length);
    const corrode = [...cards].find((c) => c.querySelector('.nom')?.textContent === 'Corrode')!;
    expect(corrode.getAttribute('href')).toBe('/map/corrode');
    expect(corrode.querySelector('img')?.getAttribute('src')).toBe(
      'maps/Loading_Screen_Corrode.webp',
    );
    expect(corrode.querySelector('.compte')?.textContent?.trim()).toBe('3 line-ups Sova');
  });

  it('updates the counts when the agent changes', async () => {
    const fixture = await afficher();
    TestBed.inject(Preferences).choisirAgent('cypher');
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('3 line-ups Cypher');
    expect(el.textContent).toContain('Aucune line-up Cypher');
  });
});

describe('Accueil illustrations', () => {
  it('uses the map own illustration when it has one', async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Accueil],
      providers: [provideRouter([]), ...fournirFakes()],
    });
    const fixture = TestBed.createComponent(Accueil);
    await fixture.whenStable();
    fixture.detectChanges();
    const bind = [...(fixture.nativeElement as HTMLElement).querySelectorAll('a.map')].find(
      (c) => c.querySelector('.nom')?.textContent === 'Bind',
    )!;
    expect(bind.querySelector('img')?.getAttribute('src')).toBe('maps/Loading_Screen_Bind.webp');
    const summit = [...(fixture.nativeElement as HTMLElement).querySelectorAll('a.map')].find(
      (c) => c.querySelector('.nom')?.textContent === 'Summit',
    )!;
    expect(summit.querySelector('img')?.getAttribute('src')).toBe(
      'maps/illustration-provisoire.svg',
    );
  });
});
