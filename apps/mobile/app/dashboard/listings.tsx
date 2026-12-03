/**
 * My Listings — manage your properties (mirrors the dashboard listings page).
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Button, Badge, Chip, Empty, Select } from '@nyumba254/ui';
import {
  getListingsBySeller,
  toggleListingStatus,
  updateListing,
  formatPrice,
  getProfile,
  enrichListing,
} from '@nyumba254/core';
import { useSession } from '../../lib/session';
import { useToast } from '../../components/Toast';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'pending', label: 'Pending review' },
  { value: 'paused', label: 'Paused' },
  { value: 'occupied', label: 'Occupied / sold' },
  { value: 'expired', label: 'Expired' },
];

const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'price_high', label: 'Price: High to Low' },
  { value: 'price_low', label: 'Price: Low to High' },
];

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  active: { bg: '#E1F5EE', text: '#085041', label: 'Active' },
  pending: { bg: '#FAEEDA', text: '#72470D', label: 'Pending' },
  paused: { bg: '#F5F4F0', text: '#6B6A63', label: 'Paused' },
  occupied: { bg: '#EDE9FE', text: '#4C1D95', label: 'Occupied / sold' },
  expired: { bg: '#FEF2F2', text: '#991B1B', label: 'Expired' },
  rejected: { bg: '#FEF2F2', text: '#991B1B', label: 'Rejected' },
  scheduled: { bg: '#EDE9FE', text: '#4C1D95', label: 'Scheduled' },
};

export default function DashboardListingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { showToast } = useToast();
  const { session } = useSession();

  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('newest');

  const load = useCallback(async () => {
    if (!session?.user?.id) return;
    try {
      const listings = await getListingsBySeller(session.user.id);
      setRows(listings.map(enrichListing));
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = rows
    .filter((l) => (status ? l.status === status : true))
    .sort((a, b) => {
      if (sort === 'oldest') return new Date(a.created_at ?? 0).getTime() - new Date(b.created_at ?? 0).getTime();
      if (sort === 'price_high') return (b.price ?? 0) - (a.price ?? 0);
      if (sort === 'price_low') return (a.price ?? 0) - (b.price ?? 0);
      return new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime();
    });

  const changeStatus = async (id: string, next: string, label: string) => {
    try {
      await toggleListingStatus(id, next);
      showToast(`Listing ${label}`, 'success');
      load();
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not update the listing'), 'error');
    }
  };

  const toggleFeatured = async (id: string, featured: boolean) => {
    try {
      await updateListing(id, { is_featured: !featured });
      showToast(featured ? 'Removed from featured' : 'Marked as featured', 'success');
      load();
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not update the listing'), 'error');
    }
  };

  if (!session) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Empty title="Sign in" text="Sign in to manage your listings." action={<Button title="Sign In" onPress={() => router.push('/(auth)/login')} />} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.filters}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={STATUS_FILTERS}
          keyExtractor={(s) => s.value}
          contentContainerStyle={{ gap: 8 }}
          renderItem={({ item }) => (
            <Chip label={item.label} size="sm" active={status === item.value} onPress={() => setStatus(item.value)} />
          )}
        />
        <Select options={SORTS} value={sort} onChange={setSort} size="sm" />
      </View>

      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={styles.listContent}
        data={filtered}
        keyExtractor={(l) => l.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={theme.colors.primary} />
        }
        renderItem={({ item }) => {
          const statusStyle = STATUS_STYLES[item.status ?? ''] ?? STATUS_STYLES['pending']!;
          const cover = (item.listing_photos ?? []).sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0))[0];
          return (
            <View style={[styles.card, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
              <TouchableOpacity
                style={styles.cardTop}
                onPress={() => router.push({ pathname: '/listing/[id]', params: { id: item.id } })}
              >
                {cover?.url ? <Image source={{ uri: cover.url }} style={styles.cardImage} resizeMode="cover" /> : null}
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.badgeRow}>
                    <Badge variant="outline" size="sm" style={{ backgroundColor: statusStyle.bg, borderColor: statusStyle.bg }}>
                      <Text style={{ color: statusStyle.text, fontSize: 10.5, fontWeight: '700' }}>{statusStyle.label}</Text>
                    </Badge>
                    {item.is_featured ? <Badge variant="warning" size="sm">★ Featured</Badge> : null}
                  </View>
                  <Text style={[styles.cardTitle, { color: theme.colors.text }]} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={{ color: theme.colors.mutedForeground, fontSize: 12 }}>
                    {item.area} · Ref #{String(item.listing_number).padStart(6, '0')}
                  </Text>
                  <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>
                    {formatPrice(item.price, item.price_frequency ?? '', item.category)}
                  </Text>
                  <Text style={{ color: theme.colors.mutedForeground, fontSize: 11.5 }}>
                    {item.views ?? 0} views · posted {new Date(item.created_at ?? Date.now()).toLocaleDateString('en-KE')}
                  </Text>
                </View>
              </TouchableOpacity>

              <View style={styles.cardActions}>
                {item.status === 'active' ? (
                  <Button title="Pause" variant="outline" size="sm" onPress={() => changeStatus(item.id, 'paused', 'paused')} style={{ flex: 1 }} />
                ) : item.status === 'paused' || item.status === 'expired' ? (
                  <Button title="Renew" variant="outline" size="sm" onPress={() => changeStatus(item.id, 'active', 'renewed')} style={{ flex: 1 }} />
                ) : null}
                {item.status === 'active' && (
                  <Button
                    title={item.is_featured ? 'Unfeature' : 'Feature'}
                    variant="outline"
                    size="sm"
                    onPress={() => toggleFeatured(item.id, !!item.is_featured)}
                    style={{ flex: 1 }}
                  />
                )}
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={{ padding: 40 }} color={theme.colors.primary} />
          ) : (
            <Empty
              title="No listings yet"
              text="Post your first property to start receiving enquiries."
              action={<Button title="Post a listing" onPress={() => router.push('/(tabs)/post-listing')} />}
            />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filters: { padding: 16, gap: 10 },
  listContent: { padding: 16, paddingTop: 0, gap: 14, paddingBottom: 60 },
  card: { borderWidth: 1, borderRadius: 14, padding: 12, gap: 10 },
  cardTop: { flexDirection: 'row', gap: 12 },
  cardImage: { width: 88, height: 72, borderRadius: 10 },
  cardTitle: { fontSize: 15, fontWeight: '700' },
  badgeRow: { flexDirection: 'row', gap: 6 },
  cardActions: { flexDirection: 'row', gap: 10 },
});