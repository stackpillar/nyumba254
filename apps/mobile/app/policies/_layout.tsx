/**
 * Policies Layout — legal & info pages.
 */

import React from 'react';
import { Stack } from 'expo-router';
import { useTheme } from '@nyumba254/ui';

export default function PoliciesLayout() {
  const { theme } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.card },
        headerTintColor: theme.colors.primary,
        headerTitleStyle: { fontFamily: 'Inter_600SemiBold', color: theme.colors.text },
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen name="terms" options={{ title: 'Terms of Service' }} />
      <Stack.Screen name="privacy" options={{ title: 'Privacy Policy' }} />
      <Stack.Screen name="viewing-fee-policy" options={{ title: 'Viewing Fee Policy' }} />
      <Stack.Screen name="delete-account" options={{ title: 'Delete Your Account' }} />
      <Stack.Screen name="trust-and-safety" options={{ title: 'Trust & Safety' }} />
    </Stack>
  );
}