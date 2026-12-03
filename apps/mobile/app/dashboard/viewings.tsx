/**
 * Dashboard Viewings — viewing requests for your listings (seller).
 */

import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useTheme } from '@nyumba254/ui';
import { Empty, Chip, Badge, Button } from '@nyumba254/ui';
import { getSellerViewingRequests, updateViewingStatus, formatRelativeTime } from '@nyumba254/core';
import { useSession } from '../../lib/session';
import { useToast } from '../../components/Toast';

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Viewed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  pending: { bg: '#FAEEDA', text: '#72470D', label: 'Pending' },
  confirmed: { bg: '#E1F5EE', text: '#085041', label: 'Confirmed' },
  completed: { bg: '#EDE9FE', text: '#4C1D95', label: 'Viewed' },
  cancelled: { bg: '#FEF2F2', text: '#991B1B', label: 'Cancelled' },
  no_show: { bg: '#F5F4F0', text: '#6B6A63', label: 'No show' },
};

export default function DashboardViewingsScreen() {
  const theme = useTheme();
  const { showToast } = useToast();
  const { session } = useSession();

  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('');

  const load = useCallback(async () => {
    if (!session) return;
    try {
      setRows(await getSellerViewingRequests());
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [session]);

  useEffect(() => {
    load();
  }, [load]);

  const update = async (id: string, status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show', label: string) => {
    try {
      await updateViewingStatus(id, status);
      showToast(`Viewing ${label}`, 'success');
      load();
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not update the viewing'), 'error');
    }
  };

  const filtered = rows.filter((r) => (filter ? r.status === filter : true));

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={FILTERS}
        keyExtractor={(f) => f.value}
        contentContainerStyle={styles.chipContent}
        renderItem={({ item }) => (
          <Chip label={item.label} size="sm" active={filter === item.value} onPress={() => setFilter(item.value)} />
        )}
      />

      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={styles.listContent}
        data={filtered}
        keyExtractor={(r) => r.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={theme.colors.primary} />
        }
        renderItem={({ item }) => {
          const style = STATUS_STYLES[item.status ?? ''] ?? STATUS_STYLES['pending']!;
          const listing = (item as any).listings;
          return (
            <View style={[styles.card, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
              <View style={styles.cardHeader}>
                <Text style={[styles.name, { color: theme.colors.text }]}>{item.buyer_name ?? 'Buyer'}</Text>
                <Badge variant="outline" size="sm" style={{ backgroundColor: style.bg, borderColor: style.bg }}>
                  <Text style={{ color: style.text, fontSize: 10.5, fontWeight: '700' }}>{style.label}</Text>
                </Badge>
              </View>
              <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>
                {listing?.title ?? 'Listing'} · {listing?.area ?? ''}
              </Text>
              <Text style={{ color: theme.colors.text, fontSize: 14, marginTop: 6 }}>
                {item.requested_date ? new Date(item.requested_date).toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'short' }) : 'Date TBC'}
                {item.requested_time ? ` · ${item.requested_time}` : ''}
              </Text>
              {item.buyer_phone ? (
                <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5, marginTop: 2 }}>{item.buyer_phone}</Text>
              ) : null}
              <Text style={{ color: theme.colors.mutedForeground, fontSize: 11, marginTop: 4 }}>
                Requested {item.created_at ? formatRelativeTime(item.created_at) : ''}
              </Text>
              {item.notes ? (
                <Text style={{ color: theme.colors.textSecondary, fontSize: 13, marginTop: 6 }}>{item.notes}</Text>
              ) : null}

              <View style={styles.actions}>
                {item.status === 'pending' ? (
                  <>
                    <Button title="Confirm" size="sm" onPress={() => update(item.id, 'confirmed', 'confirmed')} style={{ flex: 1 }} />
                    <Button title="Cancel" variant="outline" size="sm" onPress={() => update(item.id, 'cancelled', 'cancelled')} style={{ flex: 1 }} />
                  </>
                ) : null}
                {item.status === 'confirmed' ? (
                  <>
                    <Button title="Mark viewed" size="sm" onPress={() => update(item.id, 'completed', 'marked viewed')} style={{ flex: 1 }} />
                    <Button title="Cancel" variant="outline" size="sm" onPress={() => update(item.id, 'cancelled', 'cancelled')} style={{ flex: 1 }} />
                  </>
                ) : null}
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={{ padding: 40 }} color={theme.colors.primary} />
          ) : (
            <Empty title="No viewing requests" text="Buyers can request viewings from your listings." />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  chipContent: { padding: 16, paddingBottom: 8, gap: 8 },
  listContent: { padding: 16, paddingTop: 0, gap: 12, paddingBottom: 60 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 15.5, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 10 },
});