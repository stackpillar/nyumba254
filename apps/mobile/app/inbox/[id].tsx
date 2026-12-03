/**
 * Chat thread — mirrors the website's inbox thread: realtime messages,
 * read receipts, typing indicator, book-a-viewing, call/WhatsApp reveal.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Avatar, Button, Chip, Input, Select } from '@nyumba254/ui';
import {
  getThreadMessages,
  sendBuyerMessage,
  markThreadRead,
  subscribeToThread,
  broadcastTyping,
  revealSellerContact,
  requestViewing,
  formatRelativeTime,
  type ChatMessage,
} from '@nyumba254/core';
import { savedStore, getBuyerProfile, setBuyerProfile, getDeviceSessionId } from '../../lib/storage';
import { useToast } from '../../components/Toast';
import { CalendarIcon, PhoneIcon, WhatsAppIcon } from '../../components/icons';

const TIME_SLOTS = [
  { value: 'Morning (8am–11am)', label: 'Morning (8am–11am)' },
  { value: 'Midday (11am–2pm)', label: 'Midday (11am–2pm)' },
  { value: 'Afternoon (2pm–5pm)', label: 'Afternoon (2pm–5pm)' },
  { value: 'Evening (5pm–7pm)', label: 'Evening (5pm–7pm)' },
];

const QUICK_REPLIES = ['Is it still available?', 'Can I view it?', 'What is the deposit?', 'Is the price negotiable?'];

export default function ThreadScreen() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; token?: string }>();
  const { showToast } = useToast();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [listing, setListing] = useState<any | null>(null);
  const [viewingOpen, setViewingOpen] = useState(false);
  const [vwDate, setVwDate] = useState('');
  const [vwTime, setVwTime] = useState(TIME_SLOTS[0]!.value);
  const [sellerName, setSellerName] = useState('Lister');
  const [profile, setProfile] = useState({ name: '', phone: '', email: '' });

  const listRef = useRef<FlatList<ChatMessage>>(null);
  const lastTypingSent = useRef(0);

  const listingId = params.id ?? '';
  const buyerToken = params.token ?? '';

  useEffect(() => {
    void getBuyerProfile().then((p) => setProfile(p));
  }, []);

  const loadMessages = useCallback(async () => {
    if (!listingId || !buyerToken) return;
    try {
      const rows = await getThreadMessages(listingId, buyerToken);
      setMessages(rows.slice().reverse());
      void markThreadRead(listingId, buyerToken);
      const { getListingsByIds } = await import('@nyumba254/core');
      const listings = await getListingsByIds([listingId]);
      if (listings.length) {
        setListing(listings[0]!);
        setSellerName(listings[0]!.profiles?.full_name ?? 'Lister');
      }
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not load messages'), 'error');
    } finally {
      setLoading(false);
    }
  }, [listingId, buyerToken, showToast]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // Realtime subscription
  useEffect(() => {
    if (!listingId || !buyerToken) return;
    const sub = subscribeToThread(listingId, buyerToken, {
      onInsert: (message) => {
        setMessages((prev) =>
          prev.some((m) => m.id === message.id) ? prev : [...prev, message]
        );
        if (message.sender !== 'buyer') void markThreadRead(listingId, buyerToken);
      },
      onUpdate: (message) => {
        setMessages((prev) => prev.map((m) => (m.id === message.id ? message : m)));
      },
    });
    return () => sub.unsubscribe();
  }, [listingId, buyerToken]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content) return;
    setSending(true);
    try {
      const message = await sendBuyerMessage({
        listing_id: listingId,
        buyer_token: buyerToken,
        buyer_name: profile.name || null,
        buyer_phone: profile.phone || null,
        content,
      });
      setMessages((prev) => [...prev, message]);
      setDraft('');
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not send the message'), 'error');
    } finally {
      setSending(false);
    }
  };

  const handleDraftChange = (text: string) => {
    setDraft(text);
    const now = Date.now();
    if (now - lastTypingSent.current > 2000) {
      lastTypingSent.current = now;
      void broadcastTyping(listingId, buyerToken);
    }
  };

  const openViewing = () => {
    setViewingOpen(true);
  };

  const bookViewing = async () => {
    if (!vwDate) {
      showToast('Choose a date first', 'error');
      return;
    }
    try {
      await requestViewing({
        listing_id: listingId,
        buyer_token: buyerToken,
        buyer_name: profile.name || 'Buyer',
        buyer_phone: profile.phone,
        requested_date: vwDate,
        requested_time: vwTime,
      });
      setViewingOpen(false);
      showToast('Viewing requested', 'success');
      await send(`📅 Viewing requested\nDate: ${vwDate}\nTime: ${vwTime}`);
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not request the viewing'), 'error');
    }
  };

  const reveal = async (channel: 'call' | 'whatsapp') => {
    const deviceId = await getDeviceSessionId();
    const { phone, error } = await revealSellerContact(listingId, deviceId, channel);
    if (error || !phone) {
      showToast('Number is not available — keep chatting', 'info');
      return;
    }
    if (channel === 'whatsapp') {
      const text = `Hello, I'm interested in your listing on Nyumba254.`;
      router.push(`https://wa.me/${phone.replace('+', '')}?text=${encodeURIComponent(text)}` as any);
    } else {
      router.push(`tel:${phone}` as any);
    }
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const mine = item.sender === 'buyer';
    const isViewing = item.message_type === 'viewing_request';
    return (
      <View style={[styles.bubbleRow, mine ? styles.bubbleRowMine : styles.bubbleRowTheirs]}>
        <View
          style={[
            styles.bubble,
            mine
              ? { backgroundColor: theme.colors.primary, borderTopRightRadius: 4 }
              : { backgroundColor: theme.colors.card, borderColor: theme.colors.border, borderWidth: 1, borderTopLeftRadius: 4 },
          ]}
        >
          {isViewing && <Text style={{ fontSize: 11, fontWeight: '700', color: mine ? '#E1F5EE' : theme.colors.primary, marginBottom: 4 }}>VIEWING REQUEST</Text>}
          <Text style={{ color: mine ? '#FFFFFF' : theme.colors.text, fontSize: 14.5, lineHeight: 21 }}>
            {item.content}
          </Text>
          <Text style={{ color: mine ? 'rgba(255,255,255,0.75)' : theme.colors.mutedForeground, fontSize: 10.5, marginTop: 4, textAlign: 'right' }}>
            {item.created_at ? formatRelativeTime(item.created_at) : ''}
            {mine ? (item.read_at ? ' · read' : ' · sent') : ''}
          </Text>
        </View>
      </View>
    );
  };

  const listingTitle = useMemo(() => listing?.title ?? 'Conversation', [listing]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
        <TouchableOpacity onPress={() => router.push('/inbox')} style={styles.backButton}>
          <Text style={{ color: theme.colors.primary, fontSize: 22, fontWeight: '300' }}>‹</Text>
        </TouchableOpacity>
        <Avatar name={sellerName} size="sm" fallbackColor={theme.colors.primary} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.colors.text, fontWeight: '700' }} numberOfLines={1}>
            {sellerName}
          </Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 12 }} numberOfLines={1}>
            {listingTitle}
          </Text>
        </View>
        <TouchableOpacity onPress={openViewing} style={styles.headerAction}>
          <CalendarIcon color={theme.colors.primary} size={20} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => reveal('call')} style={styles.headerAction}>
          <PhoneIcon color={theme.colors.primary} size={20} />
        </TouchableOpacity>
      </View>

      {listing && (
        <TouchableOpacity
          style={[styles.listingStrip, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
          onPress={() => router.push({ pathname: '/listing/[id]', params: { id: listingId } })}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.colors.text, fontWeight: '600' }} numberOfLines={1}>
              {listing.title}
            </Text>
            <Text style={{ color: theme.colors.mutedForeground, fontSize: 12 }}>
              {listing.area} · Ref #{String(listing.listing_number).padStart(6, '0')}
            </Text>
          </View>
          <Text style={{ color: theme.colors.primary, fontWeight: '600', fontSize: 13 }}>View</Text>
        </TouchableOpacity>
      )}

      {/* Messages */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <FlatList
          ref={listRef}
          style={{ flex: 1 }}
          contentContainerStyle={styles.messages}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={{ color: theme.colors.mutedForeground, textAlign: 'center' }}>
                No messages yet. Say hello and ask about the property.
              </Text>
            </View>
          }
        />
      )}

      {/* Quick replies */}
      <View style={styles.quickRow}>
        {QUICK_REPLIES.map((q) => (
          <Chip key={q} label={q} size="sm" onPress={() => send(q)} />
        ))}
      </View>

      {/* Composer */}
      <View style={[styles.composer, { borderTopColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
        <TextInput
          value={draft}
          onChangeText={handleDraftChange}
          placeholder="Type a message..."
          placeholderTextColor={theme.colors.mutedForeground}
          style={[styles.composerInput, { backgroundColor: theme.colors.muted, color: theme.colors.text }]}
          multiline
        />
        <Button title={sending ? '...' : 'Send'} onPress={() => send(draft)} disabled={sending || !draft.trim()} />
      </View>

      {/* Viewing modal */}
      <Modal visible={viewingOpen} animationType="slide" transparent onRequestClose={() => setViewingOpen(false)}>
        <View style={[styles.modalBackdrop, { backgroundColor: theme.colors.overlay }]}>
          <View style={[styles.modal, { backgroundColor: theme.colors.card }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Book a viewing</Text>
            <ScrollView style={{ maxHeight: 380 }} contentContainerStyle={{ gap: 12 }}>
              <Input label="Preferred date" value={vwDate} onChangeText={setVwDate} placeholder="YYYY-MM-DD" />
              <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Time slot</Text>
              <Select options={TIME_SLOTS} value={vwTime} onChange={setVwTime} />
              <Button title="Request viewing" onPress={bookViewing} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: { padding: 6 },
  headerAction: { padding: 8 },
  listingStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    margin: 12,
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
  },
  messages: { padding: 16, gap: 10 },
  bubbleRow: { flexDirection: 'row' },
  bubbleRowMine: { justifyContent: 'flex-end' },
  bubbleRowTheirs: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '82%', borderRadius: 14, padding: 12 },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, paddingBottom: 8 },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
  },
  composerInput: {
    flex: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 110,
  },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, gap: 14 },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  fieldLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
});