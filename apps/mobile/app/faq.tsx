/**
 * FAQ — mirrors the website's /faq help centre with search.
 */

import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Card, Chip, Button } from '@nyumba254/ui';

interface FaqItem {
  q: string;
  a: string;
}

const CATEGORIES: Array<{ id: string; title: string; items: FaqItem[] }> = [
  {
    id: 'getting-started',
    title: 'Getting started',
    items: [
      { q: 'What is Nyumba254?', a: 'A Kenyan property platform where you can browse listings, chat with listers, and request viewings before paying anything.' },
      { q: 'Do I need an account to browse?', a: 'No. Browsing, saving listings, messaging and requesting viewings all work without an account. An account is only needed to post listings and manage them.' },
      { q: 'Which areas are covered?', a: 'All 47 counties, with the deepest coverage in Kisumu, Nairobi and Mombasa.' },
      { q: 'Is Nyumba254 free for buyers?', a: 'Yes. Browsing, saving, chatting and requesting viewings are free. Only listers pay for listings, and their first listing is free.' },
    ],
  },
  {
    id: 'buyers',
    title: 'For buyers & renters',
    items: [
      { q: 'How do I message a lister?', a: 'Open a listing and tap Message lister. The chat appears in your inbox, and you do not have to share your phone number.' },
      { q: 'Can I enquire without an account?', a: 'Yes — give your name and phone on the listing page, or send an enquiry from the listing detail screen.' },
      { q: 'How do saved listings work?', a: 'Tap the heart on any listing. Your shortlist is kept on this device; sign in to sync it across devices.' },
      { q: 'What is a viewing fee?', a: 'Some listers charge a fee for viewing. It is always shown on the listing before you contact them, and is paid to the lister at the property. Nyumba254 never collects it.' },
      { q: 'Can I compare listings?', a: 'Yes — select listings on the browse screen and compare price, location, amenities and details side by side.' },
      { q: 'Can I get alerts for a search?', a: 'Yes. Set an alert from the browse screen and we will email you when matching listings appear.' },
    ],
  },
  {
    id: 'sellers',
    title: 'Posting a listing',
    items: [
      { q: 'How do I post a listing?', a: 'Tap Post in the tab bar and follow the five steps: type, basics, details, photos and contact. Your first listing is free (a 14-day trial).' },
      { q: 'How long does review take?', a: 'Usually about two hours. You cannot edit a listing while it is under review.' },
      { q: 'Do listings expire?', a: 'Listings do not expire until they are sold, occupied, or removed. Paid listings have a standard duration (60 days standard, 90 days featured) that you can renew.' },
      { q: 'What are the fees?', a: 'Standard KES 800 for 60 days, Featured KES 2,500 for 90 days. Featured listings get priority placement, up to 15 photos and a gold badge. Premium and Elite plans cover listing fees.' },
      { q: 'How do I get verified?', a: 'Account → Verification center. Upload the front and back of your national ID; review takes up to 24 hours.' },
      { q: 'Can I pause or renew a listing?', a: 'Yes — from the dashboard you can pause, renew, feature, and mark listings as occupied or sold.' },
    ],
  },
  {
    id: 'payments',
    title: 'Payments & fees',
    items: [
      { q: 'How do I pay for a listing?', a: 'By M-Pesa. After you submit a listing, an STK push is sent to your phone and you enter your own PIN.' },
      { q: 'What if my listing is rejected?', a: 'The fee is refunded in full within three business days. Approved listings are non-refundable.' },
      { q: 'Are there commissions on deals?', a: 'None. Nyumba254 takes 0% commission on rent or sale. You keep everything.' },
      { q: 'What is a trial?', a: 'Your first listing runs free for 14 days.' },
      { q: 'Can I get an invoice?', a: 'Yes — receipts are in your dashboard payments page, and we email M-Pesa confirmations.' },
      { q: 'Do you collect viewing fees?', a: 'Never. Viewing fees are paid directly to the lister at the property, and the policy is on the Viewing Fee Policy page.' },
    ],
  },
  {
    id: 'account',
    title: 'Account & security',
    items: [
      { q: 'How do I change my account type?', a: 'Dashboard → Settings → Your role. You can change it, and recent changes are shown on your profile.' },
      { q: 'I forgot my password', a: 'Use Forgot your password on the sign-in screen and we will email you a reset link that expires in one hour.' },
      { q: 'How do I delete my account?', a: 'Account → Delete my account in the app, or Profile → Danger Zone on the website.' },
      { q: 'Is my data safe?', a: 'Data is encrypted, stored on SOC 2 servers, and we never sell it. Full details are in the Privacy Policy.' },
    ],
  },
  {
    id: 'safety',
    title: 'Trust & safety',
    items: [
      { q: 'How do I know a listing is real?', a: 'Every listing is reviewed before it goes live. Identity-verified listers carry a badge — but verify the property itself with a viewing.' },
      { q: 'What if a lister asks for a deposit before viewing?', a: 'Do not pay. Report the listing from the listing page. Viewing fees are only for viewing, and only at the property.' },
      { q: 'How do I report a listing or lister?', a: 'Open the listing and use Report, or use the report option on a lister’s page. Our team reviews every report.' },
    ],
  },
];

export default function FaqScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!query.trim()) return CATEGORIES;
    const q = query.toLowerCase();
    return CATEGORIES.map((category) => ({
      ...category,
      items: category.items.filter(
        (item) => item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
      ),
    })).filter((category) => category.items.length > 0);
  }, [query]);

  const total = filtered.reduce((sum, c) => sum + c.items.length, 0);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Help & FAQ</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search questions..."
          placeholderTextColor={theme.colors.mutedForeground}
          style={[styles.search, { backgroundColor: theme.colors.card, borderColor: theme.colors.border, color: theme.colors.text }]}
        />
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>
          {total} question{total === 1 ? '' : 's'} found
        </Text>
      </View>

      <View style={styles.chipWrap}>
        {CATEGORIES.map((c) => (
          <Chip key={c.id} label={`${c.title} (${c.items.length})`} size="sm" />
        ))}
      </View>

      {filtered.map((category) => (
        <Card key={category.id} style={{ gap: 8 }}>
          <Text style={[styles.categoryTitle, { color: theme.colors.text }]}>{category.title}</Text>
          {category.items.map((item) => {
            const key = `${category.id}:${item.q}`;
            return (
              <TouchableOpacity key={key} onPress={() => setOpen(open === key ? null : key)} activeOpacity={0.8}>
                <View style={styles.row}>
                  <Text style={{ color: theme.colors.text, fontWeight: '600', flex: 1, fontSize: 14, lineHeight: 20 }}>{item.q}</Text>
                  <Text style={{ color: theme.colors.primary, fontSize: 16, transform: [{ rotate: open === key ? '45deg' : '0deg' }] }}>+</Text>
                </View>
                {open === key && (
                  <Text style={{ color: theme.colors.textSecondary, fontSize: 13.5, lineHeight: 21, marginTop: 6 }}>{item.a}</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </Card>
      ))}

      {filtered.length === 0 && (
        <Card style={{ gap: 10 }}>
          <Text style={{ color: theme.colors.text, fontWeight: '600' }}>No answers found for "{query}"</Text>
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 13.5 }}>
            Try different words, or contact our team — we reply fast.
          </Text>
          <Button title="Contact our team" onPress={() => router.push('/contact')} />
        </Card>
      )}

      <Button title="Trust & Safety" variant="outline" onPress={() => router.push('/policies/trust-and-safety')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 80 },
  header: { gap: 10 },
  title: { fontSize: 26, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  search: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryTitle: { fontSize: 16, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 8 },
});