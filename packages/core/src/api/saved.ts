/**
 * Saved listings API
 * Guests save on-device (mirrors the website's anonymous shortlist);
 * signed-in users sync through the `saved_listings` table.
 */

import { getBrowserClient } from '../lib/supabase';

const LOCAL_KEY = 'nk_saved_listings';
const ANON_TOKEN_KEY = 'nk_shortlist_token';

export interface SavedStore {
  getItem: (k: string) => Promise<string | null>;
  setItem: (k: string, v: string) => Promise<void>;
  removeItem: (k: string) => Promise<void>;
  getAllKeys: () => Promise<readonly string[]>;
}

async function readLocalIds(storage: SavedStore): Promise<string[]> {
  const raw = await storage.getItem(LOCAL_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter((x) => typeof x === 'string');
    if (parsed && Array.isArray(parsed.ids)) return parsed.ids.filter((x: unknown) => typeof x === 'string');
    return [];
  } catch {
    return [];
  }
}

async function writeLocalIds(storage: SavedStore, ids: string[]): Promise<void> {
  await storage.setItem(LOCAL_KEY, JSON.stringify(ids));
}

/** All saved listing ids for the current user (or device). */
export async function getSavedIds(storage: SavedStore, userId?: string | null): Promise<string[]> {
  if (userId) {
    try {
      const client = getBrowserClient();
      const { data, error } = await (client as any)
        .from('saved_listings')
        .select('listing_id')
        .eq('user_id', userId);
      if (!error && data) {
        const ids = (data as Array<{ listing_id: string }>).map((r) => r.listing_id);
        if (ids.length) return ids;
      }
    } catch {
      // fall through to local
    }
  }
  return readLocalIds(storage);
}

/** Whether a listing is saved. */
export async function isListingSaved(
  storage: SavedStore,
  listingId: string,
  userId?: string | null
): Promise<boolean> {
  const ids = await getSavedIds(storage, userId);
  return ids.includes(listingId);
}

/** Save a listing (local for guests, account table when signed in). */
export async function saveListing(
  storage: SavedStore,
  listingId: string,
  userId?: string | null
): Promise<void> {
  if (userId) {
    const client = getBrowserClient();
    const { error } = await (client as any)
      .from('saved_listings')
      .upsert(
        { user_id: userId, listing_id: listingId },
        { onConflict: 'user_id,listing_id', ignoreDuplicates: true }
      );
    if (!error) return;
    if ((error as any).code !== '23505') {
      throw new Error(`Failed to save listing: ${(error as any).message}`);
    }
  }
  const ids = await readLocalIds(storage);
  if (!ids.includes(listingId)) {
    await writeLocalIds(storage, [...ids, listingId]);
  }
}

/** Remove a saved listing. */
export async function unsaveListing(
  storage: SavedStore,
  listingId: string,
  userId?: string | null
): Promise<void> {
  if (userId) {
    const client = getBrowserClient();
    const { error } = await (client as any)
      .from('saved_listings')
      .delete()
      .eq('user_id', userId)
      .eq('listing_id', listingId);
    if (!error) return;
  }
  const ids = await readLocalIds(storage);
  await writeLocalIds(storage, ids.filter((id) => id !== listingId));
}

/** Toggle saved state; returns the new state. */
export async function toggleSavedListing(
  storage: SavedStore,
  listingId: string,
  userId?: string | null
): Promise<boolean> {
  const saved = await isListingSaved(storage, listingId, userId);
  if (saved) {
    await unsaveListing(storage, listingId, userId);
    return false;
  }
  await saveListing(storage, listingId, userId);
  return true;
}

/** Move device-local saves into the account after sign-in. */
export async function mergeLocalIntoAccount(storage: SavedStore, userId: string): Promise<void> {
  const localIds = await readLocalIds(storage);
  if (!localIds.length) return;

  const client = getBrowserClient();
  const { data } = await (client as any)
    .from('saved_listings')
    .select('listing_id')
    .eq('user_id', userId);
  const existing = new Set(
    ((data ?? []) as Array<{ listing_id: string }>).map((r) => r.listing_id)
  );

  const missing = localIds.filter((id) => !existing.has(id));
  if (!missing.length) {
    await writeLocalIds(storage, []);
    return;
  }

  const { error } = await (client as any)
    .from('saved_listings')
    .upsert(
      missing.map((id) => ({ user_id: userId, listing_id: id })),
      { onConflict: 'user_id,listing_id', ignoreDuplicates: true }
    );

  if (!error) {
    await writeLocalIds(storage, []);
  }
}

/** The device's anonymous shortlist token (mirrors `sl_…`). */
export async function getAnonymousShortlistToken(storage: SavedStore): Promise<string> {
  const existing = await storage.getItem(ANON_TOKEN_KEY);
  if (existing) return existing;
  const token = 'sl_' + Math.random().toString(36).slice(2, 10);
  await storage.setItem(ANON_TOKEN_KEY, token);
  return token;
}

/** Save an anonymous shortlist to the server so it can be shared by link. */
export async function publishAnonymousShortlist(
  storage: SavedStore,
  ids: string[]
): Promise<string> {
  const token = await getAnonymousShortlistToken(storage);
  const client = getBrowserClient();
  await (client as any)
    .from('anonymous_shortlists')
    .upsert(
      {
        token,
        listings: ids,
        expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      },
      { onConflict: 'token' }
    );
  return token;
}

/** Load a shared shortlist by token. */
export async function loadAnonymousShortlist(token: string): Promise<string[]> {
  const client = getBrowserClient();
  const { data, error } = await (client as any)
    .from('anonymous_shortlists')
    .select('listings')
    .eq('token', token)
    .maybeSingle();
  if (error || !data) return [];
  const raw = (data as any).listings;
  if (Array.isArray(raw)) return raw as string[];
  return [];
}