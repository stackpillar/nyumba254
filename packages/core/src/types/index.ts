/**
 * Core Types - Public API
 */

import type { Database } from './database';

// Application-specific types
export type Listing = Database['public']['Tables']['listings']['Row'];

export interface ListingWithRelations extends Listing {
  listing_photos?: Array<Database['public']['Tables']['listing_photos']['Row']>;
  listing_videos?: Array<Database['public']['Tables']['listing_videos']['Row']>;
  profiles?: Pick<
    Database['public']['Views']['public_account_profiles']['Row'],
    'id' | 'full_name' | 'identity_verified' | 'account_type' | 'verified_role' | 'page_handle' | 'page_visibility'
  > | null;
  public_viewing_fee?: number | null;
  viewing_fee_status?: 'loaded' | 'error';
  [key: string]: unknown;
}

export interface EnrichedListing extends ListingWithRelations {
  // Computed fields
  coverPhoto?: Database['public']['Tables']['listing_photos']['Row'] | null;
  formattedPrice: string;
  roleText: {
    long: string;
    short: string;
    identityChecked: boolean;
  };
  viewingFeeText: string;
  isFreeViewing: boolean;
}

export interface SearchFilters {
  q: string;
  category: string;
  freq: string;
  county: string;
  minPrice: string;
  maxPrice: string;
  beds: string;
  furn: string;
  listedBy: string;
  viewingFee: string;
  sort: string;
  occ: boolean;
  amen: string[];
  areas: string[];
}

export interface PaginatedResponse<T> {
  rows: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export interface AuthUser {
  id: string;
  email?: string;
  phone?: string;
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
  };
  app_metadata?: {
    provider?: string;
  };
}

export interface Session {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: AuthUser;
}

// Re-export type aliases from database columns
export type AccountType = Database['public']['Tables']['profiles']['Row']['account_type'];
export type ListingCategory = Database['public']['Tables']['listings']['Row']['category'];
export type PriceType = Database['public']['Tables']['listings']['Row']['price_type'];
export type PriceFrequency = Database['public']['Tables']['listings']['Row']['price_frequency'];
export type ListingStatus = Database['public']['Tables']['listings']['Row']['status'];

// Re-export database types
export * from './database';
