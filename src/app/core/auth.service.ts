import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { User } from '@supabase/supabase-js';
import { versErreur } from './erreurs';
import { SUPABASE } from './supabase';

/** Connexion par e-mail (lien magique ou code à 6 chiffres). Un seul compte : le tien. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly supabase = inject(SUPABASE);
  private readonly _utilisateur = signal<User | null>(null);

  readonly utilisateur = this._utilisateur.asReadonly();
  readonly connecte = computed(() => this._utilisateur() !== null);

  constructor() {
    void this.supabase.auth
      .getSession()
      .then(({ data }) => this._utilisateur.set(data.session?.user ?? null));
    const { data } = this.supabase.auth.onAuthStateChange((_evenement, session) =>
      this._utilisateur.set(session?.user ?? null),
    );
    inject(DestroyRef).onDestroy(() => data.subscription.unsubscribe());
  }

  /** Envoie l'e-mail de connexion. Aucun compte n'est créé (inscriptions fermées). */
  async envoyerLien(email: string): Promise<void> {
    const { error } = await this.supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false, emailRedirectTo: document.baseURI },
    });
    if (error) throw versErreur(error);
  }

  /** Connexion avec le code reçu par e-mail (utile dans l'app installée, où le lien s'ouvre ailleurs). */
  async verifierCode(email: string, code: string): Promise<void> {
    const { error } = await this.supabase.auth.verifyOtp({ email, token: code, type: 'email' });
    if (error) throw versErreur(error);
  }

  async deconnecter(): Promise<void> {
    const { error } = await this.supabase.auth.signOut();
    if (error) throw versErreur(error);
  }
}
