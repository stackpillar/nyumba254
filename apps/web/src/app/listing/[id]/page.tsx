/**
 * Listing Detail Page
 */

import { ListingDetail } from './ListingDetail';

import type { Metadata } from 'next';

interface Props {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: 'Property Listing',
  description: 'View property details on Nyumba254: photos, price, location, lister role and viewing fee.',
  openGraph: {
    type: 'website',
    title: 'Nyumba254 Listing',
    description: 'View property details on Nyumba254',
  },
};

export default async function ListingPage({ params }: Props) {
  const { id } = await params;
  return <ListingDetail listingId={id} />;
}