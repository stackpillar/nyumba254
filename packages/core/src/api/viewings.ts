/**
 * Viewings API
 */

import { getBrowserClient } from '../lib/supabase';
import type { Database } from '../types/database';

export type ViewingRequest = Database['public']['Tables']['viewing_requests']['Row'];
type ViewingRequestInsert = Database['public']['Tables']['viewing_requests']['Insert'];
type ViewingRequestUpdate = Database['public']['Tables']['viewing_requests']['Update'];

export async function createViewingRequest(request: {
  listing_id: string;
  buyer_name: string;
  buyer_phone: string;
  buyer_email?: string;
  preferred_date: string;
  preferred_time: string;
  viewing_fee?: number;
}): Promise<ViewingRequest | null> {
  const client = getBrowserClient();
  const { data: { user } } = await client.auth.getUser();

  if (!user) return null;

  const insertData = {
    listing_id: request.listing_id,
    buyer_name: request.buyer_name,
    buyer_phone: request.buyer_phone,
    requested_date: request.preferred_date,
    requested_time: request.preferred_time,
    status: 'pending',
  } satisfies ViewingRequestInsert;

  const { data, error } = await client
    .from('viewing_requests')
    .insert(insertData)
    .select()
    .single();

  if (error) throw new Error(`Failed to create viewing request: ${error.message}`);

  return data;
}

export async function getViewingRequestsForListing(listingId: string): Promise<ViewingRequest[]> {
  const client = getBrowserClient();

  const { data, error } = await client
    .from('viewing_requests')
    .select('*')
    .eq('listing_id', listingId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to load viewing requests: ${error.message}`);

  return data ?? [];
}

export async function getMyViewingRequests(buyerTokens: string[]): Promise<ViewingRequest[]> {
  if (!buyerTokens.length) return [];
  const client = getBrowserClient();

  const { data, error } = await client
    .from('viewing_requests')
    .select(
      '*, listings!inner(title, area, category, price, price_frequency, listing_photos(url, is_cover, position))'
    )
    .in('buyer_token', buyerTokens)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to load viewing requests: ${error.message}`);

  return data ?? [];
}

export async function getSellerViewingRequests(): Promise<ViewingRequest[]> {
  const client = getBrowserClient();
  const { data: { user } } = await client.auth.getUser();

  if (!user) return [];

  const { data, error } = await client
    .from('viewing_requests')
    .select('*, listings!inner(title, area, seller_id)')
    .eq('listings.seller_id', user.id)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to load seller viewing requests: ${error.message}`);

  return data ?? [];
}

export async function updateViewingStatus(
  viewingId: string,
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show',
  notes?: string
): Promise<ViewingRequest | null> {
  const client = getBrowserClient();

  const updates: Database['public']['Tables']['viewing_requests']['Update'] = {
    status,
  };
  if (notes) updates.notes = notes;
  if (status === 'confirmed') {
    // Note: confirmed_at is not a column in viewing_requests
    // Using notes to store confirmation info instead
    updates.notes = (updates.notes || '') + ' Confirmed on ' + new Date().toISOString();
  }
  if (status === 'completed') {
    // completed_at column doesn't exist
    updates.notes = (updates.notes || '') + ' Completed on ' + new Date().toISOString();
  }

  const { data, error } = await client
    .from('viewing_requests')
    .update(updates)
    .eq('id', viewingId)
    .select()
    .single();

  if (error) throw new Error(`Failed to update viewing status: ${error.message}`);

  return data;
}

export async function confirmViewingWithFee(
  viewingId: string,
  confirmedDate: string,
  confirmedTime: string
): Promise<ViewingRequest | null> {
  const client = getBrowserClient();

  const { data, error } = await client
    .from('viewing_requests')
    .update({
      status: 'confirmed',
      requested_date: confirmedDate,
      requested_time: confirmedTime,
    } satisfies Database['public']['Tables']['viewing_requests']['Update'])
    .eq('id', viewingId)
    .select()
    .single();

  if (error) throw new Error(`Failed to confirm viewing: ${error.message}`);

  return data;
}

export function subscribeToViewingRequests(
  listingId: string,
  callback: (viewing: ViewingRequest) => void
): { unsubscribe: () => void } {
  const client = getBrowserClient();

  const channel = client.channel(`viewings:${listingId}`);
  channel.on<Database['public']['Tables']['viewing_requests']['Row']>(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'viewing_requests',
      filter: `listing_id=eq.${listingId}`,
    },
    (payload) => {
      callback(payload.new as ViewingRequest);
    }
  );
  channel.subscribe();

  return {
    unsubscribe: () => {
      channel.unsubscribe();
    },
  };
}

export async function getViewingStats(): Promise<{
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
}> {
  const client = getBrowserClient();
  const { data: { user } } = await client.auth.getUser();

  if (!user) {
    return { total: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
  }

  const { data, error } = await client
    .from('viewing_requests')
    .select('*')
    .eq('listings.seller_id', user.id);

  if (error) throw new Error(`Failed to load viewing stats: ${error.message}`);

  const counts = {
    total: data?.length ?? 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  };

  data?.forEach((v: ViewingRequest) => {
    if (v.status in counts) {
      counts[v.status as keyof typeof counts]++;
    }
  });

  return counts;
}