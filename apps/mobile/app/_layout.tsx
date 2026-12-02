/**
 * Root Layout - Nyumba254 Mobile App
 */

import { View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from '@nyumba254/ui';
import { AuthProvider } from '@nyumba254/core';
import { Providers } from './providers';

function Shell() {
  const { theme } = useTheme();
  return (
    <>
      <StatusBar style={theme.dark ? 'light' : 'dark'} backgroundColor={theme.colors.background} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.card },
          headerTintColor: theme.colors.primary,
          headerTitleStyle: { fontFamily: 'Inter_600SemiBold', color: theme.colors.text },
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/login" options={{ title: 'Sign In' }} />
        <Stack.Screen name="(auth)/signup" options={{ title: 'Create Account' }} />
        <Stack.Screen name="listing/[id]" options={{ title: 'Listing' }} />
        <Stack.Screen name="storefront/@[handle]" options={{ title: 'Lister Page' }} />
        <Stack.Screen name="dashboard/*" options={{ title: 'Dashboard' }} />
        <Stack.Screen name="post-listing" options={{ title: 'Post a Listing' }} />
        <Stack.Screen name="saved" options={{ title: 'Saved' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <Providers>
            <Shell />
          </Providers>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
