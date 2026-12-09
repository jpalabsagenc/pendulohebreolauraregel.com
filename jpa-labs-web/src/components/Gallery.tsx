'use client';

import { useEffect, useState } from 'react';
import { gallery } from '@/content/work';
import { useLang } from '@/lib/context';
import { tr } from '@/lib/i18n';
import { ArtCard } from './ConceptArt';
import { ConceptTag, Icon, Modal, Reveal, Section, SectionHead } from './ui';

const ratio = { portrait: 'aspect-[4/5]', square: 'aspect-square', landscape: 'aspect-[4/3]' };

export function Gallery() {
  const { lang, t } = useLang();
  const [open, setOpen] = useState<number | null>(null);
  const item = open === null ? null : gallery[open];
  const step = (n: number) => setOpen((o) => (o === null ? o : (o + n + gallery.length) % gallery.length));

  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);

  return (
    <Section id="gallery">
      <SectionHead eyebrow={t.gallery.eyebrow} title={t.gallery.title} text={t.gallery.text} extra={<ConceptTag>{t.gallery.concept}</ConceptTag>} />
      <div className="columns-2 gap-3 sm:gap-4 lg:columns-3">
        {gallery.map((g, i) => (
          <Reveal key={g.id} delay={(i % 3) * 0.06} className="mb-3 break-inside-avoid sm:mb-4">
            <button onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-[22px] text-left ring-1 ring-white/10 transition hover:ring-gold-2/60" aria-label={`${t.gallery.open}: ${tr(g.title, lang)}`}>
              <ArtCard subject={g.art.subject} variant={g.art.variant} brand={g.art.brand} headline={g.art.headline} className={`${ratio[g.ratio]} transition duration-[900ms] ease-out group-hover:scale-[1.05]`} />
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/85 via-black/20 to-transparent p-4 opacity-0 transition duration-500 group-hover:opacity-100">
                <span className="text-[11px] uppercase tracking-[0.18em] text-champagne">
                  {tr(g.sector, lang)} · {tr(g.kind, lang)}
                </span>
                <span className="mt-1 font-display text-[17px] font-semibold text-white">{tr(g.title, lang)}</span>
              </div>
            </button>
          </Reveal>
        ))}
      </div>

      <Modal open={item !== null} onClose={() => setOpen(null)} label={item ? tr(item.title, lang) : ''} wide>
        {item && (
          <div className="grid md:grid-cols-[1.3fr_1fr]">
            {item.video ? (
              <video src={item.video} controls playsInline className="aspect-[4/5] w-full bg-black object-cover md:rounded-l-3xl" />
            ) : (
              <ArtCard subject={item.art.subject} variant={item.art.variant} brand={item.art.brand} headline={item.art.headline} className="aspect-[4/5] md:rounded-l-3xl" />
            )}
            <div className="flex flex-col gap-4 p-6 sm:p-8">
              <span className="text-[11px] uppercase tracking-[0.2em] text-champagne">{tr(item.sector, lang)}</span>
              <h3 className="font-display text-2xl font-semibold text-white">{tr(item.title, lang)}</h3>
              <p className="text-silver">{tr(item.kind, lang)}</p>
              <ConceptTag>{t.gallery.concept}</ConceptTag>
              {!item.video && <p className="text-[13px] text-mute">{t.gallery.noVideo}</p>}
              <div className="mt-auto flex gap-2 pt-4">
                <button className="btn btn-ghost !min-h-11 !px-4" onClick={() => step(-1)} aria-label={t.gallery.prev}>
                  <Icon name="left" size={16} />
                </button>
                <button className="btn btn-ghost !min-h-11 !px-4" onClick={() => step(1)} aria-label={t.gallery.next}>
                  <Icon name="right" size={16} />
                </button>
                <span className="self-center text-sm text-mute">
                  {(open ?? 0) + 1} / {gallery.length}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </Section>
  );
}
