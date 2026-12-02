/**
 * Authentication API
 */

import { getBrowserClient, getServiceClient } from '../lib/supabase';

import type { AuthUser, Database, Session } from '../types';
import type { Session as SupabaseAuthSession } from '@supabase/supabase-js';

type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

function toSession(session: SupabaseAuthSession | null): Session | null {
  if (!session) return null;

  return {
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_at: session.expires_at ?? Math.floor(Date.now() / 1000) + 3600,
    user: {
      id: session.user.id,
      email: session.user.email ?? undefined,
      phone: session.user.phone ?? undefined,
      user_metadata: session.user.user_metadata,
      app_metadata: session.user.app_metadata,
    },
  };
}

export async function signInWithEmail(email: string): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await client.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  });
  return { error };
}

export async function signUpWithEmail(email: string, metadata?: { full_name?: string }): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await client.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback`,
      data: metadata,
    },
  });
  return { error };
}

export async function signInWithOAuth(provider: 'google' | 'apple', redirectTo?: string): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await client.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: redirectTo ?? `${window.location.origin}/auth/callback`,
    },
  });
  return { error };
}

export async function signOut(): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  return client.auth.signOut();
}

export async function getSession(): Promise<Session | null> {
  const client = getBrowserClient();
  const { data } = await client.auth.getSession();
  return toSession(data.session);
}

export async function getUser(): Promise<AuthUser | null> {
  const client = getBrowserClient();
  const { data } = await client.auth.getUser();
  return data.user;
}

export async function getProfile(userId: string) {
  const client = getBrowserClient();
  const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw new Error(`Failed to load profile: ${error.message}`);
  }

  return data;
}

export async function updateProfile(
  userId: string,
  updates: ProfileUpdate
): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await client
    .from('profiles')
    .update(updates)
    .eq('id', userId);

  return { error };
}

export async function updateAccountType(
  userId: string,
  accountType: 'buyer' | 'owner' | 'caretaker' | 'agent' | 'company'
): Promise<{ error: Error | null }> {
  const { error } = await getBrowserClient()
    .from('profiles')
    .update({ account_type: accountType })
    .eq('id', userId);

  return { error };
}

export async function setListerPageHandle(
  userId: string,
  handle: string
): Promise<{ error: Error | null; data: { handle: string } | null }> {
  const client = getBrowserClient();

  const { data: existing } = await client
    .from('profiles')
    .select('id')
    .eq('handle', handle.toLowerCase())
    .neq('id', userId)
    .maybeSingle();

  if (existing) {
    return { error: new Error('Handle already taken'), data: null };
  }

  const { data, error } = await client
    .from('profiles')
    .update({
      handle: handle.toLowerCase(),
      lister_page_visibility: 'public',
    })
    .eq('id', userId)
    .select('handle')
    .single();

  if (data?.handle) {
    return { error, data: { handle: data.handle } };
  }
  return { error, data: null };
}

export async function updateListerPageVisibility(
  userId: string,
  visibility: 'public' | 'unlisted' | 'hidden'
): Promise<{ error: Error | null }> {
  const { error } = await getBrowserClient()
    .from('profiles')
    .update({ lister_page_visibility: visibility })
    .eq('id', userId);

  return { error };
}

export async function updateNotificationPreferences(
  userId: string,
  preferences: ProfileUpdate
): Promise<{ error: Error | null }> {
  const { error } = await getBrowserClient()
    .from('profiles')
    .update(preferences)
    .eq('id', userId);

  return { error };
}

export async function setDefaultViewingFee(
  userId: string,
  fee: number,
  policyAccepted: boolean
): Promise<{ error: Error | null }> {
  if (fee > 0 && !policyAccepted) {
    return { error: new Error('Accept the viewing fee policy before charging a fee') };
  }

  const client = getBrowserClient();
  if (policyAccepted) {
    const { data: policyVersion, error: policyVersionError } = await client.rpc('current_viewing_fee_policy_version');
    if (policyVersionError) return { error: policyVersionError };

    const { error: policyError } = await client.rpc('accept_viewing_fee_policy', {
      p_policy_version: policyVersion,
    });
    if (policyError) return { error: policyError };
  }

  const { error } = await client
    .from('profiles')
    .update({
      default_viewing_fee: fee,
    })
    .eq('id', userId);

  return { error };
}

export async function applyViewingFeeToActiveListings(
  userId: string,
  fee: number
): Promise<{ error: Error | null; count: number }> {
  const client = getBrowserClient();

  const { data: listings, error: listingsError } = await client
    .from('listings')
    .select('id')
    .eq('seller_id', userId)
    .eq('status', 'active');

  if (listingsError) return { error: listingsError, count: 0 };
  if (!listings.length) return { error: null, count: 0 };

  const { data, error } = await client.rpc('set_listing_viewing_fees', {
    p_listing_ids: listings.map(({ id }) => id),
    p_viewing_fee: fee,
  });

  if (error) return { error, count: 0 };

  return { error: null, count: data };
}

export function onAuthStateChange(
  callback: (event: string, session: Session | null) => void
): { data: { subscription: { unsubscribe: () => void } } } {
  const client = getBrowserClient();
  return client.auth.onAuthStateChange((event, session) => {
    callback(event, toSession(session));
  });
}

export async function resetPassword(email: string): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  return { error };
}

export async function updatePassword(newPassword: string): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await client.auth.updateUser({ password: newPassword });
  return { error };
}

export async function verifyOtp(email: string, token: string): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await client.auth.verifyOtp({
    email,
    token,
    type: 'email',
  });
  return { error };
}

export async function getPublicProfile(handle: string) {
  const client = getServiceClient();
  const { data, error } = await client
    .from('public_account_profiles')
    .select('*')
    .eq('page_handle', handle)
    .maybeSingle();

  if (error) throw new Error(`Failed to load public profile: ${error.message}`);

  return data;
}

export async function checkHandleAvailability(handle: string): Promise<{ available: boolean; error: Error | null }> {
  const client = getServiceClient();
  const { data, error } = await client
    .from('profiles')
    .select('id')
    .eq('handle', handle.toLowerCase())
    .maybeSingle();

  return { available: !data, error };
}