/**
 * Nyumba254 Core - Main Export
 * Business logic, types, API, hooks, and utilities
 */

/* eslint-disable import/export -- The API and type barrels intentionally re-export the same public types. */
export * from './types';
export { getBrowserClient, getServerClient, getServiceClient, createSupabaseClient, createUserClient, configureSupabaseClient, createBrowserClient, resetClients } from './lib/supabase';
export * from './api';
export * from './hooks';
export * from './utils';
