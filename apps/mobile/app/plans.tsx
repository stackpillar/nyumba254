/**
 * Plans & Pricing — mirrors the website's /plans page.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Button, Card, Chip, Badge } from '@nyumba254/ui';
import { getPublicPricing, getPublicPlanMatrix } from '@nyumba254/core';
import { useSession } from '../lib/session';
import { CheckIcon } from '../components/icons';

export default function PlansScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { session, profile } = useSession();

  const [pricing, setPricing] = useState<any | null>(null);
  const [matrix, setMatrix] = useState<any[]>([]);
  const [yearly, setYearly] = useState(false);
  const [role, setRole] = useState<string>(profile?.account_type ?? '');

  const load = useCallback(async () => {
    try {
      const [p, m] = await Promise.all([getPublicPricing(role || undefined), getPublicPlanMatrix()]);
      setPricing(p);
      setMatrix(m);
    } catch {
      setPricing(null);
    }
  }, [role]);

  useEffect(() => {
    load();
  }, [load]);

  const money = (n?: number | null) => (n == null ? '—' : `KES ${Number(n).toLocaleString('en-KE')}`);

  const planPrice = (plan: 'premium' | 'elite') => {
    const plans = pricing?.plans ?? {};
    const value = plans?.[plan]?.[yearly ? 'yearly' : 'monthly'];
    return value as number | undefined;
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Simple pricing for every listing</Text>
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 14, lineHeight: 21 }}>
          Roles and viewing fees are shown clearly, you can pay with M-Pesa, and you can cancel any time.
        </Text>
      </View>

      {!role && (
        <View style={styles.chipWrap}>
          {['owner', 'caretaker', 'agent', 'company'].map((r) => (
            <Chip key={r} label={r} active={role === r} onPress={() => setRole(r)} />
          ))}
        </View>
      )}

      <View style={styles.toggleRow}>
        <Chip label="Monthly" active={!yearly} onPress={() => setYearly(false)} />
        <Chip label="Yearly" active={yearly} onPress={() => setYearly(true)} />
      </View>

      {/* Free */}
      <Card style={styles.planCard}>
        <View style={styles.planHeader}>
          <Text style={[styles.planName, { color: theme.colors.text }]}>Free</Text>
          <Text style={[styles.planTagline, { color: theme.colors.mutedForeground }]}>Get started</Text>
        </View>
        <Text style={[styles.planPrice, { color: theme.colors.primary }]}>KES 0</Text>
        {[
          'Post listings across all 47 counties',
          'Buyers message you via chat and WhatsApp',
          'Pay per listing — no cut of your rent or sale',
          'Buyer contact privacy toggle',
        ].map((feature) => (
          <View key={feature} style={styles.featureRow}>
            <CheckIcon color={theme.colors.success} size={16} />
            <Text style={{ color: theme.colors.textSecondary, fontSize: 13.5, flex: 1 }}>{feature}</Text>
          </View>
        ))}
      </Card>

      {/* Premium */}
      <Card style={styles.planCard}>
        <View style={styles.planHeader}>
          <Text style={[styles.planName, { color: theme.colors.text }]}>Premium</Text>
          <Text style={[styles.planTagline, { color: theme.colors.mutedForeground }]}>For active listers</Text>
        </View>
        <Text style={[styles.planPrice, { color: theme.colors.primary }]}>
          {money(planPrice('premium'))}
          <Text style={{ fontSize: 13, color: theme.colors.mutedForeground }}>{yearly ? ' /year' : ' /month'}</Text>
        </Text>
        {[
          'Standard listing fees covered',
          'Managed chat with quick answers',
          'Pro seller badge',
          'SMS enquiry alerts',
          'Buyer search-match alerts',
          'Local market price insights',
          'Priority support chat queue',
        ].map((feature) => (
          <View key={feature} style={styles.featureRow}>
            <CheckIcon color={theme.colors.success} size={16} />
            <Text style={{ color: theme.colors.textSecondary, fontSize: 13.5, flex: 1 }}>{feature}</Text>
          </View>
        ))}
        <Button
          title="Subscribe"
          onPress={() => {
            if (!session) router.push('/(auth)/login');
            else Linking.openURL('https://nyumba254.com/plans');
          }}
          style={{ marginTop: 12 }}
        />
      </Card>

      {/* Elite */}
      <Card style={[styles.planCard, { borderColor: theme.colors.primary }]}>
        <View style={styles.planHeader}>
          <Text style={[styles.planName, { color: theme.colors.text }]}>Elite</Text>
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
            <Badge variant="warning" size="sm">★</Badge>
            <Text style={[styles.planTagline, { color: theme.colors.mutedForeground }]}>Landlords & agencies</Text>
          </View>
        </View>
        <Text style={[styles.planPrice, { color: theme.colors.primary }]}>
          {money(planPrice('elite'))}
          <Text style={{ fontSize: 13, color: theme.colors.mutedForeground }}>{yearly ? ' /year' : ' /month'}</Text>
        </Text>
        {[
          'Everything in Premium',
          'High listing allowance — no per-listing fee',
          'Rent Ledger for your units',
          'AI listing assistant',
          'Dedicated relationship manager',
          `Team seats: ${pricing?.seats?.elite ?? 5}`,
          'Short-stay (BnB) listings included',
        ].map((feature) => (
          <View key={feature} style={styles.featureRow}>
            <CheckIcon color={theme.colors.success} size={16} />
            <Text style={{ color: theme.colors.textSecondary, fontSize: 13.5, flex: 1 }}>{feature}</Text>
          </View>
        ))}
        <Button
          title="Subscribe"
          onPress={() => {
            if (!session) router.push('/(auth)/login');
            else Linking.openURL('https://nyumba254.com/plans');
          }}
          style={{ marginTop: 12 }}
        />
      </Card>

      {/* Compare table */}
      {matrix.length > 0 && (
        <Card style={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Compare plans</Text>
          {matrix.map((row, i) => (
            <View key={i} style={[styles.compareRow, { borderColor: theme.colors.border }]}>
              <Text style={{ color: theme.colors.text, fontSize: 13, flex: 1.4 }}>{row.label}</Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 12.5, flex: 1 }}>{formatCell(row.free)}</Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 12.5, flex: 1 }}>{formatCell(row.premium)}</Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 12.5, flex: 1 }}>{formatCell(row.elite)}</Text>
            </View>
          ))}
        </Card>
      )}

      <TouchableOpacity onPress={() => router.push('/policies/viewing-fee-policy')}>
        <Text style={{ color: theme.colors.primary, fontWeight: '600', textAlign: 'center' }}>
          Viewing Fee Policy
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function formatCell(value: unknown): string {
  if (value === true || value === 'yes') return 'Yes';
  if (value === false || value === 'no') return '—';
  if (value == null) return '—';
  return String(value);
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 80 },
  header: { gap: 8 },
  title: { fontSize: 24, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  toggleRow: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  planCard: { gap: 8 },
  planHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planName: { fontSize: 19, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  planTagline: { fontSize: 12.5 },
  planPrice: { fontSize: 26, fontWeight: '700' },
  featureRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  sectionTitle: { fontSize: 18, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  compareRow: { flexDirection: 'row', gap: 8, borderTopWidth: 1, paddingTop: 8 },
});