/**
 * Dashboard Notifications — your alerts (mirrors the website).
 */

import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useTheme } from '@nyumba254/ui';
import { Empty, Chip, Button } from '@nyumba254/ui';
import { getNotifications, markAllNotificationsRead, formatRelativeTime, NOTIFICATION_TYPES } from '@nyumba254/core';
import { useSession } from '../../lib/session';
import { useToast } from '../../components/Toast';
import { BellIcon } from '../../components/icons';

export default function DashboardNotificationsScreen() {
  const theme = useTheme();
  const { showToast } = useToast();
  const { session } = useSession();

  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);

  const load = useCallback(async () => {
    if (!session) return;
    try {
      setRows(await getNotifications({ unreadOnly, limit: 50 }));
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [session, unreadOnly]);

  useEffect(() => {
    load();
  }, [load]);

  const markAll = async () => {
    try {
      await markAllNotificationsRead();
      showToast('All notifications marked read', 'success');
      load();
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not update notifications'), 'error');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.toolbar}>
        <View style={styles.chipRow}>
          <Chip label="All" active={!unreadOnly} size="sm" onPress={() => setUnreadOnly(false)} />
          <Chip label="Unread" active={unreadOnly} size="sm" onPress={() => setUnreadOnly(true)} />
        </View>
        <Button title="Mark all read" variant="outline" size="sm" onPress={markAll} />
      </View>

      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={styles.listContent}
        data={rows}
        keyExtractor={(n) => String(n.id)}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={theme.colors.primary} />
        }
        renderItem={({ item }) => {
          const typeMeta = NOTIFICATION_TYPES[(item.type ?? 'system') as keyof typeof NOTIFICATION_TYPES] ?? NOTIFICATION_TYPES.system;
          return (
            <View
              style={[
                styles.card,
                {
                  borderColor: theme.colors.border,
                  backgroundColor: item.is_read ? theme.colors.card : theme.colors.primary + '10',
                },
              ]}
            >
              <View style={[styles.iconWrap, { backgroundColor: theme.colors.primary + '18' }]}>
                <BellIcon color={theme.colors.primary} size={18} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: theme.colors.text }]}>{item.title ?? typeMeta.label}</Text>
                {item.body ? (
                  <Text style={{ color: theme.colors.textSecondary, fontSize: 13.5, lineHeight: 20, marginTop: 2 }}>{item.body}</Text>
                ) : null}
                <Text style={{ color: theme.colors.mutedForeground, fontSize: 11, marginTop: 4 }}>
                  {item.created_at ? formatRelativeTime(item.created_at) : ''}
                </Text>
              </View>
              {!item.is_read ? <View style={[styles.dot, { backgroundColor: theme.colors.primary }]} /> : null}
            </View>
          );
        }}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={{ padding: 40 }} color={theme.colors.primary} />
          ) : (
            <Empty title="No notifications" text="Enquiries, messages and payment alerts appear here." />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, gap: 12 },
  chipRow: { flexDirection: 'row', gap: 8 },
  listContent: { padding: 16, paddingTop: 0, gap: 12, paddingBottom: 60 },
  card: { flexDirection: 'row', gap: 12, borderWidth: 1, borderRadius: 14, padding: 14, alignItems: 'flex-start' },
  iconWrap: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 14.5, fontWeight: '700' },
  dot: { width: 9, height: 9, borderRadius: 5, marginTop: 6 },
});