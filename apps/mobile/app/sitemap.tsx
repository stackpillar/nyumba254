/**
 * Sitemap — all pages in the app, grouped (mirrors the website's /sitemap).
 */

import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Card } from '@nyumba254/ui';

const GROUPS = [
  {
    title: 'Public',
    items: [
      { label: 'Home', href: '/(tabs)' },
      { label: 'Browse listings', href: '/(tabs)/listings' },
      { label: 'How it works', href: '/how-it-works' },
      { label: 'About Nyumba254', href: '/about' },
      { label: 'Contact us', href: '/contact' },
      { label: 'Help & FAQ', href: '/faq' },
      { label: 'Plans & pricing', href: '/plans' },
    ],
  },
  {
    title: 'Selling & listing',
    items: [
      { label: 'Post a listing', href: '/(tabs)/post-listing' },
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'My listings', href: '/dashboard/listings' },
      { label: 'Enquiries', href: '/dashboard/enquiries' },
      { label: 'Viewings', href: '/dashboard/viewings' },
      { label: 'Payments', href: '/dashboard/payments' },
      { label: 'Verification center', href: '/kyc' },
      { label: 'Your Lister Page', href: '/storefront/@[handle]' },
    ],
  },
  {
    title: 'Buying',
    items: [
      { label: 'Saved shortlist', href: '/(tabs)/saved' },
      { label: 'My chats', href: '/inbox' },
      { label: 'Listing detail', href: '/listing/[id]' },
      { label: 'Account', href: '/(tabs)/account' },
      { label: 'Profile', href: '/profile' },
    ],
  },
  {
    title: 'Account & auth',
    items: [
      { label: 'Sign in', href: '/(auth)/login' },
      { label: 'Create account', href: '/(auth)/signup' },
      { label: 'Reset password', href: '/(auth)/reset-password' },
    ],
  },
  {
    title: 'Legal & info',
    items: [
      { label: 'Terms of Service', href: '/policies/terms' },
      { label: 'Privacy Policy', href: '/policies/privacy' },
      { label: 'Viewing Fee Policy', href: '/policies/viewing-fee-policy' },
      { label: 'Trust & Safety', href: '/policies/trust-and-safety' },
      { label: 'Delete your account', href: '/policies/delete-account' },
    ],
  },
];

export default function SitemapScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>All pages</Text>
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 13.5 }}>
          Everything in the Nyumba254 app, in one place.
        </Text>
      </View>

      {GROUPS.map((group) => (
        <Card key={group.title} style={{ gap: 6 }}>
          <Text style={[styles.groupTitle, { color: theme.colors.text }]}>
            {group.title} ({group.items.length})
          </Text>
          {group.items.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.row, { borderColor: theme.colors.border }]}
              onPress={() => {
                if (item.href.includes('[handle]') || item.href.includes('[id]')) {
                  router.push('/(tabs)/listings');
                  return;
                }
                router.push(item.href as any);
              }}
              activeOpacity={0.7}
            >
              <Text style={{ color: theme.colors.primary, fontSize: 15 }}>›</Text>
              <Text style={{ color: theme.colors.text, fontSize: 14.5, flex: 1 }}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </Card>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 80 },
  header: { gap: 6 },
  title: { fontSize: 26, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  groupTitle: { fontSize: 17, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, paddingVertical: 12 },
});