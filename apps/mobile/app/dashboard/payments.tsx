/**
 * Dashboard Payments — listing fees & M-Pesa history.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native';
import { useTheme } from '@nyumba254/ui';
import { Empty, Badge } from '@nyumba254/ui';
import { getPaymentHistory, getPaymentSummary } from '@nyumba254/core';
import { useSession } from '../../lib/session';

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
  completed: { bg: '#E1F5EE', text: '#085041' },
  paid: { bg: '#E1F5EE', text: '#085041' },
  confirmed: { bg: '#E1F5EE', text: '#085041' },
  pending_verification: { bg: '#FAEEDA', text: '#72470D' },
  due: { bg: '#FEF2F2', text: '#991B1B' },
  refunded: { bg: '#F5F4F0', text: '#6B6A63' },
};

export default function DashboardPaymentsScreen() {
  const theme = useTheme();
  const { session } = useSession();

  const [rows, setRows] = useState<any[]>([]);
  const [summary, setSummary] = useState({ totalPaid: 0, totalPending: 0, totalRefunded: 0, count: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!session) return;
    try {
      const [history, sum] = await Promise.all([getPaymentHistory({ limit: 100 }), getPaymentSummary()]);
      setRows(history);
      setSummary(sum);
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

  const money = (n: number) => `KES ${Number(n || 0).toLocaleString('en-KE')}`;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
          <Text style={[styles.summaryValue, { color: theme.colors.text }]}>{money(summary.totalPaid)}</Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 12 }}>Total paid</Text>
        </View>
        <View style={[styles.summaryCard, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
          <Text style={[styles.summaryValue, { color: theme.colors.text }]}>{money(summary.totalPending)}</Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 12 }}>Pending</Text>
        </View>
      </View>

      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={styles.listContent}
        data={rows}
        keyExtractor={(p) => p.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={theme.colors.primary} />
        }
        renderItem={({ item }) => {
          const style = STATUS_STYLES[item.status ?? ''] ?? { bg: '#F5F4F0', text: '#6B6A63' };
          return (
            <View style={[styles.card, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
              <View style={styles.cardHeader}>
                <Text style={[styles.amount, { color: theme.colors.text }]}>{money(Number(item.amount))}</Text>
                <Badge variant="outline" size="sm" style={{ backgroundColor: style.bg, borderColor: style.bg }}>
                  <Text style={{ color: style.text, fontSize: 10.5, fontWeight: '700' }}>{item.status}</Text>
                </Badge>
              </View>
              <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>
                {item.created_at ? new Date(item.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                {item.reference ? ` · ${item.reference}` : ''}
              </Text>
              {item.type ? <Text style={{ color: theme.colors.mutedForeground, fontSize: 11.5, marginTop: 2 }}>{item.type}</Text> : null}
            </View>
          );
        }}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={{ padding: 40 }} color={theme.colors.primary} />
          ) : (
            <Empty
              title="No payments yet"
              text="When you pay for a listing on M-Pesa, receipts appear here."
            />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  summaryRow: { flexDirection: 'row', gap: 12, padding: 16 },
  summaryCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 14, alignItems: 'center', gap: 2 },
  summaryValue: { fontSize: 18, fontWeight: '700' },
  listContent: { padding: 16, paddingTop: 0, gap: 12, paddingBottom: 60 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amount: { fontSize: 16, fontWeight: '700' },
});