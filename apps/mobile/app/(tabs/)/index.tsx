/**
 * Home Screen
 */

import { getLatestListings, type EnrichedListing } from '@nyumba254/core';
import { CATEGORIES } from '@nyumba254/core';
import { useTheme , ListingCard, SkeletonListing, Button, Chip } from '@nyumba254/ui';
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, View, Text, StyleSheet } from 'react-native';


import type { MobileNavigation } from '../../../types/navigation';

export default function HomeScreen({ navigation }: { navigation: MobileNavigation }) {
  const { theme } = useTheme();
  const [rows, setRows] = useState<EnrichedListing[] | null>(null);
  const [offline, setOffline] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await getLatestListings(12);
      setRows(r);
      setOffline(false);
    } catch {
      setRows([]);
      setOffline(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (!rows) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <FlatList
          data={[1, 2, 3]}
          keyExtractor={(_, i) => String(i)}
          renderItem={() => <SkeletonListing />}
          contentContainerStyle={styles.listContent}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={rows}
        keyExtractor={(l) => l.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void load().finally(() => setRefreshing(false));
            }}
            tintColor={theme.colors.primary}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View style={[styles.logo, { backgroundColor: theme.colors.primary }]}>
                <Text style={styles.logoLetter}>N</Text>
              </View>
              <Text style={[styles.title, { color: theme.colors.text }]}>Nyumba254</Text>
            </View>
            <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>Find homes in Kenya and see who is behind each listing.</Text>
            <View style={styles.categories}>
              {Object.entries(CATEGORIES).map(([k, v]) => (
                <Chip
                  key={k}
                  label={v.label}
                  onPress={() => navigation.navigate('Listings', { category: k })}
                  style={{ backgroundColor: theme.colors.card, borderColor: theme.colors.border }}
                />
              ))}
            </View>
            {offline && (
              <View style={[styles.offlineBanner, { backgroundColor: theme.colors.amber + '20', borderColor: theme.colors.amber }]}>
                <Text style={{ color: theme.colors.amber, fontWeight: '600' }}>You are offline</Text>
                <Text style={{ color: theme.colors.amber, fontSize: 13 }}>Showing your last saved results.</Text>
                <Button title="Retry" variant="outline" size="sm" onPress={() => void load()} />
              </View>
            )}
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Recently added</Text>
          </View>
        }
        renderItem={({ item }) => (
          <ListingCard
            listing={item}
            onPress={() => navigation.navigate('Listing', { id: item.id })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ color: theme.colors.mutedForeground }}>No listings to show yet.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  container: { flex: 1 },
  empty: { alignItems: 'center', padding: 40 },
  header: { marginBottom: 12 },
  headerTop: { alignItems: 'center', flexDirection: 'row', gap: 10, marginBottom: 8 },
  list: { flex: 1 },
  listContent: { padding: 16 },
  logo: { alignItems: 'center', borderRadius: 8, height: 36, justifyContent: 'center', width: 36 },
  logoLetter: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  offlineBanner: { alignItems: 'center', borderRadius: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12, padding: 12 },
  sectionTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 20, fontWeight: '600', marginBottom: 8 },
  subtitle: { marginBottom: 12 },
  title: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 24, fontWeight: '600' },
});