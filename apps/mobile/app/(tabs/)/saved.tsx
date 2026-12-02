/**
 * Saved Screen
 */

import { useTheme , ListingCard, SkeletonListing, Empty } from '@nyumba254/ui';
import React, { useState, useEffect } from 'react';
import { FlatList, View, StyleSheet } from 'react-native';

import type { MobileNavigation } from '../../../types/navigation';
import type { EnrichedListing } from '@nyumba254/core';

export default function SavedScreen({ navigation }: { navigation: MobileNavigation }) {
  const { theme } = useTheme();
  const [rows, setRows] = useState<EnrichedListing[] | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setRows([]);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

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
        renderItem={({ item }) => (
          <ListingCard
            listing={item}
            onPress={() => navigation.navigate('Listing', { id: item.id })}
          />
        )}
        ListEmptyComponent={
          <Empty text="No saved properties yet. Tap the heart on a listing to save it." />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { flex: 1 },
  listContent: { padding: 16 },
});