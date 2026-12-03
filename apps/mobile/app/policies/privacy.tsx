/**
 * Privacy Policy — mirrors the website's /privacy page (condensed).
 */

import React from 'react';
import { ArticlePage } from '../../components/ArticlePage';

export default function PrivacyScreen() {
  return (
    <ArticlePage
      title="Privacy Policy"
      updated="July 2026"
      intro="Nyumba254 collects the minimum we need to run the platform, keeps it safe, and never sells it. This policy explains what we collect, why, and how long we keep it."
      sections={[
        {
          heading: 'Overview',
          paragraphs: [
            'Nyumba254 is the data controller for personal data processed through the platform. For any privacy question or request, email hello@nyumba254.co.ke — we respond within 7 business days.',
          ],
        },
        {
          heading: 'Data we collect',
          bullets: [
            'Account info: name, email, phone, and optional profile details.',
            'Listing info: photos, descriptions, prices, locations, and amenities.',
            'Enquiry info: the name, phone and email a buyer chooses to share.',
            'Viewing request info: viewer name and phone, requested date and time, notes, the viewing fee shown at the time, and whether it was acknowledged.',
            'Lister Page analytics: page views and link clicks on public lister pages.',
            'Payment info: M-Pesa phone number, transaction reference and amount. We never see your M-Pesa PIN.',
            'Usage data: pages viewed, searches, device and session information.',
            'Communications: messages between buyers and listers, and anything you send us by email or contact form.',
          ],
        },
        {
          heading: 'How we use your data',
          paragraphs: [
            'We use data to run the platform: publish listings, connect buyers and listers, process payments, keep the platform safe, prevent fraud, and improve the service.',
          ],
        },
        {
          heading: 'What we will never do',
          bullets: [
            'Sell your personal data.',
            'Collect your national ID number (we only check the document you upload for verification, and we do not store the number).',
            'Store your bank details or M-Pesa PIN.',
            'Share your phone number publicly unless you switch that on in your profile.',
        ],
        },
        {
          heading: 'Who we share data with',
          paragraphs: [
            'Other users see only what you choose to share (your name, public profile, and listings). Payment data is processed by Safaricom (M-Pesa). QR codes are generated in your browser. We may share data with authorities where we are legally required to.',
          ],
        },
        {
          heading: 'Data storage & security',
          paragraphs: [
            'Data is stored on servers in the EU (Ireland) with SOC 2 certification. Passwords are hashed with bcrypt, and connections are encrypted.',
          ],
        },
        {
          heading: 'M-Pesa & payments',
          paragraphs: [
            'Payments use Safaricom’s Daraja API. We initiate an STK push to your phone; you enter your own PIN on your handset. We store only the transaction reference, amount and status.',
          ],
        },
        {
          heading: 'How long we keep data',
          bullets: [
            'Accounts: until you delete them, plus a 30-day recovery window.',
            'Active listings: 60 days (standard) / 90 days (featured), then 12 months as expired records.',
            'Buyer enquiries: 90 days after the listing expires.',
            'Payment records: 7 years (tax and audit requirements).',
            'Usage logs: 90 days.',
            'Lister Page analytics: 90 days for events, 13 months for daily totals.',
            'Account activity history: 24 months.',
            'Support emails: 2 years.',
          ],
        },
        {
          heading: 'Your rights',
          paragraphs: [
            'You can ask us to access, correct, delete, object to, port, or restrict processing of your personal data. Email hello@nyumba254.co.ke — we respond within 7 business days.',
          ],
        },
        {
          heading: 'Kenya Data Protection Act, 2019',
          paragraphs: [
            'We process data on the lawful bases of consent, contract performance, legitimate interest, and legal obligation. You may complain to the Office of the Data Protection Commissioner of Kenya.',
          ],
        },
        {
          heading: 'Children',
          paragraphs: [
            'Nyumba254 is not for anyone under 18, and we do not knowingly collect data from children.',
          ],
        },
        {
          heading: 'Third-party links',
          paragraphs: [
            'Our platform links to WhatsApp, Google Maps and other services, which have their own privacy policies.',
          ],
        },
        {
          heading: 'Contact us',
          paragraphs: [
            'Email hello@nyumba254.co.ke. Address: Kisumu, Kenya. For M-Pesa payment disputes, contact Safaricom on 234.',
          ],
        },
      ]}
    />
  );
}