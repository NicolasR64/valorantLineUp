import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../core/auth.service';
import { AuthFactice, fournirFakes } from '../../testing/fakes';
import { ModaleConnexion } from './modale-connexion';

describe('ModaleConnexion', () => {
  async function ouvrir() {
    TestBed.configureTestingModule({ imports: [ModaleConnexion], providers: fournirFakes() });
    const fixture = TestBed.createComponent(ModaleConnexion);
    fixture.componentRef.setInput('ouverte', true);
    await fixture.whenStable();
    fixture.detectChanges();
    const auth = TestBed.inject(AuthService) as unknown as AuthFactice;
    const el = fixture.nativeElement as HTMLElement;
    const saisir = async (nom: string, valeur: string) => {
      const champ = el.querySelector<HTMLInputElement>(`input[name="${nom}"]`)!;
      champ.value = valeur;
      champ.dispatchEvent(new Event('input'));
      await fixture.whenStable();
      fixture.detectChanges();
    };
    const soumettre = async () => {
      el.querySelector('form')!.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
      fixture.detectChanges();
    };
    return { fixture, el, auth, saisir, soumettre };
  }

  it('sends the link, then signs in with the code and closes', async () => {
    const { el, auth, saisir, soumettre } = await ouvrir();
    await saisir('email', 'moi@exemple.test');
    await soumettre();
    expect(auth.liensEnvoyes).toEqual(['moi@exemple.test']);
    expect(el.textContent).toContain('E-mail envoyé à moi@exemple.test');

    await saisir('code', '000000');
    await soumettre();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Code invalide');

    await saisir('code', '123 456');
    await soumettre();
    expect(auth.connecte()).toBe(true);
    expect(el.querySelector('dialog')!.open).toBe(false);
  });
});
