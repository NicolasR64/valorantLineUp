import { TestBed } from '@angular/core/testing';
import { FILTRES_PAR_DEFAUT, FiltresMemoire } from './filtres-memoire';

describe('FiltresMemoire', () => {
  let memoire: FiltresMemoire;
  beforeEach(() => {
    localStorage.clear();
    memoire = TestBed.inject(FiltresMemoire);
  });

  it('returns the defaults when nothing is stored', () => {
    expect(memoire.lire('sova')).toEqual(FILTRES_PAR_DEFAUT);
  });

  it('reads back what was written, per agent', () => {
    memoire.ecrire('sage', { map: 'corrode', side: 'defense' });
    expect(memoire.lire('sage')).toEqual({ map: 'corrode', side: 'defense' });
    expect(memoire.lire('cypher')).toEqual(FILTRES_PAR_DEFAUT);
  });

  it('ignores corrupted storage', () => {
    localStorage.setItem('valorant-lineup.filtres', '{pas du json');
    expect(memoire.lire('sova')).toEqual(FILTRES_PAR_DEFAUT);
    localStorage.setItem(
      'valorant-lineup.filtres',
      JSON.stringify({ sova: { map: 'x', side: 'y' } }),
    );
    expect(memoire.lire('sova')).toEqual(FILTRES_PAR_DEFAUT);
  });
});
