/**
 * Listings API - Typed wrappers around Supabase queries and RPCs
 */

import { getServiceClient, getBrowserClient } from '../lib/supabase';
import type {
  Listing,
  ListingWithRelations,
  EnrichedListing,
  SearchFilters,
  PaginatedResponse,
  Database,
} from '../types';

export type { Listing, ListingWithRelations, EnrichedListing, SearchFilters, PaginatedResponse, Database };

const LISTING_SELECT = `
  *,
  listing_photos(*),
  listing_videos(*),
  profiles:public_account_profiles(
    id,
    full_name,
    identity_verified,
    verification_status,
    account_type,
    verified_role,
    page_handle,
    page_visibility
  )
`;

/**
 * Sanitize search query for full-text search
 */
function safeQuery(q: string): string {
  return q
    .replace(/[,()%_\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Convert database listing to enriched listing with computed fields
 */
export function enrichListing(listing: ListingWithRelations): EnrichedListing {
  const l = listing as any;
  const photos = l.listing_photos ?? [];
  const sortedPhotos = [...photos].sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0));
  const coverPhoto = sortedPhotos.find((p: any) => p.is_cover) ?? sortedPhotos[0] ?? null;

  const listedByType = l.listed_by_type ?? l.profiles?.account_type ?? '';
  const currentRole = l.profiles?.account_type;
  const roleChanged = !!listedByType && !!currentRole && currentRole !== listedByType;
  const roleVerified = !!listedByType && !roleChanged && l.profiles?.verified_role === listedByType;

  const roleLabels: Record<string, string> = {
    buyer: 'Tenant / Buyer',
    owner: 'Direct from owner',
    landlord: 'Direct from owner',
    caretaker: 'Caretaker',
    agent: 'Agent',
    company: 'Company',
    seller: 'Lister',
  };

  const shortRoleLabels: Record<string, string> = {
    buyer: 'Tenant',
    owner: 'Owner',
    landlord: 'Owner',
    caretaker: 'Caretaker',
    agent: 'Agent',
    company: 'Company',
    seller: 'Lister',
  };

  const freqLabels: Record<string, string> = {
    month: '/mo',
    night: '/night',
    week: '/week',
    term: '/term',
    semester: '/semester',
    once: '',
  };

  const category = l.category;
  const isBoarding = category === 'boarding';
  const pricePrefix = isBoarding ? 'From ' : '';
  const freqLabel = freqLabels[l.price_frequency as keyof typeof freqLabels] ?? '';
  const formattedPrice = `${pricePrefix}KES ${Number(l.price || 0).toLocaleString('en-KE')}${freqLabel}`;

  const feeLoaded = l.viewing_fee_status !== 'error' && l.public_viewing_fee != null;
  const fee = Number(l.public_viewing_fee) || 0;
  const viewingFeeText = feeLoaded
    ? fee > 0
      ? `Viewing KES ${fee.toLocaleString('en-KE')}`
      : 'Free viewing'
    : 'Viewing fee: confirm with the lister';

  return {
    ...listing,
    listing_photos: photos,
    listing_videos: l.listing_videos ?? [],
    coverPhoto,
    formattedPrice,
    roleText: {
      long: listedByType
        ? `${roleLabels[listedByType] ?? 'Lister'}${roleChanged ? ' (role changed, not verified)' : roleVerified ? ' · identity checked' : ' (not verified)'}`
        : 'Lister (not verified)',
      short: listedByType
        ? `${shortRoleLabels[listedByType] ?? 'Lister'}${roleChanged ? ' · unverified' : roleVerified ? ' · checked' : ''}`
        : 'Lister',
      identityChecked: l.profiles?.identity_verified === true || l.profiles?.verification_status === 'verified',
    },
    viewingFeeText,
    isFreeViewing: feeLoaded && fee === 0,
  };
}

/**
 * Hydrate public viewing fees for listings (mirrors the website, which
 * never relies on a listings column for fees — fees are fetched via the
 * `get_public_viewing_fees` RPC).
 */
async function hydrateViewingFees(listings: any[]): Promise<any[]> {
  if (!listings.length) return listings;
  try {
    const fees = await getPublicViewingFees(listings.map((l) => l.id));
    return listings.map((l) => ({
      ...l,
      public_viewing_fee: fees.has(l.id) ? fees.get(l.id)! : null,
      viewing_fee_status: fees.has(l.id) ? 'loaded' : 'error',
    }));
  } catch {
    return listings;
  }
}

export async function searchListings(
  filters: SearchFilters,
  page = 1,
  pageSize = 12
): Promise<PaginatedResponse<EnrichedListing>> {
  const client = getBrowserClient();

  let query = (client as any)
    .from('listings')
    .select(LISTING_SELECT)
    .eq('status', 'active');

  if (filters.category) query = query.eq('category', filters.category);
  if (filters.freq) query = query.eq('price_frequency', filters.freq);
  if (filters.county) query = query.eq('county', filters.county);
  if (filters.areas?.length) query = query.in('area', filters.areas);
  if (filters.minPrice) query = query.gte('price', Number(filters.minPrice));
  if (filters.maxPrice) query = query.lte('price', Number(filters.maxPrice));
  if (filters.beds) {
    // details is jsonb — compare numerically (details->bedrooms without ->>)
    if (filters.beds === '4') query = query.gte('details->bedrooms', 4);
    else query = query.eq('details->bedrooms', Number(filters.beds));
  }
  if (filters.amen?.length) {
    for (const amenity of filters.amen) query = query.eq(amenity, true);
  }
  if (filters.listedBy) query = query.eq('listed_by_type', filters.listedBy);

  const q = safeQuery(filters.q || '');
  if (q) {
    query = query.or(
      `title.ilike.%${q}%,area.ilike.%${q}%,county.ilike.%${q}%,address.ilike.%${q}%,description.ilike.%${q}%`
    );
  }

  switch (filters.sort) {
    case 'price_asc':
      query = query.order('price', { ascending: true });
      break;
    case 'price_desc':
      query = query.order('price', { ascending: false });
      break;
    case 'oldest':
      query = query.order('created_at', { ascending: true });
      break;
    default:
      query = query.order('created_at', { ascending: false });
  }

  const from = (page - 1) * pageSize;
  query = query.range(from, from + pageSize - 1);

  const { data: matches, error } = await query;

  if (error) throw new Error(`Search failed: ${error.message}`);

  const rows = await hydrateViewingFees(matches ?? []);
  const count = rows.length;

  return {
    rows: rows.map(enrichListing),
    total: count,
    page,
    pageSize,
    hasMore: count === pageSize,
  };
}

export async function getLatestListings(limit = 8): Promise<EnrichedListing[]> {
  const client = getBrowserClient();

  const { data, error } = await (client as any)
    .from('listings')
    .select(LISTING_SELECT)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(`Failed to load latest listings: ${error.message}`);

  return ((data ?? []) as ListingWithRelations[]).map(enrichListing);
}

/**
 * Canonical public search — mirrors the website's listings page, which
 * searches through the `search_public_listing_ids` RPC and then fetches
 * the page rows by id.
 */
export async function searchPublicListings(
  filters: SearchFilters,
  page = 1,
  pageSize = 12
): Promise<PaginatedResponse<EnrichedListing>> {
  const client = getBrowserClient();

  const { data, error } = await (client as any).rpc('search_public_listing_ids', {
    p_category: filters.category || null,
    p_frequency: filters.freq || null,
    p_county: filters.county || null,
    p_areas: filters.areas?.length ? filters.areas : null,
    p_min_price: filters.minPrice ? Number(filters.minPrice) : null,
    p_max_price: filters.maxPrice ? Number(filters.maxPrice) : null,
    p_bedrooms: filters.beds ? Number(filters.beds) : null,
    p_furnished: filters.furn || null,
    p_amenities: filters.amen?.length ? filters.amen : null,
    p_search: safeQuery(filters.q || '') || null,
    p_include_occupied: !!filters.occ,
    p_lister_filter: filters.listedBy || null,
    p_viewing_fee_filter: filters.viewingFee || null,
    p_sort: filters.sort || null,
    p_map_ids: null,
    p_offset: (page - 1) * pageSize,
    p_limit: pageSize,
  });

  if (error) throw new Error(`Search failed: ${error.message}`);

  const hits = (data ?? []) as Array<{ listing_id: string; total_count?: number }>;
  const ids = hits.map((h) => h.listing_id);
  const total = Number(hits[0]?.total_count ?? hits.length);

  if (!ids.length) {
    return { rows: [], total: 0, page, pageSize, hasMore: false };
  }

  const { data: rows, error: rowsError } = await (client as any)
    .from('listings')
    .select(LISTING_SELECT)
    .in('id', ids);

  if (rowsError) throw new Error(`Search failed: ${rowsError.message}`);

  const byId = new Map(((rows ?? []) as any[]).map((l) => [l.id, l]));
  const ordered = ids.map((id) => byId.get(id)).filter(Boolean) as ListingWithRelations[];
  const hydrated = await hydrateViewingFees(ordered);

  return {
    rows: hydrated.map(enrichListing),
    total,
    page,
    pageSize,
    hasMore: page * pageSize < total,
  };
}

/** Fetch listings by id (order preserved), used by saved/recently-viewed lists. */
export async function getListingsByIds(ids: string[]): Promise<EnrichedListing[]> {
  if (!ids.length) return [];
  const client = getBrowserClient();
  const { data, error } = await (client as any)
    .from('listings')
    .select(LISTING_SELECT)
    .in('id', ids);

  if (error) throw new Error(`Failed to load listings: ${error.message}`);

  const byId = new Map(((data ?? []) as ListingWithRelations[]).map((l) => [l.id, l]));
  const hydrated = await hydrateViewingFees(
    ids.map((id) => byId.get(id)).filter(Boolean) as ListingWithRelations[]
  );
  return hydrated.map(enrichListing);
}

export async function getFeaturedListings(limit = 12): Promise<EnrichedListing[]> {
  const client = getBrowserClient();

  const { data, error } = await (client as any)
    .from('listings')
    .select(LISTING_SELECT)
    .eq('status', 'active')
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(`Failed to load featured listings: ${error.message}`);

  return ((data ?? []) as ListingWithRelations[]).map(enrichListing);
}

export async function getListing(identifier: string): Promise<EnrichedListing | null> {
  const client = getBrowserClient();

  const isNumber = /^\d+$/.test(identifier);
  const { data, error } = await (client as any)
    .from('listings')
    .select(`${LISTING_SELECT}, listing_units(*)`)
    .eq(isNumber ? 'listing_number' : 'id', isNumber ? parseInt(identifier, 10) : identifier)
    .maybeSingle();

  if (error) throw new Error(`Failed to load listing: ${error.message}`);

  if (!data) return null;
  return enrichListing(data as ListingWithRelations);
}

export async function getListingsBySeller(sellerId: string): Promise<EnrichedListing[]> {
  const client = getBrowserClient();

  const { data, error } = await (client as any)
    .from('listings')
    .select(LISTING_SELECT)
    .eq('seller_id', sellerId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to load seller listings: ${error.message}`);

  return ((data ?? []) as ListingWithRelations[]).map(enrichListing);
}

export async function getListingStats(): Promise<{
  total: number;
  categories: Record<string, number>;
  counties: Record<string, number>;
}> {
  const client = getBrowserClient();

  const { data, error } = await (client as any).rpc('nk_listing_stats');

  if (error) throw new Error(`Failed to load stats: ${error.message}`);

  return data as { total: number; categories: Record<string, number>; counties: Record<string, number> };
}

export async function getPublicViewingFees(listingIds: string[]): Promise<Map<string, number>> {
  if (!listingIds.length) return new Map();

  const client = getBrowserClient();

  const { data, error } = await (client as any).rpc('get_public_viewing_fees', {
    p_listing_ids: listingIds,
  });

  if (error) throw new Error(`Failed to load viewing fees: ${error.message}`);

  return new Map((data ?? []).map((r: { listing_id: string; viewing_fee: number }) => [r.listing_id, Number(r.viewing_fee) || 0]));
}

export async function createListing(
  listing: Database['public']['Tables']['listings']['Insert']
): Promise<Listing | null> {
  const client = getBrowserClient();

  const { data, error } = await (client as any)
    .from('listings')
    .insert(listing)
    .select()
    .single();

  if (error) throw new Error(`Failed to create listing: ${error.message}`);

  return data;
}

export async function updateListing(
  id: string,
  updates: Database['public']['Tables']['listings']['Update']
): Promise<Listing | null> {
  const client = getBrowserClient();

  const { data, error } = await (client as any)
    .from('listings')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(`Failed to update listing: ${error.message}`);

  return data;
}

export async function deleteListing(id: string): Promise<void> {
  const client = getBrowserClient();

  const { error } = await (client as any)
    .from('listings')
    .update({ recycle_bin: true, status: 'disabled' })
    .eq('id', id);

  if (error) throw new Error(`Failed to delete listing: ${error.message}`);
}

export async function toggleFeaturedListing(id: string, isFeatured: boolean): Promise<void> {
  const client = getBrowserClient();

  const { error } = await (client as any)
    .from('listings')
    .update({ is_featured: isFeatured })
    .eq('id', id);

  if (error) throw new Error(`Failed to update featured status: ${error.message}`);
}

export async function toggleListingStatus(id: string, status: string): Promise<void> {
  const client = getBrowserClient();

  const { error } = await (client as any)
    .from('listings')
    .update({ status } as any)
    .eq('id', id);

  if (error) throw new Error(`Failed to update listing status: ${error.message}`);
}

export async function uploadListingPhoto(
  listingId: string,
  file: File,
  position: number,
  isCover = false
): Promise<Database['public']['Tables']['listing_photos']['Row'] | null> {
  const client = getBrowserClient();

  const fileExt = file.name.split('.').pop();
  const fileName = `${listingId}/${Date.now()}-${position}.${fileExt}`;

  const { error: uploadError } = await client.storage
    .from('listing-photos')
    .upload(fileName, file);

  if (uploadError) throw new Error(`Failed to upload photo: ${uploadError.message}`);

  const { data: urlData } = client.storage.from('listing-photos').getPublicUrl(fileName);

  const { data, error } = await (client as any)
    .from('listing_photos')
    .insert({
      listing_id: listingId,
      url: urlData.publicUrl,
      position,
      is_cover: isCover,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to save photo record: ${error.message}`);

  return data;
}

export async function deleteListingPhoto(photoId: string): Promise<void> {
  const client = getBrowserClient();

  const { data: photo } = await (client as any)
    .from('listing_photos')
    .select('url')
    .eq('id', photoId)
    .single();

  if (photo) {
    const url = new URL(photo.url);
    const path = url.pathname.split('/listing-photos/')[1];
    if (path) {
      await client.storage.from('listing-photos').remove([path]);
    }
  }

  const { error } = await (client as any)
    .from('listing_photos')
    .delete()
    .eq('id', photoId);

  if (error) throw new Error(`Failed to delete photo: ${error.message}`);
}

export async function reorderListingPhotos(
  listingId: string,
  photoIds: string[]
): Promise<void> {
  const client = getBrowserClient();

  const updates = photoIds.map((id, index) =>
    (client as any).from('listing_photos').update({ position: index }).eq('id', id)
  );

  await Promise.all(updates);
}