import { TestBed } from '@angular/core/testing';
import { FichesService } from './fiches.service';

describe('FichesService', () => {
  let service: FichesService;
  beforeEach(() => (service = TestBed.inject(FichesService)));

  it('filters by agent, map and side', async () => {
    const fiches = await service.list({ agent: 'cypher', map: 'corrode', side: 'defense' });
    expect(fiches.length).toBe(3);
    expect(fiches.every((f) => f.agent === 'cypher' && f.side === 'defense')).toBe(true);
  });

  it('narrows by site when given', async () => {
    const fiches = await service.list({
      agent: 'cypher',
      map: 'corrode',
      side: 'defense',
      site: 'B',
    });
    expect(fiches.map((f) => f.id)).toEqual(['corrode-cypher-setup-b']);
  });

  it('returns an empty list when nothing matches', async () => {
    expect(await service.list({ agent: 'cypher', map: 'corrode', side: 'attaque' })).toEqual([]);
  });

  it('gets a fiche by id, undefined when unknown', async () => {
    expect((await service.get('corrode-sage-mur-b'))?.agent).toBe('sage');
    expect(await service.get('inconnu')).toBeUndefined();
  });
});

describe('FichesService.compterParMap', () => {
  it('counts the fiches of an agent per map', async () => {
    const service = TestBed.inject(FichesService);
    expect(await service.compterParMap('sova')).toEqual({ corrode: 3 });
    expect(await service.compterParMap('sage')).toEqual({ corrode: 2 });
  });
});
