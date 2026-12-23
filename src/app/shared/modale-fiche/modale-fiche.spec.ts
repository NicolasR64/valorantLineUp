import { TestBed } from '@angular/core/testing';
import { urlImage } from '../../core/images.service';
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
    expect(el.querySelector('dialog')!.open).toBe(false);
    // Selon l'environnement, close() déclenche l'événement « close » de façon synchrone ou non.
    el.querySelector('dialog')!.dispatchEvent(new Event('close'));
    expect(fermee).toBe(true);
  });

  it('shows the images and enlarges one on touch', () => {
    const fixture = creer();
    fixture.componentRef.setInput('fiche', {
      ...FICHES_EXEMPLE[0],
      images: ['u1/a.webp', 'u1/b.webp'],
    });
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const vignettes = el.querySelectorAll<HTMLButtonElement>('.galerie button');
    expect(vignettes.length).toBe(2);
    expect(vignettes[1].querySelector('img')?.getAttribute('src')).toBe(urlImage('u1/b.webp'));
    vignettes[1].click();
    fixture.detectChanges();
    expect(el.querySelector('.agrandie img')?.getAttribute('src')).toBe(urlImage('u1/b.webp'));
    el.querySelector<HTMLButtonElement>('.agrandie')!.click();
    fixture.detectChanges();
    expect(el.querySelector('.agrandie')).toBeNull();
  });

  it('lists the utilities as pills', () => {
    const fixture = creer();
    fixture.componentRef.setInput('fiche', FICHES_EXEMPLE[0]);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.pastilles .pastille').length).toBe(
      FICHES_EXEMPLE[0].utilitaires.length,
    );
    expect(el.querySelector('.galerie')).toBeNull();
  });

  it('closes the enlarged image when another fiche is shown', () => {
    const fixture = creer();
    fixture.componentRef.setInput('fiche', { ...FICHES_EXEMPLE[0], images: ['u1/a.webp'] });
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('.galerie button')!.click();
    fixture.detectChanges();
    expect(el.querySelector('.agrandie')).not.toBeNull();
    fixture.componentRef.setInput('fiche', { ...FICHES_EXEMPLE[1], images: ['u1/b.webp'] });
    fixture.detectChanges();
    expect(el.querySelector('.agrandie')).toBeNull();
  });
});
