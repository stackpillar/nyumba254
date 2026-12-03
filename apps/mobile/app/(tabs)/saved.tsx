/**
 * Saved Screen — mirrors the website's /saved shortlist.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, View, Text, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { ListingCard, SkeletonListing, Empty, Button, Chip } from '@nyumba254/ui';
import { getListingsByIds } from '@nyumba254/core';
import { useSession } from '../../lib/session';

const SORTS = [
  { value: 'new', label: 'Recently saved' },
  { value: 'low', label: 'Price: Low to High' },
  { value: 'high', label: 'Price: High to Low' },
];

export default function SavedScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { savedIds, refreshSaved, toggleSaved } = useSession();

  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sort, setSort] = useState('new');

  const load = useCallback(async () => {
    const ids = savedIds;
    setLoading(true);
    try {
      const listings = ids.length ? await getListingsByIds(ids) : [];
      setRows(listings);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [savedIds]);

  useEffect(() => {
    load();
  }, [load]);

  const sorted = [...rows].sort((a, b) => {
    if (sort === 'low') return (a.price ?? 0) - (b.price ?? 0);
    if (sort === 'high') return (b.price ?? 0) - (a.price ?? 0);
    return 0;
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {loading && savedIds.length > 0 ? (
        <FlatList
          data={[1, 2, 3]}
          keyExtractor={(_, i) => String(i)}
          renderItem={() => <SkeletonListing />}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <FlatList
          style={styles.list}
          contentContainerStyle={styles.listContent}
          data={sorted}
          keyExtractor={(l) => l.id}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                refreshSaved();
                load();
              }}
              tintColor={theme.colors.primary}
            />
          }
          ListHeaderComponent={
            rows.length > 0 ? (
              <View style={styles.header}>
                <Text style={[styles.title, { color: theme.colors.text }]}>Your shortlist</Text>
                <View style={styles.chipRow}>
                  {SORTS.map((s) => (
                    <Chip
                      key={s.value}
                      label={s.label}
                      size="sm"
                      active={sort === s.value}
                      onPress={() => setSort(s.value)}
                    />
                  ))}
                </View>
              </View>
            ) : null
          }
          renderItem={({ item }) => (
            <View>
              <ListingCard
                listing={item}
                onPress={() => router.push({ pathname: '/listing/[id]', params: { id: item.id } })}
                onSave={() => toggleSaved(item.id)}
                isSaved
                showActions={false}
              />
              <TouchableOpacity style={styles.unsave} onPress={() => toggleSaved(item.id)}>
                <Text style={{ color: theme.colors.destructive, fontWeight: '600', fontSize: 13 }}>
                  Remove from shortlist
                </Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <Empty
              title="No saved properties yet"
              text="Tap the heart on a listing to save it here. Your shortlist is kept on this device until you sign in."
              action={
                <Button title="Browse listings" onPress={() => router.push('/(tabs)/listings')} />
              }
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { flex: 1 },
  listContent: { padding: 16, paddingBottom: 120, gap: 16 },
  header: { gap: 12, marginBottom: 4 },
  title: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 22, fontWeight: '600' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  unsave: { alignItems: 'center', paddingVertical: 8 },
});