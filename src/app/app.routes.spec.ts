import { fournirFakes } from './testing/fakes';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';

describe('routes', () => {
  let harness: RouterTestingHarness;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), ...fournirFakes()],
    });
    harness = await RouterTestingHarness.create();
    router = TestBed.inject(Router);
  });

  const afficher = async (url: string) => {
    await harness.navigateByUrl(url);
    await harness.fixture.whenStable();
    harness.detectChanges();
    return harness.routeNativeElement!;
  };

  it('shows the map cards on the home page', async () => {
    const el = await afficher('/');
    expect(el.querySelector('h1')?.textContent).toBe('Maps');
  });

  it('opens a map page', async () => {
    const el = await afficher('/map/corrode');
    expect(el.querySelector('h1')?.textContent).toContain('Corrode');
  });

  it('opens the modal from ?fiche=', async () => {
    const el = await afficher('/map/corrode?fiche=corrode-sova-recon-a-main');
    expect(el.querySelector('dialog')!.open).toBe(true);
  });

  it('sends an unknown map or URL back home', async () => {
    await afficher('/map/inconnue');
    expect(router.url).toBe('/');
    await afficher('/sova/corrode/attaque');
    expect(router.url).toBe('/');
  });
});
