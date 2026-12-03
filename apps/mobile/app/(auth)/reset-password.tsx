/**
 * Reset Password Screen — mirrors the website's reset panel.
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Button, Input } from '@nyumba254/ui';
import { resetPassword } from '@nyumba254/core';
import { useToast } from '../../components/Toast';

export default function ResetPasswordScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (!email.trim()) {
      setError('Enter your email address.');
      return;
    }
    setSubmitting(true);
    try {
      const { error: resetError } = await resetPassword(email.trim());
      if (resetError) throw resetError;
      setSent(true);
      showToast('Reset link sent', 'success');
    } catch (e: any) {
      setError(String(e?.message ?? 'Could not send the reset link'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { backgroundColor: theme.colors.background }]}
    >
      <Text style={[styles.title, { color: theme.colors.text }]}>Reset your password</Text>

      {sent ? (
        <>
          <Text style={[styles.body, { color: theme.colors.mutedForeground }]}>
            Check your email — we sent a link to reset your password. The link expires in 1 hour.
          </Text>
          <Button title="Back to sign in" size="lg" onPress={() => router.replace('/(auth)/login')} />
        </>
      ) : (
        <>
          <Text style={[styles.body, { color: theme.colors.mutedForeground }]}>
            Enter the email address you use to sign in and we'll send you a reset link.
          </Text>

          {error && (
            <View style={[styles.alert, { borderColor: theme.colors.destructive }]}>
              <Text style={{ color: theme.colors.destructive, fontSize: 13.5 }}>{error}</Text>
            </View>
          )}

          <Input
            label="Email address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Button title={submitting ? 'Sending...' : 'Send reset link'} size="lg" loading={submitting} onPress={submit} />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: 24, gap: 16, paddingTop: 48 },
  title: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 26, fontWeight: '700' },
  body: { fontSize: 14.5, lineHeight: 22 },
  alert: { borderWidth: 1, borderRadius: 10, padding: 12 },
});