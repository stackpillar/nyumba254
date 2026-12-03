/**
 * Dashboard Settings — profile, lister page, viewing fee default,
 * notifications, sign out and danger zone.
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Button, Card, Chip, Input } from '@nyumba254/ui';
import { setListerPageHandle, setDefaultViewingFee } from '@nyumba254/core';
import { useSession } from '../../lib/session';
import { useToast } from '../../components/Toast';
import { LogoutIcon, ShieldIcon, StarIcon, BellIcon, UserIcon } from '../../components/icons';

export default function DashboardSettingsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { session, profile, signOut, refreshProfile } = useSession();
  const { showToast } = useToast();

  const [handle, setHandle] = useState(profile?.page_handle ?? '');
  const [fee, setFee] = useState(String(profile?.['default_viewing_fee'] ?? 0));
  const [savingHandle, setSavingHandle] = useState(false);
  const [savingFee, setSavingFee] = useState(false);

  if (!session) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Button title="Sign In" onPress={() => router.push('/(auth)/login')} />
      </View>
    );
  }

  const saveHandle = async () => {
    setSavingHandle(true);
    try {
      const { error } = await setListerPageHandle(session.user.id, handle.trim());
      if (error) throw error;
      await refreshProfile();
      showToast('Lister Page handle saved', 'success');
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not save the handle'), 'error');
    } finally {
      setSavingHandle(false);
    }
  };

  const saveFee = async () => {
    setSavingFee(true);
    try {
      const { error } = await setDefaultViewingFee(session.user.id, Number(fee) || 0, true);
      if (error) throw error;
      showToast('Default viewing fee saved', 'success');
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not save the viewing fee'), 'error');
    } finally {
      setSavingFee(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      {/* Profile */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Profile</Text>
        <Card style={{ gap: 10 }}>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>
            Your name, bio, phone and email are on your profile page.
          </Text>
          <Button title="Edit profile" variant="outline" onPress={() => router.push('/profile')} />
        </Card>
      </View>

      {/* Verification */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Verification</Text>
        <TouchableOpacity
          style={[styles.row, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
          onPress={() => router.push('/kyc')}
        >
          <ShieldIcon color={theme.colors.primary} size={20} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.colors.text, fontWeight: '600' }}>Identity verification</Text>
            <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>
              Status: {profile?.verification_status ?? 'unverified'}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Lister page */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Your Lister Page</Text>
        <Card style={{ gap: 12 }}>
          <Input
            label="Page handle"
            value={handle}
            onChangeText={setHandle}
            placeholder="your-name"
            autoCapitalize="none"
            helperText="3–30 characters: a–z, 0–9, dot, dash or underscore."
          />
          <Button title={savingHandle ? 'Saving...' : 'Save handle'} loading={savingHandle} onPress={saveHandle} disabled={handle.trim().length < 3} />
          {profile?.page_handle ? (
            <Button
              title="View my page"
              variant="outline"
              onPress={() => router.push({ pathname: '/storefront/@[handle]', params: { handle: profile.page_handle } })}
              leftIcon={<StarIcon color={theme.colors.primary} size={16} />}
            />
          ) : null}
        </Card>
      </View>

      {/* Viewing fee default */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Viewing fee default</Text>
        <Card style={{ gap: 12 }}>
          <Input
            label="Default fee (KES)"
            value={fee}
            onChangeText={(v: string) => setFee(v.replace(/[^0-9]/g, ''))}
            keyboardType="number-pad"
            helperText="Agents and companies can set viewing fees. Nyumba254 never collects them."
          />
          <Button title={savingFee ? 'Saving...' : 'Save default fee'} loading={savingFee} onPress={saveFee} />
        </Card>
      </View>

      {/* Notifications */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Notifications</Text>
        <TouchableOpacity
          style={[styles.row, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
          onPress={() => router.push('/dashboard/notifications')}
        >
          <BellIcon color={theme.colors.primary} size={20} />
          <Text style={{ color: theme.colors.text, fontWeight: '600', flex: 1 }}>Notification preferences</Text>
        </TouchableOpacity>
      </View>

      {/* Plans */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Plan</Text>
        <TouchableOpacity
          style={[styles.row, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
          onPress={() => router.push('/plans')}
        >
          <StarIcon color={theme.colors.primary} size={20} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.colors.text, fontWeight: '600' }}>Plans & pricing</Text>
            <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>
              Current plan: {String(profile?.['subscription_plan'] ?? 'Free')}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Danger zone */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.destructive }]}>Danger zone</Text>
        <Card style={{ gap: 10 }}>
          <Button
            title="Sign out"
            variant="outline"
            onPress={() => {
              Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign Out', onPress: () => void signOut(), style: 'destructive' },
              ]);
            }}
            leftIcon={<LogoutIcon color={theme.colors.text} size={16} />}
          />
          <Button
            title="How to delete your account"
            variant="ghost"
            onPress={() => router.push('/policies/delete-account')}
            leftIcon={<UserIcon color={theme.colors.destructive} size={16} />}
          />
        </Card>
      </View>

      <Text style={{ color: theme.colors.mutedForeground, fontSize: 12, textAlign: 'center' }}>
        Nyumba254 v1.0.0
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 20, paddingBottom: 60 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 14, padding: 14 },
});