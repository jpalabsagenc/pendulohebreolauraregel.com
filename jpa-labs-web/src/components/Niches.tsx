'use client';

import { useState } from 'react';
import { niches, type Niche } from '@/content/niches';
import { useInquiry, useLang } from '@/lib/context';
import { tr } from '@/lib/i18n';
import { Icon, Modal, Reveal, Section, SectionHead } from './ui';

/** Sectores: rejilla de fotografías con el estilo de jpalabsagency.ch; cada tarjeta abre el detalle. */
export function Niches() {
  const { lang, t } = useLang();
  const { request } = useInquiry();
  const [open, setOpen] = useState<Niche | null>(null);
  const ask = (n: Niche) => {
    setOpen(null);
    request({ service: 'multiple', message: `${t.niches.sector}: ${tr(n.name, lang)}` });
  };

  return (
    <Section id="niches">
      <SectionHead eyebrow={t.niches.eyebrow} title={t.niches.title} text={t.niches.text} />

      <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
        {niches.map((n, i) => (
          <Reveal key={n.id} delay={(i % 2) * 0.08}>
            <button
              type="button"
              onClick={() => setOpen(n)}
              className="group relative block aspect-[4/5] w-full overflow-hidden border border-white/[0.09] bg-ink-2 text-left transition-colors duration-500 hover:border-gold-2/60 focus-visible:border-gold-2 sm:aspect-[4/5] lg:aspect-[5/6]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={n.image}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/0" />
              <span className="absolute inset-x-0 bottom-0 flex flex-col p-6 sm:p-8 lg:p-10">
                <span className="font-mono text-[12px] tracking-[0.2em] text-gold-2">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-balance mt-3 font-sans text-[clamp(24px,2.6vw,34px)] font-light leading-[1.12] text-white">{tr(n.name, lang)}</span>
                <span className="mt-3 text-[15.5px] leading-relaxed text-white/65">{tr(n.tagline, lang)}</span>
                <span className="mt-6 inline-flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.24em] text-champagne transition group-hover:text-white">
                  {t.niches.discover}
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="transition duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                    <path d="M7 17 17 7M8 7h9v9" />
                  </svg>
                </span>
              </span>
            </button>
          </Reveal>
        ))}
      </div>

      <Modal open={!!open} onClose={() => setOpen(null)} label={open ? tr(open.name, lang) : ''} wide>
        {open && (
          <div className="grid overflow-hidden md:grid-cols-[1.05fr_1fr]">
            <div className="relative min-h-[220px] md:min-h-[460px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={open.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent md:bg-gradient-to-r md:from-transparent md:to-black/40" />
            </div>
            <div className="flex flex-col p-7 sm:p-9">
              <span className="font-mono text-[12px] uppercase tracking-[0.24em] text-gold-2">{t.niches.eyebrow}</span>
              <h3 className="mt-3 font-sans text-[30px] font-light leading-tight text-white">{tr(open.name, lang)}</h3>
              <p className="mt-2 text-[16px] text-white/70">{tr(open.tagline, lang)}</p>
              <div className="gold-rule my-6 w-full" />
              <div className="font-mono text-[11.5px] uppercase tracking-[0.2em] text-mute">{t.niches.whatWeDo}</div>
              <ul className="mt-4 space-y-3">
                {open.what.map((w) => (
                  <li key={w.en} className="flex gap-3 text-[15px] leading-snug text-white/85">
                    <span className="mt-[7px] h-1.5 w-1.5 flex-none rotate-45 bg-gold-2" />
                    {tr(w, lang)}
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => ask(open)} className="btn btn-primary mt-8 self-start">
                {t.niches.cta} <Icon name="arrow" size={16} />
              </button>
            </div>
          </div>
        )}
      </Modal>
    </Section>
  );
}
