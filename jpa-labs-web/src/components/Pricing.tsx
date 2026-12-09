'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { plans } from '@/content/pricing';
import { serviceBySlug, type Package, type PriceLine } from '@/content/services';
import { useInquiry, useLang } from '@/lib/context';
import { chf, tr, type Lang } from '@/lib/i18n';
import { Icon, Reveal, Section, SectionHead } from './ui';

type Tab = 'plans' | 'video' | 'social' | 'web' | 'more';

export function PlanCard({ name, price, per, items, highlight, lang, onChoose, popular, choose }: Package & { lang: Lang; onChoose: () => void; popular: string; choose: string; per?: { en: string; es: string } }) {
  return (
    <div className={`relative flex h-full flex-col rounded-[28px] p-7 transition duration-500 hover:-translate-y-1 ${highlight ? 'bg-gradient-to-b from-[#3a2c10]/70 via-[#17120a]/80 to-ink-2 shadow-[0_30px_90px_-30px_rgba(213,181,132,0.9)] ring-1 ring-gold-2/70' : 'glass metal-edge'}`}>
      {highlight && <span className="absolute -top-3 left-7 rounded-full bg-gradient-to-r from-gold to-gold-2 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-ink">{popular}</span>}
      <h3 className="font-display text-xl font-semibold tracking-wide text-white">{name}</h3>
      <div className="mt-5 flex items-baseline gap-1">
        <span className={`font-display text-[42px] font-bold leading-none tracking-tight ${highlight ? 'text-white' : 'chrome-static'}`}>{chf(price, lang)}</span>
        {per && <span className="text-mute">{tr(per, lang)}</span>}
      </div>
      <ul className="mt-7 space-y-3">
        {items.map((i) => (
          <li key={i.en} className="flex gap-3 text-[15px] text-silver">
            <span className={`mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full ${highlight ? 'bg-gold text-ink' : 'bg-white/10 text-white'}`}>
              <Icon name="check" size={12} />
            </span>
            {tr(i, lang)}
          </li>
        ))}
      </ul>
      <button onClick={onChoose} className={`btn mt-auto w-full ${highlight ? 'btn-chrome' : 'btn-ghost'}`} style={{ marginTop: 32 }}>
        {choose} {name}
      </button>
    </div>
  );
}

function PriceList({ lines, lang, from, onPick }: { lines: PriceLine[]; lang: Lang; from: string; onPick: (l: PriceLine) => void }) {
  return (
    <ul className="divide-y divide-white/[0.07] overflow-hidden rounded-[24px] border border-white/[0.08] bg-white/[0.02]">
      {lines.map((l) => (
        <li key={l.label.en}>
          <button onClick={() => onPick(l)} className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-white/[0.04]">
            <span className="text-[15.5px] text-white">{tr(l.label, lang)}</span>
            <span className="flex items-center gap-3 whitespace-nowrap font-display font-semibold text-white">
              {l.from && <span className="text-xs font-normal text-mute">{from}</span>}
              {chf(l.price, lang)}
              {l.per && <span className="text-xs font-normal text-mute">{tr(l.per, lang)}</span>}
              <Icon name="arrow" size={16} className="text-white/30 transition group-hover:translate-x-1 group-hover:text-champagne" />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Pricing() {
  const { lang, t } = useLang();
  const { request } = useInquiry();
  const [tab, setTab] = useState<Tab>('plans');
  const pick = (service: string, label: string, price?: number) => request({ service, message: `${label}${price ? ` (${chf(price, lang)})` : ''}` });
  const per = { en: t.pricing.month, es: t.pricing.month };
  const pkgs = (slug: 'ai-video-studio' | 'social-media-marketing') => serviceBySlug[slug].packages!;

  return (
    <Section id="pricing">
      <div className="halo pointer-events-none absolute left-1/2 top-24 h-[600px] w-[900px] -translate-x-1/2 opacity-40" />
      <SectionHead eyebrow={t.pricing.eyebrow} title={t.pricing.title} text={t.pricing.text} center />
      <Reveal>
        <div className="scroll-x mx-auto mb-10 flex w-fit max-w-full gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1" role="tablist" aria-label={t.pricing.eyebrow}>
          {(Object.keys(t.pricing.tabs) as Tab[]).map((k) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`min-h-10 flex-none rounded-full px-4 text-[13.5px] transition ${tab === k ? 'bg-white text-ink' : 'text-white/70 hover:text-white'}`}>
              {t.pricing.tabs[k]}
            </button>
          ))}
        </div>
      </Reveal>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
          {tab === 'plans' && (
            <div className="grid items-stretch gap-5 pt-3 md:grid-cols-3">
              {plans.map((p) => (
                <PlanCard key={p.name} {...p} per={per} lang={lang} popular={t.pricing.popular} choose={t.pricing.choose} onChoose={() => pick('subscription', `Plan ${p.name}`, p.price)} />
              ))}
            </div>
          )}
          {tab === 'video' && (
            <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
              <PriceList lines={serviceBySlug['ai-video-studio'].prices} lang={lang} from={t.pricing.from} onPick={(l) => pick('ai-video-studio', tr(l.label, lang), l.price)} />
              <div className="grid gap-4 pt-3 sm:grid-cols-3">
                {pkgs('ai-video-studio').map((p) => (
                  <PlanCard key={p.name} {...p} lang={lang} popular={t.pricing.popular} choose={t.pricing.choose} onChoose={() => pick('ai-video-studio', p.name, p.price)} />
                ))}
              </div>
            </div>
          )}
          {tab === 'social' && (
            <div className="grid gap-5 pt-3 md:grid-cols-3">
              {pkgs('social-media-marketing').map((p) => (
                <PlanCard key={p.name} {...p} lang={lang} popular={t.pricing.popular} choose={t.pricing.choose} onChoose={() => pick('social-media-marketing', `Social ${p.name}`, p.price)} />
              ))}
            </div>
          )}
          {tab === 'web' && (
            <div className="mx-auto max-w-2xl">
              <PriceList lines={serviceBySlug['web-development'].prices} lang={lang} from={t.pricing.from} onPick={(l) => pick('web-development', tr(l.label, lang), l.price)} />
            </div>
          )}
          {tab === 'more' && (
            <div className="grid gap-6 lg:grid-cols-3">
              {(['branding-identity', 'ai-automation', 'digital-consulting'] as const).map((s) => (
                <div key={s}>
                  <h3 className="mb-3 font-display text-lg font-semibold text-white">{serviceBySlug[s].title}</h3>
                  <PriceList lines={serviceBySlug[s].prices} lang={lang} from={t.pricing.from} onPick={(l) => pick(s, tr(l.label, lang), l.price)} />
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <p className="mx-auto mt-10 max-w-3xl text-center text-[13.5px] leading-relaxed text-mute">{t.pricing.notice}</p>
    </Section>
  );
}
