/**
 * Enquiries API
 */

import { getBrowserClient } from '../lib/supabase';
import type { Database } from '../types';

export type Enquiry = Database['public']['Tables']['enquiries']['Row'];

export async function createEnquiry(enquiry: {
  listing_id: string;
  buyer_name: string;
  buyer_email?: string;
  buyer_phone?: string;
  message: string;
}): Promise<Enquiry | null> {
  const client = getBrowserClient();
  const user = await client.auth.getUser();

  const { data, error } = await (client as any)
    .from('enquiries')
    .insert({
      listing_id: enquiry.listing_id,
      buyer_id: user.data.user?.id ?? null,
      buyer_name: enquiry.buyer_name,
      buyer_email: enquiry.buyer_email ?? null,
      buyer_phone: enquiry.buyer_phone ?? null,
      message: enquiry.message,
      status: 'new',
      read_at: null,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create enquiry: ${error.message}`);

  return data;
}

export async function getSellerEnquiries(
  options?: {
    unreadOnly?: boolean;
    limit?: number;
  }
): Promise<Enquiry[]> {
  const client = getBrowserClient();
  const user = await client.auth.getUser();

  if (!user.data.user) return [];

  let query = (client as any)
    .from('enquiries')
    .select(`
      *,
      listings(title, area, category, price, price_frequency, listing_photos(url, is_cover, position))
    `)
    .eq('listings.seller_id', user.data.user.id)
    .order('created_at', { ascending: false });

  if (options?.unreadOnly) {
    query = query.is('read_at', null);
  }
  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;

  if (error) throw new Error(`Failed to load enquiries: ${error.message}`);

  return (data ?? []) as Enquiry[];
}

export async function getEnquiriesForListing(listingId: string): Promise<Enquiry[]> {
  const client = getBrowserClient();

  const { data, error } = await (client as any)
    .from('enquiries')
    .select('*')
    .eq('listing_id', listingId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to load enquiries for listing: ${error.message}`);

  return (data ?? []) as Enquiry[];
}

export async function markEnquiryRead(enquiryId: string): Promise<void> {
  const client = getBrowserClient();

  const { error } = await (client as any)
    .from('enquiries')
    .update({ read_at: new Date().toISOString(), status: 'read' } as any)
    .eq('id', enquiryId);

  if (error) throw new Error(`Failed to mark enquiry as read: ${error.message}`);
}

export async function getUnreadEnquiryCount(): Promise<number> {
  const client = getBrowserClient();
  const user = await client.auth.getUser();

  if (!user.data.user) return 0;

  const { count, error } = await (client as any)
    .from('enquiries')
    .select('*', { count: 'exact', head: true })
    .eq('listings.seller_id', user.data.user.id)
    .is('read_at', null);

  if (error) return 0;
  return count ?? 0;
}

export async function subscribeToEnquiries(
  callback: (enquiry: Enquiry) => void
): Promise<{ unsubscribe: () => void }> {
  const client = getBrowserClient();
  const user = await client.auth.getUser();

  if (!user.data.user) {
    return { unsubscribe: () => {} };
  }

  const channel = client
    .channel(`enquiries:${user.data.user.id}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'enquiries',
        filter: `listings.seller_id=eq.${user.data.user.id}`,
      },
      (payload: any) => {
        callback(payload.new as Enquiry);
      }
    )
    .subscribe();

  return {
    unsubscribe: () => {
      client.removeChannel(channel);
    },
  };
}