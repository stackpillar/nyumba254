/**
 * Public (guest-first) API
 * Mirrors the website's public flows: enquiries, contact reveal, listing
 * views, lister pages, similar listings, alerts, reports, reviews.
 */

import { getBrowserClient } from '../lib/supabase';

/** Submit a buyer enquiry (RPC on the website; falls back to direct inserts). */
export async function submitEnquiry(input: {
  listing_id: string;
  name: string;
  phone: string;
  email?: string;
  message: string;
  buyer_token?: string;
}): Promise<void> {
  const client = getBrowserClient();
  const { data: userData } = await client.auth.getUser();

  const { error } = await (client as any).rpc('submit_enquiry', {
    p_listing_id: input.listing_id,
    p_name: input.name,
    p_phone: input.phone,
    p_email: input.email || null,
    p_message: input.message,
    p_buyer_token: input.buyer_token || null,
  });

  if (!error) return;

  // Fallback: direct enquiry insert (website's legacy path).
  const { error: insertError } = await (client as any)
    .from('enquiries')
    .insert({
      listing_id: input.listing_id,
      buyer_id: userData.user?.id ?? null,
      buyer_token: input.buyer_token || null,
      buyer_name: input.name,
      buyer_phone: input.phone,
      buyer_email: input.email || null,
      message: input.message,
    });

  if (insertError) throw new Error(`Failed to send enquiry: ${insertError.message}`);
}

/** Reveal the seller's phone number for a listing (rate-limited). */
export async function revealSellerContact(
  listingId: string,
  deviceId: string,
  channel: 'call' | 'whatsapp'
): Promise<{ phone: string | null; error: Error | null }> {
  const client = getBrowserClient();
  const { data, error } = await (client as any).rpc('reveal_seller_contact', {
    p_listing_id: listingId,
    p_device_id: deviceId,
    p_channel: channel,
  });

  if (error) {
    return { phone: null, error: new Error(error.message) };
  }
  return { phone: (data as string) ?? null, error: null };
}

/** Count a listing view (deduped per device/day on the server). */
export async function incrementListingViews(listingId: string): Promise<void> {
  const client = getBrowserClient();
  await (client as any).rpc('increment_listing_views', { listing_id: listingId });
}

