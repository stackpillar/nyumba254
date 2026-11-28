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
  buyer_token: string;
  buyer_name: string;
  buyer_phone: string;
  requested_date: string;
  requested_time: string;
  notes?: string;
  viewing_fee_acknowledged?: boolean;
  fee_at_request?: number;
}): Promise<void> {
  const client = getBrowserClient();

  const insertData = {
    listing_id: request.listing_id,
    buyer_token: request.buyer_token,
    buyer_name: request.buyer_name,
    buyer_phone: request.buyer_phone,
    requested_date: request.requested_date,
    requested_time: request.requested_time,
    notes: request.notes ?? null,
    viewing_fee_acknowledged: request.viewing_fee_acknowledged ?? false,
    fee_at_request: request.fee_at_request ?? null,
    status: 'pending',
  } satisfies ViewingRequestInsert;

  const { error } = await getBrowserClient()
    .from('viewing_requests')
    .insert(insertData);

  if (error) throw new Error(`Failed to create viewing request: ${error.message}`);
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
  if (buyerTokens.length === 0) return [];

  const client = getBrowserClient();

  const { data, error } = await client
    .from('viewing_requests')
    .select('*, listings!inner(title, area, category, price, price_frequency, listing_photos(url, is_cover, position))')
    .in('buyer_token', buyerTokens)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to load my viewing requests: ${error.message}`);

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
): Promise<void> {
  const client = getBrowserClient();

  const updates: Database['public']['Tables']['viewing_requests']['Update'] = {
    status,
  };
  if (notes) updates.notes = notes;

  const { error } = await client
    .from('viewing_requests')
    .update(updates)
    .eq('id', viewingId);

  if (error) throw new Error(`Failed to update viewing status: ${error.message}`);
}

export async function confirmViewingWithFee(
  viewingId: string,
  confirmedDate: string,
  confirmedTime: string
): Promise<void> {
  const client = getBrowserClient();

  const { error } = await client
    .from('viewing_requests')
    .update({
      status: 'confirmed',
      requested_date: confirmedDate,
      requested_time: confirmedTime,
    } satisfies Database['public']['Tables']['viewing_requests']['Update'])
    .eq('id', viewingId);

  if (error) throw new Error(`Failed to confirm viewing: ${error.message}`);
}

export function subscribeToViewingRequests(
  listingId: string,
  callback: (viewing: ViewingRequest) => void
): { unsubscribe: () => void } {
  const client = getBrowserClient();

  const channel = client.channel(`viewings:${listingId}`, {
    config: {
      broadcast: { self: false },
    },
  });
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
      client.removeChannel(channel);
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
    .select('status, listings!inner(seller_id)')
    .eq('listings.seller_id', user.id);

  if (error) throw new Error(`Failed to load viewing stats: ${error.message}`);

  const counts = {
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  };

  data?.forEach((v) => {
    if (v.status in counts) {
      counts[v.status as keyof typeof counts]++;
    }
  });

  return counts;
}