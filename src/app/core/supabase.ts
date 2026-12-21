import { InjectionToken } from '@angular/core';
import { SupabaseClient, createClient } from '@supabase/supabase-js';

/**
 * Projet Supabase. Ces deux valeurs sont publiques par conception : la sécurité
 * repose sur les règles d'accès de la base (supabase/schema.sql).
 * Ne jamais mettre ici la clé secrète (service_role).
 */
export const SUPABASE_URL = 'https://viqtjvbcezjyjgstccar.supabase.co';
export const SUPABASE_CLE_PUBLIQUE = 'sb_publishable_6pJ8OVVEBk_LdzCo86oIFg_8YDwWbt0';

export const SUPABASE = new InjectionToken<SupabaseClient>('SUPABASE', {
  providedIn: 'root',
  factory: () =>
    createClient(SUPABASE_URL, SUPABASE_CLE_PUBLIQUE, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    }),
});
