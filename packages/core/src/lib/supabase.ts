/**
 * Supabase Client Factory
 * Single source for creating Supabase clients across web and React Native.
 */

import { createClient, type SupabaseClient, type SupabaseClientOptions } from '@supabase/supabase-js';
import type { Database } from '../types/database';

/** Storage-like adapter (AsyncStorage on React Native, localStorage on web) */
export interface AuthStorageAdapter {
  getItem: (key: string) => string | null | Promise<string | null>;
  setItem: (key: string, value: string) => void | Promise<void>;
  removeItem: (key: string) => void | Promise<void>;
}

/**
 * Public fallback configuration — matches the values the website ships in
 * nk-shared.js. The key is Supabase's *publishable* key (designed to be
 * public and safe in client bundles). Never put the service-role key here.
 */
const NK_DEFAULT_URL = 'https://vliuuloyfhyxcsuchpss.supabase.co';
const NK_DEFAULT_PUBLISHABLE_KEY = 'sb_publishable_oIIcecf3wzKMual5K24Z8Q_zmxVfgsx';

let runtimeConfig: { url?: string; anonKey?: string; authRedirect?: string } = {};

/** Register runtime config from the host app (called by the mobile app at startup). */
export function configureSupabase(config: {
  url?: string;
  anonKey?: string;
  authRedirect?: string;
}): void {
  runtimeConfig = { ...runtimeConfig, ...config };
  resetClients();
}

/** Register a storage adapter (React Native passes AsyncStorage here). */
let authStorage: AuthStorageAdapter | null = null;

export function setAuthStorage(storage: AuthStorageAdapter | null): void {
  authStorage = storage;
  resetClients();
}

/** Detect React Native (Expo) without importing react-native into web builds. */
export function isReactNative(): boolean {
  return typeof navigator !== 'undefined' && navigator.product === 'ReactNative';
}

function readEnv(key: string): string | undefined {
  try {
    const g = globalThis as unknown as { process?: { env?: Record<string, string | undefined> } };
    return g.process?.env?.[key];
  } catch {
    return undefined;
  }
}

function resolveUrl(): string {
  return (
    runtimeConfig.url ??
    readEnv('NEXT_PUBLIC_SUPABASE_URL') ??
    readEnv('SUPABASE_URL') ??
    readEnv('EXPO_PUBLIC_SUPABASE_URL') ??
    NK_DEFAULT_URL
  );
}

function resolveAnonKey(): string {
  return (
    runtimeConfig.anonKey ??
    readEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY') ??
    readEnv('SUPABASE_ANON_KEY') ??
    readEnv('EXPO_PUBLIC_SUPABASE_ANON_KEY') ??
    NK_DEFAULT_PUBLISHABLE_KEY
  );
}

/** Resolved lazily so runtime configuration (configureSupabase) wins. */
function SUPABASE_URL(): string {
  return resolveUrl();
}

function SUPABASE_ANON_KEY(): string {
  return resolveAnonKey();
}

function SUPABASE_SERVICE_ROLE_KEY(): string | undefined {
  return readEnv('SUPABASE_SERVICE_ROLE_KEY');
}

/** Where email magic links / OAuth callbacks should land. */
export function getAuthRedirectUrl(): string {
  if (runtimeConfig.authRedirect) return runtimeConfig.authRedirect;
  if (isReactNative()) return 'nyumba254://auth/callback';
  return typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : '';
}

// Singleton instances
let browserClient: SupabaseClient<Database> | null = null;
let serverClient: SupabaseClient<Database> | null = null;
let serviceClient: SupabaseClient<Database> | null = null;

function authOptions() {
  return {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: !isReactNative(),
    flowType: 'pkce' as const,
    ...(authStorage ? { storage: authStorage as any } : {}),
  };
}

/**
 * Get or create browser client (for client-side usage)
 * Uses localStorage on web, registered storage adapter on React Native.
 */
export function getBrowserClient(): SupabaseClient<Database> {
  if (!isReactNative() && typeof window === 'undefined') {
    throw new Error('getBrowserClient() can only be called in browser environment');
  }

  if (!browserClient) {
    browserClient = createClient<Database>(SUPABASE_URL(), SUPABASE_ANON_KEY(), {
      auth: authOptions(),
      global: {
        headers: {
          'X-Client-Info': 'nyumba254-core',
        },
      },
      db: {
        schema: 'public',
      },
    });
  }

  return browserClient;
}

/**
 * Alias kept for hosts that import `createBrowserClient`.
 */
export const createBrowserClient = getBrowserClient;

/**
 * Get or create server client (for SSR/Server Components)
 * Uses cookies for session persistence
 */
export function getServerClient(): SupabaseClient<Database> {
  if (!serverClient) {
    serverClient = createClient<Database>(SUPABASE_URL(), SUPABASE_ANON_KEY(), {
      auth: authOptions(),
      global: {
        headers: {
          'X-Client-Info': 'nyumba254-core',
        },
      },
      db: {
        schema: 'public',
      },
    });
  }

  return serverClient;
}

/**
 * Get or create service role client (for admin operations)
 * Bypasses RLS - use only in trusted server environments
 */
export function getServiceClient(): SupabaseClient<Database> {
  if (!SUPABASE_SERVICE_ROLE_KEY()) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is required for service client');
  }

  if (!serviceClient) {
    serviceClient = createClient<Database>(SUPABASE_URL(), SUPABASE_SERVICE_ROLE_KEY() ?? '', {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      global: {
        headers: {
          'X-Client-Info': 'nyumba254-core',
        },
      },
      db: {
        schema: 'public',
      },
    });
  }

  return serviceClient;
}

/**
 * Create a new client with custom options (for testing or special cases)
 */
export function createSupabaseClient(
  options?: Record<string, unknown>
): SupabaseClient<Database> {
  return createClient<Database>(SUPABASE_URL(), SUPABASE_ANON_KEY(), {
    auth: authOptions(),
    global: {
      headers: {
        'X-Client-Info': 'nyumba254-core',
      },
    },
    db: {
      schema: 'public',
    },
    ...options,
  });
}

/**
 * Create a client with user's access token (for RLS)
 */
export function createUserClient(accessToken: string): SupabaseClient<Database> {
  return createClient<Database>(SUPABASE_URL(), SUPABASE_ANON_KEY(), {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

/**
 * Reset all singleton clients (useful for testing)
 */
export function resetClients(): void {
  browserClient = null;
  serverClient = null;
  serviceClient = null;
}

/**
 * Get the current auth session (browser only)
 */
export async function getSession(): Promise<{ access_token: string; refresh_token: string; expires_at: number; user: unknown } | null> {
  const client = getBrowserClient();
  const { data } = await client.auth.getSession();
  return data.session as { access_token: string; refresh_token: string; expires_at: number; user: unknown } | null;
}

/**
 * Get the current user (browser only)
 */
export async function getUser() {
  const client = getBrowserClient();
  const { data } = await client.auth.getUser();
  return data.user;
}

/**
 * Sign out (browser only)
 */
export async function signOut(): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  return client.auth.signOut();
}

/**
 * Listen to auth changes (browser only)
 */
export function onAuthStateChange(
  callback: (event: string, session: import('@supabase/supabase-js').Session | null) => void
): { data: { subscription: { unsubscribe: () => void } } } {
  const client = getBrowserClient();
  return (client as any).auth.onAuthStateChange(callback);
}

// Export types
export type { SupabaseClient } from '@supabase/supabase-js';