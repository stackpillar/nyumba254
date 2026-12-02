'use client';

/**
 * Auth Hooks - Mobile specific
 */

import { useMutation, useQuery } from '@tanstack/react-query';
import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from 'react';

import { signInWithEmail, signUpWithEmail, signOut, getSession, getUser, getProfile, onAuthStateChange } from '../api/auth';

import type { AuthUser, Session } from '../types';

interface AuthContextValue {
  session: Session | null;
  user: AuthUser | null;
  profile: Record<string, unknown> | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadProfile = async (userId?: string) => {
      if (!userId) {
        setProfile(null);
        return;
      }
      try {
        const data = await getProfile(userId);
        if (active) setProfile(data);
      } catch (error) {
        console.error('Failed to load account profile:', error);
      }
    };

    void getSession()
      .then(async (currentSession) => {
        if (!active) return;
        setSession(currentSession);
        await loadProfile(currentSession?.user.id);
      })
      .catch((error: unknown) => {
        console.error('Failed to load auth session:', error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const { data: { subscription } } = onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      void loadProfile(nextSession?.user.id);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = { session, user: session?.user ?? null, profile, loading };
  return createElement(AuthContext.Provider, { value }, children);
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}

export function useProfile(userId?: string) {
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: () => getProfile(userId!),
    enabled: Boolean(userId),
  });
}

/**
 * Sign in with email (magic link)
 */
export function useSignInWithEmail() {
  return useMutation({
    mutationFn: (email: string) => signInWithEmail(email),
  });
}

/**
 * Sign up with email (magic link)
 */
export function useSignUpWithEmail() {
  return useMutation({
    mutationFn: (email: string) => signUpWithEmail(email),
  });
}

/**
 * Sign out
 */
export function useSignOut() {
  return useMutation({
    mutationFn: signOut,
  });
}

/**
 * Get current session
 */
export function useSession() {
  return useMutation({
    mutationFn: getSession,
  });
}

/**
 * Get current user
 */
export function useUser() {
  return useMutation({
    mutationFn: getUser,
  });
}