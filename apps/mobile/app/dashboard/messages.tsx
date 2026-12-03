/**
 * Dashboard Messages — seller view of buyer conversations
 * (enquiries + messages merged per thread, like the website's dashboard).
 */

import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Avatar, Empty, Chip } from '@nyumba254/ui';
import { getSellerMessageThreads, formatRelativeTime } from '@nyumba254/core';
import { useSession } from '../../lib/session';
import { ChatIcon } from '../../components/icons';

export default function DashboardMessagesScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { session } = useSession();

  const [threads, setThreads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const load = useCallback(async () => {
    if (!session) return;
    try {
      setThreads(await getSellerMessageThreads());
    } catch {
      setThreads([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [session]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = threads.filter((t) => {
    if (filter === 'unread') {
      return t.messages.some((m: any) => m.sender === 'buyer' && !m.read_at);
    }
    return true;
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.chipRow}>
        <Chip label="All" active={filter === 'all'} size="sm" onPress={() => setFilter('all')} />
        <Chip label="Unread" active={filter === 'unread'} size="sm" onPress={() => setFilter('unread')} />
      </View>

      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={styles.listContent}
        data={filtered}
        keyExtractor={(t) => t.key}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={theme.colors.primary} />
        }
        renderItem={({ item }) => {
          const unread = item.messages.filter((m: any) => m.sender === 'buyer' && !m.read_at).length;
          return (
            <TouchableOpacity
              style={[styles.row, { borderColor: theme.colors.border }]}
              onPress={() => router.push({ pathname: '/listing/[id]', params: { id: item.listing_id } })}
              activeOpacity={0.75}
            >
              <Avatar name={item.buyer_name ?? 'Buyer'} size="md" fallbackColor={theme.colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.name, { color: theme.colors.text }]}>{item.buyer_name ?? 'Buyer'}</Text>
                <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }} numberOfLines={1}>
                  {item.listing_title}
                </Text>
                {item.last_message ? (
                  <Text style={{ color: theme.colors.textSecondary, fontSize: 13, marginTop: 2 }} numberOfLines={1}>
                    {item.last_message}
                  </Text>
                ) : null}
                <Text style={{ color: theme.colors.mutedForeground, fontSize: 11, marginTop: 2 }}>
                  {item.last_message_at ? formatRelativeTime(item.last_message_at) : ''}
                  {item.buyer_phone ? ` · ${item.buyer_phone}` : ''}
                </Text>
              </View>
              {unread > 0 ? (
                <View style={[styles.badge, { backgroundColor: theme.colors.primary }]}>
                  <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>{unread}</Text>
                </View>
              ) : (
                <ChatIcon color={theme.colors.mutedForeground} size={18} />
              )}
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={{ padding: 40 }} color={theme.colors.primary} />
          ) : (
            <Empty title="No conversations" text="Buyer messages and enquiries appear here." />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  chipRow: { flexDirection: 'row', gap: 8, padding: 16, paddingBottom: 8 },
  listContent: { padding: 16, paddingTop: 0, paddingBottom: 60 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center', borderBottomWidth: 1, paddingVertical: 12 },
  name: { fontSize: 15, fontWeight: '700' },
  badge: { minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
});