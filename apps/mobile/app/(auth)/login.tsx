/**
 * Sign In Screen — mirrors the website's /login (email + password).
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Button, Input } from '@nyumba254/ui';
import { signInWithPassword, resendSignupConfirmation } from '@nyumba254/core';
import { useSession } from '../../lib/session';
import { useToast } from '../../components/Toast';

export default function LoginScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { refreshProfile } = useSession();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [failCount, setFailCount] = useState(0);

  const handleSignIn = async () => {
    setError(null);
    setNeedsVerification(false);
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const { error: signInError } = await signInWithPassword(email.trim(), password);
      if (signInError) throw signInError;
      await refreshProfile();
      showToast('Signed in', 'success');
      router.back();
    } catch (e: any) {
      const message = String(e?.message ?? 'Sign in failed');
      if (/not confirmed/i.test(message)) {
        setNeedsVerification(true);
        setError('Your email is not confirmed yet. Check your inbox for the verification link.');
      } else if (/invalid login credentials/i.test(message)) {
        const next = failCount + 1;
        setFailCount(next);
        setError(
          next >= 3
            ? 'That email and password do not match. If you have forgotten your password, reset it below.'
            : 'That email and password do not match.'
        );
      } else {
        setError(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    try {
      await resendSignupConfirmation(email.trim());
      showToast('Verification email sent', 'success');
    } catch {
      showToast('Could not resend the email. Try again shortly.', 'error');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Welcome back</Text>
        <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
          Sign in to manage your listings, chats and account.
        </Text>

        {error && (
          <View style={[styles.alert, { backgroundColor: theme.colors.destructive + '15', borderColor: theme.colors.destructive }]}>
            <Text style={{ color: theme.colors.destructive, fontSize: 13.5 }}>{error}</Text>
            {needsVerification && (
              <TouchableOpacity onPress={handleResend}>
                <Text style={{ color: theme.colors.primary, fontWeight: '700', marginTop: 6 }}>
                  Resend verification email
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <Input
          label="Email address"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Your password"
          secureTextEntry
          autoComplete="current-password"
        />

        <TouchableOpacity
          style={styles.rememberRow}
          onPress={() => setRemember((v) => !v)}
          activeOpacity={0.7}
        >
          <View
            style={[
              styles.checkbox,
              { borderColor: remember ? theme.colors.primary : theme.colors.border, backgroundColor: remember ? theme.colors.primary : 'transparent' },
            ]}
          >
            {remember && <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>✓</Text>}
          </View>
          <Text style={{ color: theme.colors.text }}>Keep me signed in on this device</Text>
        </TouchableOpacity>

        <Button title={submitting ? 'Signing in...' : 'Sign In'} size="lg" onPress={handleSignIn} loading={submitting} />

        <TouchableOpacity onPress={() => router.push('/(auth)/reset-password')} style={styles.linkRow}>
          <Text style={{ color: theme.colors.primary, fontWeight: '600' }}>Forgot your password?</Text>
        </TouchableOpacity>

        <View style={styles.divider}>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>New to Nyumba254?</Text>
        </View>

        <Button title="Create an account" variant="outline" size="lg" onPress={() => router.push('/(auth)/signup')} />

        <Text style={[styles.legal, { color: theme.colors.mutedForeground }]}>
          By continuing you agree to the Terms of Service and Privacy Policy.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 16, paddingTop: 48, paddingBottom: 60 },
  title: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 28, fontWeight: '700' },
  subtitle: { fontSize: 14.5, lineHeight: 21, marginBottom: 8 },
  alert: { borderWidth: 1, borderRadius: 10, padding: 12 },
  rememberRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkRow: { alignItems: 'center', padding: 4 },
  divider: { alignItems: 'center', marginVertical: 12 },
  legal: { fontSize: 12, textAlign: 'center', lineHeight: 18 },
});