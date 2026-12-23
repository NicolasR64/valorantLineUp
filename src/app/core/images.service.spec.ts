import { TestBed } from '@angular/core/testing';
import { ImagesService, urlImage } from './images.service';
import { SUPABASE, SUPABASE_URL } from './supabase';

/** Client Supabase réduit à ce que le service utilise. */
function clientFactice(uid: string | null) {
  const envois: { chemin: string; options: unknown }[] = [];
  const suppressions: string[][] = [];
  const client = {
    auth: {
      getSession: async () => ({ data: { session: uid ? { user: { id: uid } } : null } }),
    },
    storage: {
      from: (bucket: string) => {
        expect(bucket).toBe('lineups');
        return {
          upload: async (chemin: string, _blob: Blob, options: unknown) => {
            envois.push({ chemin, options });
            return { error: null };
          },
          remove: async (chemins: string[]) => {
            suppressions.push(chemins);
            return { error: null };
          },
        };
      },
    },
  };
  return { client, envois, suppressions };
}

function creer(uid: string | null) {
  const faux = clientFactice(uid);
  TestBed.configureTestingModule({ providers: [{ provide: SUPABASE, useValue: faux.client }] });
  return { service: TestBed.inject(ImagesService), ...faux };
}

describe('ImagesService', () => {
  it('uploads into the user folder with the right extension', async () => {
    const { service, envois } = creer('u1');
    const chemin = await service.envoyer(new Blob(['x'], { type: 'image/webp' }));
    expect(chemin).toMatch(/^u1\/[0-9a-f-]{36}\.webp$/);
    expect(envois[0]).toMatchObject({
      chemin,
      options: { contentType: 'image/webp', upsert: false },
    });
    expect(await service.envoyer(new Blob(['x'], { type: 'image/jpeg' }))).toMatch(/\.jpg$/);
  });

  it('refuses to upload when signed out', async () => {
    const { service } = creer(null);
    await expect(service.envoyer(new Blob(['x'], { type: 'image/webp' }))).rejects.toThrow(
      'Connecte-toi',
    );
  });

  it('removes images, and does nothing for an empty list', async () => {
    const { service, suppressions } = creer('u1');
    await service.supprimer([]);
    await service.supprimer(['u1/a.webp', 'u1/b.webp']);
    expect(suppressions).toEqual([['u1/a.webp', 'u1/b.webp']]);
  });

  it('builds the public URL of an image', () => {
    expect(urlImage('u1/a b.webp')).toBe(
      `${SUPABASE_URL}/storage/v1/object/public/lineups/u1/a%20b.webp`,
    );
  });
});
