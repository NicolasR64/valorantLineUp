import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PageAgent } from './page-agent';

async function afficher(agent: string, side = 'defense', site?: string) {
  TestBed.configureTestingModule({ imports: [PageAgent], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(PageAgent);
  fixture.componentRef.setInput('agent', agent);
  fixture.componentRef.setInput('map', 'corrode');
  fixture.componentRef.setInput('side', side);
  if (site) fixture.componentRef.setInput('site', site);
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('PageAgent', () => {
  beforeEach(() => localStorage.clear());

  it('shows the site filter and setups for Cypher', async () => {
    const el = await afficher('cypher');
    expect(el.querySelector('[aria-label="Site"]')).not.toBeNull();
    expect(el.querySelectorAll('app-carte-fiche').length).toBe(3);
  });

  it('applies the site query parameter', async () => {
    const el = await afficher('cypher', 'defense', 'B');
    expect(el.querySelectorAll('app-carte-fiche').length).toBe(1);
  });

  it('has no site filter for Sova', async () => {
    const el = await afficher('sova', 'attaque', 'B');
    expect(el.querySelector('[aria-label="Site"]')).toBeNull();
    expect(el.querySelectorAll('app-carte-fiche').length).toBe(2);
  });

  it('says when nothing matches', async () => {
    const el = await afficher('cypher', 'attaque');
    expect(el.textContent).toContain('Aucune fiche pour ce filtre.');
  });

  it('remembers map and side for the agent', async () => {
    await afficher('sage', 'defense');
    expect(JSON.parse(localStorage.getItem('valorant-lineup.filtres')!).sage).toEqual({
      map: 'corrode',
      side: 'defense',
    });
  });
});
