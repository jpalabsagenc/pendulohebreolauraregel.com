'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { categories, projects, type Category } from '@/content/work';
import { useLang } from '@/lib/context';
import { tr } from '@/lib/i18n';
import { ArtCard } from './ConceptArt';
import { Icon, Section, SectionHead } from './ui';

export function Work() {
  const { lang, t } = useLang();
  const [cat, setCat] = useState<Category | 'all'>('all');
  const list = projects.filter((p) => cat === 'all' || p.categories.includes(cat));

  return (
    <Section id="work">
      <SectionHead eyebrow={t.work.eyebrow} title={t.work.title} text={t.work.text} />
      <div className="scroll-x -mx-1 mb-8 flex gap-2 px-1" role="tablist" aria-label="Filter">
        {categories.map((c) => (
          <button
            key={c.id}
            role="tab"
            aria-selected={cat === c.id}
            onClick={() => setCat(c.id)}
            className={`min-h-11 flex-none rounded-full border px-4 text-[13.5px] transition ${cat === c.id ? 'border-white bg-white text-ink' : 'border-white/12 text-white/70 hover:text-white'}`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <motion.div layout className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((p) => (
            <motion.article
              key={p.slug}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35 }}
              className="glass metal-edge group flex flex-col overflow-hidden rounded-[28px]"
            >
              <Link href={`/${lang}/work/${p.slug}`} className="flex h-full flex-col">
                <div className="relative overflow-hidden">
                  <ArtCard {...p.images[0]} className="aspect-[4/3] transition duration-[900ms] group-hover:scale-[1.05]" />
                  <span className="absolute left-4 top-4 rounded-full border border-dashed border-champagne/60 bg-black/60 px-3 py-1 text-[10.5px] font-bold tracking-[0.16em] text-[#f3e3bd] backdrop-blur">
                    {p.status === 'concept' ? t.work.concept : ''}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-white to-silver font-display text-sm font-bold text-ink">{p.logo}</span>
                    <div className="min-w-0">
                      <div className="truncate text-[13px] text-white/85">{p.client}</div>
                      <div className="text-[12px] text-mute">{tr(p.sector, lang)}</div>
                    </div>
                  </div>
                  <h3 className="mt-5 font-display text-[22px] font-semibold text-white">{p.title}</h3>
                  <p className="mt-2 line-clamp-3 text-[14.5px] text-silver">{tr(p.problem, lang)}</p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {p.services.map((s) => (
                      <li key={s.en} className="rounded-full border border-white/10 px-2.5 py-1 text-[12px] text-white/65">
                        {tr(s, lang)}
                      </li>
                    ))}
                  </ul>
                  <span className="mt-auto flex items-center gap-2 pt-6 text-sm font-medium text-champagne">
                    {t.work.view} <Icon name="arrow" size={16} className="transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </motion.article>
          ))}
        </AnimatePresence>
        {list.length === 0 && <p className="text-mute">{t.work.empty}</p>}
      </motion.div>
    </Section>
  );
}
