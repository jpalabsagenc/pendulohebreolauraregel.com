'use client';

import { useState } from 'react';
import { niches, type Niche } from '@/content/niches';
import { useInquiry, useLang } from '@/lib/context';
import { tr, type Lang } from '@/lib/i18n';
import { ArtCard } from './ConceptArt';
import { Icon, Reveal, Section, SectionHead } from './ui';

/**
 * Sectores: en escritorio, paneles que se expanden (acordeón horizontal);
 * en móvil y iPad vertical, tarjetas con desplazamiento lateral.
 */
export function Niches() {
  const { lang, t } = useLang();
  const { request } = useInquiry();
  const [active, setActive] = useState(0);
  const ask = (n: Niche) =>
    request({ service: 'multiple', message: `${t.niches.sector}: ${tr(n.name, lang)}` });

  return (
    <Section id="niches">
      <span aria-hidden className="halo pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] opacity-60" />
      <SectionHead eyebrow={t.niches.eyebrow} title={t.niches.title} text={t.niches.text} />

      {/* Escritorio: acordeón */}
      <Reveal className="hidden lg:block">
        <div className="flex h-[580px] gap-3" role="list">
          {niches.map((n, i) => {
            const on = i === active;
            return (
              <div
                key={n.id}
                role="listitem"
                onPointerEnter={() => setActive(i)}
                className={`group relative overflow-hidden rounded-[28px] border transition-[flex-grow,border-color] duration-700 ease-[cubic-bezier(.16,1,.3,1)] ${on ? 'flex-[6] border-gold-2/50' : 'flex-[1] border-white/10 hover:border-white/25'}`}
              >
                <ArtCard subject={n.art} variant={n.variant} label={tr(n.name, lang)} className={`absolute inset-0 transition duration-700 ${on ? 'scale-100 opacity-100' : 'scale-110 opacity-55 grayscale-[35%]'}`} />
                <div className={`absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/10 transition duration-700 ${on ? 'opacity-100' : 'opacity-80'}`} />

                {/* Estado cerrado: nombre en vertical */}
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  aria-expanded={on}
                  aria-label={tr(n.name, lang)}
                  className={`absolute inset-0 flex flex-col items-center justify-between py-7 transition duration-500 ${on ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
                >
                  <span className="font-display text-xs font-semibold tracking-[0.2em] text-champagne">{String(i + 1).padStart(2, '0')}</span>
                  <span className="whitespace-nowrap font-display text-[15px] font-semibold uppercase tracking-[0.22em] text-white/90 [writing-mode:vertical-rl] rotate-180">
                    {tr(n.name, lang)}
                  </span>
                </button>

                {/* Estado abierto */}
                <div className={`absolute inset-x-0 bottom-0 p-8 transition duration-700 ${on ? 'translate-y-0 opacity-100 delay-200' : 'pointer-events-none translate-y-6 opacity-0'}`}>
                  <NicheBody n={n} i={i} lang={lang} cta={t.niches.cta} onAsk={() => ask(n)} wide />
                </div>
              </div>
            );
          })}
        </div>
      </Reveal>

      {/* Móvil / iPad vertical: carrusel */}
      <div className="scroll-x -mx-[max(5vw,18px)] flex snap-x snap-mandatory gap-4 px-[max(5vw,18px)] pb-2 lg:hidden">
        {niches.map((n, i) => (
          <article key={n.id} className="relative h-[520px] w-[min(82vw,380px)] flex-none snap-start overflow-hidden rounded-[26px] border border-white/10">
            <ArtCard subject={n.art} variant={n.variant} label={tr(n.name, lang)} className="absolute inset-0" />
            <div className="absolute inset-0 bg-gradient-to-t from-black from-25% via-black/75 to-black/10" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <NicheBody n={n} i={i} lang={lang} cta={t.niches.cta} onAsk={() => ask(n)} />
            </div>
          </article>
        ))}
      </div>

      <p className="mt-6 text-[13px] text-white/45">{t.niches.note}</p>
    </Section>
  );
}

function NicheBody({ n, i, lang, cta, onAsk, wide }: { n: Niche; i: number; lang: Lang; cta: string; onAsk: () => void; wide?: boolean }) {
  return (
    <div className={wide ? 'max-w-[520px]' : ''}>
      <div className="flex items-center gap-3">
        <span className="font-display text-xs font-semibold tracking-[0.2em] text-champagne">{String(i + 1).padStart(2, '0')}</span>
        <span className="gold-rule w-10" />
      </div>
      <h3 className={`mt-3 font-display font-semibold leading-tight text-white ${wide ? 'text-[36px]' : 'text-[26px]'}`}>{tr(n.name, lang)}</h3>
      <p className="mt-2 text-[15.5px] leading-relaxed text-white/75">{tr(n.tagline, lang)}</p>
      <ul className="mt-4 space-y-2">
        {n.what.map((w) => (
          <li key={w.en} className="flex gap-2.5 text-[14px] leading-snug text-white/80">
            <span className="mt-[7px] h-1.5 w-1.5 flex-none rotate-45 bg-gold-2" />
            {tr(w, lang)}
          </li>
        ))}
      </ul>
      <button type="button" onClick={onAsk} className="btn btn-primary mt-6">
        {cta} <Icon name="arrow" size={16} />
      </button>
    </div>
  );
}
