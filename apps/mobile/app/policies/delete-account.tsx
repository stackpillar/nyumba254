/**
 * Delete Account — mirrors the website's /delete-account page.
 */

import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '@nyumba254/ui';
import { Card, Button } from '@nyumba254/ui';
import { useRouter } from 'expo-router';

export default function DeleteAccountScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Delete your account</Text>
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 14, lineHeight: 22 }}>
          You can delete your account at any time. Here is how, and what happens to your data.
        </Text>
      </View>

      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>In the app</Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          Open Account → scroll to the bottom → tap Delete my account.
        </Text>
      </Card>

      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>On the website</Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          Sign in at nyumba254.com, go to Profile, then Danger Zone → Delete account.
        </Text>
        <Button title="Delete account on the website" variant="outline" onPress={() => router.push('/profile')} />
      </Card>

      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Can’t sign in?</Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          Email us from the address on the account and we will delete it for you.
        </Text>
        <Button title="Contact us" variant="outline" onPress={() => router.push('/contact')} />
      </Card>

      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>What is deleted</Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          Your sign-in, profile, listings and photos, saved messages, enquiries and notifications. Accounts stay
          recoverable for 30 days, then the data is permanently removed.
        </Text>
      </Card>

      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>What may be kept</Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          Some records (reports, payment records) may be kept for safety, fraud-prevention and legal reasons for a
          limited period. See the Privacy Policy for retention times.
        </Text>
        <Button title="Privacy Policy" variant="ghost" onPress={() => router.push('/policies/privacy')} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 80 },
  header: { gap: 6 },
  title: { fontSize: 24, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  sectionTitle: { fontSize: 17, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  paragraph: { fontSize: 14, lineHeight: 22 },
});