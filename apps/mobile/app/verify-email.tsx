/**
 * Verify Email — landing state after a confirmation email link.
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Button } from '@nyumba254/ui';
import { getBrowserClient } from '@nyumba254/core';

export default function VerifyEmailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [state, setState] = useState<'checking' | 'verified' | 'error'>('checking');

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const check = async () => {
      try {
        const client = getBrowserClient();
        const { data } = await client.auth.getSession();
        if (data.session) {
          setState('verified');
          return;
        }
        // Deep links can take a moment to be exchanged for a session.
        timer = setTimeout(async () => {
          const { data: retry } = await client.auth.getSession();
          setState(retry.session ? 'verified' : 'error');
        }, 1200);
      } catch {
        setState('error');
      }
    };
    void check();
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {state === 'checking' && (
        <>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={{ color: theme.colors.text, fontSize: 16, marginTop: 12 }}>Verifying your email…</Text>
        </>
      )}

      {state === 'verified' && (
        <View style={styles.card}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Email verified!</Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 14, lineHeight: 21, textAlign: 'center' }}>
            Your account is confirmed. Sign in to choose your account type and start using Nyumba254.
          </Text>
          <Button title="Sign in to your account" onPress={() => router.replace('/(auth)/login')} />
        </View>
      )}

      {state === 'error' && (
        <View style={styles.card}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Verification link expired</Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 14, lineHeight: 21, textAlign: 'center' }}>
            This link is no longer valid. Try signing in, and use the resend link on the sign-in screen if needed.
          </Text>
          <Button title="Go to sign in" onPress={() => router.replace('/(auth)/login')} />
          <Button title="Contact support" variant="outline" onPress={() => router.push('/contact')} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: { alignItems: 'center', gap: 12, width: '100%' },
  title: { fontSize: 22, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
});