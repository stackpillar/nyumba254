# Nyumba254 Mobile (Expo / React Native)

The Nyumba254 app mirrors [nyumba254.com](../nyumba254) — same flows, same data, built for phones.

## Stack

- Expo SDK 52 (React Native 0.76) with Expo Router (file-based routes)
- `@nyumba254/core` — Supabase data layer, hooks-free API wrappers
- `@nyumba254/ui` — shared cross-platform components + theme
- `@react-native-async-storage/async-storage` — device storage (session, shortlist, chat tokens)

## Run

```bash
pnpm install
pnpm --filter @nyumba254/mobile start      # Metro dev server
pnpm --filter @nyumba254/mobile typecheck  # tsc --noEmit
```

> Node 20/22 is expected (Expo SDK 52). On Node 24+ the CLI cannot resolve the
> TypeScript sources some Expo packages ship.

## Routes (mirror of the website)

| Route | Screen | Website equivalent |
| --- | --- | --- |
| `(tabs)/index` | Home | `/` |
| `(tabs)/listings` | Browse & search | `/listings` |
| `(tabs)/post-listing` | 5-step posting wizard | `/post-listing` |
| `(tabs)/saved` | Shortlist | `/saved` |
| `(tabs)/account` | Account hub | account tab |
| `(auth)/login`, `(auth)/signup`, `(auth)/reset-password` | Auth | `/login` |
| `listing/[id]` | Listing detail | `/listing?id=` |
| `storefront/@[handle]` | Lister Page | `/@handle` |
| `inbox`, `inbox/[id]` | Chats & threads | `/inbox` |
| `dashboard/*` | Overview, listings, messages, enquiries, viewings, payments, notifications, settings | `/dashboard` |
| `kyc` | Identity verification | `/kyc` |
| `profile` | Profile editing | `/profile` |
| `plans` | Plans & pricing | `/plans` |
| `about`, `contact`, `faq`, `how-it-works`, `sitemap` | Content pages | same paths |
| `policies/terms`, `policies/privacy`, `policies/viewing-fee-policy`, `policies/trust-and-safety`, `policies/delete-account` | Legal | same paths |
| `verify-email`, `accept-invite`, `+not-found` | Landing states | `/verify-email`, `/accept-invite`, `/404` |

## Guest-first model

Browsing, saving listings, chatting and requesting viewings work without an
account, exactly like the website. Buyer chats are keyed by a per-device token
(`nk_buyer_<listingId>`) stored in AsyncStorage, so guest conversations survive
sign-in and match the web widget's identity model.

## Key modules

```
lib/
  startup.ts    configures the shared Supabase client from app.json extra
  session.tsx   session/profile/saved-listings context (no react-query)
  storage.ts    AsyncStorage adapters + device keys (mirrors the site's localStorage keys)
  upload.ts     Supabase Storage uploads from React Native (base64 → REST)
components/
  Toast.tsx     in-app toasts
  icons.tsx     react-native-svg icon set (replaces the site's inline SVGs)
  ArticlePage.tsx shared renderer for legal/info pages
```

## Configuration

Supabase credentials come from `app.json` → `expo.extra` (`supabaseUrl`,
`supabaseKey`), matching the values the website ships. Auth deep links use the
`nyumba254://` scheme (magic links, OAuth callbacks, team invites).