/** Fetch listings similar to one listing (same category + county/area). */
export async function getSimilarListings(
  listingId: string,
  limit = 8
): Promise<import('./listings').EnrichedListing[]> {
  const client = getBrowserClient();
  const { data: source } = await (client as any)
    .from('listings')
    .select('category, county, area, price, price_frequency')
    .eq('id', listingId)
    .maybeSingle();

  if (!source) return [];

  let query = (client as any)
    .from('listings')
    .select(
      '*, listing_photos(*), listing_videos(id), profiles:public_account_profiles(id, full_name, identity_verified, verification_status, account_type, verified_role, page_handle, page_visibility)'
    )
    .eq('status', 'active')
    .eq('is_disabled', false)
    .eq('recycle_bin', false)
    .neq('id', listingId)
    .order('created_at', { ascending: false })
    .limit(24);

  if (source.category) query = query.eq('category', source.category);
  if (source.county) query = query.eq('county', source.county);

  const { data, error } = await query;
  if (error || !data) return [];

  // Prefer same-area listings, then price proximity (matches the website).
  const scored = (data as any[])
    .map((l) => {
      let score = 0;
      if (source.area && l.area === source.area) score += 100;
      if (source.price && l.price) score -= Math.abs(l.price - source.price) / Math.max(source.price, 1);
      return { l, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map(({ l }) => l) as any;
}

/** Recently-viewed listing ids (device-local on mobile, mirrors nk_recent_viewed). */
export function pushRecentViewed(
  read: () => Promise<string[]>,
  write: (ids: string[]) => Promise<void>
) {
  return async (id: string) => {
    if (!id) return;
    const ids = (await read()).filter((x) => x !== id);
    ids.unshift(id);
    await write(ids.slice(0, 10));
  };
}

export async function fetchListingsByIds(
  ids: string[]
): Promise<import('./listings').EnrichedListing[]> {
  if (!ids.length) return [];
  const { getListingsByIds } = await import('./listings');
  return getListingsByIds(ids);
}

/** Create a listing alert ("get alerts for this search"). */
export async function createListingAlert(input: {
  full_name: string;
  phone: string;
  email?: string;
  price_type?: string;
  category?: string;
  bedrooms?: string;
  county?: string;
  area?: string;
  budget_min?: number;
  budget_max?: number;
  notes?: string;
}): Promise<void> {
  const client = getBrowserClient();
  const { error } = await (client as any).from('listing_alerts').insert({
    full_name: input.full_name,
    phone: input.phone,
    email: input.email || null,
    price_type: input.price_type || null,
    category: input.category || null,
    bedrooms: input.bedrooms || null,
    county: input.county || null,
    area: input.area || null,
    budget_min: input.budget_min ?? null,
    budget_max: input.budget_max ?? null,
    notes: input.notes || null,
  });
  if (error) throw new Error(`Failed to create alert: ${error.message}`);
}

/** Report a listing or a lister page. */
export async function submitReport(input: {
  target_type: 'listing' | 'seller';
  target_id: string;
  reason: string;
  details?: string;
}): Promise<void> {
  const client = getBrowserClient();
  const { error } = await (client as any).from('reports').insert({
    target_type: input.target_type,
    target_id: input.target_id,
    reason: input.reason,
    details: input.details || null,
  });
  if (error) throw new Error(`Failed to send report: ${error.message}`);
}

/** Seller inbox threads (enquiries + messages merged, as on the dashboard). */
export async function getSellerMessageThreads(): Promise<
  Array<{
    key: string;
    listing_id: string;
    listing_title?: string;
    buyer_name?: string | null;
    buyer_phone?: string | null;
    last_message?: string | null;
    last_message_at?: string | null;
    messages: any[];
  }>
> {
  const client = getBrowserClient();
  const { data: userData } = await client.auth.getUser();
  if (!userData.user) return [];

  const { data: listings } = await (client as any)
    .from('listings')
    .select('id, title, listing_number, area')
    .eq('seller_id', userData.user.id);
  if (!listings?.length) return [];

  const listingIds = (listings as any[]).map((l) => l.id);
  const { data: messages } = await (client as any)
    .from('messages')
    .select('*')
    .in('listing_id', listingIds)
    .order('created_at', { ascending: false })
    .limit(300);

  const byId = new Map((listings as any[]).map((l) => [l.id, l]));
  const threads = new Map<string, any>();

  for (const message of (messages ?? []) as any[]) {
    const key = `${message.listing_id}__${message.buyer_token ?? message.buyer_phone ?? message.buyer_id ?? 'thread'}`;
    if (!threads.has(key)) {
      threads.set(key, {
        key,
        listing_id: message.listing_id,
        listing_title: byId.get(message.listing_id)?.title ?? 'Listing',
        buyer_name: message.buyer_name ?? null,
        buyer_phone: message.buyer_phone ?? null,
        last_message: message.content ?? null,
        last_message_at: message.created_at ?? null,
        messages: [],
      });
    }
    threads.get(key).messages.push(message);
  }

  return Array.from(threads.values());
}

/** Public pricing for a role (plans & subscription prices). */
export async function getPublicPricing(role?: string): Promise<any | null> {
  const client = getBrowserClient();
  const { data, error } = await (client as any).rpc('get_public_pricing', {
    p_role: role ?? null,
  });
  if (error) throw new Error(`Failed to load pricing: ${error.message}`);
  return data ?? null;
}

/** Feature comparison matrix across Free / Premium / Elite. */
export async function getPublicPlanMatrix(): Promise<any[]> {
  const client = getBrowserClient();
  const { data, error } = await (client as any).rpc('get_public_plan_matrix');
  if (error) return [];
  return (data ?? []) as any[];
}

/** Public listing stats for the home page (nk_listing_stats). */
export async function getPublicStats(): Promise<{
  total: number;
  categories: Record<string, number>;
  counties: Record<string, number>;
}> {
  const client = getBrowserClient();
  const { data, error } = await (client as any).rpc('nk_listing_stats');
  if (error) throw new Error(`Failed to load stats: ${error.message}`);
  return data as { total: number; categories: Record<string, number>; counties: Record<string, number> };
}

/** Public lister page by handle (RPC used by the website's /@handle route). */
export async function getPublicListerPage(handle: string): Promise<any | null> {
  const client = getBrowserClient();
  const { data, error } = await (client as any).rpc('get_public_lister_page', {
    p_handle: handle,
  });
  if (error) throw new Error(`Failed to load lister page: ${error.message}`);
  return data ?? null;
}

/** Reviews for a seller (used on the lister page). */
export async function getSellerReviews(sellerId: string, limit = 8): Promise<any[]> {
  const client = getBrowserClient();
  const { data, error } = await (client as any)
    .from('reviews')
    .select('rating, comment, reviewer_name, is_anonymous, response_text, created_at')
    .eq('review_type', 'seller')
    .eq('target_seller_id', sellerId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) return [];
  return data ?? [];
}

/** Platform reviews for the home page trust strip. */
export async function getPlatformReviews(limit = 8): Promise<any[]> {
  const client = getBrowserClient();
  const { data, error } = await (client as any)
    .from('reviews')
    .select('rating, comment, reviewer_name, is_anonymous')
    .eq('review_type', 'platform')
    .gte('rating', 4)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) return [];
  return data ?? [];
}

/** Rate a lister after a conversation. */
export async function submitSellerReview(input: {
  target_seller_id: string;
  listing_id?: string;
  rating: number;
  comment?: string;
  reviewer_name?: string;
  is_anonymous?: boolean;
}): Promise<void> {
  const client = getBrowserClient();
  const { data: userData } = await client.auth.getUser();
  const { error } = await (client as any).from('reviews').insert({
    review_type: 'seller',
    target_seller_id: input.target_seller_id,
    listing_id: input.listing_id || null,
    reviewer_id: userData.user?.id ?? null,
    reviewer_role: 'buyer',
    reviewer_name: input.is_anonymous ? null : input.reviewer_name || null,
    is_anonymous: !!input.is_anonymous,
    rating: input.rating,
    comment: input.comment || null,
    status: 'published',
  });
  if (error) throw new Error(`Failed to submit review: ${error.message}`);
}

/** Record a page view (mirrors the website's page_views beacon). */
export async function trackPageView(path: string, sessionId?: string): Promise<void> {
  try {
    const client = getBrowserClient();
    await (client as any).from('page_views').insert({
      path,
      referrer: null,
      user_agent: 'nyumba254-mobile',
      session_id: sessionId ?? null,
    });
  } catch {
    // analytics must never break the app
  }
}