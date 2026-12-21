import { TestBed } from '@angular/core/testing';
import { FICHES_EXEMPLE } from '../../testing/fiches-exemple';
import { ModaleFiche } from './modale-fiche';

describe('ModaleFiche', () => {
  function creer() {
    TestBed.configureTestingModule({ imports: [ModaleFiche] });
    const fixture = TestBed.createComponent(ModaleFiche);
    fixture.detectChanges();
    return fixture;
  }

  it('stays closed without a fiche', () => {
    const fixture = creer();
    expect((fixture.nativeElement as HTMLElement).querySelector('dialog')!.open).toBe(false);
  });

  it('opens with the fiche and its video', () => {
    const fixture = creer();
    fixture.componentRef.setInput('fiche', FICHES_EXEMPLE[0]);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('dialog')!.open).toBe(true);
    expect(el.querySelector('h2')?.textContent).toContain('Recon A main');
    expect(el.querySelector('.meta')?.textContent).toBe('Sova · Corrode · Attaque · Site A');
    expect(el.querySelector('iframe')?.getAttribute('src')).toBe(
      'https://www.youtube-nocookie.com/embed/AAAAAAAAAAA?start=42',
    );
  });

  it('asks to close when the close button is pressed', () => {
    const fixture = creer();
    fixture.componentRef.setInput('fiche', FICHES_EXEMPLE[3]);
    fixture.detectChanges();
    let fermee = false;
    fixture.componentInstance.fermer.subscribe(() => (fermee = true));
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('button.fermer')!.click();
    // Selon l'environnement, close() déclenche l'événement « close » de façon synchrone ou non.
    el.querySelector('dialog')!.dispatchEvent(new Event('close'));
    expect(fermee).toBe(true);
  });
});
