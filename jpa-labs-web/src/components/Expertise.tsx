'use client';

import Link from 'next/link';
import type { PointerEvent } from 'react';
import { services } from '@/content/services';
import { useLang } from '@/lib/context';
import { chf, tr } from '@/lib/i18n';
import { serviceIcon } from '@/content/serviceIcons';
import { Icon, Reveal, Section, SectionHead } from './ui';


/** Luz que sigue al puntero dentro de la tarjeta (solo CSS variables, sin re-render). */
export const trackGlow = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};

export function Expertise() {
  const { lang, t } = useLang();
  return (
    <Section id="expertise">
      <SectionHead eyebrow={t.expertise.eyebrow} title={t.expertise.title} text={t.expertise.text} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s, i) => (
          <Reveal key={s.slug} delay={(i % 3) * 0.08}>
            <Link
              href={`/${lang}/services/${s.slug}`}
              onPointerMove={trackGlow}
              className="glass metal-edge group relative flex h-full min-h-[330px] flex-col overflow-hidden rounded-[28px] p-7 transition duration-500 hover:-translate-y-1.5 hover:bg-white/[0.06]"
            >
              <span
                className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                style={{ background: 'radial-gradient(420px circle at var(--mx,50%) var(--my,0%), rgba(213,181,132,0.22), transparent 45%)' }}
              />
              <div className="flex items-start justify-between">
                <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-gradient-to-br from-white/15 to-white/[0.02] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition duration-500 group-hover:shadow-[0_0_30px_-4px_rgba(213,181,132,0.8)]">
                  <Icon name={serviceIcon[s.slug]} size={24} />
                </span>
                <span className="font-display text-sm font-medium tracking-[0.2em] text-white/30">{s.code}</span>
              </div>
              <h3 className="mt-8 font-display text-[26px] font-semibold leading-tight text-white">{s.title}</h3>
              <p className="mt-3 text-[15.5px] leading-relaxed text-mute">{tr(s.short, lang)}</p>
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {s.items.slice(0, 3).map((it) => (
                  <li key={it.en} className="rounded-full border border-white/10 px-2.5 py-1 text-[12px] text-white/60">
                    {tr(it, lang)}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex items-end justify-between pt-8">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-mute">{t.expertise.from}</div>
                  <div className="font-display text-xl font-semibold text-white">
                    {chf(s.from, lang)}
                    {s.fromPer && <span className="text-sm font-normal text-mute">{tr(s.fromPer, lang)}</span>}
                  </div>
                </div>
                <span className="flex items-center gap-2 text-sm font-medium text-champagne">
                  {t.expertise.more}
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-white/15 transition duration-500 group-hover:translate-x-1 group-hover:border-gold-2 group-hover:bg-gold">
                    <Icon name="arrow" size={16} />
                  </span>
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
