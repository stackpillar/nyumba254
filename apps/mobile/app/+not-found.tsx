/**
 * Not Found — 404 screen (mirrors the website's 404 page).
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { Button } from '@nyumba254/ui';

export default function NotFoundScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.code, { color: theme.colors.primary }]}>404</Text>
      <Text style={[styles.title, { color: theme.colors.text }]}>This property doesn’t exist</Text>
      <Text style={{ color: theme.colors.mutedForeground, fontSize: 14, textAlign: 'center', lineHeight: 21 }}>
        The listing may have been removed, sold, or the link is broken.
      </Text>

      <View style={styles.searchRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search listings..."
          placeholderTextColor={theme.colors.mutedForeground}
          style={[styles.input, { backgroundColor: theme.colors.card, borderColor: theme.colors.border, color: theme.colors.text }]}
          returnKeyType="search"
          onSubmitEditing={() => router.push({ pathname: '/(tabs)/listings', params: { q: query } })}
        />
      </View>

      <View style={styles.buttons}>
        <Button title="Go to homepage" onPress={() => router.push('/(tabs)')} />
        <Button title="Browse all listings" variant="outline" onPress={() => router.push('/(tabs)/listings')} />
      </View>

      <View style={styles.links}>
        {[
          ['List your property', () => router.push('/(tabs)/post-listing')],
          ['How it works', () => router.push('/how-it-works')],
          ['Contact us', () => router.push('/contact')],
          ['Help & FAQ', () => router.push('/faq')],
        ].map(([label, onPress]) => (
          <TouchableOpacity key={String(label)} onPress={onPress as () => void}>
            <Text style={{ color: theme.colors.primary, fontWeight: '600', fontSize: 13.5 }}>{String(label)} →</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 },
  code: { fontSize: 64, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  title: { fontSize: 22, fontWeight: '700', textAlign: 'center' },
  searchRow: { alignSelf: 'stretch', marginTop: 12 },
  input: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  buttons: { alignSelf: 'stretch', gap: 10, marginTop: 8 },
  links: { alignSelf: 'stretch', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16, marginTop: 12 },
});