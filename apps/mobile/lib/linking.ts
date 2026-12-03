/**
 * Deep links — maps URLs shared from the website (nyumba254.com) onto app
 * routes, so Android App Links and the nyumba254:// scheme open the right
 * screen.
 */

import * as Linking from 'expo-linking';
import { router } from 'expo-router';

/** Handle an incoming URL. Returns true when it was consumed. */
export function handleDeepLink(url: string): boolean {
  if (!url) return false;

  let parsed: ReturnType<typeof Linking.parse>;
  try {
    parsed = Linking.parse(url);
  } catch {
    return false;
  }

  const path = (parsed.path ?? '').replace(/\/+$/, '');
  const query = parsed.queryParams ?? {};

  try {
    // /listing?id=123456 → /listing/[id]
    if (path === '/listing' && query['id']) {
      router.push({ pathname: '/listing/[id]', params: { id: String(query['id']) } });
      return true;
    }

    // /@handle → /storefront/@[handle]
    if (path.startsWith('/@') && path.length > 2) {
      router.push({ pathname: '/storefront/@[handle]', params: { handle: path.slice(2) } });
      return true;
    }

    // /listings?category=house&county=Nairobi → /(tabs)/listings
    if (path === '/listings') {
      const params: Record<string, string> = {};
      for (const key of ['category', 'county', 'q', 'sort', 'freq']) {
        const value = query[key];
        if (value != null) params[key] = String(value);
      }
      router.push({ pathname: '/(tabs)/listings', params });
      return true;
    }

    // /inbox?open=<listingId> → open that thread
    if (path === '/inbox' && query['open']) {
      router.push({ pathname: '/inbox/[id]', params: { id: String(query['open']) } });
      return true;
    }

    // Routes that already match app routes 1:1.
    if (
      path === '/post-listing' ||
      path === '/saved' ||
      path === '/dashboard' ||
      path === '/kyc' ||
      path === '/plans' ||
      path === '/profile' ||
      path === '/about' ||
      path === '/contact' ||
      path === '/faq' ||
      path === '/how-it-works' ||
      path === '/login' ||
      path === '/terms' ||
      path === '/privacy' ||
      path === '/viewing-fee-policy' ||
      path === '/trust-and-safety' ||
      path === '/delete-account' ||
      path === '/sitemap'
    ) {
      const mapped: Record<string, string> = {
        '/login': '/(auth)/login',
        '/terms': '/policies/terms',
        '/privacy': '/policies/privacy',
        '/viewing-fee-policy': '/policies/viewing-fee-policy',
        '/trust-and-safety': '/policies/trust-and-safety',
        '/delete-account': '/policies/delete-account',
        '/saved': '/(tabs)/saved',
        '/post-listing': '/(tabs)/post-listing',
      };
      router.push((mapped[path] ?? path) as any);
      return true;
    }
  } catch {
    return false;
  }

  return false;
}