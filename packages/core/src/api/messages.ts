/**
 * Messages & Chat API
 */

import { getBrowserClient } from '../lib/supabase';

import type { Database } from '../types';

export type ChatSession = Database['public']['Tables']['chat_sessions']['Row'];
export type Message = Database['public']['Tables']['chat_messages']['Row'];

export async function getOrCreateChatSession(
  listingId: string,
  _buyerId: string | null,
  sessionType: 'buyer' | 'seller' = 'buyer',
  topic?: string
): Promise<ChatSession | null> {
  const client = getBrowserClient();
  const user = await client.auth.getUser();

  if (!user.data.user) return null;

  const sessionKey = sessionType === 'buyer'
    ? `buyer_${user.data.user.id}_${listingId}`
    : `seller_${user.data.user.id}_${listingId}`;

  const { data: existing } = await client
    .from('chat_sessions')
    .select('*')
    .eq('session_key', sessionKey)
    .maybeSingle();

  if (existing) return existing;

  const { data, error } = await client
    .from('chat_sessions')
    .insert({
      session_key: sessionKey,
      session_type: sessionType,
      seller_id: sessionType === 'seller' ? user.data.user.id : await getSellerId(listingId),
      visitor_name: sessionType === 'buyer' ? (await getBuyerName()) : undefined,
      page: 'app',
      topic,
      status: 'open',
      is_resolved: false,
      last_msg_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create chat session: ${error.message}`);

  return data;
}

export async function getChatSessions(userId: string): Promise<ChatSession[]> {
  const client = getBrowserClient();

  const { data: sellerSessions, error: sellerError } = await client
    .from('chat_sessions')
    .select('*')
    .eq('seller_id', userId);

  if (sellerError) throw new Error(`Failed to load seller chat sessions: ${sellerError.message}`);

  const { data: buyerSessions, error: buyerError } = await client
    .from('chat_sessions')
    .select('*')
    .like('session_key', `buyer_${userId}_%`);

  if (buyerError) throw new Error(`Failed to load buyer chat sessions: ${buyerError.message}`);

  return [...(sellerSessions ?? []), ...(buyerSessions ?? [])]
    .filter((session, index, all) => all.findIndex((other) => other.id === session.id) === index)
    .sort((a, b) => (b.last_msg_at ?? '').localeCompare(a.last_msg_at ?? ''));
}

export async function getMessages(sessionId: string, limit = 50): Promise<Message[]> {
  const client = getBrowserClient();

  const { data, error } = await client
    .from('chat_messages')
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true })
    .limit(limit);

  if (error) throw new Error(`Failed to load messages: ${error.message}`);

  return data ?? [];
}

export async function sendMessage(
  sessionId: string,
  content: string,
  _messageType: 'text' | 'image' | 'system' | 'viewing_request' | 'quick_answer' = 'text',
  _metadata?: Record<string, unknown>
): Promise<Message | null> {
  const client = getBrowserClient();
  const { data: { user }, error: userError } = await client.auth.getUser();

  if (userError) throw new Error(`Failed to verify current user: ${userError.message}`);
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await client
    .from('chat_messages')
    .insert({
      session_id: sessionId,
      sender: user.id,
      body: content,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to send message: ${error.message}`);

  const { error: sessionError } = await client
    .from('chat_sessions')
    .update({ last_msg_at: data.created_at })
    .eq('id', sessionId);

  if (sessionError) throw new Error(`Failed to update chat activity: ${sessionError.message}`);

  return data;
}

export async function markMessagesRead(sessionId: string, userId: string): Promise<void> {
  const client = getBrowserClient();

  const { error } = await client
    .from('chat_messages')
    .update({ read_at: new Date().toISOString() })
    .eq('session_id', sessionId)
    .neq('sender', userId)
    .is('read_at', null);

  if (error) throw new Error(`Failed to mark messages as read: ${error.message}`);
}

export function subscribeToMessages(
  sessionId: string,
  callback: (message: Message) => void
): { unsubscribe: () => void } {
  const client = getBrowserClient();

  const channel = client
    .channel(`messages:${sessionId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `session_id=eq.${sessionId}`,
      },
      (payload) => {
        callback(payload.new as Message);
      }
    )
    .subscribe();

  return {
    unsubscribe: () => {
      void client.removeChannel(channel);
    },
  };
}

export async function getUnreadMessageCount(userId: string): Promise<number> {
  const client = getBrowserClient();
  const { count, error } = await client
    .from('chat_messages')
    .select('id', { count: 'exact', head: true })
    .neq('sender', userId)
    .is('read_at', null);

  if (error) throw new Error(`Failed to load unread message count: ${error.message}`);

  return count ?? 0;
}

async function getSellerId(listingId: string): Promise<string | null> {
  const client = getBrowserClient();
  const { data, error } = await client
    .from('listings')
    .select('seller_id')
    .eq('id', listingId)
    .maybeSingle();

  if (error) throw new Error(`Failed to load listing seller: ${error.message}`);
  return data?.seller_id ?? null;
}

async function getBuyerName(): Promise<string | null> {
  const client = getBrowserClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return null;
  const { data, error } = await client
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single();

  if (error) throw new Error(`Failed to load buyer name: ${error.message}`);
  return data.full_name;
}