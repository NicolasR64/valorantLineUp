import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { SUPABASE } from './supabase';

function fauxAuth() {
  let ecouteur: (evenement: string, session: unknown) => void = () => undefined;
  const auth = {
    appels: [] as unknown[],
    getSession: async () => ({ data: { session: null } }),
    onAuthStateChange: (cb: typeof ecouteur) => {
      ecouteur = cb;
      return { data: { subscription: { unsubscribe: () => undefined } } };
    },
    signInWithOtp: async (params: unknown) => {
      auth.appels.push(params);
      return { error: null };
    },
    verifyOtp: async () => ({ error: { message: 'Token has expired or is invalid' } }),
    signOut: async () => ({ error: null }),
  };
  return { auth, emettre: (session: unknown) => ecouteur('SIGNED_IN', session) };
}

describe('AuthService', () => {
  function creer() {
    const faux = fauxAuth();
    TestBed.configureTestingModule({
      providers: [{ provide: SUPABASE, useValue: { auth: faux.auth } }],
    });
    return { service: TestBed.inject(AuthService), ...faux };
  }

  it('follows the session changes', () => {
    const { service, emettre } = creer();
    expect(service.connecte()).toBe(false);
    emettre({ user: { id: 'u1', email: 'moi@exemple.test' } });
    expect(service.connecte()).toBe(true);
    expect(service.utilisateur()?.email).toBe('moi@exemple.test');
    emettre(null);
    expect(service.connecte()).toBe(false);
  });

  it('never creates an account when sending the link', async () => {
    const { service, auth } = creer();
    await service.envoyerLien('moi@exemple.test');
    expect(auth.appels[0]).toEqual({
      email: 'moi@exemple.test',
      options: { shouldCreateUser: false, emailRedirectTo: document.baseURI },
    });
  });

  it('reports an invalid code as an Error', async () => {
    const { service } = creer();
    await expect(service.verifierCode('moi@exemple.test', '000000')).rejects.toThrow(
      'Token has expired',
    );
  });
});
