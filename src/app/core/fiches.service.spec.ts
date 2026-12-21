import { TestBed } from '@angular/core/testing';
import { FichesService, LigneFiche, depuisLigne, versLigne } from './fiches.service';
import { SUPABASE } from './supabase';

/** Faux client Supabase : enregistre la chaîne d'appels et renvoie le résultat prévu. */
function fauxClient(resultat: { data: unknown; error: unknown }) {
  const appels: [string, ...unknown[]][] = [];
  const requete: Record<string, unknown> = {};
  for (const m of [
    'select',
    'eq',
    'order',
    'insert',
    'update',
    'delete',
    'single',
    'maybeSingle',
  ]) {
    requete[m] = (...args: unknown[]) => {
      appels.push([m, ...args]);
      return requete;
    };
  }
  requete['then'] = (ok: (r: unknown) => unknown) => Promise.resolve(resultat).then(ok);
  const client = {
    from: (table: string) => {
      appels.push(['from', table]);
      return requete;
    },
  };
  return { client, appels };
}

const LIGNE: LigneFiche = {
  id: 'f1',
  agent: 'sova',
  map: 'bind',
  side: 'attaque',
  site: null,
  titre: 'Recon',
  utilitaires: [{ type: 'recon', depart: { x: 0.1, y: 0.2 }, arrivee: { x: 0.3, y: 0.4 } }],
  video_url: null,
  images: [],
  notes: null,
};

function service(resultat: { data: unknown; error: unknown }) {
  const faux = fauxClient(resultat);
  TestBed.configureTestingModule({ providers: [{ provide: SUPABASE, useValue: faux.client }] });
  return { service: TestBed.inject(FichesService), appels: faux.appels };
}

describe('conversion ligne ↔ fiche', () => {
  it('drops empty columns when reading', () => {
    expect(depuisLigne(LIGNE)).toEqual({
      id: 'f1',
      agent: 'sova',
      map: 'bind',
      side: 'attaque',
      titre: 'Recon',
      utilitaires: LIGNE.utilitaires,
      images: [],
    });
  });

  it('trims text and stores empty values as null when writing', () => {
    const { id: _, ...fiche } = depuisLigne(LIGNE);
    expect(versLigne({ ...fiche, titre: '  Recon  ', videoUrl: '  ', notes: ' note ' })).toEqual({
      ...LIGNE,
      id: undefined,
      notes: 'note',
    } as unknown as LigneFiche);
  });
});

describe('FichesService', () => {
  it('lists with agent, map, side and the optional site', async () => {
    const { service: s, appels } = service({ data: [LIGNE], error: null });
    const fiches = await s.list({ agent: 'sova', map: 'bind', side: 'attaque', site: 'A' });
    expect(fiches.map((f) => f.id)).toEqual(['f1']);
    expect(appels.filter(([m]) => m === 'eq')).toEqual([
      ['eq', 'agent', 'sova'],
      ['eq', 'map', 'bind'],
      ['eq', 'side', 'attaque'],
      ['eq', 'site', 'A'],
    ]);
  });

  it('turns a Supabase error into a readable Error', async () => {
    const { service: s } = service({
      data: null,
      error: { message: 'permission denied', code: '42501' },
    });
    await expect(s.list({ agent: 'sova', map: 'bind', side: 'attaque' })).rejects.toThrow(
      'permission denied',
    );
  });

  it('counts fiches per map', async () => {
    const { service: s } = service({
      data: [{ map: 'bind' }, { map: 'bind' }, { map: 'haven' }],
      error: null,
    });
    expect(await s.compterParMap('sova')).toEqual({ bind: 2, haven: 1 });
  });

  it('inserts the converted row and bumps the version', async () => {
    const { service: s, appels } = service({ data: LIGNE, error: null });
    const { id: _, ...fiche } = depuisLigne(LIGNE);
    expect(s.version()).toBe(0);
    await s.creer(fiche);
    expect(appels.find(([m]) => m === 'insert')?.[1]).toEqual(versLigne(fiche));
    expect(s.version()).toBe(1);
  });

  it('does not bump the version when the write fails', async () => {
    const { service: s } = service({ data: null, error: { message: 'refusé' } });
    await expect(s.supprimer('f1')).rejects.toThrow('refusé');
    expect(s.version()).toBe(0);
  });
});
