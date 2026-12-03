/**
 * Root Layout - Nyumba254 Mobile App
 * Mirrors the website's route map (nyumba254.com) with Expo Router.
 */

import React, { useEffect } from 'react';
import { View, StatusBar, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { Stack, useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { ThemeProvider, useTheme } from '@nyumba254/ui';
import { Providers } from './providers';
import { configureApp } from '../lib/startup';
import { handleDeepLink } from '../lib/linking';

configureApp();

function Shell() {
  const { theme } = useTheme();

  return (
    <>
      <StatusBar
        barStyle={theme.dark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.card}
      />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.card },
          headerTintColor: theme.colors.primary,
          headerTitleStyle: { fontFamily: 'Inter_600SemiBold', color: theme.colors.text },
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/login" options={{ title: 'Sign In', presentation: 'card' }} />
        <Stack.Screen name="(auth)/signup" options={{ title: 'Create Account' }} />
        <Stack.Screen name="(auth)/reset-password" options={{ title: 'Reset Password' }} />
        <Stack.Screen name="listing/[id]" options={{ title: '' }} />
        <Stack.Screen name="storefront/@[handle]" options={{ title: 'Lister Page' }} />
        <Stack.Screen name="inbox" options={{ headerShown: false }} />
        <Stack.Screen name="inbox/[id]" options={{ title: 'Chat' }} />
        <Stack.Screen name="dashboard" options={{ headerShown: false }} />
        <Stack.Screen name="kyc" options={{ title: 'Verification' }} />
        <Stack.Screen name="plans" options={{ title: 'Plans & Pricing' }} />
        <Stack.Screen name="profile" options={{ title: 'Profile' }} />
        <Stack.Screen name="about" options={{ title: 'About Nyumba254' }} />
        <Stack.Screen name="contact" options={{ title: 'Contact Us' }} />
        <Stack.Screen name="faq" options={{ title: 'Help & FAQ' }} />
        <Stack.Screen name="how-it-works" options={{ title: 'How It Works' }} />
        <Stack.Screen name="policies/terms" options={{ title: 'Terms of Service' }} />
        <Stack.Screen name="policies/privacy" options={{ title: 'Privacy Policy' }} />
        <Stack.Screen name="policies/viewing-fee-policy" options={{ title: 'Viewing Fee Policy' }} />
        <Stack.Screen name="policies/delete-account" options={{ title: 'Delete Your Account' }} />
        <Stack.Screen name="policies/trust-and-safety" options={{ title: 'Trust & Safety' }} />
        <Stack.Screen name="sitemap" options={{ title: 'All Pages' }} />
        <Stack.Screen name="verify-email" options={{ title: 'Email Verification' }} />
        <Stack.Screen name="accept-invite" options={{ title: 'Team Invite' }} />
        <Stack.Screen name="+not-found" options={{ title: 'Not Found' }} />
      </Stack>
    </>
  );
}

function LoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#0F6E56" />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PlayfairDisplay_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  // Deep links from the website (listing?id=…, /@handle, /listings?…).
  useEffect(() => {
    void Linking.getInitialURL().then((url) => {
      if (url) handleDeepLink(url);
    });
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });
    return () => subscription.remove();
  }, []);

  if (!fontsLoaded) return <LoadingScreen />;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Providers>
          <Shell />
        </Providers>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7F6F2',
  },
});