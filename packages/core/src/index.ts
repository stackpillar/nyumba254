/**
 * Nyumba254 Core - Main Export
 * Business logic, types, API, hooks, and utilities
 */

export * from './types';
export {
  getBrowserClient,
  getServerClient,
  getServiceClient,
  createSupabaseClient,
  createUserClient,
  createBrowserClient,
  resetClients,
  configureSupabase,
  setAuthStorage,
  isReactNative,
  getAuthRedirectUrl,
} from './lib/supabase';
export type { AuthStorageAdapter } from './lib/supabase';
export * from './api';
export * from './hooks';
export * from './utils';
export * from './data/kenya';
