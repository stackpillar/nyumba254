/**
 * Listings Screen - Browse / Search
 * Mirrors the website's /listings filter contract:
 * category, freq, county, areas, minPrice, maxPrice, beds, furn, amen,
 * q, sort, occ, listedBy, viewingFee.
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@nyumba254/ui';
import { ListingCard, Chip, SkeletonListing, Empty, Button, Select, Input } from '@nyumba254/ui';
import {
  searchPublicListings,
  getPublicStats,
  type SearchFilters,
} from '@nyumba254/core';
import { CATEGORIES, AMENITIES, KENYA_COUNTIES, AREAS_BY_COUNTY } from '@nyumba254/core';
import { useSession } from '../../lib/session';

const PAGE_SIZE = 12;

const BED_OPTIONS = [
  { value: '', label: 'Any beds' },
  { value: '0', label: 'Studio' },
  { value: '1', label: '1 bed' },
  { value: '2', label: '2 beds' },
  { value: '3', label: '3 beds' },
  { value: '4', label: '4+ beds' },
];

const FREQ_OPTIONS = [
  { value: '', label: 'Any frequency' },
  { value: 'month', label: 'Monthly' },
  { value: 'night', label: 'Nightly' },
  { value: 'week', label: 'Weekly' },
  { value: 'term', label: 'Per term' },
  { value: 'once', label: 'One-time (sale)' },
];

const FURNISH_OPTIONS = [
  { value: '', label: 'Any furnishing' },
  { value: 'furnished', label: 'Furnished' },
  { value: 'unfurnished', label: 'Unfurnished' },
];

const LISTED_BY_OPTIONS = [
  { value: '', label: 'Any lister' },
  { value: 'verified_owner', label: 'Verified owners' },
  { value: 'other_listers', label: 'Agents, caretakers & companies' },
];

const VIEWING_FEE_OPTIONS = [
  { value: '', label: 'Any viewing fee' },
  { value: 'free', label: 'Free viewing' },
  { value: '500', label: 'Up to KES 500' },
  { value: '1000', label: 'Up to KES 1,000' },
  { value: '2000', label: 'Up to KES 2,000' },
];

const SORT_OPTIONS = [
  { value: '', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'featured', label: 'Featured first' },
];

const EMPTY_FILTERS: SearchFilters = {
  q: '',
  category: '',
  freq: '',
  county: '',
  minPrice: '',
  maxPrice: '',
  beds: '',
  furn: '',
  listedBy: '',
  viewingFee: '',
  sort: '',
  occ: false,
  amen: [],
  areas: [],
};

export default function ListingsScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string; county?: string; q?: string; sort?: string }>();
  const { isSaved, toggleSaved } = useSession();

  const [filters, setFilters] = useState<SearchFilters>(EMPTY_FILTERS);
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draft, setDraft] = useState<SearchFilters>(EMPTY_FILTERS);
  const [areas, setAreas] = useState<string[]>([]);

  // Apply deep-linked params (category chips, county) once.
  useEffect(() => {
    const next: SearchFilters = { ...EMPTY_FILTERS };
    if (params.category) next.category = params.category;
    if (params.county) next.county = params.county;
    if (params.sort) next.sort = params.sort;
    setFilters(next);
    setQuery(params.q ?? '');
  }, [params.category, params.county, params.q, params.sort]);

  const activeCount = useMemo(() => {
    let n = 0;
    if (filters.category) n++;
    if (filters.freq) n++;
    if (filters.county) n++;
    if (filters.areas.length) n++;
    if (filters.minPrice || filters.maxPrice) n++;
    if (filters.beds) n++;
    if (filters.furn) n++;
    if (filters.listedBy) n++;
    if (filters.viewingFee) n++;
    if (filters.occ) n++;
    if (filters.amen.length) n++;
    return n;
  }, [filters]);

  const load = useCallback(
    async (pageNum: number, replace: boolean) => {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);
      try {
        const res = await searchPublicListings(
          { ...filters, q: query.trim() },
          pageNum,
          PAGE_SIZE
        );
        setRows((prev) => (replace ? res.rows : [...prev, ...res.rows]));
        setTotal(res.total);
        setPage(pageNum);
      } catch {
        if (replace) setRows([]);
      } finally {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [filters, query]
  );

  useEffect(() => {
    load(1, true);
  }, [load]);

  const openFilters = () => {
    setDraft({ ...filters, areas: [...filters.areas], amen: [...filters.amen] });
    setAreas(draft.county ? AREAS_BY_COUNTY[draft.county] ?? [] : []);
    setFiltersOpen(true);
  };

  const toggleAmenity = (key: string) => {
    setDraft((prev) => ({
      ...prev,
      amen: prev.amen.includes(key) ? prev.amen.filter((a) => a !== key) : [...prev.amen, key],
    }));
  };

  const toggleArea = (area: string) => {
    setDraft((prev) => ({
      ...prev,
      areas: prev.areas.includes(area)
        ? prev.areas.filter((a) => a !== area)
        : [...prev.areas, area],
    }));
  };

  const applyFilters = () => {
    setFilters({ ...draft, areas: [...draft.areas], amen: [...draft.amen] });
    setFiltersOpen(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Search bar */}
      <View style={[styles.searchBar, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search area, keyword, title..."
          placeholderTextColor={theme.colors.mutedForeground}
          style={[styles.input, { color: theme.colors.text, backgroundColor: theme.colors.muted }]}
          returnKeyType="search"
          onSubmitEditing={() => load(1, true)}
        />
        <TouchableOpacity
          style={[styles.filterButton, { borderColor: theme.colors.border }]}
          onPress={openFilters}
        >
          <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>
            Filters{activeCount ? ` (${activeCount})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Category chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipBar} contentContainerStyle={styles.chipContent}>
        <Chip
          label="All"
          active={!filters.category}
          onPress={() => setFilters((prev) => ({ ...prev, category: '' }))}
        />
        {(Object.keys(CATEGORIES) as Array<keyof typeof CATEGORIES>).map((key) => (
          <Chip
            key={key}
            label={CATEGORIES[key].label}
            active={filters.category === key}
            onPress={() => setFilters((prev) => ({ ...prev, category: prev.category === key ? '' : key }))}
          />
        ))}
      </ScrollView>

      {/* Result count + sort */}
      <View style={styles.toolbar}>
        <Text style={{ color: theme.colors.mutedForeground, fontSize: 13 }}>
          {loading ? 'Searching...' : `${total} listing${total === 1 ? '' : 's'}`}
        </Text>
        <View style={styles.sortWrap}>
          <Select
            options={SORT_OPTIONS}
            value={filters.sort}
            onChange={(v) => setFilters((prev) => ({ ...prev, sort: v }))}
            size="sm"
            style={styles.sortSelect}
          />
        </View>
      </View>

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={rows}
        keyExtractor={(l) => l.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load(1, true);
            }}
            tintColor={theme.colors.primary}
          />
        }
        renderItem={({ item }) => (
          <ListingCard
            listing={item}
            onPress={() => router.push({ pathname: '/listing/[id]', params: { id: item.id } })}
            onSave={() => toggleSaved(item.id)}
            isSaved={isSaved(item.id)}
            showActions={false}
          />
        )}
        ListEmptyComponent={
          loading ? (
            <View>
              {[1, 2, 3].map((i) => (
                <SkeletonListing key={i} />
              ))}
            </View>
          ) : (
            <Empty
              title="No listings found"
              text="Try widening your filters or searching a different area."
              action={
                <Button
                  title="Clear filters"
                  variant="outline"
                  size="sm"
                  onPress={() => {
                    setFilters(EMPTY_FILTERS);
                    setQuery('');
                  }}
                />
              }
            />
          )
        }
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator style={{ padding: 16 }} color={theme.colors.primary} />
          ) : rows.length > 0 && rows.length < total ? (
            <Button
              title="Load more"
              variant="outline"
              onPress={() => load(page + 1, false)}
              style={{ margin: 16 }}
            />
          ) : null
        }
      />

      {/* Filters modal */}
      <Modal visible={filtersOpen} animationType="slide" onRequestClose={() => setFiltersOpen(false)}>
        <View style={[styles.modalContainer, { backgroundColor: theme.colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: theme.colors.border }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Filters</Text>
            <TouchableOpacity onPress={() => setFiltersOpen(false)}>
              <Text style={{ color: theme.colors.primary, fontWeight: '600' }}>Close</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Search</Text>
            <Input
              value={draft.q}
              onChangeText={(v: string) => setDraft((prev) => ({ ...prev, q: v }))}
              placeholder="Keyword, area, title..."
            />

            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Category</Text>
            <Select
              options={[
                { value: '', label: 'All categories' },
                ...Object.entries(CATEGORIES).map(([value, v]) => ({ value, label: v.label })),
              ]}
              value={draft.category}
              onChange={(v) => setDraft((prev) => ({ ...prev, category: v }))}
            />

            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Frequency</Text>
            <Select
              options={FREQ_OPTIONS}
              value={draft.freq}
              onChange={(v) => setDraft((prev) => ({ ...prev, freq: v }))}
            />

            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>County</Text>
            <Select
              options={[{ value: '', label: 'All counties' }, ...KENYA_COUNTIES.map((c) => ({ value: c, label: c }))]}
              value={draft.county}
              onChange={(v) => {
                setDraft((prev) => ({ ...prev, county: v, areas: [] }));
                setAreas(v ? AREAS_BY_COUNTY[v] ?? [] : []);
              }}
            />

            {areas.length > 0 && (
              <>
                <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>
                  Areas ({draft.areas.length} selected)
                </Text>
                <View style={styles.chipWrap}>
                  {areas.slice(0, 12).map((area) => (
                    <Chip
                      key={area}
                      label={area}
                      size="sm"
                      active={draft.areas.includes(area)}
                      onPress={() => toggleArea(area)}
                    />
                  ))}
                </View>
              </>
            )}

            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Bedrooms</Text>
            <Select options={BED_OPTIONS} value={draft.beds} onChange={(v) => setDraft((prev) => ({ ...prev, beds: v }))} />

            <View style={styles.row}>
              <View style={styles.flex}>
                <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Min price</Text>
                <Input
                  value={draft.minPrice}
                  onChangeText={(v) => setDraft((prev) => ({ ...prev, minPrice: v.replace(/[^0-9]/g, '') }))}
                  placeholder="0"
                  keyboardType="number-pad"
                />
              </View>
              <View style={styles.flex}>
                <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Max price</Text>
                <Input
                  value={draft.maxPrice}
                  onChangeText={(v) => setDraft((prev) => ({ ...prev, maxPrice: v.replace(/[^0-9]/g, '') }))}
                  placeholder="Any"
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Furnishing</Text>
            <Select options={FURNISH_OPTIONS} value={draft.furn} onChange={(v) => setDraft((prev) => ({ ...prev, furn: v }))} />

            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Listed by</Text>
            <Select
              options={LISTED_BY_OPTIONS}
              value={draft.listedBy}
              onChange={(v) => setDraft((prev) => ({ ...prev, listedBy: v }))}
            />

            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Viewing fee</Text>
            <Select
              options={VIEWING_FEE_OPTIONS}
              value={draft.viewingFee}
              onChange={(v) => setDraft((prev) => ({ ...prev, viewingFee: v }))}
            />

            <Text style={[styles.fieldLabel, { color: theme.colors.mutedForeground }]}>Amenities</Text>
            <View style={styles.chipWrap}>
              {AMENITIES.map((a) => (
                <Chip
                  key={a.key}
                  label={a.label}
                  size="sm"
                  active={draft.amen.includes(a.key)}
                  onPress={() => toggleAmenity(a.key)}
                />
              ))}
            </View>

            <View style={styles.checkboxRow}>
              <Chip
                label="Include occupied / sold"
                active={draft.occ}
                onPress={() => setDraft((prev) => ({ ...prev, occ: !prev.occ }))}
              />
            </View>
          </ScrollView>

          <View style={[styles.modalFooter, { borderTopColor: theme.colors.border }]}>
            <Button
              title="Clear all"
              variant="outline"
              onPress={() => {
                setDraft(EMPTY_FILTERS);
                setAreas([]);
              }}
              style={{ flex: 1 }}
            />
            <Button title={`Show results`} onPress={applyFilters} style={{ flex: 2 }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  input: {
    flex: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  filterButton: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  chipBar: { maxHeight: 56 },
  chipContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 12,
  },
  sortWrap: { width: 190 },
  sortSelect: {},
  list: { flex: 1 },
  listContent: { padding: 16, paddingBottom: 120, gap: 16 },
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  modalBody: { padding: 16, gap: 10, paddingBottom: 40 },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 8,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  checkboxRow: { marginTop: 16 },
  row: { flexDirection: 'row', gap: 12 },
  flex: { flex: 1 },
});