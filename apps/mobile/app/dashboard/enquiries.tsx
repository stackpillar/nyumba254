/**
 * Dashboard Enquiries — buyer enquiries feed (mirrors the website).
 */

import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, ActivityIndicator, Linking, TouchableOpacity } from 'react-native';
import { useTheme } from '@nyumba254/ui';
import { Empty, Chip, Badge } from '@nyumba254/ui';
import { getSellerEnquiries, markEnquiryRead, formatRelativeTime } from '@nyumba254/core';
import { useSession } from '../../lib/session';
import { PhoneIcon, WhatsAppIcon } from '../../components/icons';

export default function DashboardEnquiriesScreen() {
  const theme = useTheme();
  const { session } = useSession();

  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);

  const load = useCallback(async () => {
    if (!session) return;
    try {
      setRows(await getSellerEnquiries({ unreadOnly }));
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

  const openWhatsApp = (phone: string, listingTitle: string) => {
    const digits = phone.replace(/[^\d]/g, '');
    const text = `Hello, regarding your enquiry about "${listingTitle}" on Nyumba254.`;
    Linking.openURL(`https://wa.me/${digits}?text=${encodeURIComponent(text)}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.chipRow}>
        <Chip label="All" active={!unreadOnly} size="sm" onPress={() => setUnreadOnly(false)} />
        <Chip label="Unread" active={unreadOnly} size="sm" onPress={() => setUnreadOnly(true)} />
      </View>

      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={styles.listContent}
        data={rows}
        keyExtractor={(e) => e.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={theme.colors.primary} />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
            onPress={() => void markEnquiryRead(item.id)}
            activeOpacity={0.8}
          >
            <View style={styles.cardHeader}>
              <Text style={[styles.name, { color: theme.colors.text }]}>{item.buyer_name ?? 'Buyer'}</Text>
              {!item.read_at ? (
                <Badge variant="default" size="sm" style={{ backgroundColor: theme.colors.primary }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '700' }}>NEW</Text>
                </Badge>
              ) : null}
            </View>
            <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>
              {(item as any).listings?.title ?? 'Listing'} · {item.created_at ? formatRelativeTime(item.created_at) : ''}
            </Text>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 13.5, lineHeight: 20, marginTop: 6 }}>
              {item.message}
            </Text>
            <View style={styles.actions}>
              {item.buyer_phone ? (
                <>
                  <TouchableOpacity style={styles.action} onPress={() => Linking.openURL(`tel:${item.buyer_phone}`)}>
                    <PhoneIcon color={theme.colors.primary} size={16} />
                    <Text style={{ color: theme.colors.primary, fontWeight: '600', fontSize: 13 }}>Call</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.action}
                    onPress={() => openWhatsApp(item.buyer_phone, (item as any).listings?.title ?? 'your listing')}
                  >
                    <WhatsAppIcon color={theme.colors.primary} size={16} />
                    <Text style={{ color: theme.colors.primary, fontWeight: '600', fontSize: 13 }}>WhatsApp</Text>
                  </TouchableOpacity>
                </>
              ) : null}
              {item.buyer_email ? (
                <TouchableOpacity style={styles.action} onPress={() => Linking.openURL(`mailto:${item.buyer_email}`)}>
                  <Text style={{ color: theme.colors.primary, fontWeight: '600', fontSize: 13 }}>Email</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={{ padding: 40 }} color={theme.colors.primary} />
          ) : (
            <Empty title="No enquiries" text="New buyer enquiries will appear here." />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  chipRow: { flexDirection: 'row', gap: 8, padding: 16, paddingBottom: 8 },
  listContent: { padding: 16, paddingTop: 0, gap: 12, paddingBottom: 60 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 4 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 15.5, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 16, marginTop: 8 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});