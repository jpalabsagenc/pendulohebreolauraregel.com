'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { insights } from '@/content/insights';
import { useLang } from '@/lib/context';
import { tr } from '@/lib/i18n';
import { Icon, Reveal, Section, SectionHead } from './ui';

export function About() {
  const { t } = useLang();
  return (
    <Section id="about" className="overflow-hidden">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <SectionHead eyebrow={t.about.eyebrow} title={t.about.title} />
          <Reveal className="space-y-5 text-[18px] leading-relaxed text-silver">
            <p className="text-[clamp(20px,2.2vw,26px)] leading-snug text-white">{t.about.p1}</p>
            <p>{t.about.p2}</p>
            <p>{t.about.p3}</p>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <div className="grid gap-3">
            {t.about.values.map((v, i) => (
              <div key={v.t} className="glass metal-edge flex items-center gap-5 rounded-[24px] p-6">
                <span className="font-display text-[44px] font-bold leading-none text-white/10">0{i + 1}</span>
                <div>
                  <div className="chrome font-display text-2xl font-bold tracking-[0.12em]">{v.t.toUpperCase()}.</div>
                  <p className="mt-1 text-[15px] text-silver">{v.d}</p>
                </div>
              </div>
            ))}
            <div className="mt-3 rounded-[24px] border border-white/[0.08] p-6">
              <div className="text-[11px] uppercase tracking-[0.2em] text-champagne">{t.about.principles}</div>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {t.about.rules.map((r) => (
                  <li key={r} className="flex gap-2.5 text-[14.5px] text-white/85">
                    <Icon name="check" size={16} className="mt-0.5 flex-none text-gold-2" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

export function Testimonials() {
  const { lang, t } = useLang();
  return (
    <Section id="testimonials" className="!py-[clamp(48px,7vw,90px)]">
      <Reveal>
        <div className="glass metal-edge relative overflow-hidden rounded-[32px] p-8 sm:p-12">
          <div className="halo pointer-events-none absolute -right-20 -top-20 h-80 w-80 opacity-60" />
          <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <div className="eyebrow">{t.testimonials.eyebrow}</div>
              <h2 className="mt-4 font-display text-[clamp(26px,3.4vw,40px)] font-semibold leading-tight text-white">{t.testimonials.title}</h2>
              <p className="mt-4 max-w-2xl text-silver">{t.testimonials.text}</p>
            </div>
            <a href={`/${lang}#contact`} className="btn btn-chrome">
              {t.testimonials.cta} <Icon name="arrow" size={16} />
            </a>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}

export function InsightsPreview() {
  const { lang, t } = useLang();
  return (
    <Section id="insights">
      <SectionHead eyebrow={t.insights.eyebrow} title={t.insights.title} />
      <div className="grid gap-5 md:grid-cols-3">
        {insights.map((a, i) => (
          <Reveal key={a.slug} delay={i * 0.08}>
            <Link href={`/${lang}/insights/${a.slug}`} className="glass group flex h-full flex-col rounded-[26px] p-7 transition duration-500 hover:-translate-y-1 hover:bg-white/[0.06]">
              <div className="flex items-center justify-between text-[12px] text-mute">
                <span className="rounded-full border border-white/12 px-2.5 py-1 text-white/80">{tr(a.tag, lang)}</span>
                <span>
                  {a.minutes} {t.insights.min}
                </span>
              </div>
              <h3 className="mt-6 font-display text-[21px] font-semibold leading-snug text-white">{tr(a.title, lang)}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-silver">{tr(a.excerpt, lang)}</p>
              <span className="mt-auto flex items-center gap-2 pt-6 text-sm font-medium text-champagne">
                {t.insights.read} <Icon name="arrow" size={16} className="transition group-hover:translate-x-1" />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export function Faq() {
  const { t } = useLang();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Section id="faq">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHead eyebrow={t.faq.eyebrow} title={t.faq.title} />
        <Reveal>
          <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {t.faq.items.map((f, i) => {
              const on = open === i;
              return (
                <li key={f.q}>
                  <h3>
                    <button className="flex w-full items-center justify-between gap-6 py-5 text-left" aria-expanded={on} onClick={() => setOpen(on ? null : i)}>
                      <span className="font-display text-[17px] font-medium text-white">{f.q}</span>
                      <span className={`grid h-9 w-9 flex-none place-items-center rounded-full border border-white/15 transition duration-300 ${on ? 'rotate-45 border-gold-2 bg-gold/20' : ''}`}>
                        <Icon name="plus" size={16} />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                        <p className="pb-6 pr-12 text-[15.5px] leading-relaxed text-silver">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}
