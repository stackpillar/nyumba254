/**
 * Authentication API
 */

import { getBrowserClient, getServerClient, getServiceClient, getAuthRedirectUrl } from '../lib/supabase';
import type { AuthUser, Session } from '../types';

export async function signInWithEmail(email: string): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await (client as any).auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: getAuthRedirectUrl(),
    },
  });
  return { error };
}

export async function signUpWithEmail(email: string, metadata?: { full_name?: string }): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await (client as any).auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: getAuthRedirectUrl(),
      data: metadata,
    },
  });
  return { error };
}

export async function signInWithPassword(email: string, password: string): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await (client as any).auth.signInWithPassword({ email, password });
  return { error };
}

export async function signUpWithPassword(
  email: string,
  password: string,
  metadata?: Record<string, unknown>
): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await (client as any).auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: getAuthRedirectUrl(),
      data: metadata,
    },
  });
  return { error };
}

export async function signInWithOAuth(provider: 'google' | 'apple', redirectTo?: string): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await (client as any).auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: redirectTo ?? getAuthRedirectUrl(),
      skipBrowserRedirect: false,
    },
  });
  return { error };
}

/** Resend the signup confirmation email (website: resend({type:'signup'})). */
export async function resendSignupConfirmation(email: string): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await (client as any).auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: getAuthRedirectUrl() },
  });
  return { error };
}

export async function signOut(): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  return (client as any).auth.signOut();
}

export async function getSession(): Promise<Session | null> {
  const client = getBrowserClient();
  const { data } = await (client as any).auth.getSession();
  if (!data.session) return null;

  return {
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    expires_at: data.session.expires_at ?? Math.floor(Date.now() / 1000) + 3600,
    user: {
      id: data.session.user.id,
      email: data.session.user.email,
      phone: data.session.user.phone,
      user_metadata: data.session.user.user_metadata,
      app_metadata: data.session.user.app_metadata,
    },
  };
}

export async function getUser(): Promise<AuthUser | null> {
  const client = getBrowserClient();
  const { data } = await (client as any).auth.getUser();
  return data.user;
}

export async function getProfile(userId: string) {
  const client = getBrowserClient();
  const { data, error } = await (client as any)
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
  updates: Record<string, unknown>
): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await (client as any)
    .from('profiles')
    .update(updates)
    .eq('id', userId);

  return { error };
}

export async function updateAccountType(
  userId: string,
  accountType: 'buyer' | 'owner' | 'caretaker' | 'agent' | 'company'
): Promise<{ error: Error | null }> {
  const { error } = await (getBrowserClient() as any)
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

  const { data: existing } = await (client as any)
    .from('profiles')
    .select('id')
    .eq('handle', handle.toLowerCase())
    .neq('id', userId)
    .maybeSingle();

  if (existing) {
    return { error: new Error('Handle already taken'), data: null };
  }

  const { data, error } = await (client as any)
    .from('profiles')
    .update({
      handle: handle.toLowerCase(),
      lister_page_visibility: 'public',
    } as any)
    .eq('id', userId)
    .select('handle')
    .single();

  if (data && data.handle) {
    return { error, data: { handle: data.handle } };
  }
  return { error, data: null };
}

export async function updateListerPageVisibility(
  userId: string,
  visibility: 'public' | 'unlisted' | 'hidden'
): Promise<{ error: Error | null }> {
  const { error } = await (getBrowserClient() as any)
    .from('profiles')
    .update({ lister_page_visibility: visibility } as any)
    .eq('id', userId);

  return { error };
}

export async function updateNotificationPreferences(
  userId: string,
  preferences: Record<string, unknown>
): Promise<{ error: Error | null }> {
  const { error } = await (getBrowserClient() as any)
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
  const { error } = await (getBrowserClient() as any)
    .from('profiles')
    .update({
      viewing_fee_default: fee,
      viewing_fee_policy_accepted: policyAccepted,
    } as any)
    .eq('id', userId);

  return { error };
}

export async function applyViewingFeeToActiveListings(
  userId: string,
  fee: number
): Promise<{ error: Error | null; count: number }> {
  const client = getServiceClient();

  const { data, error } = await (client as any)
    .from('listings')
    .update({ viewing_fee: fee, viewing_fee_status: 'loaded' } as any)
    .eq('seller_id', userId)
    .eq('status', 'active')
    .select('id');

  if (error) return { error, count: 0 };

  return { error: null, count: data?.length ?? 0 };
}

export function onAuthStateChange(
  callback: (event: string, session: Session | null) => void
): { data: { subscription: { unsubscribe: () => void } } } {
  const client = getBrowserClient();
  return (client as any).auth.onAuthStateChange(callback as any);
}

export async function resetPassword(email: string): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await (client as any).auth.resetPasswordForEmail(email, {
    redirectTo: getAuthRedirectUrl(),
  });
  return { error };
}

export async function updatePassword(newPassword: string): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await (client as any).auth.updateUser({ password: newPassword });
  return { error };
}

export async function verifyOtp(email: string, token: string): Promise<{ error: Error | null }> {
  const client = getBrowserClient();
  const { error } = await (client as any).auth.verifyOtp({
    email,
    token,
    type: 'email',
  });
  return { error };
}

export async function getPublicProfile(handle: string) {
  const client = getBrowserClient();
  const { data, error } = await (client as any)
    .from('public_account_profiles')
    .select('*')
    .eq('page_handle', handle)
    .maybeSingle();

  if (error) throw new Error(`Failed to load public profile: ${error.message}`);

  return data;
}

export async function checkHandleAvailability(handle: string): Promise<{ available: boolean; error: Error | null }> {
  const client = getServiceClient();
  const { data, error } = await (client as any)
    .from('profiles')
    .select('id')
    .eq('handle', handle.toLowerCase())
    .maybeSingle();

  return { available: !data, error };
}