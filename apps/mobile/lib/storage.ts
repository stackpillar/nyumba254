/**
 * Device storage (AsyncStorage) + adapters for @nyumba254/core.
 * Mirrors the website's storage keys so a guest's saves, saved-viewed
 * history and buyer tokens carry over the same semantics.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AuthStorageAdapter } from '@nyumba254/core';
import type { SavedStore } from '@nyumba254/core';

const THEME_KEY = 'ny_theme';

/** Storage adapter for the Supabase client session. */
export const authStorage: AuthStorageAdapter = {
  getItem: (key: string) => AsyncStorage.getItem(key),
  setItem: (key: string, value: string) => AsyncStorage.setItem(key, value),
  removeItem: (key: string) => AsyncStorage.removeItem(key),
};

/** Storage store used by the saved-listings API. */
export const savedStore: SavedStore = {
  getItem: (key: string) => AsyncStorage.getItem(key),
  setItem: (key: string, value: string) => AsyncStorage.setItem(key, value),
  removeItem: (key: string) => AsyncStorage.removeItem(key),
  getAllKeys: () => AsyncStorage.getAllKeys(),
};

/** Recently-viewed listing ids (mirrors nk_recent_viewed). */
export async function getRecentViewedIds(): Promise<string[]> {
  const raw = await AsyncStorage.getItem('nk_recent_viewed');
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x: unknown) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export async function trackRecentViewed(id: string): Promise<void> {
  if (!id) return;
  const ids = (await getRecentViewedIds()).filter((x) => x !== id);
  ids.unshift(id);
  await AsyncStorage.setItem('nk_recent_viewed', JSON.stringify(ids.slice(0, 10)));
}

/** Anonymous device session id (mirrors nk_sid). */
export async function getDeviceSessionId(): Promise<string> {
  const existing = await AsyncStorage.getItem('nk_sid');
  if (existing) return existing;
  const id = Math.random().toString(36).slice(2) + Date.now().toString(36);
  await AsyncStorage.setItem('nk_sid', id);
  return id;
}

/** Buyer chat display profile (mirrors nk_buyer_profile). */
export interface BuyerProfile {
  name: string;
  phone: string;
  email: string;
}

export async function getBuyerProfile(): Promise<BuyerProfile> {
  const raw = await AsyncStorage.getItem('nk_buyer_profile');
  if (!raw) return { name: '', phone: '', email: '' };
  try {
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed?.name === 'string' ? parsed.name : '',
      phone: typeof parsed?.phone === 'string' ? parsed.phone : '',
      email: typeof parsed?.email === 'string' ? parsed.email : '',
    };
  } catch {
    return { name: '', phone: '', email: '' };
  }
}

export async function setBuyerProfile(profile: BuyerProfile): Promise<void> {
  await AsyncStorage.setItem('nk_buyer_profile', JSON.stringify(profile));
}

/** Search language for chat/inbox (mirrors nk_lang). */
export async function getChatLanguage(): Promise<'en' | 'sw'> {
  const v = await AsyncStorage.getItem('nk_lang');
  return v === 'sw' ? 'sw' : 'en';
}

export async function setChatLanguage(lang: 'en' | 'sw'): Promise<void> {
  await AsyncStorage.setItem('nk_lang', lang);
}

/** Theme preference persistence for packages/ui. */
export const themePreferenceStore = {
  get: () => AsyncStorage.getItem(THEME_KEY).catch(() => null) as Promise<string | null>,
  set: (mode: string) => AsyncStorage.setItem(THEME_KEY, mode),
};