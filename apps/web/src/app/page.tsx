/**
 * Homepage - Nyumba254
 */

import { Categories } from './components/Categories';
import { Counties } from './components/Counties';
import { CTASection } from './components/CTASection';
import { FeaturedListings } from './components/FeaturedListings';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { LatestListings } from './components/LatestListings';
import { WhyNyumba254 } from './components/WhyNyumba254';

export default function HomePage() {
  return (
    <>
      <Hero />
      <Categories />
      <FeaturedListings />
      <LatestListings />
      <Counties />
      <WhyNyumba254 />
      <HowItWorks />
      <CTASection />
      <Footer />
    </>
  );
}