'use client';

import { useCallback, useState } from 'react';
import { Intro } from '@/components/Intro';
import { Hero } from '@/components/Hero';
import { Expertise } from '@/components/Expertise';
import { Niches } from '@/components/Niches';
import { SocialLab } from '@/components/SocialLab';
import { AutomationLab } from '@/components/AutomationLab';
import { Gallery } from '@/components/Gallery';
import { Work } from '@/components/Work';
import { Pricing } from '@/components/Pricing';
import { Configurator } from '@/components/Configurator';
import { About, Faq, InsightsPreview, Testimonials } from '@/components/Sections';
import { Process } from '@/components/Process';
import { Contact } from '@/components/Contact';

export function Home() {
  const [ready, setReady] = useState(false);
  const done = useCallback(() => setReady(true), []);
  return (
    <>
      <Intro onDone={done} />
      <Hero ready={ready} />
      <Expertise />
      <Niches />
      <SocialLab />
      <AutomationLab />
      <Gallery />
      <Work />
      <Pricing />
      <Configurator />
      <About />
      <Process />
      <Testimonials />
      <InsightsPreview />
      <Faq />
      <Contact />
    </>
  );
}
