/**
 * Web-specific Supabase Client
 * Uses @supabase/ssr for cookie-based auth
 */

import {
  createBrowserClient,
  createServerClient as createSupabaseServerClient,
  type CookieOptions,
} from '@supabase/ssr';

import type { Database } from '@nyumba254/core';

const SUPABASE_URL = process.env['NEXT_PUBLIC_SUPABASE_URL'] ?? 'https://vliuuloyfhyxcsuchpss.supabase.co';
const SUPABASE_ANON_KEY = process.env['NEXT_PUBLIC_SUPABASE_ANON_KEY'] ?? '';

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error('Missing Supabase environment variables');
}

/**
 * Create a browser client for client components
 */
export function createClient() {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
  });
}

/**
 * Create a server client for server components and API routes
 */
export function createServerClient(
  cookieStore: {
    getAll: () => Array<{ name: string; value: string }>;
    set: (name: string, value: string, options?: CookieOptions) => void;
    delete: (name: string) => void;
  }
) {
  return createSupabaseServerClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // The `setAll` method was called from a Server Component.
          // This can be ignored if you have middleware refreshing
          // user sessions.
        }
      },
    },
  });
}

/**
 * Get the singleton browser client
 */
let browserClient: ReturnType<typeof createClient> | null = null;

export function getBrowserClient() {
  if (typeof window === 'undefined') {
    throw new Error('getBrowserClient() can only be called in browser environment');
  }

  if (!browserClient) {
    browserClient = createClient();
  }

  return browserClient;
}

/**
 * Create a client with user's access token (for RLS)
 */
export function createUserClient(accessToken: string) {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

// Export types
export type { SupabaseClient } from '@supabase/supabase-js';