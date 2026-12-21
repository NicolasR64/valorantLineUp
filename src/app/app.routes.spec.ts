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
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
    harness = await RouterTestingHarness.create();
    router = TestBed.inject(Router);
  });

  it('redirects /sage to the default filters', async () => {
    await harness.navigateByUrl('/sage');
    expect(router.url).toBe('/sage/corrode/attaque');
  });

  it('redirects /sage to the last remembered side', async () => {
    await harness.navigateByUrl('/sage/corrode/defense');
    await harness.navigateByUrl('/');
    await harness.navigateByUrl('/sage');
    expect(router.url).toBe('/sage/corrode/defense');
  });

  it('sends an unknown agent back home', async () => {
    await harness.navigateByUrl('/inconnu/corrode/attaque');
    expect(router.url).toBe('/');
    expect(harness.routeNativeElement?.textContent).toContain('Line-ups Valorant');
  });

  it('sends /inconnu back home', async () => {
    await harness.navigateByUrl('/inconnu');
    expect(router.url).toBe('/');
  });

  it('opens a fiche', async () => {
    await harness.navigateByUrl('/fiche/corrode-sage-mur-b');
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Mur B main');
  });
});
