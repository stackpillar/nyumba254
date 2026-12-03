/**
 * Lister Page — mirrors the website's /@handle public storefront.
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Modal,
  Share,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Avatar, Badge, Button, Chip, Empty, Select } from '@nyumba254/ui';
import {
  getPublicProfile,
  getListingsBySeller,
  getSellerReviews,
  formatPrice,
  revealSellerContact,
  trackPageView,
} from '@nyumba254/core';
import { ensureBuyerToken, requestViewing } from '@nyumba254/core';
import { savedStore, getBuyerProfile, getDeviceSessionId } from '../../lib/storage';
import { useToast } from '../../components/Toast';
import { CalendarIcon, PhoneIcon, WhatsAppIcon } from '../../components/icons';

const TIME_SLOTS = [
  { value: 'Morning (8am–11am)', label: 'Morning (8am–11am)' },
  { value: 'Midday (11am–2pm)', label: 'Midday (11am–2pm)' },
  { value: 'Afternoon (2pm–5pm)', label: 'Afternoon (2pm–5pm)' },
  { value: 'Evening (5pm–7pm)', label: 'Evening (5pm–7pm)' },
];

const ROLE_LABELS: Record<string, string> = {
  buyer: 'Tenant / Buyer',
  owner: 'Direct from owner',
  landlord: 'Direct from owner',
  caretaker: 'Caretaker',
  agent: 'Agent',
  company: 'Company',
};

export default function StorefrontScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { showToast } = useToast();
  const params = useLocalSearchParams<{ handle: string }>();
  const handle = params.handle ?? '';

  const [profile, setProfile] = useState<any | null>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [viewingOpen, setViewingOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState('');
  const [vwDate, setVwDate] = useState('');
  const [vwTime, setVwTime] = useState(TIME_SLOTS[0]!.value);

  const load = useCallback(async () => {
    try {
      const row = await getPublicProfile(handle);
      setProfile(row);
      const deviceId = await getDeviceSessionId();
      void trackPageView(`/@${handle}`, deviceId);
      if (row?.id) {
        const [sellerListings, sellerReviews] = await Promise.all([
          getListingsBySeller(row.id),
          getSellerReviews(row.id, 8),
        ]);
        setListings(sellerListings);
        setReviews(sellerReviews);
      }
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not load this lister page'), 'error');
    } finally {
      setLoading(false);
    }
  }, [handle, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    let rows = [...listings];
    if (query.trim()) {
      const q = query.toLowerCase();
      rows = rows.filter(
        (l) =>
          (l.title ?? '').toLowerCase().includes(q) || (l.area ?? '').toLowerCase().includes(q)
      );
    }
    if (category) rows = rows.filter((l) => l.category === category);
    if (sort === 'price_asc') rows.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    if (sort === 'price_desc') rows.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    return rows;
  }, [listings, query, category, sort]);

  const share = async () => {
    try {
      await Share.share({ message: `View ${profile?.full_name ?? 'this lister'}'s listings on Nyumba254: https://nyumba254.com/@${handle}` });
    } catch {
      // dismissed
    }
  };

  const callOrWhatsApp = async (channel: 'call' | 'whatsapp') => {
    if (!listings.length) return;
    const deviceId = await getDeviceSessionId();
    const { phone, error } = await revealSellerContact(listings[0]!.id, deviceId, channel);
    if (error || !phone) {
      showToast('Number is not available — message via a listing instead', 'info');
      return;
    }
    if (channel === 'whatsapp') {
      const text = `Hello, I found your listings on Nyumba254.`;
      router.push(`https://wa.me/${phone.replace('+', '')}?text=${encodeURIComponent(text)}` as any);
    } else {
      router.push(`tel:${phone}` as any);
    }
  };

  const openViewing = () => {
    setSelectedListing(listings[0]?.id ?? '');
    setViewingOpen(true);
  };

  const bookViewing = async () => {
    if (!selectedListing || !vwDate) {
      showToast('Choose a listing and a date', 'error');
      return;
    }
    try {
      const token = await ensureBuyerToken(selectedListing, savedStore);
      const p = await getBuyerProfile();
      await requestViewing({
        listing_id: selectedListing,
        buyer_token: token,
        buyer_name: p.name || 'Buyer',
        buyer_phone: p.phone,
        requested_date: vwDate,
        requested_time: vwTime,
      });
      setViewingOpen(false);
      showToast('Viewing requested', 'success');
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not request the viewing'), 'error');
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.text, fontWeight: '600' }}>This Lister Page is not available.</Text>
        <Button title="Browse listings" variant="outline" onPress={() => router.push('/(tabs)/listings')} style={{ marginTop: 12 }} />
      </View>
    );
  }

  const role = profile.account_type ?? '';
  const rating = reviews.length
    ? reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length
    : 0;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.colors.background }} contentContainerStyle={{ paddingBottom: 60 }}>
      {/* Header */}
      <View style={[styles.hero, { backgroundColor: theme.colors.primary }]}>
        <Avatar name={profile.full_name ?? 'Lister'} src={profile.avatar_url ?? undefined} size="xl" fallbackColor={theme.colors.accent} />
        <Text style={styles.heroName}>{profile.full_name ?? 'Lister'}</Text>
        {role ? (
          <View style={styles.badgeRow}>
            <Badge variant="success" size="sm">
              {ROLE_LABELS[role] ?? 'Lister'}
            </Badge>
            {profile.identity_verified ? (
              <Badge variant="success" size="sm">
                ID verified
              </Badge>
            ) : null}
            {rating > 0 ? (
              <Badge variant="warning" size="sm">
                ★ {rating.toFixed(1)} ({reviews.length})
              </Badge>
            ) : null}
          </View>
        ) : null}
        {profile.bio ? <Text style={styles.heroBio}>{profile.bio}</Text> : null}
        {profile.profile_location ? (
          <Text style={styles.heroMeta}>Based in {profile.profile_location}</Text>
        ) : null}

        <View style={styles.heroActions}>
          <TouchableOpacity style={styles.heroAction} onPress={() => callOrWhatsApp('whatsapp')}>
            <WhatsAppIcon color="#FFFFFF" size={18} />
            <Text style={styles.heroActionText}>WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.heroAction} onPress={() => callOrWhatsApp('call')}>
            <PhoneIcon color="#FFFFFF" size={18} />
            <Text style={styles.heroActionText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.heroAction} onPress={openViewing}>
            <CalendarIcon color="#FFFFFF" size={18} />
            <Text style={styles.heroActionText}>Viewing</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.heroAction} onPress={share}>
            <Text style={styles.heroActionText}>Share</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
          <Text style={[styles.statValue, { color: theme.colors.text }]}>{listings.length}</Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 12 }}>Active listings</Text>
        </View>
        <View style={[styles.statCard, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
          <Text style={[styles.statValue, { color: theme.colors.text }]}>{rating > 0 ? rating.toFixed(1) : '—'}</Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 12 }}>Seller rating</Text>
        </View>
      </View>

      {/* Filters */}
      {listings.length > 1 && (
        <View style={styles.filters}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search this lister's listings"
            placeholderTextColor={theme.colors.mutedForeground}
            style={[styles.input, { borderColor: theme.colors.border, backgroundColor: theme.colors.card, color: theme.colors.text }]}
          />
          <View style={styles.chipRow}>
            {['apartment', 'house', 'boarding', 'airbnb', 'commercial'].map((c) => (
              <Chip
                key={c}
                label={c}
                size="sm"
                active={category === c}
                onPress={() => setCategory((prev) => (prev === c ? '' : c))}
              />
            ))}
          </View>
          <Select
            options={[
              { value: '', label: 'Newest first' },
              { value: 'price_asc', label: 'Price: Low to High' },
              { value: 'price_desc', label: 'Price: High to Low' },
            ]}
            value={sort}
            onChange={setSort}
          />
        </View>
      )}

      {/* Listings */}
      <View style={{ padding: 16, gap: 12 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          {profile.full_name ?? 'Lister'}'s listings
        </Text>
        {filtered.length ? (
          filtered.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.listingRow, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
              onPress={() => router.push({ pathname: '/listing/[id]', params: { id: item.id } })}
            >
              {item.listing_photos?.[0]?.url ? (
                <Image source={{ uri: item.listing_photos[0].url }} style={styles.listingImage} resizeMode="cover" />
              ) : null}
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ color: theme.colors.text, fontWeight: '700' }} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={{ color: theme.colors.mutedForeground, fontSize: 12 }}>
                  {item.area}
                  {item.county ? `, ${item.county}` : ''}
                </Text>
                <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>
                  {formatPrice(item.price, item.price_frequency ?? '', item.category)}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <Empty title="No active listings" text="This lister has no listings right now." />
        )}
      </View>

      {/* Reviews */}
      {reviews.length > 0 && (
        <View style={{ padding: 16, gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Reviews</Text>
          {reviews.map((review, i) => (
            <View key={i} style={[styles.reviewCard, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
              <Text style={{ color: theme.colors.text, fontWeight: '700' }}>
                {'★'.repeat(Math.round(Number(review.rating) || 0))} {review.is_anonymous ? 'Anonymous' : review.reviewer_name ?? 'Buyer'}
              </Text>
              {review.comment ? (
                <Text style={{ color: theme.colors.textSecondary, fontSize: 13.5, lineHeight: 20 }}>{review.comment}</Text>
              ) : null}
              {review.response_text ? (
                <Text style={{ color: theme.colors.primary, fontSize: 13, fontStyle: 'italic' }}>
                  Lister's reply: {review.response_text}
                </Text>
              ) : null}
            </View>
          ))}
        </View>
      )}

      {/* Viewing modal */}
      <Modal visible={viewingOpen} animationType="slide" transparent onRequestClose={() => setViewingOpen(false)}>
        <View style={[styles.modalBackdrop, { backgroundColor: theme.colors.overlay }]}>
          <View style={[styles.modal, { backgroundColor: theme.colors.card }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Request a viewing</Text>
            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Property</Text>
            <Select
              options={listings.map((l) => ({ value: l.id, label: l.title }))}
              value={selectedListing}
              onChange={setSelectedListing}
            />
            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Preferred date</Text>
            <TextInput
              value={vwDate}
              onChangeText={setVwDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={theme.colors.mutedForeground}
              style={[styles.input, { borderColor: theme.colors.border, backgroundColor: theme.colors.muted, color: theme.colors.text }]}
            />
            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Time slot</Text>
            <Select options={TIME_SLOTS} value={vwTime} onChange={setVwTime} />
            <Button title="Request viewing" onPress={bookViewing} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  hero: { padding: 24, alignItems: 'center', gap: 10 },
  heroName: { color: '#FFFFFF', fontSize: 24, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold', textAlign: 'center' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  heroBio: { color: 'rgba(255,255,255,0.9)', fontSize: 14, textAlign: 'center', lineHeight: 21 },
  heroMeta: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  heroActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8, justifyContent: 'center' },
  heroAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  heroActionText: { color: '#FFFFFF', fontWeight: '600', fontSize: 13.5 },
  statsRow: { flexDirection: 'row', gap: 12, padding: 16 },
  statCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 16, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 24, fontWeight: '700' },
  filters: { padding: 16, gap: 10 },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sectionTitle: { fontSize: 19, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  listingRow: { flexDirection: 'row', gap: 12, borderWidth: 1, borderRadius: 14, padding: 10, alignItems: 'center' },
  listingImage: { width: 80, height: 62, borderRadius: 10 },
  reviewCard: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 6 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, gap: 12 },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  fieldLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
});