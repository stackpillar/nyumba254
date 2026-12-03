/**
 * Account Screen — mirrors the website's account tab + dashboard entry.
 */

import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Button, Avatar, Card, Chip, Empty } from '@nyumba254/ui';
import { useSession } from '../../lib/session';
import {
  BellIcon,
  BuildingIcon,
  ChatIcon,
  CalendarIcon,
  ChevronRightIcon,
  DocIcon,
  HeartIcon,
  LogoutIcon,
  MailIcon,
  SettingsIcon,
  ShieldIcon,
  StarIcon,
  UserIcon,
  WalletIcon,
} from '../../components/icons';

export default function AccountScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { session, profile, signOut } = useSession();

  const confirmSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', onPress: () => void signOut(), style: 'destructive' },
    ]);
  };

  if (!session) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.guestHeader}>
            <Avatar name="Guest" size="xl" fallbackColor={theme.colors.primary} />
            <Text style={[styles.guestTitle, { color: theme.colors.text }]}>Welcome to Nyumba254</Text>
            <Text style={[styles.guestSubtitle, { color: theme.colors.mutedForeground }]}>
              Sign in to save properties, list your own, chat with listers and manage your account.
            </Text>
          </View>
          <View style={styles.buttonGroup}>
            <Button title="Sign In" size="lg" onPress={() => router.push('/(auth)/login')} />
            <Button
              title="Create Account"
              variant="outline"
              size="lg"
              onPress={() => router.push('/(auth)/signup')}
            />
          </View>
          <View style={styles.divider}>
            <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>Or continue as guest</Text>
          </View>
          <Button title="Browse Listings" variant="ghost" onPress={() => router.push('/(tabs)/listings')} />

          <View style={styles.menuSection}>
            <Text style={[styles.sectionLabel, { color: theme.colors.mutedForeground }]}>More</Text>
            <Card style={styles.menuCard}>
              <MenuItem icon={<DocIcon color={theme.colors.primary} size={20} />} label="How it works" onPress={() => router.push('/how-it-works')} />
              <MenuItem icon={<StarIcon color={theme.colors.primary} size={20} />} label="Plans & pricing" onPress={() => router.push('/plans')} />
              <MenuItem icon={<MailIcon color={theme.colors.primary} size={20} />} label="Contact us" onPress={() => router.push('/contact')} />
            </Card>
          </View>
        </ScrollView>
      </View>
    );
  }

  const displayName =
    profile?.full_name || String(session.user?.user_metadata?.['full_name'] ?? '') || 'User';

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Profile header */}
        <View style={styles.profileHeader}>
          <Avatar
            name={displayName}
            src={profile?.avatar_url ?? undefined}
            size="xl"
            fallbackColor={theme.colors.primary}
          />
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: theme.colors.text }]}>{displayName}</Text>
            <Text style={[styles.profileEmail, { color: theme.colors.mutedForeground }]}>
              {session.user?.email || session.user?.phone}
            </Text>
            {profile?.account_type ? (
              <Chip label={profile.account_type} size="sm" active style={{ alignSelf: 'flex-start', marginTop: 8 }} />
            ) : null}
          </View>
        </View>

        <View style={styles.buttonGroup}>
          <Button title="Edit profile" variant="outline" onPress={() => router.push('/profile')} />
          <Button title="Dashboard" onPress={() => router.push('/dashboard')} />
        </View>

        {/* Lister tools */}
        <View style={styles.menuSection}>
          <Text style={[styles.sectionLabel, { color: theme.colors.mutedForeground }]}>Your properties</Text>
          <Card style={styles.menuCard}>
            <MenuItem
              icon={<BuildingIcon color={theme.colors.primary} size={20} />}
              label="My listings"
              onPress={() => router.push('/dashboard/listings')}
            />
            <MenuItem
              icon={<ChatIcon color={theme.colors.primary} size={20} />}
              label="Messages"
              onPress={() => router.push('/dashboard/messages')}
            />
            <MenuItem
              icon={<MailIcon color={theme.colors.primary} size={20} />}
              label="Enquiries"
              onPress={() => router.push('/dashboard/enquiries')}
            />
            <MenuItem
              icon={<CalendarIcon color={theme.colors.primary} size={20} />}
              label="Viewings"
              onPress={() => router.push('/dashboard/viewings')}
            />
            <MenuItem
              icon={<WalletIcon color={theme.colors.primary} size={20} />}
              label="Payments"
              onPress={() => router.push('/dashboard/payments')}
            />
          </Card>
        </View>

        {/* Buyer tools */}
        <View style={styles.menuSection}>
          <Text style={[styles.sectionLabel, { color: theme.colors.mutedForeground }]}>Buying</Text>
          <Card style={styles.menuCard}>
            <MenuItem
              icon={<HeartIcon color={theme.colors.primary} size={20} />}
              label="Saved properties"
              onPress={() => router.push('/(tabs)/saved')}
            />
            <MenuItem
              icon={<ChatIcon color={theme.colors.primary} size={20} />}
              label="My chats"
              onPress={() => router.push('/inbox')}
            />
            <MenuItem
              icon={<ShieldIcon color={theme.colors.primary} size={20} />}
              label="Verification center"
              onPress={() => router.push('/kyc')}
            />
            <MenuItem
              icon={<StarIcon color={theme.colors.primary} size={20} />}
              label="Plans & pricing"
              onPress={() => router.push('/plans')}
            />
          </Card>
        </View>

        {/* Preferences */}
        <View style={styles.menuSection}>
          <Text style={[styles.sectionLabel, { color: theme.colors.mutedForeground }]}>Preferences</Text>
          <Card style={styles.menuCard}>
            <MenuItem
              icon={<BellIcon color={theme.colors.primary} size={20} />}
              label="Notifications"
              onPress={() => router.push('/dashboard/notifications')}
            />
            <MenuItem
              icon={<SettingsIcon color={theme.colors.primary} size={20} />}
              label="Settings"
              onPress={() => router.push('/dashboard/settings')}
            />
            <MenuItem
              icon={<UserIcon color={theme.colors.primary} size={20} />}
              label="Delete account"
              onPress={() => router.push('/policies/delete-account')}
            />
          </Card>
        </View>

        <View style={styles.signOutSection}>
          <Button
            title="Sign Out"
            variant="outline"
            onPress={confirmSignOut}
            disabled={false}
          />
        </View>

        <View style={styles.version}>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 12 }}>Nyumba254 v1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function MenuItem({
  icon,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}) {
  const { theme } = useTheme();
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.menuItemLeft}>
        {icon}
        <Text style={[styles.menuItemLabel, { color: theme.colors.text }]}>{label}</Text>
      </View>
      <ChevronRightIcon color={theme.colors.mutedForeground} size={18} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40, gap: 24 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  guestHeader: { alignItems: 'center', padding: 24, gap: 12 },
  guestTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 24, fontWeight: '600' },
  guestSubtitle: { textAlign: 'center', fontSize: 14, lineHeight: 21 },
  buttonGroup: { gap: 12 },
  divider: { alignItems: 'center', marginVertical: 4 },
  menuSection: { gap: 8 },
  sectionLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  menuCard: { padding: 0 },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuItemLabel: { fontSize: 16, fontWeight: '500' },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  profileInfo: { flex: 1 },
  profileName: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 20, fontWeight: '600' },
  profileEmail: { marginTop: 2, fontSize: 13 },
  signOutSection: { marginTop: 8 },
  version: { alignItems: 'center' },
});