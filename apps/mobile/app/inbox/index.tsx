/**
 * Inbox — conversations list. Mirrors the website's /inbox "Chats" tab:
 * conversations are discovered from the buyer tokens stored on the device
 * (guests included — no account required).
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Avatar, Badge, Chip, Empty, Button, SkeletonListing } from '@nyumba254/ui';
import {
  getOwnedPairs,
  getBuyerConversations,
  type BuyerConversation,
} from '@nyumba254/core';
import { savedStore, getBuyerProfile } from '../../lib/storage';
import { ChatIcon } from '../../components/icons';

export default function InboxScreen() {
  const theme = useTheme();
  const router = useRouter();

  const [rows, setRows] = useState<BuyerConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const load = useCallback(async () => {
    try {
      const pairs = await getOwnedPairs(savedStore.getAllKeys, savedStore.getItem);
      if (!pairs.length) {
        setRows([]);
        return;
      }
      const conversations = await getBuyerConversations(pairs);
      setRows(conversations);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = rows.filter((r) => {
    if (filter === 'unread' && !(r.unread_count && r.unread_count > 0)) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      (r.listing_title ?? '').toLowerCase().includes(q) ||
      (r.seller_name ?? '').toLowerCase().includes(q) ||
      (r.last_message ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Your chats</Text>
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>
          Your conversations with listers
        </Text>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search conversations"
          placeholderTextColor={theme.colors.mutedForeground}
          style={[styles.input, { backgroundColor: theme.colors.card, borderColor: theme.colors.border, color: theme.colors.text }]}
        />
      </View>

      <View style={styles.chipRow}>
        <Chip label="All" active={filter === 'all'} onPress={() => setFilter('all')} size="sm" />
        <Chip label="Unread" active={filter === 'unread'} onPress={() => setFilter('unread')} size="sm" />
      </View>

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={filtered}
        keyExtractor={(item) => `${item.listing_id}-${item.buyer_token}`}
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
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.row, { borderColor: theme.colors.border }]}
            onPress={() =>
              router.push({
                pathname: '/inbox/[id]',
                params: { id: item.listing_id, token: item.buyer_token },
              })
            }
            activeOpacity={0.75}
          >
            <Avatar name={item.seller_name ?? 'Lister'} size="md" fallbackColor={theme.colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: theme.colors.text }]} numberOfLines={1}>
                {item.seller_name ?? 'Lister'}
              </Text>
              <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }} numberOfLines={1}>
                {item.listing_title ?? 'Listing'}
              </Text>
              {item.last_message && (
                <Text style={{ color: theme.colors.textSecondary, fontSize: 13, marginTop: 2 }} numberOfLines={1}>
                  {item.last_message}
                </Text>
              )}
            </View>
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
              {item.unread_count ? (
                <Badge variant="default" size="sm" style={{ backgroundColor: theme.colors.primary }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>{item.unread_count}</Text>
                </Badge>
              ) : null}
              <ChatIcon color={theme.colors.mutedForeground} size={16} />
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          loading ? (
            <View>
              {[1, 2, 3].map((i) => (
                <SkeletonListing key={i} />
              ))}
            </View>
          ) : (
            <Empty
              title="No conversations yet"
              text="When you message a lister from a listing, the conversation appears here."
              action={<Button title="Browse listings" onPress={() => router.push('/(tabs)/listings')} />}
            />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 16, borderBottomWidth: 1, gap: 2 },
  headerTitle: { fontSize: 22, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  searchRow: { padding: 16, paddingBottom: 8 },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15 },
  chipRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 12 },
  list: { flex: 1 },
  listContent: { padding: 16, paddingTop: 0, gap: 12, paddingBottom: 40 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center', borderBottomWidth: 1, paddingVertical: 12 },
  rowTitle: { fontSize: 15, fontWeight: '700' },
});