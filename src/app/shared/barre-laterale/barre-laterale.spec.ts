import { fournirFakes } from '../../testing/fakes';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Preferences } from '../../core/preferences';
import { BarreLaterale } from './barre-laterale';

describe('BarreLaterale', () => {
  it('lists the agents and updates the preference on change', async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [BarreLaterale],
      providers: [provideRouter([]), ...fournirFakes()],
    });
    const fixture = TestBed.createComponent(BarreLaterale);
    await fixture.whenStable();
    const select = (fixture.nativeElement as HTMLElement).querySelector('select')!;
    expect([...select.options].map((o) => o.textContent?.trim())).toEqual([
      'Sova',
      'Cypher',
      'Sage',
    ]);

    select.value = 'sage';
    select.dispatchEvent(new Event('change'));
    expect(TestBed.inject(Preferences).agent()).toBe('sage');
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
