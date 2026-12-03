/**
 * Profile — edit personal info, contact, password, notifications
 * (mirrors the website's /profile page).
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Button, Card, Input } from '@nyumba254/ui';
import { getBrowserClient, signInWithPassword, parsePhoneNumber, isValidPhone } from '@nyumba254/core';
import { useSession } from '../lib/session';
import { useToast } from '../components/Toast';
import { LogoutIcon } from '../components/icons';

export default function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { showToast } = useToast();
  const { session, profile, refreshProfile, signOut } = useSession();

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [location, setLocation] = useState(profile?.profile_location ?? '');
  const [publicPhone, setPublicPhone] = useState(!!profile?.['public_phone_visible']);
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [email, setEmail] = useState(profile?.email ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingContact, setSavingContact] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  if (!session) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Button title="Sign In" onPress={() => router.push('/(auth)/login')} />
      </View>
    );
  }

  const saveProfile = async () => {
    setSavingProfile(true);
    try {
      const client = getBrowserClient();
      await (client as any)
        .from('profiles')
        .update({
          full_name: fullName.trim(),
          bio: bio.trim(),
          profile_location: location.trim(),
          public_phone_visible: publicPhone,
        })
        .eq('id', session.user.id);
      await refreshProfile();
      showToast('Profile saved', 'success');
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not save your profile'), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const saveContact = async () => {
    setSavingContact(true);
    try {
      const client = getBrowserClient();
      const updates: Record<string, unknown> = { phone: phone.trim() ? parsePhoneNumber(phone) : null };
      if (email.trim() && email.trim() !== session.user.email) {
        updates['email'] = email.trim();
        const { error } = await (client as any).auth.updateUser({ email: email.trim() });
        if (error) throw error;
      }
      await (client as any).from('profiles').upsert({ id: session.user.id, ...updates });
      await refreshProfile();
      showToast('Contact details saved', 'success');
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not save your contact details'), 'error');
    } finally {
      setSavingContact(false);
    }
  };

  const savePassword = async () => {
    if (newPassword.length < 8) {
      showToast('Use at least 8 characters', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      const { error: reauthError } = await signInWithPassword(session.user.email ?? '', currentPassword);
      if (reauthError) throw reauthError;
      const client = getBrowserClient();
      const { error } = await client.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password updated', 'success');
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not change the password'), 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.statRow}>
        <Card style={[styles.statCard, { alignItems: 'center' }]}>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 12 }}>Member since</Text>
          <Text style={{ color: theme.colors.text, fontWeight: '700' }}>
            {session.user.created_at ? new Date(session.user.created_at).toLocaleDateString('en-KE', { month: 'short', year: 'numeric' }) : '—'}
          </Text>
        </Card>
      </View>

      {/* Personal info */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Personal information</Text>
        <Card style={{ gap: 12 }}>
          <Input label="Full name" value={fullName} onChangeText={setFullName} />
          <Input
            label="Bio"
            value={bio}
            onChangeText={setBio}
            placeholder="A short bio shown on your Lister Page"
            multiline
            numberOfLines={4}
          />
          <Input label="Location" value={location} onChangeText={setLocation} placeholder="County / town / area" />
          <TouchableOpacity style={styles.switchRow} onPress={() => setPublicPhone((v) => !v)}>
            <View
              style={[
                styles.checkbox,
                { borderColor: publicPhone ? theme.colors.primary : theme.colors.border, backgroundColor: publicPhone ? theme.colors.primary : 'transparent' },
              ]}
            >
              {publicPhone && <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>✓</Text>}
            </View>
            <Text style={{ color: theme.colors.text, flex: 1, fontSize: 13.5 }}>Show my phone number publicly</Text>
          </TouchableOpacity>
          <Button title={savingProfile ? 'Saving...' : 'Save profile'} loading={savingProfile} onPress={saveProfile} />
        </Card>
      </View>

      {/* Contact */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Contact & phone</Text>
        <Card style={{ gap: 12 }}>
          <Input label="Phone" value={phone} onChangeText={setPhone} placeholder="07XX XXX XXX" keyboardType="phone-pad" />
          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            helperText="Changing your email sends a verification link."
          />
          <Button title={savingContact ? 'Saving...' : 'Save contact details'} variant="outline" loading={savingContact} onPress={saveContact} />
        </Card>
      </View>

      {/* Password */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Password</Text>
        <Card style={{ gap: 12 }}>
          <Input label="Current password" value={currentPassword} onChangeText={setCurrentPassword} secureTextEntry />
          <Input label="New password" value={newPassword} onChangeText={setNewPassword} secureTextEntry helperText="At least 8 characters." />
          <Input label="Confirm new password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
          <Button
            title={savingPassword ? 'Saving...' : 'Change password'}
            variant="outline"
            loading={savingPassword}
            onPress={savePassword}
            disabled={!currentPassword || !newPassword || !confirmPassword}
          />
        </Card>
      </View>

      {/* Account actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Account</Text>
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
          <Button title="How to delete your account" variant="ghost" onPress={() => router.push('/policies/delete-account')} />
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 20, paddingBottom: 80 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  statRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});