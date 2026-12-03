/**
 * Buyer Chat API
 * Mirrors the website's token-based conversation model (nk-chat-core.js):
 * every device gets a random buyer token per listing, conversations are
 * discovered through the `get_buyer_conversations` RPC, and messages are
 * keyed by (listing_id, buyer_token) so guest chats survive sign-in.
 */

import { getBrowserClient } from '../lib/supabase';

export interface BuyerPair {
  listing_id: string;
  buyer_token: string;
}

export interface BuyerConversation {
  listing_id: string;
  buyer_token: string;
  listing_title?: string;
  cover_url?: string;
  seller_name?: string;
  seller_verified?: boolean;
  last_message?: string;
  last_message_at?: string;
  unread_count?: number;
}

export interface ChatMessage {
  id: string;
  listing_id: string;
  buyer_token?: string | null;
  buyer_name?: string | null;
  buyer_phone?: string | null;
  buyer_id?: string | null;
  sender?: string | null;
  content?: string | null;
  message_type?: string | null;
  is_ai_reply?: boolean | null;
  created_at?: string | null;
  read_at?: string | null;
}

const TOKEN_KEY_PREFIX = 'nk_buyer_';

/** Read the buyer token for a listing from device storage. */
export async function getBuyerToken(
  listingId: string,
  storage: {
    getItem: (k: string) => Promise<string | null>;
  }
): Promise<string | null> {
  return storage.getItem(TOKEN_KEY_PREFIX + listingId);
}

/** Create or reuse a random buyer token for a listing. */
export async function ensureBuyerToken(
  listingId: string,
  storage: {
    getItem: (k: string) => Promise<string | null>;
    setItem: (k: string, v: string) => Promise<void>;
  }
): Promise<string> {
  const existing = await getBuyerToken(listingId, storage);
  if (existing) return existing;
  const token = 'b' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  await storage.setItem(TOKEN_KEY_PREFIX + listingId, token);
  return token;
}

/** All (listing_id, buyer_token) pairs this device owns. */
export async function getOwnedPairs(
  listKeys: () => Promise<readonly string[]>,
  getItem: (k: string) => Promise<string | null>
): Promise<BuyerPair[]> {
  const keys = await listKeys();
  const pairs: BuyerPair[] = [];
  for (const key of keys) {
    if (!key.startsWith(TOKEN_KEY_PREFIX)) continue;
    const listingId = key.slice(TOKEN_KEY_PREFIX.length);
    const token = await getItem(key);
    if (listingId && token && /^[\w-]{8,}$/.test(token)) {
      pairs.push({ listing_id: listingId, buyer_token: token });
    }
  }
  return pairs;
}

/** Load all conversations for the tokens this device owns. */
export async function getBuyerConversations(pairs: BuyerPair[]): Promise<BuyerConversation[]> {
  if (!pairs.length) return [];
  const client = getBrowserClient();
  const { data, error } = await (client as any).rpc('get_buyer_conversations', {
    p_pairs: pairs,
  });
  if (error) throw new Error(`Failed to load conversations: ${error.message}`);
  return (data ?? []) as BuyerConversation[];
}

/** Messages for one thread, newest-first page. */
export async function getThreadMessages(
  listingId: string,
  buyerToken: string,
  options?: { before?: string; limit?: number }
): Promise<ChatMessage[]> {
  const client = getBrowserClient();
  let query = (client as any)
    .from('messages')
    .select('*')
    .eq('listing_id', listingId)
    .eq('buyer_token', buyerToken)
    .order('created_at', { ascending: false })
    .limit(options?.limit ?? 50);

  if (options?.before) query = query.lt('created_at', options.before);

  const { data, error } = await query;
  if (error) throw new Error(`Failed to load messages: ${error.message}`);
  return (data ?? []) as ChatMessage[];
}

