/**
 * Viewing Fee Policy — mirrors the website's /viewing-fee-policy page.
 */

import React from 'react';
import { ArticlePage } from '../../components/ArticlePage';

export default function ViewingFeePolicyScreen() {
  return (
    <ArticlePage
      title="Viewing Fee Policy"
      intro="The viewing fee is paid to the lister, at the property, when you view it. Nyumba254 never collects viewing fees. These are the rules every lister must follow."
      sections={[
        {
          heading: 'Disclosure first',
          paragraphs: [
            'A viewing fee must be shown on the listing before you contact the lister. If the listing says "Free viewing", it must never be charged.',
          ],
        },
        {
          heading: 'Viewing only',
          paragraphs: [
            'A viewing fee is only for physically viewing the property. It is not a booking, reservation, deposit, or finder’s fee.',
          ],
        },
        {
          heading: 'No gating',
          paragraphs: [
            'A lister may not withhold contact details, price or location because of a viewing fee. Messaging and requesting a viewing are always free.',
          ],
        },
        {
          heading: 'Payment at the viewing',
          paragraphs: [
            'The fee is paid at the property, in person, to the person who meets you. You should always get a receipt.',
          ],
        },
        {
          heading: 'Refunds within 48 hours',
          paragraphs: [
            'If a viewing is cancelled, the property is unavailable, or it is materially different from the listing, you can request a refund within 48 hours.',
          ],
        },
        {
          heading: 'No price changes after confirmation',
          paragraphs: [
            'Once a viewing is confirmed, the fee on the listing cannot change for that visit.',
          ],
        },
        {
          heading: 'One fee per visit',
          paragraphs: [
            'One fee per visit; a repeat viewing of the same property within 14 days is free.',
          ],
        },
        {
          heading: 'Available properties only',
          paragraphs: [
            'Viewing fees can only be charged for properties that are actually available to view.',
          ],
        },
        {
          heading: 'Honest identity and role',
          paragraphs: [
            'The lister must be honest about who they are and their role. Role and identity are separate claims.',
          ],
        },
        {
          heading: 'Platform cap',
          paragraphs: [
            'The platform blocks viewing fees above the maximum allowed (KES 5,000).',
          ],
        },
        {
          heading: 'No pressure or threats',
          paragraphs: [
            'No lister may pressure or threaten you into paying a viewing fee.',
          ],
        },
        {
          heading: 'Receipts and disputes',
          paragraphs: [
            'Keep your receipts. Listers must respond to disputes within three working days.',
          ],
        },
        {
          heading: 'Enforcement',
          paragraphs: [
            'First a warning, then the viewing-fee privilege is frozen after two valid reports within 90 days, then serious or repeated breaches hide listings and suspend accounts. Nyumba254 does not mediate payments or refunds.',
          ],
        },
      ]}
    />
  );
}