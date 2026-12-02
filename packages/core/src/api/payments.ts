/**
 * Payments API
 */

import { getBrowserClient } from '../lib/supabase';

import type { Database } from '../types';

type Payment = Database['public']['Tables']['payments']['Row'];
type PaymentWithListing = Payment & {
  listings: Pick<Database['public']['Tables']['listings']['Row'], 'title' | 'listing_number'> | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getErrorMessage(error: unknown): string {
  if (isRecord(error) && typeof error['message'] === 'string') return error['message'];
  return 'The payment request failed';
}

export async function getPaymentHistory(
  options?: {
    from?: string;
    to?: string;
    limit?: number;
  }
): Promise<PaymentWithListing[]> {
  const client = getBrowserClient();
  const user = await client.auth.getUser();

  if (!user.data.user) return [];

  let query = client
    .from('payments')
    .select(`
      *,
      listings(title, area, listing_number)
    `)
    .eq('seller_id', user.data.user.id)
    .order('created_at', { ascending: false });

  if (options?.from) {
    query = query.gte('created_at', options.from);
  }
  if (options?.to) {
    query = query.lte('created_at', options.to);
  }
  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;

  if (error) throw new Error(`Failed to load payment history: ${error.message}`);

  return data ?? [];
}

export async function getPaymentSummary(): Promise<{
  totalPaid: number;
  totalPending: number;
  totalRefunded: number;
  count: number;
}> {
  const client = getBrowserClient();
  const user = await client.auth.getUser();

  if (!user.data.user) {
    return { totalPaid: 0, totalPending: 0, totalRefunded: 0, count: 0 };
  }

  const { data, error } = await client
    .from('payments')
    .select('amount, status')
    .eq('seller_id', user.data.user.id);

  if (error) throw new Error(`Failed to load payment summary: ${error.message}`);

  let totalPaid = 0;
  let totalPending = 0;
  let totalRefunded = 0;

  data?.forEach((p) => {
    const amount = Number(p.amount) || 0;
    if (p.status === 'completed') totalPaid += amount;
    else if (p.status === 'pending') totalPending += amount;
    else if (p.status === 'refunded') totalRefunded += amount;
  });

  return {
    totalPaid,
    totalPending,
    totalRefunded,
    count: data?.length ?? 0,
  };
}

export async function initiateMpesaPayment(
  phoneNumber: string,
  amount: number,
  reference: string,
  description: string
): Promise<{ checkoutRequestId: string; error: Error | null }> {
  const client = getBrowserClient();

  const result: unknown = await client.functions.invoke('mpesa-stk-push', {
    body: {
      phone: phoneNumber,
      amount,
      reference,
      description,
    },
  });

  if (!isRecord(result)) {
    return { checkoutRequestId: '', error: new Error('Payment provider returned an invalid response') };
  }

  const error = result['error'];
  if (error) {
    return { checkoutRequestId: '', error: new Error(getErrorMessage(error)) };
  }

  const data = result['data'];
  if (!isRecord(data) || typeof data['checkoutRequestId'] !== 'string') {
    return { checkoutRequestId: '', error: new Error('Payment provider returned an invalid response') };
  }

  return { checkoutRequestId: data['checkoutRequestId'], error: null };
}

export async function checkPaymentStatus(
  checkoutRequestId: string
): Promise<{ status: string; error: Error | null }> {
  const client = getBrowserClient();

  const result: unknown = await client.functions.invoke('mpesa-check-status', {
    body: { checkoutRequestId },
  });

  if (!isRecord(result)) {
    return { status: 'unknown', error: new Error('Payment provider returned an invalid response') };
  }

  const error = result['error'];
  if (error) {
    return { status: 'unknown', error: new Error(getErrorMessage(error)) };
  }

  const data = result['data'];
  if (!isRecord(data) || typeof data['status'] !== 'string') {
    return { status: 'unknown', error: new Error('Payment provider returned an invalid response') };
  }

  return { status: data['status'], error: null };
}

export async function exportPaymentsCSV(
  options?: { from?: string; to?: string }
): Promise<string> {
  const payments = await getPaymentHistory(options);

  const headers = ['Date', 'Listing', 'Reference', 'Amount', 'Status', 'Method'];
  const rows = payments.map((payment) => [
    payment.created_at ? new Date(payment.created_at).toLocaleDateString('en-KE') : '',
    payment.listings?.title ?? (payment.listings?.listing_number ? `Listing #${payment.listings.listing_number}` : 'Listing'),
    payment.reference ?? '',
    `KES ${Number(payment.amount).toLocaleString('en-KE')}`,
    payment.status ?? '',
    payment.method ?? '',
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}