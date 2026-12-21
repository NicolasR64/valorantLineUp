import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PageFiche } from './page-fiche';

async function afficher(id: string) {
  TestBed.configureTestingModule({ imports: [PageFiche], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(PageFiche);
  fixture.componentRef.setInput('id', id);
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('PageFiche', () => {
  it('shows a fiche with its YouTube player', async () => {
    const el = await afficher('corrode-sova-recon-a-main');
    expect(el.querySelector('h1')?.textContent).toContain('Recon A main');
    expect(el.querySelector('iframe')?.getAttribute('src')).toBe(
      'https://www.youtube-nocookie.com/embed/AAAAAAAAAAA?start=42',
    );
    expect(el.querySelector('a.retour')?.getAttribute('href')).toBe('/sova/corrode/attaque');
  });

  it('shows "Pas de vidéo" without a link', async () => {
    const el = await afficher('corrode-cypher-setup-a');
    expect(el.textContent).toContain('Pas de vidéo');
    expect(el.querySelector('iframe')).toBeNull();
  });

  it('says when the fiche is unknown', async () => {
    const el = await afficher('inconnu');
    expect(el.textContent).toContain('Fiche introuvable');
  });
});
