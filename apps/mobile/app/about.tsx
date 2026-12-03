/**
 * About — mirrors the website's /about page with live public stats.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Linking, Share } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Card, Button, Chip } from '@nyumba254/ui';
import { getPublicStats, getPlatformReviews } from '@nyumba254/core';

export default function AboutScreen() {
  const theme = useTheme();
  const router = useRouter();

  const [stats, setStats] = useState<any | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);

  const load = useCallback(async () => {
    try {
      const [s, r] = await Promise.all([getPublicStats(), getPlatformReviews(6)]);
      setStats(s);
      setReviews(r);
    } catch {
      setStats(null);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const share = async () => {
    try {
      await Share.share({ message: 'Nyumba254 — find homes across Kenya and see who is behind each listing. https://nyumba254.com' });
    } catch {
      // dismissed
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>About Nyumba254</Text>
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 14.5, lineHeight: 22 }}>
          Nyumba254 started with a simple question: why is finding a home in Kenya still so unclear? You rarely know
          who is behind a listing, whether it is real, or whether you are about to waste a Sunday on a house that was
          never available.
        </Text>
      </View>

      <Card style={styles.statsCard}>
        <Text style={[styles.statValue, { color: theme.colors.text }]}>
          {stats?.active_listings ?? '—'}
        </Text>
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>Active listings across Kenya</Text>
        <View style={styles.statsDivider} />
        <Text style={[styles.statValue, { color: theme.colors.text }]}>0%</Text>
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>Deal commission</Text>
        <View style={styles.statsDivider} />
        <Text style={[styles.statValue, { color: theme.colors.text }]}>{stats?.sellers ?? '—'}</Text>
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>Listers with a live listing</Text>
        {stats?.new_this_week ? (
          <Text style={{ color: theme.colors.primary, fontSize: 12, marginTop: 6 }}>
            {stats.new_this_week} new listing{stats.new_this_week === 1 ? '' : 's'} in the last 7 days
          </Text>
        ) : null}
      </Card>

      {/* Story */}
      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Our story</Text>
        {[
          ['The idea', 'A group of renters and owners in Kisumu and Nairobi decided the old way of house hunting — brokers, guesswork, and dead ends — could be replaced by one honest page.'],
          ['Building', 'We built the platform around three things: every listing reviewed before it goes live, chat before phone numbers, and viewing fees disclosed up front.'],
          ['Launch', 'Nyumba254 launched with listings across Kisumu, Nairobi and Mombasa.'],
          ['Today', 'Thousands of buyers use Nyumba254 every month to find homes, and listers across all 47 counties post their properties from their phones.'],
        ].map(([heading, text]) => (
          <View key={heading} style={{ gap: 4 }}>
            <Text style={[styles.storyHeading, { color: theme.colors.primary }]}>{heading}</Text>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 14, lineHeight: 22 }}>{text}</Text>
          </View>
        ))}
      </Card>

      {/* Trust */}
      <Card style={{ gap: 10 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Why you can trust Nyumba254</Text>
        {[
          'Every listing is reviewed by our team before it goes live',
          'Identity verification so you know who you are dealing with',
          'Chat first — phone numbers only when both sides are ready',
          'Reviews with a right of reply from the lister',
          'Request a viewing and see the property before paying anything',
          'Report anything suspicious in two taps',
          'Clear viewing fees — shown on every listing',
        ].map((item) => (
          <View key={item} style={styles.bulletRow}>
            <Text style={{ color: theme.colors.success, fontWeight: '700' }}>✓</Text>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 14, flex: 1, lineHeight: 21 }}>{item}</Text>
          </View>
        ))}
      </Card>

      {/* Coverage */}
      <Card style={{ gap: 8 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Coverage</Text>
        <Text style={{ color: theme.colors.textSecondary, fontSize: 14, lineHeight: 22 }}>
          We list property in all 47 counties. These are the counties with the most active listings:
        </Text>
        <View style={styles.chipWrap}>
          {Object.entries(stats?.counties ?? {})
            .sort(([, a], [, b]) => (b as number) - (a as number))
            .slice(0, 8)
            .map(([county, count]) => (
              <Chip
                key={county}
                label={`${county} (${count})`}
                size="sm"
                onPress={() => router.push({ pathname: '/(tabs)/listings', params: { county } })}
              />
            ))}
          {!stats ? <Chip label="Kisumu" size="sm" /> : null}
        </View>
      </Card>

      {/* Reviews */}
      {reviews.length > 0 && (
        <Card style={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>What buyers say</Text>
          {reviews.slice(0, 4).map((review, i) => (
            <View key={i} style={{ gap: 4 }}>
              <Text style={{ color: theme.colors.text, fontWeight: '700' }}>
                {'★'.repeat(Math.round(Number(review.rating) || 0))}{' '}
                {review.is_anonymous ? 'Anonymous' : review.reviewer_name ?? 'Buyer'}
              </Text>
              {review.comment ? (
                <Text style={{ color: theme.colors.textSecondary, fontSize: 13.5, lineHeight: 21 }}>{review.comment}</Text>
              ) : null}
            </View>
          ))}
        </Card>
      )}

      {/* Contact */}
      <Card style={{ gap: 10 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Who’s behind Nyumba254</Text>
        <Button
          title="WhatsApp us"
          variant="outline"
          onPress={() => Linking.openURL('https://wa.me/254739348560')}
        />
        <Button title="hello@nyumba254.co.ke" variant="outline" onPress={() => Linking.openURL('mailto:hello@nyumba254.co.ke')} />
        <Button title="Share Nyumba254" variant="ghost" onPress={share} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 80 },
  header: { gap: 8 },
  title: { fontSize: 26, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  sectionTitle: { fontSize: 18, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  statsCard: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '700', width: '100%' },
  statsDivider: { width: 1, height: 24, backgroundColor: '#E0DED8' },
  storyHeading: { fontSize: 13.5, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 },
  bulletRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});