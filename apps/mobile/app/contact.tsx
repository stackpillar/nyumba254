/**
 * Contact — mirrors the website's /contact page (form posts into enquiries).
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking, TextInput } from 'react-native';
import { useTheme } from '@nyumba254/ui';
import { Card, Button, Input, Chip } from '@nyumba254/ui';
import { getBrowserClient, KENYA_COUNTIES } from '@nyumba254/core';
import { useToast } from '../components/Toast';

const SUBJECTS = ['Listing help', 'Payment issue', 'Report a listing', 'Partnership', 'Other'];

const FAQ_ITEMS = [
  ['How do I post a listing?', 'Tap Post in the tab bar, follow the five steps, and we review it within about two hours. Your first listing is free.'],
  ['How do I contact a seller?', 'Open a listing and tap Message lister — chats are private and you do not have to share your phone number.'],
  ['Do I need an account to browse?', 'No. Browsing, saving listings, chatting and requesting viewings all work without an account.'],
  ['Why was my listing rejected?', 'We email the reason. Common causes are duplicate listings, photos that are not of the property, or missing details.'],
  ['How do viewing fees work?', 'The lister sets a fee, shown on the listing before you contact them, paid at the property. Nyumba254 never collects it.'],
  ['How do I delete my account?', 'Account → Delete my account in the app, or Profile → Danger Zone on the website.'],
];

export default function ContactScreen() {
  const theme = useTheme();
  const { showToast } = useToast();

  const [subject, setSubject] = useState(SUBJECTS[0]!);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [county, setCounty] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const submit = async () => {
    if (!name.trim() || !email.trim() || message.trim().length < 10) {
      showToast('Add your name, email and a message (at least 10 characters)', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const client = getBrowserClient();
      await (client as any).from('enquiries').insert({
        buyer_name: name.trim(),
        buyer_email: email.trim(),
        buyer_phone: phone.trim() || null,
        message: `[Contact form · ${subject}${county ? ` · ${county}` : ''}]\n${message.trim()}`,
      });
      setSent(true);
      showToast('Message sent', 'success');
    } catch (e: any) {
      showToast(String(e?.message ?? 'Could not send the message'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>We’re here to help</Text>
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 14, lineHeight: 21 }}>
          WhatsApp is the fastest way to reach us. Email works for anything that needs attachments.
        </Text>
      </View>

      <Card style={{ gap: 12 }}>
        <Button title="WhatsApp us — 30 min reply" variant="outline" onPress={() => Linking.openURL('https://wa.me/254739348560?text=Hello%20Nyumba254%2C%20I%20need%20help%20with...')} />
        <Button title="Email us — hello@nyumba254.co.ke" variant="outline" onPress={() => Linking.openURL('mailto:hello@nyumba254.co.ke')} />
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>
          WhatsApp: 8am–8pm · Email: within 24 hours · Contact form: within 4 hours · Serving all of Kenya
        </Text>
      </Card>

      {/* FAQ */}
      <Card style={{ gap: 10 }}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Frequently asked questions</Text>
        {FAQ_ITEMS.map(([question, answer], i) => (
          <TouchableOpacity key={question} onPress={() => setOpenFaq(openFaq === i ? null : i)} activeOpacity={0.8}>
            <View style={styles.faqRow}>
              <Text style={{ color: theme.colors.text, fontWeight: '600', flex: 1, fontSize: 14 }}>{question}</Text>
              <Text style={{ color: theme.colors.primary, fontSize: 16, transform: [{ rotate: openFaq === i ? '45deg' : '0deg' }] }}>+</Text>
            </View>
            {openFaq === i && (
              <Text style={{ color: theme.colors.textSecondary, fontSize: 13.5, lineHeight: 21, marginTop: 6 }}>{answer}</Text>
            )}
          </TouchableOpacity>
        ))}
      </Card>

      {/* Contact form */}
      <Card style={{ gap: 12 }}>
        {sent ? (
          <View style={{ gap: 12 }}>
            <Text style={{ color: theme.colors.text, fontWeight: '700', fontSize: 16 }}>Message sent!</Text>
            <Text style={{ color: theme.colors.mutedForeground, fontSize: 13.5 }}>
              We’ve received your message and will reply to {email}.
            </Text>
            <Button title="Send another message" variant="outline" onPress={() => setSent(false)} />
          </View>
        ) : (
          <>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Contact form</Text>
            <View style={styles.chipWrap}>
              {SUBJECTS.map((s) => (
                <Chip key={s} label={s} size="sm" active={subject === s} onPress={() => setSubject(s)} />
              ))}
            </View>
            <Input label="Full name" required value={name} onChangeText={setName} />
            <Input label="Email address" required value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            <Input label="Phone (optional)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Which county is this about?</Text>
            <View style={styles.countyBox}>
              <TextInput
                value={county}
                onChangeText={setCounty}
                placeholder="Optional — e.g. Nairobi"
                placeholderTextColor={theme.colors.mutedForeground}
                style={{ color: theme.colors.text, fontSize: 14, flex: 1 }}
              />
            </View>
            <Input
              label="Message"
              required
              value={message}
              onChangeText={setMessage}
              placeholder="Tell us what you need help with..."
              multiline
              numberOfLines={5}
            />
            <Button title={submitting ? 'Sending...' : 'Send message'} loading={submitting} onPress={submit} />
          </>
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 80 },
  header: { gap: 6 },
  title: { fontSize: 26, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  sectionTitle: { fontSize: 18, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  faqRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  fieldLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  countyBox: {
    borderWidth: 1.5,
    borderColor: '#E0DED8',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
});