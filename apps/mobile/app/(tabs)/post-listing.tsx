/**
 * Post a Listing — 5-step wizard mirroring the website's /post-listing:
 * Type → Basics → Details → Photos → Contact & review.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '@nyumba254/ui';
import { Button, Input, Select, Chip } from '@nyumba254/ui';
import {
  CATEGORIES,
  AMENITIES,
  KENYA_COUNTIES,
  AREAS_BY_COUNTY,
  createListing,
  parsePhoneNumber,
  isValidPhone,
} from '@nyumba254/core';
import { useSession } from '../../lib/session';
import { useToast } from '../../components/Toast';
import { uploadListingPhoto } from '../../lib/upload';
import { CameraIcon, CloseIcon } from '../../components/icons';

type CategoryKey = keyof typeof CATEGORIES;

const FREQS_BY_GROUP: Record<string, Array<{ value: string; label: string }>> = {
  standard: [
    { value: 'month', label: 'Monthly rent' },
    { value: 'once', label: 'For sale' },
  ],
  boarding: [
    { value: 'month', label: 'Monthly rent' },
    { value: 'term', label: 'Per term' },
    { value: 'semester', label: 'Per semester' },
  ],
  airbnb: [
    { value: 'night', label: 'Nightly' },
    { value: 'week', label: 'Weekly' },
  ],
  commercial: [
    { value: 'month', label: 'Monthly rent' },
    { value: 'once', label: 'For sale' },
  ],
};

const BED_OPTIONS = [
  { value: '0', label: 'Studio' },
  { value: '1', label: '1 bed' },
  { value: '2', label: '2 beds' },
  { value: '3', label: '3 beds' },
  { value: '4', label: '4 beds' },
  { value: '5', label: '5+ beds' },
];

export default function PostListingScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { showToast } = useToast();
  const { session, profile } = useSession();

  const [step, setStep] = useState(0);

  // Category
  const [category, setCategory] = useState<CategoryKey | ''>('');

  // Basics
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [county, setCounty] = useState('');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [price, setPrice] = useState('');
  const [priceFrequency, setPriceFrequency] = useState('month');

  // Details
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [size, setSize] = useState('');
  const [furnished, setFurnished] = useState('');
  const [amenities, setAmenities] = useState<string[]>([]);

  // Photos
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  // Contact
  const [contactName, setContactName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [whatsapp, setWhatsapp] = useState('');
  const [contactEmail, setContactEmail] = useState(profile?.email ?? '');
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const group = category ? CATEGORIES[category].group : 'standard';
  const freqOptions = FREQS_BY_GROUP[group] ?? FREQS_BY_GROUP['standard']!;
  const areas = county ? AREAS_BY_COUNTY[county] ?? [] : [];

  const stepValid = [
    !!category,
    title.trim().length >= 6 &&
      description.trim().length >= 30 &&
      county.trim().length > 0 &&
      area.trim().length > 0 &&
      address.trim().length > 2 &&
      price.trim() && Number(price) > 0,
    true,
    photos.length > 0,
    contactName.trim().length > 1 && isValidPhone(phone) && contactEmail.trim().length > 3 && agree,
  ][step];

  const pickPhotos = async () => {
    const remaining = Math.max(0, 10 - photos.length);
    if (!remaining) {
      showToast('You can add up to 10 photos', 'info');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.85,
    });
    if (!result.canceled) {
      setPhotos((prev) => [...prev, ...result.assets.map((a) => a.uri)].slice(0, 10));
    }
  };

  const takePhoto = async () => {
    if (photos.length >= 10) {
      showToast('You can add up to 10 photos', 'info');
      return;
    }
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      showToast('Camera permission is needed to take a photo', 'error');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.85 });
    if (!result.canceled) setPhotos((prev) => [...prev, result.assets[0]!.uri].slice(0, 10));
  };

  const submit = async () => {
    if (!session) {
      Alert.alert('Sign in required', 'Sign in to post a listing. Guests can post from the website.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign in', onPress: () => router.push('/(auth)/login') },
      ]);
      return;
    }
    setSubmitting(true);
    try {
      const amenityObject: Record<string, boolean> = {};
      for (const amenity of AMENITIES) {
        if (amenities.includes(amenity.key)) amenityObject[amenity.key] = true;
      }

      const created = await createListing({
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
        price_frequency: priceFrequency,
        price_type: 'rent',
        category,
        county,
        area,
        address: address.trim(),
        seller_id: session.user.id,
        contact_name: contactName.trim(),
        phone: parsePhoneNumber(phone),
        whatsapp: whatsapp.trim() ? parsePhoneNumber(whatsapp) : null,
        contact_email: contactEmail.trim(),
        status: 'pending',
        payment_status: 'unpaid',
        views: 0,
        is_live: false,
        amenities: [...amenities],
        details: {
          bedrooms: bedrooms === '' ? null : Number(bedrooms),
          bathrooms: bathrooms === '' ? null : Number(bathrooms),
          floor_area: size.trim() || null,
          furnished: furnished || null,
        },
        ...amenityObject,
      } as any);

      if (created?.id && photos.length) {
        setUploading(true);
        for (let i = 0; i < photos.length; i++) {
          const uri = photos[i]!;
          await uploadListingPhoto(created.id, uri, i, i === 0);
        }
        setUploading(false);
      }

      showToast('Listing submitted for review', 'success');
      router.push('/dashboard');
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not create the listing'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Progress */}
      <View style={styles.progress}>
        {['Type', 'Basics', 'Details', 'Photos', 'Contact'].map((label, i) => (
          <View key={label} style={styles.progressItem}>
            <View
              style={[
                styles.progressDot,
                { backgroundColor: i <= step ? theme.colors.primary : theme.colors.border },
              ]}
            >
              <Text style={{ color: i <= step ? '#FFFFFF' : theme.colors.mutedForeground, fontSize: 11, fontWeight: '700' }}>
                {i + 1}
              </Text>
            </View>
            <Text style={{ color: i === step ? theme.colors.primary : theme.colors.mutedForeground, fontSize: 11 }}>
              {label}
            </Text>
          </View>
        ))}
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        {/* Step 1 — Category */}
        {step === 0 && (
          <>
            <Text style={[styles.title, { color: theme.colors.text }]}>What are you listing?</Text>
            {Object.entries(CATEGORIES).map(([key, value]) => (
              <TouchableOpacity
                key={key}
                style={[
                  styles.optionCard,
                  {
                    borderColor: category === key ? theme.colors.primary : theme.colors.border,
                    backgroundColor: category === key ? theme.colors.primary + '12' : theme.colors.card,
                  },
                ]}
                onPress={() => setCategory(key as CategoryKey)}
              >
                <Text style={{ color: theme.colors.text, fontWeight: '700', fontSize: 16 }}>{value.label}</Text>
                {key === 'boarding' && (
                  <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>Student hostels & single rooms</Text>
                )}
                {key === 'airbnb' && (
                  <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>Holiday & short stays</Text>
                )}
                {key === 'commercial' && (
                  <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>Shops, offices & warehouses</Text>
                )}
              </TouchableOpacity>
            ))}
          </>
        )}

        {/* Step 2 — Basics */}
        {step === 1 && (
          <>
            <Text style={[styles.title, { color: theme.colors.text }]}>The basics</Text>
            <Input label="Title" required value={title} onChangeText={setTitle} placeholder="Modern 2BR in Kilimani" maxLength={120} />
            <Input
              label="Description"
              required
              value={description}
              onChangeText={setDescription}
              placeholder="Describe the property, its condition and what is nearby..."
              multiline
              numberOfLines={5}
            />
            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>County</Text>
            <Select
              options={[{ value: '', label: 'Select county' }, ...KENYA_COUNTIES.map((c) => ({ value: c, label: c }))]}
              value={county}
              onChange={(v) => {
                setCounty(v);
                setArea('');
              }}
            />
            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Area / estate</Text>
            <Select
              options={[{ value: '', label: 'Select area' }, ...areas.map((a) => ({ value: a, label: a }))]}
              value={area}
              onChange={setArea}
            />
            <Input label="Street / landmark" required value={address} onChangeText={setAddress} placeholder="e.g. Off Ngong Road, next to Prestige Plaza" />
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Price (KES)</Text>
                <Input value={price} onChangeText={(v) => setPrice(v.replace(/[^0-9]/g, ''))} keyboardType="number-pad" placeholder="65000" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Frequency</Text>
                <Select options={freqOptions} value={priceFrequency} onChange={setPriceFrequency} />
              </View>
            </View>
          </>
        )}

        {/* Step 3 — Details */}
        {step === 2 && (
          <>
            <Text style={[styles.title, { color: theme.colors.text }]}>Property details</Text>
            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Bedrooms</Text>
            <Select
              options={[{ value: '', label: 'Not specified' }, ...BED_OPTIONS]}
              value={bedrooms}
              onChange={setBedrooms}
            />
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Bathrooms</Text>
                <Input value={bathrooms} onChangeText={(v) => setBathrooms(v.replace(/[^0-9]/g, ''))} keyboardType="number-pad" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Size (sqm)</Text>
                <Input value={size} onChangeText={setSize} keyboardType="number-pad" />
              </View>
            </View>
            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Furnished</Text>
            <Select
              options={[
                { value: '', label: 'Not specified' },
                { value: 'furnished', label: 'Furnished' },
                { value: 'partial', label: 'Partly furnished' },
                { value: 'unfurnished', label: 'Unfurnished' },
              ]}
              value={furnished}
              onChange={setFurnished}
            />
            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Amenities</Text>
            <View style={styles.chipWrap}>
              {AMENITIES.map((amenity) => (
                <Chip
                  key={amenity.key}
                  label={amenity.label}
                  size="sm"
                  active={amenities.includes(amenity.key)}
                  onPress={() =>
                    setAmenities((prev) =>
                      prev.includes(amenity.key) ? prev.filter((a) => a !== amenity.key) : [...prev, amenity.key]
                    )
                  }
                />
              ))}
            </View>
          </>
        )}

        {/* Step 4 — Photos */}
        {step === 3 && (
          <>
            <Text style={[styles.title, { color: theme.colors.text }]}>Photos</Text>
            <Text style={{ color: theme.colors.mutedForeground, fontSize: 13.5 }}>
              Listings with clear photos get more viewings. The first photo becomes the cover. Max 10.
            </Text>
            <View style={styles.photoActions}>
              <Button title="Choose photos" variant="outline" onPress={pickPhotos} leftIcon={<CameraIcon color={theme.colors.primary} size={16} />} />
              <Button title="Take a photo" variant="outline" onPress={takePhoto} />
            </View>
            <View style={styles.photoGrid}>
              {photos.map((uri, index) => (
                <View key={`${uri}-${index}`} style={styles.photoTile}>
                  <Image source={{ uri }} style={styles.photoPreview} resizeMode="cover" />
                  <TouchableOpacity
                    style={styles.photoRemove}
                    onPress={() => setPhotos((prev) => prev.filter((_, i) => i !== index))}
                  >
                    <CloseIcon color="#FFFFFF" size={14} />
                  </TouchableOpacity>
                  {index === 0 && (
                    <View style={styles.coverTag}>
                      <Text style={{ color: '#FFFFFF', fontSize: 9.5, fontWeight: '700' }}>COVER</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </>
        )}

        {/* Step 5 — Contact & review */}
        {step === 4 && (
          <>
            <Text style={[styles.title, { color: theme.colors.text }]}>Contact & review</Text>
            <Input label="Contact name" required value={contactName} onChangeText={setContactName} />
            <Input label="Phone" required value={phone} onChangeText={setPhone} placeholder="07XX XXX XXX" keyboardType="phone-pad" error={phone.length > 4 && !isValidPhone(phone) ? 'Enter a valid Kenyan number' : undefined} />
            <Input label="WhatsApp (optional)" value={whatsapp} onChangeText={setWhatsapp} placeholder="Same as phone if empty" keyboardType="phone-pad" />
            <Input label="Email" required value={contactEmail} onChangeText={setContactEmail} keyboardType="email-address" autoCapitalize="none" />

            <View style={[styles.summary, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
              <Text style={{ color: theme.colors.mutedForeground, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                Review
              </Text>
              <Text style={{ color: theme.colors.text, fontWeight: '700' }}>{title || 'Your listing'}</Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>
                {CATEGORIES[category as CategoryKey]?.label ?? ''} · {county}
                {area ? `, ${area}` : ''} · KES {Number(price || 0).toLocaleString('en-KE')} {freqOptions.find((f) => f.value === priceFrequency)?.label ?? ''}
              </Text>
              <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>
                {photos.length} photo{photos.length === 1 ? '' : 's'} · {amenities.length} amenities
              </Text>
              <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>
                Every listing is reviewed before it goes live (about 2 hours). The first listing is free.
              </Text>
            </View>

            <TouchableOpacity style={styles.consentRow} onPress={() => setAgree((v) => !v)}>
              <View
                style={[
                  styles.checkbox,
                  { borderColor: agree ? theme.colors.primary : theme.colors.border, backgroundColor: agree ? theme.colors.primary : 'transparent' },
                ]}
              >
                {agree && <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>✓</Text>}
              </View>
              <Text style={{ color: theme.colors.text, flex: 1, fontSize: 13.5, lineHeight: 20 }}>
                I have read and agree to the Terms of Service and Privacy Policy, and the details above are accurate.
              </Text>
            </TouchableOpacity>

            {uploading && (
              <View style={styles.uploading}>
                <ActivityIndicator color={theme.colors.primary} />
                <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>Uploading photos...</Text>
              </View>
            )}

            <Button title={submitting ? 'Submitting...' : 'Submit listing'} size="lg" loading={submitting} onPress={submit} disabled={!stepValid} />
          </>
        )}

        {/* Nav */}
        <View style={styles.navRow}>
          {step > 0 ? (
            <Button title="Back" variant="outline" onPress={() => setStep((s) => s - 1)} style={{ flex: 1 }} />
          ) : (
            <Button title="Cancel" variant="ghost" onPress={() => router.back()} style={{ flex: 1 }} />
          )}
          {step < 4 ? (
            <Button title="Continue" onPress={() => setStep((s) => s + 1)} disabled={!stepValid} style={{ flex: 2 }} />
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  progress: { flexDirection: 'row', justifyContent: 'space-between', padding: 16 },
  progressItem: { alignItems: 'center', gap: 4, flex: 1 },
  progressDot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, paddingTop: 0, gap: 14, paddingBottom: 80 },
  title: { fontSize: 22, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  optionCard: { borderWidth: 1.5, borderRadius: 14, padding: 16, gap: 4 },
  fieldLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 6 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', gap: 12 },
  photoActions: { flexDirection: 'row', gap: 10 },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photoTile: { width: 96, height: 96, position: 'relative' },
  photoPreview: { width: 96, height: 96, borderRadius: 10 },
  photoRemove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverTag: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(15,110,86,0.9)',
  },
  summary: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 4 },
  consentRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  uploading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  navRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
});