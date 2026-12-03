/**
 * KYC Verification Center — mirrors the website's /kyc page.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Button, Card, Badge, Empty } from '@nyumba254/ui';
import { getBrowserClient } from '@nyumba254/core';
import { useSession } from '../lib/session';
import { useToast } from '../components/Toast';
import { uploadImage } from '../lib/upload';
import { ShieldIcon } from '../components/icons';

type DocKind = 'id-front' | 'id-back';

export default function KycScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { showToast } = useToast();
  const { session, profile, refreshProfile } = useSession();

  const [front, setFront] = useState<{ name: string; uri: string } | null>(null);
  const [back, setBack] = useState<{ name: string; uri: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!session) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Empty
          title="Sign in to verify"
          text="Identity verification is available to signed-in listers."
          action={<Button title="Sign In" onPress={() => router.push('/(auth)/login')} />}
        />
      </View>
    );
  }

  const status = profile?.verification_status ?? 'unverified';

  const statusMeta =
    ({
      verified: { label: 'Verified ✓', tone: 'success' as const },
      pending: { label: 'Under review', tone: 'warning' as const },
      rejected: { label: 'Needs changes', tone: 'danger' as const },
      unverified: { label: 'Not started', tone: 'outline' as const },
    } satisfies Record<string, { label: string; tone: 'success' | 'warning' | 'danger' | 'outline' }>)[
      status
    ] ?? { label: String(status), tone: 'outline' as const };

  const pickDoc = async (kind: DocKind) => {
    const result: any = await DocumentPicker.getDocumentAsync({
      type: ['image/*', 'application/pdf'],
      copyToCacheDirectory: true,
    });

    // SDK 52 returns { type, uri, name }; newer SDKs return { canceled, assets }.
    let picked: { name: string; uri: string } | null = null;
    if (result?.canceled) picked = null;
    else if (result?.assets?.[0]) picked = { name: result.assets[0].name, uri: result.assets[0].uri };
    else if (result?.type === 'success' && result?.uri) picked = { name: result.name ?? 'document', uri: result.uri };

    if (!picked) return;
    if (kind === 'id-front') setFront(picked);
    else setBack(picked);
  };

  const submit = async () => {
    if (!front || !back) {
      showToast('Upload both the front and back of your ID', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const client = getBrowserClient();
      const userId = session.user.id;
      const frontResult = await uploadImage(
        'verification-docs',
        `${userId}/id-front-${Date.now()}.jpg`,
        front.uri,
        'image/jpeg'
      );
      const backResult = await uploadImage(
        'verification-docs',
        `${userId}/id-back-${Date.now()}.jpg`,
        back.uri,
        'image/jpeg'
      );

      await (client as any)
        .from('profiles')
        .update({
          verification_status: 'pending',
          verification_id_url: frontResult.path,
          verification_id_url_2: backResult.path,
          verification_submitted_at: new Date().toISOString(),
          verification_rejection_reason: null,
        })
        .eq('id', userId);

      await (client as any).from('verification_activity_log').insert({ seller_id: userId, action: 'submitted' });

      await refreshProfile();
      showToast('Submitted for review ✓', 'success');
    } catch (e: any) {
      showToast(String(e?.message ?? 'Upload failed'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const completed = status === 'verified';
  const review = status === 'pending';

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <ShieldIcon color={theme.colors.primary} size={26} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: theme.colors.text }]}>KYC Verification Center</Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 13.5 }}>
            Verify your identity so buyers know who they are dealing with.
          </Text>
        </View>
      </View>

      <View style={styles.statusRow}>
        <Badge variant={statusMeta.tone} size="md">
          {statusMeta.label}
        </Badge>
        {profile?.['verification_rejection_reason'] ? (
          <Text style={{ color: theme.colors.destructive, fontSize: 13, flex: 1 }}>
            {String(profile['verification_rejection_reason'])}
          </Text>
        ) : null}
      </View>

      {completed && (
        <Card style={{ gap: 8 }}>
          <Text style={{ color: theme.colors.text, fontWeight: '700' }}>✓ Identity document verified</Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 13.5, lineHeight: 20 }}>
            Your identity is confirmed. Your role (owner, agent, caretaker, company) is a separate self-declared
            claim — Nyumba254 does not verify it.
          </Text>
          <Button title="Back to dashboard" variant="outline" onPress={() => router.push('/dashboard')} />
        </Card>
      )}

      {review && (
        <Card style={{ gap: 8 }}>
          <Text style={{ color: theme.colors.text, fontWeight: '700' }}>✓ National ID (front & back) received</Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 13.5, lineHeight: 20 }}>
            Review usually takes up to 24 hours. We'll notify you when it's done.
          </Text>
          <Button title="Back to dashboard" variant="outline" onPress={() => router.push('/dashboard')} />
        </Card>
      )}

      {(status === 'unverified' || status === 'rejected') && (
        <>
          <DocCard
            title="National ID — front"
            hint="Photo or PDF of the front side"
            file={front}
            onPick={() => pickDoc('id-front')}
          />
          <DocCard
            title="National ID — back"
            hint="Photo or PDF of the back side"
            file={back}
            onPick={() => pickDoc('id-back')}
          />

          <Button
            title={submitting ? 'Submitting...' : 'Submit for review'}
            size="lg"
            loading={submitting}
            disabled={!front || !back}
            onPress={() =>
              Alert.alert('Submit for review', 'We will review your documents within 24 hours.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Submit', onPress: submit },
              ])
            }
          />

          <Text style={{ color: theme.colors.mutedForeground, fontSize: 12, lineHeight: 18 }}>
            Your documents are stored securely and only used to verify your identity. Nyumba254 does not collect
            your national ID number.
          </Text>
        </>
      )}
    </ScrollView>
  );
}

function DocCard({
  title,
  hint,
  file,
  onPick,
}: {
  title: string;
  hint: string;
  file: { name: string } | null;
  onPick: () => void;
}) {
  const theme = useTheme();
  return (
    <TouchableOpacity
      style={[
        styles.docCard,
        {
          borderColor: file ? theme.colors.primary : theme.colors.border,
          backgroundColor: theme.colors.card,
        },
      ]}
      onPress={onPick}
      activeOpacity={0.8}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.colors.text, fontWeight: '700' }}>{title}</Text>
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }} numberOfLines={1}>
          {file ? file.name : hint}
        </Text>
      </View>
      <Text style={{ color: theme.colors.primary, fontWeight: '700', fontSize: 13 }}>
        {file ? 'Change' : 'Upload'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 60 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  title: { fontSize: 22, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  statusRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  docCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderRadius: 14, padding: 16 },
});