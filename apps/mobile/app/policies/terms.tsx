/**
 * Terms of Service — mirrors the website's /terms page (condensed).
 */

import React from 'react';
import { ArticlePage } from '../../components/ArticlePage';

export default function TermsScreen() {
  return (
    <ArticlePage
      title="Terms of Service"
      updated="July 2026"
      intro="These terms explain what Nyumba254 is, what you can expect from us, and what we expect from you. In plain English: we are a listing platform, not your agent or the other party in your transaction."
      sections={[
        {
          heading: 'Acceptance',
          paragraphs: [
            'By creating an account or using Nyumba254 you accept these terms. You must be at least 18 years old and legally able to enter a contract under the laws of Kenya.',
          ],
        },
        {
          heading: 'What Nyumba254 is',
          paragraphs: [
            'Nyumba254 is a listing platform that connects people looking for property with people who have property. We are not an agent, broker, surveyor, lawyer, or party to any transaction between users. We never hold deposits, rent, or viewing fees.',
          ],
        },
        {
          heading: 'User accounts',
          paragraphs: [
            'You are responsible for activity on your account and for keeping your sign-in details safe. Accounts may be suspended where there is fraud, abuse, or a breach of these terms. One person or business should control one account.',
          ],
        },
        {
          heading: 'Listing rules',
          paragraphs: [
            'Listings must be honest, current, and for property you are authorised to advertise. You may not list a property that is not available, copy someone else’s photos, or mislead buyers about location, price, or availability.',
            'Every listing is reviewed — usually within about two hours — and you cannot edit a listing while it is being reviewed. Listings do not expire, until they are sold, occupied, or removed.',
          ],
        },
        {
          heading: 'Payments & fees',
          paragraphs: [
            'Listing fees: Standard KES 800 for 60 days; Featured KES 2,500 for 90 days. Your first listing is free (a 14-day trial). Payments are made by M-Pesa.',
            'Fees are non-refundable once a listing is approved. If a listing is rejected, the fee is refunded in full within three business days. We may change fees with 14 days’ notice.',
            'Viewing fees are set by listers, capped by the platform, and are always paid directly to the lister at the property — Nyumba254 never collects them. See the Viewing Fee Policy.',
          ],
        },
        {
          heading: 'Buyers & renters',
          paragraphs: [
            'Chat first, and verify before you pay anything. Never send a deposit before viewing a property. Nyumba254 does not mediate payments between buyers and listers.',
          ],
        },
        {
          heading: 'Prohibited conduct',
          paragraphs: [
            'Fraud, harassment, hate speech, impersonation, scraping, spam, or attempts to break the platform or its security are prohibited.',
          ],
        },
        {
          heading: 'Content, photos & Lister Pages',
          paragraphs: [
            'You keep ownership of your content but give Nyumba254 a licence to display it on the platform while your listing or Lister Page is live.',
            'Lister Pages can be public, unlisted, or hidden. Identity verification confirms a person is who they say they are — it does not verify that they own a property or that their stated role (owner, agent, caretaker, company) is accurate.',
          ],
        },
        {
          heading: 'Limitation of liability',
          paragraphs: [
            'Nyumba254 provides the platform “as is”. We are not liable for the quality, safety, or legality of listings, the honesty of users, or any transaction between users.',
          ],
        },
        {
          heading: 'Termination',
          paragraphs: [
            'You can close your account at any time by emailing hello@nyumba254.co.ke. We may suspend accounts that break these terms.',
          ],
        },
        {
          heading: 'Disputes',
          paragraphs: [
            'These terms are governed by the laws of Kenya, and disputes fall under the Kenyan courts.',
          ],
        },
        {
          heading: 'Changes',
          paragraphs: [
            'We may update these terms; material changes will be announced in the app and by email. Continuing to use Nyumba254 after a change means you accept the new terms.',
          ],
        },
        {
          heading: 'Contact us',
          paragraphs: [
            'Email hello@nyumba254.co.ke or use the contact page. We respond within 7 business days.',
          ],
        },
      ]}
    />
  );
}