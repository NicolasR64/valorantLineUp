import { TestBed } from '@angular/core/testing';
import { FICHES_EXEMPLE } from '../../testing/fiches-exemple';
import { Minimap } from './minimap';

function afficher(ids: string[]) {
  TestBed.configureTestingModule({ imports: [Minimap] });
  const fixture = TestBed.createComponent(Minimap);
  fixture.componentRef.setInput('image', 'maps/test.svg');
  fixture.componentRef.setInput('nomMap', 'Corrode');
  fixture.componentRef.setInput(
    'fiches',
    FICHES_EXEMPLE.filter((f) => ids.includes(f.id)),
  );
  fixture.detectChanges();
  return fixture;
}

describe('Minimap', () => {
  it('draws a Sova dart as an arrow from start to landing point', () => {
    const el = afficher(['corrode-sova-recon-a-main']).nativeElement as HTMLElement;
    const trait = el.querySelector('line.trait')!;
    expect(trait.getAttribute('marker-end')).toBe('url(#fleche)');
    expect(Number(trait.getAttribute('x1'))).toBeCloseTo(60);
    expect(Number(trait.getAttribute('y2'))).toBeCloseTo(19);
  });

  it('draws Cypher traps as lines without arrow and other utilities as points', () => {
    const el = afficher(['corrode-cypher-setup-a']).nativeElement as HTMLElement;
    const traits = el.querySelectorAll('line.trait.trap');
    expect(traits.length).toBe(2);
    expect(traits[0].getAttribute('marker-end')).toBeNull();
    expect(el.querySelectorAll('circle.point').length).toBe(2); // cage + cam
  });

  it('emits the fiche id when a trace is tapped', () => {
    const fixture = afficher(['corrode-sage-mur-b']);
    let ouverte: string | undefined;
    fixture.componentInstance.ouvrir.subscribe((id) => (ouverte = id));
    (fixture.nativeElement as HTMLElement)
      .querySelector<SVGGElement>('g.trace')!
      .dispatchEvent(new MouseEvent('click'));
    expect(ouverte).toBe('corrode-sage-mur-b');
  });
});
