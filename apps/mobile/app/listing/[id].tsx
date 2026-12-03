/**
 * Listing Detail Screen — mirrors the website's /listing page.
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Dimensions,
  ActivityIndicator,
  FlatList,
  Share,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Button, Badge, Avatar, Chip, Input, Select } from '@nyumba254/ui';
import {
  getListing,
  getSimilarListings,
  formatPrice,
  formatRelativeTime,
  CATEGORIES,
  revealSellerContact,
  submitEnquiry,
  incrementListingViews,
  trackPageView,
  ensureBuyerToken,
  requestViewing,
} from '@nyumba254/core';
import { savedStore, trackRecentViewed, getDeviceSessionId, getBuyerProfile, setBuyerProfile } from '../../lib/storage';
import { useSession } from '../../lib/session';
import { useToast } from '../../components/Toast';
import { HeartIcon, ShareIcon, CalendarIcon, PhoneIcon, WhatsAppIcon, ChatIcon, CloseIcon, MapPinIcon } from '../../components/icons';

const { width } = Dimensions.get('window');

const ROLE_LABELS: Record<string, string> = {
  buyer: 'Tenant / Buyer',
  owner: 'Direct from owner',
  landlord: 'Direct from owner',
  caretaker: 'Caretaker',
  agent: 'Agent',
  company: 'Company',
  seller: 'Lister',
};

const SHORT_ROLE_LABELS: Record<string, string> = {
  buyer: 'Tenant',
  owner: 'Owner',
  landlord: 'Owner',
  caretaker: 'Caretaker',
  agent: 'Agent',
  company: 'Company',
  seller: 'Lister',
};

const FREQ_LABELS: Record<string, string> = {
  month: '/mo',
  night: '/night',
  week: '/week',
  term: '/term',
  semester: '/semester',
  once: '',
};

const TIME_SLOTS = [
  { value: 'Morning (8am–11am)', label: 'Morning (8am–11am)' },
  { value: 'Midday (11am–2pm)', label: 'Midday (11am–2pm)' },
  { value: 'Afternoon (2pm–5pm)', label: 'Afternoon (2pm–5pm)' },
  { value: 'Evening (5pm–7pm)', label: 'Evening (5pm–7pm)' },
];

const QUICK_REPLIES = [
  'Is it still available?',
  'Can I view it this week?',
  'What is the deposit?',
  'Is the price negotiable?',
];

export default function ListingScreen() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { showToast } = useToast();
  const { session, isSaved, toggleSaved } = useSession();

  const [listing, setListing] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [similar, setSimilar] = useState<any[]>([]);
  const [contactOpen, setContactOpen] = useState(false);
  const [viewingOpen, setViewingOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [sellerPhone, setSellerPhone] = useState<string | null>(null);

  // Enquiry form
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqMessage, setEnqMessage] = useState('');
  const [enqSubmitting, setEnqSubmitting] = useState(false);

  // Viewing form
  const [vwDate, setVwDate] = useState('');
  const [vwTime, setVwTime] = useState(TIME_SLOTS[0]!.value);
  const [vwNotes, setVwNotes] = useState('');
  const [vwFeeAck, setVwFeeAck] = useState(false);
  const [vwSubmitting, setVwSubmitting] = useState(false);

  const load = useCallback(async () => {
    const id = params.id;
    if (!id) {
      setError('Missing listing.');
      setLoading(false);
      return;
    }
    try {
      const row = await getListing(id);
      if (!row) {
        setError('This listing is no longer available.');
        setLoading(false);
        return;
      }
      setListing(row);
      const deviceId = await getDeviceSessionId();
      void incrementListingViews(row.id);
      void trackPageView(`/listing?id=${row.listing_number}`, deviceId);
      void trackRecentViewed(row.id);
      setSimilar(await getSimilarListings(row.id, 6));
      setLoading(false);
    } catch (e: any) {
      setError(String(e?.message ?? 'Could not load the listing.'));
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    void getBuyerProfile().then((p) => {
      setEnqName(p.name);
      setEnqPhone(p.phone);
      setEnqEmail(p.email);
    });
  }, []);

  const photos: any[] = useMemo(() => {
    if (!listing) return [];
    const sorted = [...(listing.listing_photos ?? [])].sort(
      (a: any, b: any) => (a.position ?? 0) - (b.position ?? 0)
    );
    if (listing.listing_videos?.length) {
      // On mobile the video is shown as its own full-screen media when tapped.
      return sorted;
    }
    return sorted;
  }, [listing]);

  const categoryLabel = listing?.category
    ? (CATEGORIES as Record<string, { label: string }>)[listing.category]?.label ?? 'Listing'
    : 'Listing';
  const isSavedNow = listing ? isSaved(listing.id) : false;
  const fee = Number(listing?.public_viewing_fee ?? 0) || 0;
  const feeLoaded = listing?.viewing_fee_status !== 'error' && listing?.public_viewing_fee != null;
  const viewingFeeText = feeLoaded
    ? fee > 0
      ? `Viewing KES ${fee.toLocaleString('en-KE')}`
      : 'Free viewing'
    : 'Viewing fee: confirm with the lister';

  const listedByType = listing?.listed_by_type ?? listing?.profiles?.account_type ?? '';
  const roleVerified =
    !!listedByType && listing?.profiles?.verified_role === listedByType && listedByType === listing?.profiles?.account_type;
  const identityChecked = listing?.profiles?.identity_verified === true;

  const openChat = async () => {
    if (!listing) return;
    const token = await ensureBuyerToken(listing.id, savedStore);
    const profile = await getBuyerProfile();
    router.push({
      pathname: '/inbox/[id]',
      params: { id: listing.id, token },
    });
    void profile;
  };

  const handleEnquiry = async () => {
    if (!listing) return;
    setEnqSubmitting(true);
    try {
      const token = await ensureBuyerToken(listing.id, savedStore);
      await submitEnquiry({
        listing_id: listing.id,
        name: enqName.trim(),
        phone: enqPhone.trim(),
        email: enqEmail.trim() || undefined,
        message: enqMessage.trim(),
        buyer_token: token,
      });
      await setBuyerProfile({ name: enqName.trim(), phone: enqPhone.trim(), email: enqEmail.trim() });
      setEnquiryOpen(false);
      setEnqMessage('');
      showToast('Enquiry sent', 'success');
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not send the enquiry'), 'error');
    } finally {
      setEnqSubmitting(false);
    }
  };

  const handleViewing = async () => {
    if (!listing) return;
    setVwSubmitting(true);
    try {
      const token = await ensureBuyerToken(listing.id, savedStore);
      await requestViewing({
        listing_id: listing.id,
        buyer_token: token,
        buyer_name: enqName.trim() || 'Buyer',
        buyer_phone: enqPhone.trim(),
        requested_date: vwDate,
        requested_time: vwTime,
        notes: vwNotes.trim() || undefined,
        viewing_fee_acknowledged: fee > 0 ? vwFeeAck : true,
      });
      await setBuyerProfile({ name: enqName.trim(), phone: enqPhone.trim(), email: enqEmail.trim() });
      setViewingOpen(false);
      showToast('Viewing requested', 'success');
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not request the viewing'), 'error');
    } finally {
      setVwSubmitting(false);
    }
  };

  const revealContact = async (channel: 'call' | 'whatsapp') => {
    if (!listing) return;
    const deviceId = await getDeviceSessionId();
    const { phone, error: revealError } = await revealSellerContact(listing.id, deviceId, channel);
    if (revealError || !phone) {
      showToast('Number is not available — use chat instead', 'info');
      return;
    }
    setSellerPhone(phone);
    if (channel === 'whatsapp') {
      const message = `Hello, I'm interested in your listing "${listing.title}" on Nyumba254.`;
      router.push(`https://wa.me/${phone.replace('+', '')}?text=${encodeURIComponent(message)}` as any);
    }
  };

  const shareListing = async () => {
    if (!listing) return;
    try {
      await Share.share({
        message: `${listing.title} — KES ${Number(listing.price ?? 0).toLocaleString('en-KE')}${FREQ_LABELS[listing.price_frequency] ?? ''} in ${listing.area}, ${listing.county ?? ''} on Nyumba254\nhttps://nyumba254.com/listing?id=${String(listing.listing_number).padStart(6, '0')}`,
      });
    } catch {
      // user dismissed
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (error || !listing) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: '600' }}>{error}</Text>
        <Button title="Back to listings" variant="outline" onPress={() => router.push('/(tabs)/listings')} style={{ marginTop: 16 }} />
      </View>
    );
  }

  const priceLabel = formatPrice(listing.price, listing.price_frequency ?? '', listing.category);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Gallery */}
        <View style={styles.gallery}>
          {photos.length > 0 ? (
            <Image
              source={{ uri: photos[photoIndex]?.url ?? photos[0]?.url }}
              style={styles.galleryImage}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.galleryImage, styles.galleryPlaceholder]}>
              <Text style={{ color: theme.colors.mutedForeground }}>No photos</Text>
            </View>
          )}

          <View style={styles.categoryBadge}>
            <Badge variant="default" size="sm" style={{ backgroundColor: theme.colors.primary }}>
              <Text style={{ color: '#FFFFFF', fontSize: 10.5, fontWeight: '700' }}>{categoryLabel}</Text>
            </Badge>
          </View>

          <TouchableOpacity
            style={styles.heartButton}
            onPress={() => {
              void toggleSaved(listing.id).then((saved) =>
                showToast(saved ? 'Saved to your shortlist' : 'Removed from shortlist', 'success')
              );
            }}
          >
            <HeartIcon color={isSavedNow ? theme.colors.destructive : '#1A1A18'} size={20} filled={isSavedNow} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.shareButton} onPress={shareListing}>
            <ShareIcon color="#1A1A18" size={18} />
          </TouchableOpacity>

          {photos.length > 1 && (
            <FlatList
              data={photos}
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.thumbStrip}
              keyExtractor={(item, i) => `${item.url}-${i}`}
              renderItem={({ item, index }) => (
                <TouchableOpacity onPress={() => setPhotoIndex(index)}>
                  <Image
                    source={{ uri: item.url }}
                    style={[styles.thumb, index === photoIndex && { borderColor: theme.colors.primary }]}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              )}
            />
          )}
        </View>

        {/* Title block */}
        <View style={styles.body}>
          <View style={styles.locationRow}>
            <MapPinIcon color={theme.colors.primary} size={16} />
            <Text style={[styles.locationText, { color: theme.colors.primary }]}>
              {listing.area}
              {listing.county ? `, ${listing.county}` : ''}
            </Text>
          </View>
          <Text style={[styles.title, { color: theme.colors.text }]}>{listing.title}</Text>

          {/* Lister */}
          <TouchableOpacity
            style={[styles.listerCard, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}
            onPress={() => {
              const handle = listing.profiles?.page_handle;
              if (handle) router.push({ pathname: '/storefront/@[handle]', params: { handle } });
            }}
            activeOpacity={0.8}
          >
            <Avatar
              name={listing.profiles?.full_name ?? 'Lister'}
              src={listing.profiles?.avatar_url ?? undefined}
              size="md"
              fallbackColor={theme.colors.primary}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.listerName, { color: theme.colors.text }]}>
                {listing.profiles?.full_name ?? 'Lister'}
              </Text>
              <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>
                {listedByType ? SHORT_ROLE_LABELS[listedByType] ?? 'Lister' : 'Lister'}
                {roleVerified ? ' · verified' : ''}
              </Text>
            </View>
            {identityChecked && (
              <Badge variant="success" size="sm">
                ID verified
              </Badge>
            )}
          </TouchableOpacity>

          {/* Price + fee */}
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: theme.colors.primary }]}>{priceLabel}</Text>
          </View>
          <View style={styles.feeRow}>
            <CalendarIcon color={theme.colors.mutedForeground} size={14} />
            <Text style={{ color: feeLoaded && fee === 0 ? theme.colors.success : theme.colors.mutedForeground, fontSize: 13, fontWeight: '600' }}>
              {viewingFeeText}
            </Text>
          </View>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 12 }}>
            You pay the viewing fee directly to the lister at the property. Nyumba254 does not collect viewing fees.
          </Text>

          <View style={styles.metaRow}>
            <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>
              Posted {formatRelativeTime(listing.created_at ?? new Date().toISOString())} · Ref #{String(listing.listing_number).padStart(6, '0')}
            </Text>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <Button title="Message lister" onPress={openChat} fullWidth />
            <View style={styles.actionRow}>
              <Button title="Request viewing" variant="outline" onPress={() => setViewingOpen(true)} style={{ flex: 1 }} />
              <Button title="Send enquiry" variant="outline" onPress={() => setEnquiryOpen(true)} style={{ flex: 1 }} />
            </View>
            <View style={styles.actionRow}>
              <Button
                title="Call"
                variant="outline"
                onPress={() => revealContact('call')}
                style={{ flex: 1 }}
                leftIcon={<PhoneIcon color={theme.colors.primary} size={16} />}
              />
              <Button
                title="WhatsApp"
                variant="outline"
                onPress={() => revealContact('whatsapp')}
                style={{ flex: 1 }}
                leftIcon={<WhatsAppIcon color={theme.colors.primary} size={16} />}
              />
            </View>
            {sellerPhone && (
              <Text style={{ color: theme.colors.success, fontSize: 13, fontWeight: '600' }}>
                Lister's number: {sellerPhone}
              </Text>
            )}
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Description</Text>
            <Text style={[styles.description, { color: theme.colors.textSecondary }]}>{listing.description}</Text>
          </View>

          {/* Details */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Property details</Text>
            <View style={styles.detailsGrid}>
              {listing.details?.bedrooms != null && <DetailItem label="Bedrooms" value={String(listing.details.bedrooms)} />}
              {listing.details?.bathrooms != null && <DetailItem label="Bathrooms" value={String(listing.details.bathrooms)} />}
              {listing.details?.floor_area && <DetailItem label="Floor area" value={String(listing.details.floor_area)} />}
              {listing.details?.furnished && <DetailItem label="Furnished" value={String(listing.details.furnished)} />}
            </View>
          </View>

          {/* Amenities */}
          <AmenitySection listing={listing} />

          {/* Similar */}
          {similar.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Similar listings</Text>
              {similar.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.similarCard, { borderColor: theme.colors.border }]}
                  onPress={() => router.push({ pathname: '/listing/[id]', params: { id: item.id } })}
                >
                  {item.listing_photos?.[0]?.url ? (
                    <Image source={{ uri: item.listing_photos[0].url }} style={styles.similarImage} resizeMode="cover" />
                  ) : null}
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.colors.text, fontWeight: '600' }} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={{ color: theme.colors.primary, fontWeight: '700', marginTop: 2 }}>
                      {formatPrice(item.price, item.price_frequency ?? '', item.category)}
                    </Text>
                    <Text style={{ color: theme.colors.mutedForeground, fontSize: 12 }}>{item.area}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Viewing modal */}
      <Modal visible={viewingOpen} animationType="slide" transparent onRequestClose={() => setViewingOpen(false)}>
        <View style={[styles.modalBackdrop, { backgroundColor: theme.colors.overlay }]}>
          <View style={[styles.modal, { backgroundColor: theme.colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Request a viewing</Text>
              <TouchableOpacity onPress={() => setViewingOpen(false)}>
                <CloseIcon color={theme.colors.mutedForeground} size={20} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 420 }} contentContainerStyle={{ gap: 12 }}>
              <Input
                label="Preferred date"
                value={vwDate}
                onChangeText={setVwDate}
                placeholder="YYYY-MM-DD"
                helperText="The lister will confirm the exact time."
              />
              <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Time slot</Text>
              <Select options={TIME_SLOTS} value={vwTime} onChange={setVwTime} />
              <Input label="Notes (optional)" value={vwNotes} onChangeText={setVwNotes} placeholder="Anything the lister should know" />

              {fee > 0 && (
                <TouchableOpacity style={styles.feeAckRow} onPress={() => setVwFeeAck((v) => !v)}>
                  <View
                    style={[
                      styles.checkbox,
                      { borderColor: vwFeeAck ? theme.colors.primary : theme.colors.border, backgroundColor: vwFeeAck ? theme.colors.primary : 'transparent' },
                    ]}
                  >
                    {vwFeeAck && <Text style={{ color: '#fff', fontSize: 12 }}>✓</Text>}
                  </View>
                  <Text style={{ color: theme.colors.text, flex: 1, fontSize: 13 }}>
                    I understand the viewing fee is KES {fee.toLocaleString('en-KE')}, paid to the lister at the property.
                  </Text>
                </TouchableOpacity>
              )}

              <Button
                title={vwSubmitting ? 'Sending...' : 'Request viewing'}
                loading={vwSubmitting}
                disabled={!vwDate || (fee > 0 && !vwFeeAck)}
                onPress={handleViewing}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Enquiry modal */}
      <Modal visible={enquiryOpen} animationType="slide" transparent onRequestClose={() => setEnquiryOpen(false)}>
        <View style={[styles.modalBackdrop, { backgroundColor: theme.colors.overlay }]}>
          <View style={[styles.modal, { backgroundColor: theme.colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Send an enquiry</Text>
              <TouchableOpacity onPress={() => setEnquiryOpen(false)}>
                <CloseIcon color={theme.colors.mutedForeground} size={20} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 420 }} contentContainerStyle={{ gap: 12 }}>
              <Input label="Your name" value={enqName} onChangeText={setEnqName} />
              <Input label="Phone" value={enqPhone} onChangeText={setEnqPhone} placeholder="07XX XXX XXX" keyboardType="phone-pad" />
              <Input label="Email (optional)" value={enqEmail} onChangeText={setEnqEmail} keyboardType="email-address" autoCapitalize="none" />
              <View style={styles.chipWrap}>
                {QUICK_REPLIES.map((q) => (
                  <Chip key={q} label={q} size="sm" onPress={() => setEnqMessage((m) => (m ? `${m} ${q}` : q))} />
                ))}
              </View>
              <Input label="Message" value={enqMessage} onChangeText={setEnqMessage} placeholder="I am interested in this property..." />
              <Button
                title={enqSubmitting ? 'Sending...' : 'Send enquiry'}
                loading={enqSubmitting}
                disabled={!enqName.trim() || !enqPhone.trim() || !enqMessage.trim()}
                onPress={handleEnquiry}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.detailItem, { borderColor: theme.colors.border }]}>
      <Text style={{ color: theme.colors.mutedForeground, fontSize: 12 }}>{label}</Text>
      <Text style={{ color: theme.colors.text, fontSize: 15, fontWeight: '600' }}>{value}</Text>
    </View>
  );
}

