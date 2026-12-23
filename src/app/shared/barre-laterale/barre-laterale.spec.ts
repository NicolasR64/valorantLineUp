import { fournirFakes } from '../../testing/fakes';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Preferences } from '../../core/preferences';
import { BarreLaterale } from './barre-laterale';

describe('BarreLaterale', () => {
  it('lists the agents with their head and selects one on touch', async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [BarreLaterale],
      providers: [provideRouter([]), ...fournirFakes()],
    });
    const fixture = TestBed.createComponent(BarreLaterale);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const lignes = [...el.querySelectorAll<HTMLButtonElement>('button.agent')];
    expect(lignes.map((b) => b.querySelector('.nom')?.textContent)).toEqual([
      'Sova',
      'Cypher',
      'Sage',
    ]);
    expect(lignes[1].querySelector('img')?.getAttribute('src')).toBe('agents/Cypher_icon.webp');
    expect(lignes[0].getAttribute('aria-pressed')).toBe('true');

    lignes[2].click();
    fixture.detectChanges();
    expect(TestBed.inject(Preferences).agent()).toBe('sage');
    expect(lignes[2].getAttribute('aria-pressed')).toBe('true');
    expect(lignes[0].getAttribute('aria-pressed')).toBe('false');
  });

  it('offers to sign in, or to sign out when signed in', async () => {
    TestBed.configureTestingModule({
      imports: [BarreLaterale],
      providers: [provideRouter([]), ...fournirFakes({ connecte: true })],
    });
    const fixture = TestBed.createComponent(BarreLaterale);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.compte')?.textContent).toContain('Se déconnecter');
    el.querySelector<HTMLButtonElement>('.compte button')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('.compte')?.textContent).toContain('Se connecter');
  });
});
