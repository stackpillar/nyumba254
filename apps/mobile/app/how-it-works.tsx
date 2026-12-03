/**
 * How it works — mirrors the website's /how-it-works guide (buyer & seller).
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Card, Chip } from '@nyumba254/ui';

const BUYER_STEPS = [
  ['Browse', 'Search by county, area, category, price and bedrooms. Compare listings before you contact anyone.'],
  ['Chat safely', 'Message the lister in the app. Your phone number stays private until you choose to share it.'],
  ['Request a viewing', 'Pick a date and time slot. The lister confirms, and you can always cancel.'],
  ['Move in', 'Pay deposits directly to the lister, after you have seen the property with your own eyes.'],
];

const SELLER_STEPS = [
  ['Create your account', 'Sign up and choose your role — owner, agent, caretaker or company.'],
  ['Post your listing', 'Five steps: type, basics, details, photos and contact. Your first listing is free.'],
  ['Get verified', 'Upload your national ID to earn the verified badge. Verified listers get more enquiries.'],
  ['Manage everything', 'Chat with buyers, confirm viewings, feature listings and track payments from your dashboard.'],
];

const CATEGORY_EXPLAINER = [
  ['Apartments & houses', 'Monthly rentals and homes for sale, from studios to family homes.'],
  ['Boarding houses', 'Single rooms and student hostels, priced per month, term or semester.'],
  ['Airbnb', 'Nightly and weekly short stays for holidays and business trips.'],
  ['Shops & offices', 'Commercial space to rent or buy, from kiosks to warehouses.'],
];

const PRICING = [
  ['Free', 'KES 0', 'Post listings, chat with buyers, pay per listing, no commission.'],
  ['Standard listing', 'KES 800 / 60 days', 'Up to 6 photos, WhatsApp enquiries, full dashboard.'],
  ['Featured listing', 'KES 2,500 / 90 days', 'Up to 15 photos, priority placement, gold badge, analytics.'],
];

export default function HowItWorksScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [tab, setTab] = useState<'buyer' | 'seller'>('buyer');

  const steps = tab === 'buyer' ? BUYER_STEPS : SELLER_STEPS;

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>How Nyumba254 works</Text>
        <View style={styles.chipRow}>
          <Chip label="I’m renting / buying" active={tab === 'buyer'} onPress={() => setTab('buyer')} />
          <Chip label="I’m listing" active={tab === 'seller'} onPress={() => setTab('seller')} />
        </View>
      </View>

      <Card style={{ gap: 14 }}>
        {steps.map(([heading, text], i) => (
          <View key={heading} style={styles.stepRow}>
            <View style={[styles.stepNumber, { backgroundColor: theme.colors.primary }]}>
              <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.stepTitle, { color: theme.colors.text }]}>{heading}</Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 13.5, lineHeight: 21 }}>{text}</Text>
            </View>
          </View>
        ))}
      </Card>

      {/* Categories */}
      <Card style={{ gap: 10 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>What you can find</Text>
        {CATEGORY_EXPLAINER.map(([heading, text]) => (
          <View key={heading} style={{ gap: 2 }}>
            <Text style={{ color: theme.colors.text, fontWeight: '700' }}>{heading}</Text>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 13.5, lineHeight: 20 }}>{text}</Text>
          </View>
        ))}
      </Card>

      {/* Saved & alerts */}
      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Saved listings & alerts</Text>
        <Text style={{ color: theme.colors.textSecondary, fontSize: 14, lineHeight: 22 }}>
          Tap the heart on any listing to save it to your shortlist. Your shortlist lives on this device, and syncs to
          your account when you sign in. Set an alert and we will email you when a matching listing appears.
        </Text>
      </Card>

      {/* Managing a live listing */}
      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Managing a live listing</Text>
        <Text style={{ color: theme.colors.textSecondary, fontSize: 14, lineHeight: 22 }}>
          Pause and resume listings, renew expired ones, mark them occupied or sold, feature them for priority
          placement, and see views, enquiries and messages per listing from your dashboard.
        </Text>
      </Card>

      {/* Reviews */}
      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Reviews & ratings</Text>
        <Text style={{ color: theme.colors.textSecondary, fontSize: 14, lineHeight: 22 }}>
          After a conversation, buyers can rate the lister. Reviews are public, and listers have a right of reply.
          Reviews about the platform itself appear on our about page.
        </Text>
      </Card>

      {/* Safety */}
      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Safety, verification & reports</Text>
        <Text style={{ color: theme.colors.textSecondary, fontSize: 14, lineHeight: 22 }}>
          Every listing is reviewed. Identity verification confirms who a lister is. Never pay before seeing a
          property, and report anything suspicious in two taps.
        </Text>
      </Card>

      {/* Pricing */}
      <Card style={{ gap: 10 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Pricing</Text>
        {PRICING.map(([name, price, text]) => (
          <View key={name} style={{ gap: 2 }}>
            <View style={styles.pricingRow}>
              <Text style={{ color: theme.colors.text, fontWeight: '700' }}>{name}</Text>
              <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>{price}</Text>
            </View>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 13, lineHeight: 20 }}>{text}</Text>
          </View>
        ))}
      </Card>

      <TouchableOpacity onPress={() => router.push('/policies/delete-account')}>
        <Text style={{ color: theme.colors.primary, fontWeight: '600', textAlign: 'center' }}>
          How to delete your account →
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 80 },
  header: { gap: 12 },
  title: { fontSize: 26, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  chipRow: { flexDirection: 'row', gap: 10 },
  stepRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  stepNumber: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  stepTitle: { fontSize: 15.5, fontWeight: '700', marginBottom: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  pricingRow: { flexDirection: 'row', justifyContent: 'space-between' },
});