function AmenitySection({ listing }: { listing: any }) {
  const theme = useTheme();
  const keys: Array<[string, string]> = [
    ['has_water', 'Water supply'],
    ['has_electricity', 'Electricity'],
    ['has_security', 'Security'],
    ['has_solar', 'Solar power'],
    ['has_wifi', 'WiFi'],
    ['has_parking', 'Parking'],
    ['has_balcony', 'Balcony'],
    ['has_gym', 'Gym'],
    ['has_pool', 'Swimming pool'],
    ['has_backup_power', 'Backup power'],
  ];
  const active = keys.filter(([k]) => listing[k]).map(([, label]) => label);
  if (!active.length) return null;
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Amenities</Text>
      <View style={styles.chipWrap}>
        {active.map((label) => (
          <Chip key={label} label={label} size="sm" />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 60 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  gallery: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: '#F7F6F2',
    position: 'relative',
  },
  galleryImage: { width: '100%', height: '100%' },
  galleryPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  categoryBadge: { position: 'absolute', bottom: 12, left: 12 },
  heartButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareButton: {
    position: 'absolute',
    top: 12,
    right: 60,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbStrip: { position: 'absolute', bottom: 12, left: 0, right: 0, paddingHorizontal: 12 },
  thumb: {
    width: 56,
    height: 40,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  body: { padding: 16, gap: 10 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationText: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  title: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 22, fontWeight: '700' },
  listerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginTop: 4,
  },
  listerName: { fontSize: 15, fontWeight: '700' },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 6 },
  price: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 26, fontWeight: '700' },
  feeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaRow: { marginTop: 4 },
  actions: { gap: 10, marginTop: 8 },
  actionRow: { flexDirection: 'row', gap: 10 },
  section: { marginTop: 24, gap: 10 },
  sectionTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 19, fontWeight: '600' },
  description: { fontSize: 14.5, lineHeight: 23 },
  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  detailItem: {
    flex: 1,
    minWidth: '45%',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 2,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  similarCard: { flexDirection: 'row', gap: 12, borderWidth: 1, borderRadius: 14, padding: 10, alignItems: 'center' },
  similarImage: { width: 72, height: 56, borderRadius: 8 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end' },
  modal: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, gap: 14 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  fieldLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  feeAckRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
});