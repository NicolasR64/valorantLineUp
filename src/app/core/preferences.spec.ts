import { TestBed } from '@angular/core/testing';
import { PREFERENCES_PAR_DEFAUT, Preferences } from './preferences';

const CLE = 'valorant-lineup.preferences';

describe('Preferences', () => {
  beforeEach(() => localStorage.clear());

  it('starts with Sova and attaque', () => {
    const p = TestBed.inject(Preferences);
    expect({ agent: p.agent(), side: p.side() }).toEqual(PREFERENCES_PAR_DEFAUT);
  });

  it('saves and restores agent and side', () => {
    const p = TestBed.inject(Preferences);
    p.choisirAgent('cypher');
    p.choisirSide('defense');
    expect(JSON.parse(localStorage.getItem(CLE)!)).toEqual({ agent: 'cypher', side: 'defense' });

    TestBed.resetTestingModule();
    const relu = TestBed.inject(Preferences);
    expect(relu.agent()).toBe('cypher');
    expect(relu.side()).toBe('defense');
  });

  it('ignores corrupted or unknown values', () => {
    localStorage.setItem(CLE, '{pas du json');
    expect(TestBed.inject(Preferences).agent()).toBe('sova');

    TestBed.resetTestingModule();
    localStorage.setItem(CLE, JSON.stringify({ agent: 'jett', side: 'milieu' }));
    const p = TestBed.inject(Preferences);
    expect({ agent: p.agent(), side: p.side() }).toEqual(PREFERENCES_PAR_DEFAUT);
  });
});
