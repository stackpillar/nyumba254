/**
 * ArticlePage — shared renderer for the website's static info pages
 * (terms, privacy, policies, FAQ-style sections).
 */

import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '@nyumba254/ui';

export interface ArticleSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export function ArticlePage({
  title,
  intro,
  updated,
  sections,
}: {
  title: string;
  intro?: string;
  updated?: string;
  sections: ArticleSection[];
}) {
  const theme = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
        {updated ? (
          <Text style={{ color: theme.colors.mutedForeground, fontSize: 12.5 }}>Last updated: {updated}</Text>
        ) : null}
        {intro ? <Text style={[styles.intro, { color: theme.colors.textSecondary }]}>{intro}</Text> : null}
      </View>

      {sections.map((section, i) => (
        <View key={section.heading} style={styles.section}>
          <Text style={[styles.sectionHeading, { color: theme.colors.text }]}>
            {i + 1}. {section.heading}
          </Text>
          {(section.paragraphs ?? []).map((p) => (
            <Text key={p} style={[styles.paragraph, { color: theme.colors.textSecondary }]}>
              {p}
            </Text>
          ))}
          {(section.bullets ?? []).map((bullet) => (
            <View key={bullet} style={styles.bulletRow}>
              <Text style={{ color: theme.colors.primary }}>•</Text>
              <Text style={[styles.bullet, { color: theme.colors.textSecondary }]}>{bullet}</Text>
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 60, gap: 20 },
  header: { gap: 6 },
  title: { fontSize: 24, fontWeight: '700', fontFamily: 'PlayfairDisplay_700Bold' },
  intro: { fontSize: 14.5, lineHeight: 22 },
  section: { gap: 8 },
  sectionHeading: { fontSize: 16, fontWeight: '700', color: '#1A1A18' },
  paragraph: { fontSize: 14, lineHeight: 23 },
  bulletRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  bullet: { fontSize: 14, lineHeight: 23, flex: 1 },
});