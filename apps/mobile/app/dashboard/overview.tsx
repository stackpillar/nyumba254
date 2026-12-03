/**
 * Dashboard Overview — stat cards + quick actions (mirrors the website).
 */

import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Card, Button, Avatar, Empty, Badge } from '@nyumba254/ui';
import { getListingsBySeller, getUnreadEnquiryCount } from '@nyumba254/core';
import { useSession } from '../../lib/session';
import {
  BellIcon,
  BuildingIcon,
  CalendarIcon,
  ChatIcon,
  MailIcon,
  PlusIcon,
  SettingsIcon,
  WalletIcon,
  ShieldIcon,
  StarIcon,
} from '../../components/icons';

export default function DashboardOverviewScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { session, profile } = useSession();

  const [listings, setListings] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!session?.user?.id) return;
    try {
      const [rows, unread] = await Promise.all([
        getListingsBySeller(session.user.id),
        getUnreadEnquiryCount(),
      ]);
      setListings(rows);
      setEnquiries(unread);
    } catch {
      setListings([]);
    } finally {
      setRefreshing(false);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  if (!session) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Empty
          title="Sign in to open your dashboard"
          text="Manage your listings, chats, enquiries and payments in one place."
          action={<Button title="Sign In" onPress={() => router.push('/(auth)/login')} />}
        />
      </View>
    );
  }

  const activeListings = listings.filter((l) => l.status === 'active').length;
  const firstName = (profile?.full_name ?? 'there').split(' ')[0];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={theme.colors.primary} />
      }
    >
      <View style={styles.welcomeRow}>
        <Avatar name={profile?.full_name ?? 'User'} src={profile?.avatar_url ?? undefined} size="lg" fallbackColor={theme.colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>Hello,</Text>
          <Text style={[styles.welcomeName, { color: theme.colors.text }]}>{firstName}</Text>
        </View>
        <Button
          title="Post"
          onPress={() => router.push('/(tabs)/post-listing')}
          leftIcon={<PlusIcon color="#FFFFFF" size={16} />}
        />
      </View>

      {profile?.verification_status !== 'verified' && (
        <TouchableOpacity
          style={[styles.promo, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
          onPress={() => router.push('/kyc')}
        >
          <ShieldIcon color={theme.colors.primary} size={22} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.colors.text, fontWeight: '700' }}>Verify your identity</Text>
            <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>
              Verified listers get more enquiries. Takes about 10 minutes.
            </Text>
          </View>
        </TouchableOpacity>
      )}

      <View style={styles.statsGrid}>
        <StatCard label="Active listings" value={String(activeListings)} onPress={() => router.push('/dashboard/listings')} />
        <StatCard label="Unread enquiries" value={String(enquiries)} onPress={() => router.push('/dashboard/enquiries')} />
        <StatCard label="All listings" value={String(listings.length)} onPress={() => router.push('/dashboard/listings')} />
      </View>

      <View style={styles.actionGrid}>
        <ActionCard
          title="My listings"
          subtitle="Manage your properties"
          icon={<BuildingIcon color={theme.colors.primary} size={22} />}
          onPress={() => router.push('/dashboard/listings')}
        />
        <ActionCard
          title="Messages"
          subtitle="Chat with buyers"
          icon={<ChatIcon color={theme.colors.primary} size={22} />}
          onPress={() => router.push('/inbox')}
        />
        <ActionCard
          title="Enquiries"
          subtitle="New buyer enquiries"
          icon={<MailIcon color={theme.colors.primary} size={22} />}
          badge={enquiries}
          onPress={() => router.push('/dashboard/enquiries')}
        />
        <ActionCard
          title="Viewings"
          subtitle="Viewing requests"
          icon={<CalendarIcon color={theme.colors.primary} size={22} />}
          onPress={() => router.push('/dashboard/viewings')}
        />
        <ActionCard
          title="Payments"
          subtitle="Listing fees & M-Pesa"
          icon={<WalletIcon color={theme.colors.primary} size={22} />}
          onPress={() => router.push('/dashboard/payments')}
        />
        <ActionCard
          title="Notifications"
          subtitle="Your alerts"
          icon={<BellIcon color={theme.colors.primary} size={22} />}
          onPress={() => router.push('/dashboard/notifications')}
        />
        <ActionCard
          title="Plans"
          subtitle="Premium & Elite"
          icon={<StarIcon color={theme.colors.primary} size={22} />}
          onPress={() => router.push('/plans')}
        />
        <ActionCard
          title="Settings"
          subtitle="Profile & preferences"
          icon={<SettingsIcon color={theme.colors.primary} size={22} />}
          onPress={() => router.push('/dashboard/settings')}
        />
      </View>

      {profile?.page_handle ? (
        <TouchableOpacity
          style={[styles.promo, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
          onPress={() => router.push({ pathname: '/storefront/@[handle]', params: { handle: profile.page_handle } })}
        >
          <StarIcon color={theme.colors.primary} size={22} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.colors.text, fontWeight: '700' }}>Your Lister Page</Text>
            <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>
              nyumba254.com/@{profile.page_handle}
            </Text>
          </View>
        </TouchableOpacity>
      ) : null}
    </ScrollView>
  );
}

function StatCard({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <TouchableOpacity style={[styles.statCard, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]} onPress={onPress}>
      <Text style={[styles.statValue, { color: theme.colors.text }]}>{value}</Text>
      <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>{label}</Text>
    </TouchableOpacity>
  );
}

function ActionCard({
  title,
  subtitle,
  icon,
  badge,
  onPress,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  badge?: number;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <TouchableOpacity
      style={[styles.actionCard, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.actionIcon, { backgroundColor: theme.colors.primary + '15' }]}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.colors.text, fontWeight: '700', fontSize: 14 }}>{title}</Text>
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 12 }}>{subtitle}</Text>
      </View>
      {badge && badge > 0 ? (
        <Badge variant="default" size="sm" style={{ backgroundColor: theme.colors.destructive }}>
          <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>{badge > 99 ? '99+' : badge}</Text>
        </Badge>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 20, paddingBottom: 60 },
  welcomeRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  welcomeName: { fontSize: 22, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  promo: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 14, padding: 14 },
  statsGrid: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 14, gap: 2, alignItems: 'center' },
  statValue: { fontSize: 26, fontWeight: '700' },
  actionGrid: { gap: 12 },
  actionCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 14, padding: 14 },
  actionIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});