/**
 * Home Screen — mirrors the website homepage
 * (hero search, categories, featured, latest, recently viewed, counties).
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Image as RNImage,
  RefreshControl,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { ListingCard, CategoryCard, Chip, SkeletonListing, Empty } from '@nyumba254/ui';
import { CATEGORIES, getLatestListings, getFeaturedListings, trackPageView } from '@nyumba254/core';
import { useSession } from '../../lib/session';
import { getRecentViewedIds } from '../../lib/storage';
import { getDeviceSessionId } from '../../lib/storage';
import { getListingsByIds } from '@nyumba254/core';

const CATEGORY_KEYS = ['apartment', 'house', 'boarding', 'airbnb', 'commercial'] as const;

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  apartment: 'Modern flats & apartments',
  house: 'Standalone homes & bungalows',
  boarding: 'Student & single-room hostels',
  airbnb: 'Nightly & holiday rentals',
  commercial: 'Shops, offices & warehouses',
};

export default function HomeScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { isSaved, toggleSaved } = useSession();

  const [featured, setFeatured] = useState<any[]>([]);
  const [latest, setLatest] = useState<any[]>([]);
  const [recent, setRecent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const sessionId = await getDeviceSessionId();
      void trackPageView('/', sessionId);
      const [feat, late, recentIds] = await Promise.all([
        getFeaturedListings(6),
        getLatestListings(10),
        getRecentViewedIds(),
      ]);
      setFeatured(feat);
      setLatest(late);
      setRecent(recentIds.length ? await getListingsByIds(recentIds.slice(0, 6)) : []);
    } catch {
      setFeatured([]);
      setLatest([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const renderListing = (item: any) => (
    <ListingCard
      listing={item}
      onPress={() => router.push({ pathname: '/listing/[id]', params: { id: item.id } })}
      onSave={() => toggleSaved(item.id)}
      isSaved={isSaved(item.id)}
      showActions={false}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {loading ? (
        <FlatList
          data={[1, 2, 3, 4]}
          keyExtractor={(_, i) => String(i)}
          renderItem={() => <SkeletonListing />}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <FlatList
          style={styles.list}
          contentContainerStyle={styles.listContent}
          data={latest}
          keyExtractor={(l) => l.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load();
              }}
              tintColor={theme.colors.primary}
            />
          }
          ListHeaderComponent={
            <View style={styles.header}>
              <View style={styles.headerTop}>
                <RNImage source={require('../../assets/icon.png')} style={styles.logo} resizeMode="contain" />
                <Text style={[styles.title, { color: theme.colors.text }]}>Nyumba254</Text>
              </View>
              <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
                Find homes in Kenya and see who is behind each listing.
              </Text>

              {/* Search entry — mirrors the hero search box */}
              <TouchableOpacity
                style={[styles.searchEntry, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
                activeOpacity={0.8}
                onPress={() => router.push('/(tabs)/listings')}
              >
                <Text style={{ color: theme.colors.mutedForeground, fontSize: 15, flex: 1 }}>
                  Try "2 bedroom Kilimani under 50k"
                </Text>
                <View style={[styles.searchButton, { backgroundColor: theme.colors.primary }]}>
                  <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>Search</Text>
                </View>
              </TouchableOpacity>

              {/* Categories */}
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Browse by category</Text>
              <View style={styles.categories}>
                {CATEGORY_KEYS.map((key) => (
                  <CategoryCard
                    key={key}
                    category={key}
                    title={CATEGORIES[key].label}
                    description={CATEGORY_DESCRIPTIONS[key] ?? ''}
                    onPress={() =>
                      router.push({ pathname: '/(tabs)/listings', params: { category: key } })
                    }
                    style={styles.categoryCard}
                  />
                ))}
              </View>
              <View style={styles.chipRow}>
                <Chip
                  label="Near me"
                  onPress={() => router.push({ pathname: '/(tabs)/listings', params: { county: 'Nairobi' } })}
                />
                {CATEGORY_KEYS.map((key) => (
                  <Chip
                    key={key}
                    label={CATEGORIES[key].label}
                    onPress={() =>
                      router.push({ pathname: '/(tabs)/listings', params: { category: key } })
                    }
                  />
                ))}
              </View>

              {/* Featured */}
              {featured.length > 0 && (
                <>
                  <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Featured</Text>
                    <TouchableOpacity onPress={() => router.push({ pathname: '/(tabs)/listings', params: { sort: 'featured' } })}>
                      <Text style={{ color: theme.colors.primary, fontWeight: '600' }}>See all</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={[styles.sectionNote, { color: theme.colors.mutedForeground }]}>
                    Hand-picked and verified. Updated daily.
                  </Text>
                  {featured.map(renderListing)}
                </>
              )}

              {/* Recently viewed */}
              {recent.length > 0 && (
                <>
                  <Text style={[styles.sectionTitle, { color: theme.colors.text, marginTop: 24 }]}>
                    Recently viewed
                  </Text>
                  {recent.map(renderListing)}
                </>
              )}

              <Text style={[styles.sectionTitle, { color: theme.colors.text, marginTop: 24 }]}>
                Recently added
              </Text>
            </View>
          }
          renderItem={renderListing}
          ListEmptyComponent={
            <Empty
              title="No listings yet"
              text="Be the first to list a property in your area."
              action={
                <TouchableOpacity
                  style={[styles.emptyButton, { backgroundColor: theme.colors.primary }]}
                  onPress={() => router.push('/(tabs)/post-listing')}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Post a listing</Text>
                </TouchableOpacity>
              }
            />
          }
          ListFooterComponent={
            <TouchableOpacity
              style={styles.footerButton}
              onPress={() => router.push('/(tabs)/listings')}
            >
              <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>View all listings</Text>
            </TouchableOpacity>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { flex: 1 },
  listContent: { padding: 16, paddingBottom: 120 },
  header: { marginBottom: 12 },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  logo: { width: 36, height: 36, borderRadius: 8 },
  title: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 24, fontWeight: '600' },
  subtitle: { marginBottom: 16, fontSize: 14, lineHeight: 20 },
  searchEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 24,
  },
  searchButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 20, fontWeight: '600', marginBottom: 12 },
  sectionNote: { fontSize: 13, marginBottom: 12, marginTop: -6 },
  categories: { gap: 12, marginBottom: 16 },
  categoryCard: { width: '100%' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  emptyButton: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
  footerButton: { alignItems: 'center', padding: 24 },
});