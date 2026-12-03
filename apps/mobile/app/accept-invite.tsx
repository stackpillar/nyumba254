/**
 * Accept Invite — join a seller's team (mirrors the website's /accept-invite).
 */

import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Button, Card, Input } from '@nyumba254/ui';
import { getBrowserClient } from '@nyumba254/core';
import { useSession } from '../lib/session';
import { useToast } from '../components/Toast';

export default function AcceptInviteScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { session, refreshProfile } = useSession();
  const { showToast } = useToast();
  const routeParams = useLocalSearchParams();
  const token = (routeParams['token'] as string) ?? '';

  const [state, setState] = useState<'loading' | 'invalid' | 'ready' | 'wrong-account' | 'done'>('loading');
  const [invite, setInvite] = useState<any | null>(null);
  const [ownerName, setOwnerName] = useState('A Nyumba254 seller');
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setState('invalid');
      return;
    }
    (async () => {
      try {
        const client = getBrowserClient();
        const { data } = await (client as any).rpc('get_invite_by_token', { p_token: token });
        const row = Array.isArray(data) ? data[0] : data;
        if (!row) {
          setState('invalid');
          return;
        }
        setInvite(row);
        setEmail(row.member_email ?? '');
        if (row.owner_id) {
          const { data: profile } = await client.from('profiles').select('full_name').eq('id', row.owner_id).maybeSingle();
          setOwnerName((profile as any)?.full_name ?? 'A Nyumba254 seller');
        }
        if (row.status === 'active') {
          setState('invalid');
          return;
        }
        setState(session ? (session.user.email === (row.member_email ?? '').toLowerCase() ? 'ready' : 'wrong-account') : 'ready');
      } catch {
        setState('invalid');
      }
    })();
  }, [token, session]);

  const accept = async () => {
    if (!invite) return;
    setSubmitting(true);
    try {
      if (!session) {
        if (mode === 'signup') {
          if (!name.trim() || password.length < 8) {
            showToast('Add your name and use at least 8 characters', 'error');
            setSubmitting(false);
            return;
          }
          const client = getBrowserClient();
          const { error } = await (client as any).auth.signUp({
            email,
            password,
            options: { emailRedirectTo: 'nyumba254://accept-invite?token=' + token },
          });
          if (error) throw error;
          showToast('Account created — check your email to confirm', 'success');
          setSubmitting(false);
          return;
        }
        const client = getBrowserClient();
        const { error } = await (client as any).auth.signInWithPassword({ email, password });
        if (error) throw error;
      }

      const client = getBrowserClient();
      const { error } = await (client as any).rpc('accept_team_invite', {
        p_invite_id: Number(invite.id),
        p_member_email: invite.member_email,
      });
      if (error) throw error;
      await refreshProfile();
      setState('done');
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not accept the invite'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      {state === 'loading' && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      )}

      {state === 'invalid' && (
        <Card style={{ gap: 12 }}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Invalid invite link</Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 14, lineHeight: 21 }}>
            This link is missing a token or the invite is no longer open. Invites come from Settings → Team seats on
            the website.
          </Text>
          <Button title="Go to sign in" onPress={() => router.push('/(auth)/login')} />
        </Card>
      )}

      {state === 'wrong-account' && (
        <Card style={{ gap: 12 }}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Wrong account</Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 14, lineHeight: 21 }}>
            You are signed in as {session?.user.email}, but this invite is for {invite?.member_email}. Sign out and
            try again with the invited address.
          </Text>
          <Button title="Sign out and try again" variant="outline" onPress={() => void signOutAndRetry()} />
        </Card>
      )}

      {state === 'ready' && (
        <Card style={{ gap: 12 }}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Join {ownerName}’s team</Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 14, lineHeight: 21 }}>
            You will be able to help manage {ownerName}’s listings, chats and viewings.
          </Text>

          {!session && (
            <>
              <View style={styles.chipRow}>
                <Button title="I have an account" variant={mode === 'signin' ? 'primary' : 'outline'} size="sm" onPress={() => setMode('signin')} />
                <Button title="Create account" variant={mode === 'signup' ? 'primary' : 'outline'} size="sm" onPress={() => setMode('signup')} />
              </View>
              {mode === 'signup' && <Input label="Full name" value={name} onChangeText={setName} />}
              <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" editable={false} />
              <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry />
            </>
          )}

          <Button
            title={session ? 'Accept invite' : mode === 'signup' ? 'Create account and join' : 'Sign in and join'}
            loading={submitting}
            onPress={accept}
          />
        </Card>
      )}

      {state === 'done' && (
        <Card style={{ gap: 12 }}>
          <Text style={[styles.title, { color: theme.colors.text }]}>You’re in!</Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 14, lineHeight: 21 }}>
            You are now on {ownerName}’s team. Head to the dashboard to start managing their listings.
          </Text>
          <Button title="Go to dashboard" onPress={() => router.push('/dashboard')} />
        </Card>
      )}
    </ScrollView>
  );

  async function signOutAndRetry() {
    const client = getBrowserClient();
    await client.auth.signOut();
    router.replace('/(auth)/login');
  }
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingTop: 48 },
  center: { alignItems: 'center', padding: 40 },
  title: { fontSize: 22, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  chipRow: { flexDirection: 'row', gap: 10 },
});