/** Send a message as the buyer. */
export async function sendBuyerMessage(input: {
  listing_id: string;
  buyer_token: string;
  buyer_name?: string | null;
  buyer_phone?: string | null;
  content: string;
  message_type?: string;
  metadata?: Record<string, unknown>;
}): Promise<ChatMessage> {
  const client = getBrowserClient();
  const { data: userData } = await client.auth.getUser();

  const { data, error } = await (client as any)
    .from('messages')
    .insert({
      listing_id: input.listing_id,
      buyer_token: input.buyer_token,
      buyer_name: input.buyer_name ?? null,
      buyer_phone: input.buyer_phone ?? null,
      buyer_id: userData.user?.id ?? null,
      sender: 'buyer',
      content: input.content,
      message_type: input.message_type ?? 'text',
      metadata: input.metadata ?? null,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to send message: ${error.message}`);
  return data as ChatMessage;
}

/** Mark a thread read (server-side read receipts). */
export async function markThreadRead(listingId: string, buyerToken: string): Promise<void> {
  const client = getBrowserClient();
  await (client as any).rpc('mark_thread_read', {
    p_listing_id: listingId,
    p_buyer_token: buyerToken,
  });
}

/** Unread badge count across owned threads. */
export async function getUnreadConversationCount(pairs: BuyerPair[]): Promise<number> {
  try {
    const rows = await getBuyerConversations(pairs);
    return rows.reduce((sum, r) => sum + (Number(r.unread_count) || 0), 0);
  } catch {
    return 0;
  }
}

/** Upsert the buyer's contact details (resume/sync links). */
export async function upsertBuyerContact(input: {
  buyer_token: string;
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  notify_email?: boolean;
}): Promise<void> {
  const client = getBrowserClient();
  await (client as any)
    .from('buyer_contacts')
    .upsert(
      {
        buyer_token: input.buyer_token,
        full_name: input.full_name ?? null,
        email: input.email ?? null,
        phone: input.phone ?? null,
        notify_email: !!input.notify_email,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'buyer_token' }
    );
}

export interface ViewingRequestInput {
  listing_id: string;
  buyer_token: string;
  buyer_name: string;
  buyer_phone: string;
  requested_date: string;
  requested_time: string;
  notes?: string;
  viewing_fee_acknowledged?: boolean;
}

/**
 * Request a viewing: inserts the viewing request and a formatted summary
 * message into the thread (exactly what the website's inbox does).
 */
export async function requestViewing(input: ViewingRequestInput): Promise<void> {
  const client = getBrowserClient();
  const { data: userData } = await client.auth.getUser();

  const { error } = await (client as any).from('viewing_requests').insert({
    listing_id: input.listing_id,
    buyer_token: input.buyer_token,
    buyer_id: userData.user?.id ?? null,
    buyer_name: input.buyer_name,
    buyer_phone: input.buyer_phone,
    requested_date: input.requested_date,
    requested_time: input.requested_time,
    notes: input.notes || null,
    viewing_fee_acknowledged: !!input.viewing_fee_acknowledged,
    status: 'pending',
  });
  if (error) throw new Error(`Failed to request viewing: ${error.message}`);

  const summary = `📅 Viewing requested\nDate: ${input.requested_date}\nTime: ${input.requested_time}${
    input.viewing_fee_acknowledged ? '\nViewing fee acknowledged' : ''
  }${input.notes ? `\nNotes: ${input.notes}` : ''}`;

  await (client as any).from('messages').insert({
    listing_id: input.listing_id,
    buyer_token: input.buyer_token,
    buyer_name: input.buyer_name,
    buyer_phone: input.buyer_phone,
    buyer_id: userData.user?.id ?? null,
    sender: 'buyer',
    content: summary,
    message_type: 'viewing_request',
    metadata: {
      requested_date: input.requested_date,
      requested_time: input.requested_time,
    },
  });
}

/** Subscribe to a thread (messages INSERT/UPDATE + seller presence/typing). */
export function subscribeToThread(
  listingId: string,
  buyerToken: string,
  handlers: {
    onInsert?: (message: ChatMessage) => void;
    onUpdate?: (message: ChatMessage) => void;
    onTyping?: () => void;
    onPresence?: (online: boolean) => void;
  }
): { unsubscribe: () => void } {
  const client = getBrowserClient();

  const channel = client
    .channel(`nk-mobile-${listingId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `listing_id=eq.${listingId}`,
      },
      (payload: any) => {
        const msg = payload.new as ChatMessage;
        if (!buyerToken || msg.buyer_token === buyerToken) handlers.onInsert?.(msg);
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'messages',
        filter: `listing_id=eq.${listingId}`,
      },
      (payload: any) => {
        const msg = payload.new as ChatMessage;
        if (!buyerToken || msg.buyer_token === buyerToken) handlers.onUpdate?.(msg);
      }
    )
    .subscribe();

  // Presence + typing broadcast channel (mirrors the web widget).
  const presence = client.channel(`presence-${listingId}`, {
    config: { presence: { key: `buyer-${buyerToken}` } },
  });
  presence
    .on('broadcast', { event: 'typing' }, (payload: any) => {
      if (payload?.payload?.from === 'seller') handlers.onTyping?.();
    })
    .on('presence', { event: 'sync' }, () => {
      const state = presence.presenceState();
      const hasSeller = Object.keys(state).some((k) => k.startsWith('seller-'));
      handlers.onPresence?.(hasSeller);
    })
    .subscribe(async (status: string) => {
      if (status === 'SUBSCRIBED') {
        await presence.track({ online: true, at: Date.now() });
      }
    });

  return {
    unsubscribe: () => {
      client.removeChannel(channel);
      client.removeChannel(presence);
    },
  };
}

/** Broadcast that the buyer is typing. */
export async function broadcastTyping(listingId: string, buyerToken: string): Promise<void> {
  try {
    const client = getBrowserClient();
    const channel = client.channel(`presence-${listingId}`, {
      config: { presence: { key: `buyer-${buyerToken}` } },
    });
    await channel.subscribe();
    await channel.send({
      type: 'broadcast',
      event: 'typing',
      payload: { from: 'buyer', at: Date.now() },
    });
    client.removeChannel(channel);
  } catch {
    // presence is best-effort
  }
}