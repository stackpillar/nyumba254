/**
 * App startup wiring:
 * configure the shared Supabase client, register device storage, and
 * register theme persistence. Call once from the root layout.
 */

import Constants from 'expo-constants';
import { configureSupabase, setAuthStorage } from '@nyumba254/core';
import { setThemePreferenceStore } from '@nyumba254/ui';
import { authStorage, themePreferenceStore } from './storage';

let configured = false;

export function configureApp(): void {
  if (configured) return;
  configured = true;

  const extra = (Constants.expoConfig?.extra ?? {}) as {
    supabaseUrl?: string;
    supabaseKey?: string;
  };

  configureSupabase({
    url: extra.supabaseUrl,
    anonKey: extra.supabaseKey,
    // Deep link target for magic links / OAuth callbacks (app.json scheme).
    authRedirect: 'nyumba254://auth/callback',
  });
  setAuthStorage(authStorage);
  setThemePreferenceStore(themePreferenceStore as any);
}