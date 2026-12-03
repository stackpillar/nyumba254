/**
 * Session context — replaces the react-query based core hooks with a
 * plain React context so the app has no extra data-fetching dependency.
 */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getBrowserClient, signOut as signOutApi } from '@nyumba254/core';
import type { Session } from '@supabase/supabase-js';
import {
  getSavedIds,
  isListingSaved,
  mergeLocalIntoAccount,
  toggleSavedListing,
} from '@nyumba254/core';
import { savedStore } from './storage';

interface Profile {
  id?: string;
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  account_type?: string | null;
  verified_role?: string | null;
  identity_verified?: boolean | null;
  verification_status?: string | null;
  page_handle?: string | null;
  lister_page_visibility?: string | null;
  profile_location?: string | null;
  is_admin?: boolean | null;
  [key: string]: unknown;
}

interface SessionValue {
  loading: boolean;
  session: Session | null;
  profile: Profile | null;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  savedIds: string[];
  refreshSaved: () => Promise<void>;
  toggleSaved: (listingId: string) => Promise<boolean>;
  isSaved: (listingId: string) => boolean;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const loadProfile = useCallback(async (userId: string) => {
    try {
      const client = getBrowserClient();
      const { data } = await client.from('profiles').select('*').eq('id', userId).maybeSingle();
      setProfile((data as Profile) ?? null);
    } catch {
      setProfile(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session?.user?.id) await loadProfile(session.user.id);
  }, [session?.user?.id, loadProfile]);

  const refreshSaved = useCallback(async () => {
    const ids = await getSavedIds(savedStore, session?.user?.id ?? null);
    setSavedIds(ids);
  }, [session?.user?.id]);

  useEffect(() => {
    const client = getBrowserClient();
    let active = true;

    client.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session ?? null);
      if (data.session?.user?.id) {
        await mergeLocalIntoAccount(savedStore, data.session.user.id);
        await loadProfile(data.session.user.id);
        const ids = await getSavedIds(savedStore, data.session.user.id);
        if (active) setSavedIds(ids);
      } else {
        const ids = await getSavedIds(savedStore, null);
        if (active) setSavedIds(ids);
      }
      if (active) setLoading(false);
    });

    const { data: subscription } = client.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (next?.user?.id) {
        void mergeLocalIntoAccount(savedStore, next.user.id).then(async () => {
          await loadProfile(next.user.id);
          setSavedIds(await getSavedIds(savedStore, next.user.id));
        });
      } else {
        setProfile(null);
        void getSavedIds(savedStore, null).then(setSavedIds);
      }
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const toggleSaved = useCallback(
    async (listingId: string) => {
      const next = await toggleSavedListing(savedStore, listingId, session?.user?.id ?? null);
      await refreshSaved();
      return next;
    },
    [session?.user?.id, refreshSaved]
  );

  const isSaved = useCallback((listingId: string) => savedIds.includes(listingId), [savedIds]);

  const signOut = useCallback(async () => {
    await signOutApi();
    setSession(null);
    setProfile(null);
    await refreshSaved();
  }, [refreshSaved]);

  const value = useMemo<SessionValue>(
    () => ({
      loading,
      session,
      profile,
      signOut,
      refreshProfile,
      savedIds,
      refreshSaved,
      toggleSaved,
      isSaved,
    }),
    [loading, session, profile, signOut, refreshProfile, savedIds, refreshSaved, toggleSaved, isSaved]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>');
  return ctx;
}