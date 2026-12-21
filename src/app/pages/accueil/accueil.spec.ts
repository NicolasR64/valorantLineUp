import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Accueil } from './accueil';

describe('Accueil', () => {
  it('shows one tile per agent', () => {
    TestBed.configureTestingModule({ imports: [Accueil], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Accueil);
    fixture.detectChanges();
    const tuiles = (fixture.nativeElement as HTMLElement).querySelectorAll('a.agent');
    expect([...tuiles].map((t) => t.textContent?.trim())).toEqual(['Sova', 'Cypher', 'Sage']);
    expect(tuiles[1].getAttribute('href')).toBe('/cypher');
  });
});
