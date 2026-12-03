/**
 * Trust & Safety — mirrors the website's /trust-and-safety page.
 */

import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '@nyumba254/ui';
import { Card } from '@nyumba254/ui';
import { useRouter } from 'expo-router';

const SCAMS = [
  {
    title: 'Deposit-before-viewing "caretaker"',
    text: 'Asks you to pay a deposit or "hold the house" before you have seen it. Real listings do not need this.',
  },
  {
    title: 'Booking / reservation fees',
    text: 'A fee to "reserve" a unit is a viewing fee in disguise — Nyumba254 fees are only for viewings.',
  },
  {
    title: 'M-Pesa "reversal" requests',
    text: 'Anyone who asks you to confirm a transaction, share an M-Pesa message, or approve a reversal is stealing from you.',
  },
  {
    title: 'Copied photos',
    text: 'Photos that appear on several listings at different prices are a red flag. Ask for a live video call of the property.',
  },
  {
    title: 'Urgency and pressure',
    text: '"Three other people are paying today" is a pressure tactic. A genuine lister gives you time.',
  },
  {
    title: 'Payment requests via social DMs',
    text: 'Never pay anyone who moves the conversation to Instagram DMs, Telegram or WhatsApp to avoid the platform.',
  },
];

export default function TrustAndSafetyScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Trust & Safety</Text>
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 13.5, lineHeight: 21 }}>
          This page explains how verification works and what to watch out for. It is guidance, not a legal agreement.
        </Text>
      </View>

      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Roles and verification</Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          A role (owner, agent, caretaker, company) is a self-declared claim by the lister. Identity verification is
          proof that a person is who they say they are. Social links are also self-declared. Nyumba254 does not verify
          that a lister owns a property or holds a particular role.
        </Text>
      </Card>

      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Viewing fees</Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          Viewing fees are paid to the lister, at the property. Nyumba254 never collects them. Read the full rules in
          the Viewing Fee Policy.
        </Text>
      </Card>

      <Card style={{ gap: 14 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Common scams in Kenya — and what to do</Text>
        {SCAMS.map((scam) => (
          <View key={scam.title} style={styles.scamItem}>
            <Text style={[styles.scamTitle, { color: theme.colors.text }]}>{scam.title}</Text>
            <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>{scam.text}</Text>
          </View>
        ))}
      </Card>

      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>How to report</Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          You can report a listing from the listing page, report a lister from their Lister Page, or contact us
          directly. Reports are reviewed by our team.
        </Text>
      </Card>

      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>What Nyumba254 does and does not do</Text>
        <Text style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
          We review listings, verify identities, provide chat and viewing requests, and act on reports. We do not
          mediate payments, refunds, or disputes between users, and we are not a party to any transaction.
        </Text>
      </Card>

      <Text style={[styles.link, { color: theme.colors.primary }]} onPress={() => router.push('/contact')}>
        Contact our team →
      </Text>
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
  scamItem: { gap: 4 },
  scamTitle: { fontSize: 15, fontWeight: '700' },
  link: { fontWeight: '700', textAlign: 'center' },
});