/**
 * Login Screen
 */

import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useTheme } from '@nyumba254/ui';
import { useAuth, useSignInWithEmail } from '@nyumba254/core';
import { Button, Input } from '@nyumba254/ui';
import { cn } from '@nyumba254/design-system';

export default function LoginScreen({ navigation, route }: any) {
  const { theme } = useTheme();
  const { session } = useAuth();
  const { mutate: signIn, isPending } = useSignInWithEmail();
  const [email, setEmail] = useState(route.params?.email || '');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    setError('');

    if (!email) {
      setError('Please enter your email');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    signIn(email, {
      onSuccess: () => {
        navigation.navigate('(tabs)');
      },
      onError: (err) => {
        setError(err.message || 'Failed to send magic link');
      },
    });
  };

  if (session) {
    return null;
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Image
            source={require('../../assets/icon.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={[styles.title, { color: theme.colors.text }]}>Welcome back</Text>
          <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>Sign in with your email to access your account</Text>
        </View>

        <View style={styles.form}>
          <View>
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={error}
              required
              size="lg"
              onSubmitEditing={handleSubmit}
            />

            {error && <Text style={[styles.error, { color: theme.colors.destructive }]}>{error}</Text>}

            <Button
              onPress={handleSubmit}
              disabled={isPending}
              size="lg"
              className="mt-4"
              fullWidth
            >
              {isPending ? 'Sending...' : 'Send Magic Link'}
            </Button>
          </View>

          <View style={styles.divider}>
            <Text style={styles.dividerText}>Or continue with</Text>
          </View>

          <Button
            variant="outline"
            onPress={() => Alert.alert('Coming soon', 'Google sign-in will be available soon')}
            size="lg"
            fullWidth
            leftIcon={<Text>G</Text>}
          >
            Continue with Google
          </Button>

          <Button
            variant="outline"
            onPress={() => Alert.alert('Coming soon', 'Apple sign-in will be available soon')}
            size="lg"
            fullWidth
            leftIcon={<Text></Text>}
          >
            Continue with Apple
          </Button>

          <View style={styles.footer}>
            <Text style={{ color: theme.colors.mutedForeground }}>
              By continuing, you agree to our{' '}
              <Text style={{ color: theme.colors.primary, textDecorationLine: 'underline' }}>Terms of Service</Text>{' '}
              and{' '}
              <Text style={{ color: theme.colors.primary, textDecorationLine: 'underline' }}>Privacy Policy</Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F6F2' },
  scrollContent: { flexGrow: 1, padding: 24, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 32 },
  logo: { width: 60, height: 60, borderRadius: 16 },
  title: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 28, fontWeight: '600', marginTop: 16 },
  subtitle: { color: '#6B6A63', marginTop: 8, textAlign: 'center' },
  form: { gap: 20 },
  error: { color: '#C53030', fontSize: 13, marginTop: -12 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 16 },
  dividerText: { color: '#6B6A63', fontSize: 13 },
  footer: { marginTop: 24, alignItems: 'center', paddingHorizontal: 24 },
});