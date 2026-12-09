'use client';

/* eslint-disable @next/next/no-img-element */
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { calendar, campaigns, demoBrand, formatLabel, reels, typeInfo, weekPattern, type CalendarDay, type ContentType, type Format } from '@/content/socialLab';
import { useInquiry, useLang } from '@/lib/context';
import { tr, type Lang } from '@/lib/i18n';
import { ConceptTag, Icon, Modal, Reveal, Section, SectionHead } from './ui';

type Tab = 'grid' | 'week' | 'calendar' | 'reels' | 'stories' | 'campaigns';

const fmt = (iso: string, lang: Lang, opts: Intl.DateTimeFormatOptions) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', { timeZone: 'UTC', ...opts });

const brandTag = '#fornooro';

function Photo({ src, className = '', alt = '' }: { src: string; className?: string; alt?: string }) {
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={`h-full w-full object-cover ${className}`} />;
}

function FormatIcon({ format, size = 14 }: { format: Format; size?: number }) {
  if (format === 'reel') return <Icon name="play" size={size} />;
  if (format === 'carousel') return <Icon name="copy" size={size} />;
  if (format === 'stories') return <Icon name="social" size={size} />;
  return <Icon name="grid" size={size} />;
}

function FormatChip({ type, lang }: { type: ContentType; lang: Lang }) {
  const info = typeInfo[type];
  return (
    <span className="inline-flex items-center gap-1.5 border border-gold-2/50 bg-black/75 px-2 py-0.5 font-mono backdrop-blur text-[10.5px] uppercase tracking-[0.14em] text-gold-2">
      <FormatIcon format={info.format} size={12} />
      {tr(formatLabel[info.format], lang)}
    </span>
  );
}

function TypeBadge({ type, lang }: { type: ContentType; lang: Lang }) {
  const info = typeInfo[type];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11.5px] text-white/80">
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: info.color }} />
      {tr(info.label, lang)}
    </span>
  );
}

function PostDetail({ d, lang }: { d: CalendarDay; lang: Lang }) {
  const { t } = useLang();
  const info = typeInfo[d.type];
  return (
    <div className="grid gap-0 md:grid-cols-[1fr_1.05fr]">
      <div className="relative aspect-[4/5] overflow-hidden md:rounded-l-3xl">
        <Photo src={d.image} alt={tr(d.topic, lang)} />
        <span className="absolute left-3 top-3">
          <FormatChip type={d.type} lang={lang} />
        </span>
      </div>
      <div className="flex flex-col gap-4 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <TypeBadge type={d.type} lang={lang} />
          <span className="text-[12px] text-mute first-letter:uppercase">
            {fmt(d.date, lang, { weekday: 'long', day: 'numeric', month: 'long' })} · {info.time}
          </span>
        </div>
        <h3 className="font-display text-2xl font-semibold text-white">{tr(d.topic, lang)}</h3>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-3">
            <dt className="text-[11px] uppercase tracking-[0.16em] text-mute">{t.social.goal}</dt>
            <dd className="mt-1 text-white">{tr(info.goal, lang)}</dd>
          </div>
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-3">
            <dt className="text-[11px] uppercase tracking-[0.16em] text-mute">{t.social.kpi}</dt>
            <dd className="mt-1 text-white">{tr(info.kpi, lang)}</dd>
          </div>
        </dl>
        <div>
          <div className="text-[11px] uppercase tracking-[0.16em] text-mute">{t.social.description}</div>
          <p className="mt-1 text-[15px] leading-relaxed text-silver">{tr(d.description, lang)}</p>
        </div>
        <div className="rounded-2xl border border-white/8 bg-black/30 p-4">
          <div className="text-[11px] uppercase tracking-[0.16em] text-mute">{t.social.copy}</div>
          <p className="mt-1 text-[15px] text-white">{tr(d.copy, lang)}</p>
          <p className="mt-2 text-[13px] text-gold-2">{[brandTag, ...info.tags].join(' ')}</p>
        </div>
      </div>
    </div>
  );
}

function Feed({ lang, onOpen }: { lang: Lang; onOpen: (d: CalendarDay) => void }) {
  const { t } = useLang();
  const posts = calendar.filter((d) => typeInfo[d.type].format !== 'stories').slice(0, 12);
  return (
    <div className="mx-auto max-w-[760px]">
      <div className="flex items-center gap-5 sm:gap-8">
        <div className="h-20 w-20 flex-none rounded-full bg-gradient-to-br from-[#f6e6c8] via-[#d5b584] to-[#6b5330] p-[3px] sm:h-28 sm:w-28">
          <div className="h-full w-full overflow-hidden rounded-full border-[3px] border-ink">
            <Photo src={demoBrand.avatar} alt={demoBrand.name} />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-lg font-semibold text-white">{demoBrand.handle}</span>
            <span className="rounded-lg bg-white px-4 py-1 text-xs font-semibold text-ink">{t.social.profileCta}</span>
            <span className="rounded-lg bg-white/10 px-3 py-1 text-xs font-semibold text-white/80">{t.social.message}</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-silver">
            <span>
              <b className="text-white">30</b> {t.social.posts}
            </span>
            <span>
              <b className="text-white">—</b> {t.social.followers} ({t.social.demo})
            </span>
          </div>
          <div className="mt-2 text-[13px] font-semibold text-white">{demoBrand.name}</div>
          <div className="text-[12.5px] text-mute">{tr(demoBrand.category, lang)}</div>
          <p className="mt-1 whitespace-pre-line text-[13px] leading-snug text-silver">{tr(demoBrand.bio, lang)}</p>
        </div>
      </div>

      <div className="scroll-x mt-6 flex gap-4 sm:gap-6">
        {demoBrand.highlights.map((h) => (
          <div key={h.image} className="flex w-16 flex-none flex-col items-center gap-1.5 sm:w-20">
            <div className="h-16 w-16 rounded-full border border-white/20 p-[3px] sm:h-20 sm:w-20">
              <div className="h-full w-full overflow-hidden rounded-full">
                <Photo src={h.image} />
              </div>
            </div>
            <span className="text-[11.5px] text-white/80">{tr(h.label, lang)}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-3 gap-1 border-t border-white/10 pt-1 sm:gap-1.5">
        {posts.map((d) => (
          <button key={d.day} onClick={() => onOpen(d)} className="group relative aspect-[4/5] overflow-hidden bg-ink-3" aria-label={tr(d.topic, lang)}>
            <Photo src={d.image} className="transition duration-700 group-hover:scale-[1.06]" />
            {typeInfo[d.type].format !== 'photo' && (
              <span className="absolute right-2 top-2 text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
                <FormatIcon format={typeInfo[d.type].format} size={16} />
              </span>
            )}
            <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/85 via-black/20 to-transparent p-2 text-left opacity-0 transition group-hover:opacity-100 sm:p-3">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-gold-2 sm:text-[10.5px]">
                {fmt(d.date, lang, { weekday: 'short', day: 'numeric' })} · {tr(formatLabel[typeInfo[d.type].format], lang)}
              </span>
              <span className="mt-0.5 text-[11px] font-medium leading-tight text-white sm:text-[12.5px]">{tr(d.topic, lang)}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-center text-[12px] text-mute">{t.social.photos}</p>
    </div>
  );
}

/** Semana tipo: qué se publica cada día, en qué formato y a qué hora. */
function Week({ lang, onOpen }: { lang: Lang; onOpen: (d: CalendarDay) => void }) {
  const { t } = useLang();
  const days = calendar.slice(0, 7);
  const mix = weekPattern.reduce<Record<Format, number>>((acc, k) => ({ ...acc, [typeInfo[k].format]: acc[typeInfo[k].format] + 1 }), { reel: 0, photo: 0, carousel: 0, stories: 0 });
  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <h3 className="font-display text-2xl font-semibold text-white">{t.social.weekTitle}</h3>
          <p className="mt-2 text-[15px] text-silver">{t.social.weekText}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(mix) as Format[]).map((f) => (
            <span key={f} className="inline-flex items-center gap-2 border border-white/10 bg-white/[0.03] px-3 py-2 text-[13px] text-white">
              <span className="text-gold-2">
                <FormatIcon format={f} />
              </span>
              <b className="font-display text-base">{mix[f]}</b> {tr(formatLabel[f], lang)}
            </span>
          ))}
        </div>
      </div>
      <ol className="scroll-x -mx-1 flex snap-x gap-3 px-1 pb-2 lg:mx-0 lg:grid lg:grid-cols-7 lg:px-0">
        {days.map((d) => {
          const info = typeInfo[d.type];
          return (
            <li key={d.day} className="w-[62%] flex-none snap-start sm:w-[38%] lg:w-auto">
              <button onClick={() => onOpen(d)} className="group flex h-full w-full flex-col border border-white/[0.09] bg-ink-2 text-left transition hover:border-gold-2/60">
                <div className="flex items-baseline justify-between border-b border-white/[0.07] px-3 py-2.5">
                  <span className="font-display text-[15px] font-semibold capitalize text-white">{fmt(d.date, lang, { weekday: 'long' })}</span>
                  <span className="font-mono text-[11px] text-mute">{info.time}</span>
                </div>
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Photo src={d.image} className="transition duration-700 group-hover:scale-[1.05]" />
                  <span className="absolute left-2 top-2">
                    <FormatChip type={d.type} lang={lang} />
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-1.5 p-3">
                  <span className="text-[11px] uppercase tracking-[0.12em] text-mute">{tr(info.label, lang)}</span>
                  <span className="text-[13.5px] font-medium leading-snug text-white">{tr(d.topic, lang)}</span>
                  <span className="mt-auto pt-2 text-[12px] text-gold-2">
                    {t.social.goal}: {tr(info.goal, lang)}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {t.social.weekRules.map((r: string, n: number) => (
          <div key={n} className="flex gap-3 border border-white/[0.07] bg-white/[0.02] p-4 text-[14px] text-silver">
            <span className="font-mono text-[12px] text-gold-2">0{n + 1}</span>
            {r}
          </div>
        ))}
      </div>
    </div>
  );
}

function Stories({ lang }: { lang: Lang }) {
  const { t } = useLang();
  const [i, setI] = useState(0);
  const [vote, setVote] = useState<'a' | 'b' | null>(null);
  const [quiz, setQuiz] = useState<number | null>(null);
  const slides = ['/social/pizza-board.webp', '/social/kitchen.webp', '/social/dining-room.webp'];
  const quizOpts = ['12 h', '24 h', '48 h'];
  return (
    <div className="mx-auto flex max-w-[860px] flex-col items-center gap-8 md:flex-row md:items-start">
      <div className="relative aspect-[9/16] w-[min(300px,80vw)] flex-none overflow-hidden rounded-[34px] border-[6px] border-[#1b1b1b] bg-black shadow-[0_40px_80px_-30px_rgba(213,181,132,0.5)]">
        <AnimatePresence mode="wait">
          <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <Photo src={slides[i]} />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/40" />
        <div className="absolute inset-x-3 top-3 flex gap-1">
          {slides.map((_, n) => (
            <span key={n} className={`h-[3px] flex-1 rounded-full ${n <= i ? 'bg-white' : 'bg-white/35'}`} />
          ))}
        </div>
        <div className="absolute left-3 top-6 flex items-center gap-2 text-[12px] font-semibold text-white">
          <span className="h-7 w-7 overflow-hidden rounded-full border border-white/60">
            <Photo src={demoBrand.avatar} />
          </span>
          {demoBrand.handle}
        </div>
        <div className="absolute inset-x-5 bottom-10 z-10">
          {i === 0 && (
            <div className="rounded-2xl bg-white p-4 text-center text-ink shadow-xl">
              <div className="text-[14px] font-bold">{t.social.pollQ}</div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(['a', 'b'] as const).map((k) => (
                  <button key={k} onClick={() => setVote(k)} className={`min-h-11 rounded-xl border text-sm font-semibold transition ${vote === k ? 'border-gold bg-gold text-ink' : 'border-black/10 bg-black/[0.04]'}`}>
                    {k === 'a' ? t.social.pollA : t.social.pollB}
                  </button>
                ))}
              </div>
              <div className="mt-2 text-[10.5px] text-black/50">{t.social.votes}</div>
            </div>
          )}
          {i === 1 && (
            <div className="rounded-2xl bg-black/60 p-4 text-white backdrop-blur">
              <div className="text-[11px] uppercase tracking-[0.2em] text-white/70">Quiz</div>
              <div className="mt-1 text-[15px] font-semibold">{t.social.quizQ}</div>
              <div className="mt-3 grid gap-1.5 text-[13px]">
                {quizOpts.map((o, n) => (
                  <button
                    key={o}
                    onClick={() => setQuiz(n)}
                    className={`min-h-10 rounded-lg px-3 py-2 text-left transition ${quiz === null ? 'bg-white/15' : n === 2 ? 'bg-[#2fbf71] font-semibold' : quiz === n ? 'bg-[#d64545]' : 'bg-white/10 opacity-60'}`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          )}
          {i === 2 && (
            <div className="text-center">
              <div className="font-display text-xl font-bold text-white drop-shadow">{t.social.bookTitle}</div>
              <span className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-[13px] font-semibold text-ink">
                <Icon name="send" size={14} /> {t.social.bookCta}
              </span>
            </div>
          )}
        </div>
        <button className="absolute bottom-40 left-0 top-16 w-1/4" aria-label={t.gallery.prev} onClick={() => setI((n) => Math.max(0, n - 1))} />
        <button className="absolute bottom-40 right-0 top-16 w-1/4" aria-label={t.gallery.next} onClick={() => setI((n) => Math.min(slides.length - 1, n + 1))} />
      </div>
      <div className="max-w-md">
        <h3 className="font-display text-2xl font-semibold text-white">{t.social.storiesTitle}</h3>
        <p className="mt-3 text-silver">{t.social.storiesText}</p>
        <div className="mt-5 flex gap-2">
          <button className="btn btn-ghost !min-h-11 !px-4" onClick={() => setI((n) => Math.max(0, n - 1))} aria-label={t.gallery.prev}>
            <Icon name="left" size={16} />
          </button>
          <button className="btn btn-ghost !min-h-11 !px-4" onClick={() => setI((n) => Math.min(slides.length - 1, n + 1))} aria-label={t.gallery.next}>
            <Icon name="right" size={16} />
          </button>
          <span className="self-center text-sm text-mute">
            {i + 1} / {slides.length}
          </span>
        </div>
      </div>
    </div>
  );
}

function Reels({ lang }: { lang: Lang }) {
  const { t } = useLang();
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {reels.map((r) => (
        <article key={r.title.en} className="glass overflow-hidden rounded-3xl">
          <div className="relative aspect-[9/12] overflow-hidden">
            <Photo src={r.image} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/30" />
            <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/40 bg-black/40 text-white backdrop-blur">
              <Icon name="play" size={20} />
            </span>
            <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/85">{t.social.storyboard}</span>
            <h4 className="absolute inset-x-4 bottom-4 font-display text-lg font-semibold text-white">{tr(r.title, lang)}</h4>
          </div>
          <div className="p-5">
            <div className="text-[11px] uppercase tracking-[0.16em] text-mute">{t.social.hook}</div>
            <p className="mt-1 font-medium text-white">{tr(r.hook, lang)}</p>
            <ol className="mt-4 space-y-2">
              {r.scenes.map((s, k) => (
                <li key={k} className="flex gap-3 text-[14px] text-silver">
                  <span className="grid h-6 w-6 flex-none place-items-center rounded-full border border-white/15 text-[11px] text-white/70">{k + 1}</span>
                  {tr(s, lang)}
                </li>
              ))}
            </ol>
          </div>
        </article>
      ))}
    </div>
  );
}

function Campaigns({ lang }: { lang: Lang }) {
  const { t } = useLang();
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {campaigns.map((c) => (
        <article key={c.name} className="glass metal-edge grid overflow-hidden rounded-3xl sm:grid-cols-[0.8fr_1fr]">
          <div className="relative aspect-[4/5] overflow-hidden sm:aspect-auto sm:min-h-[340px]">
            <Photo src={c.image} className="absolute inset-0" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <span className="absolute bottom-4 left-4 font-display text-lg font-semibold uppercase tracking-[0.12em] text-white">{c.name}</span>
          </div>
          <div className="flex flex-col gap-3 p-6">
            <h3 className="font-display text-xl font-semibold text-white">{c.name}</h3>
            <p className="text-[15px] text-silver">{tr(c.goal, lang)}</p>
            <dl className="mt-1 space-y-2 text-sm">
              {[
                [t.social.period, tr(c.period, lang)],
                [t.social.channels, c.channels],
                [t.social.offer, tr(c.offer, lang)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-white/[0.06] pb-2">
                  <dt className="text-mute">{k}</dt>
                  <dd className="text-right text-white">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-1 text-[11px] uppercase tracking-[0.16em] text-mute">{t.social.pieces}</div>
            <ul className="flex flex-wrap gap-1.5">
              {c.pieces.map((p) => (
                <li key={p.en} className="rounded-full border border-white/10 px-2.5 py-1 text-[12.5px] text-white/75">
                  {tr(p, lang)}
                </li>
              ))}
            </ul>
          </div>
        </article>
      ))}
    </div>
  );
}

function Calendar({ lang }: { lang: Lang }) {
  const { t } = useLang();
  const [sel, setSel] = useState(1);
  const [filter, setFilter] = useState<Format | 'all'>('all');
  const d = calendar[sel - 1];
  const info = typeInfo[d.type];
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) => fmt(calendar[i].date, lang, { weekday: 'short' })), [lang]);
  const go = (n: number) => setSel((s) => Math.min(30, Math.max(1, s + n)));

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
      <div>
        <div className="scroll-x -mx-1 mb-4 flex gap-1.5 px-1">
          {(['all', 'reel', 'photo', 'carousel', 'stories'] as (Format | 'all')[]).map((k) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={`flex min-h-9 flex-none items-center gap-1.5 rounded-full border px-3 text-[12.5px] transition ${filter === k ? 'border-white bg-white text-ink' : 'border-white/12 text-white/70 hover:text-white'}`}
            >
              {k !== 'all' && <FormatIcon format={k} size={12} />}
              {k === 'all' ? t.social.filterAll : tr(formatLabel[k], lang)}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] uppercase tracking-[0.1em] text-mute">
          {weekdays.map((w) => (
            <div key={w} className="pb-1">
              {w}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1" role="listbox" aria-label={t.social.tabs.calendar}>
          {calendar.map((c) => {
            const f = typeInfo[c.type].format;
            const dim = filter !== 'all' && f !== filter;
            const on = c.day === sel;
            return (
              <button
                key={c.day}
                role="option"
                aria-selected={on}
                onClick={() => setSel(c.day)}
                className={`group relative aspect-square min-h-11 overflow-hidden rounded-lg border text-left transition ${on ? 'border-gold-2 shadow-[0_0_24px_-6px_rgba(213,181,132,0.9)]' : 'border-white/[0.07] hover:border-white/30'} ${dim ? 'opacity-20' : ''}`}
                aria-label={`${fmt(c.date, lang, { day: 'numeric', month: 'long' })} · ${tr(formatLabel[f], lang)}`}
              >
                <Photo src={c.image} className={`absolute inset-0 transition ${on ? 'opacity-90' : 'opacity-45 group-hover:opacity-70'}`} />
                <span className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/70" />
                <span className="absolute left-1.5 top-1 text-[12px] font-semibold text-white sm:left-2 sm:top-1.5 sm:text-[13px]">{Number(c.date.slice(8))}</span>
                <span className="absolute bottom-1 right-1 text-white/90 sm:bottom-1.5 sm:right-1.5">
                  <FormatIcon format={f} size={12} />
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 text-[12px] text-mute first-letter:uppercase">
          {fmt(calendar[0].date, lang, { month: 'long', year: 'numeric' })} · {tr(d.week, lang)}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={sel} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }} className="glass overflow-hidden rounded-3xl">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
            <button onClick={() => go(-1)} disabled={sel === 1} className="grid h-10 w-10 place-items-center rounded-full border border-white/12 disabled:opacity-30" aria-label={t.social.prev}>
              <Icon name="left" size={16} />
            </button>
            <div className="text-center">
              <div className="text-[11px] uppercase tracking-[0.18em] text-mute">
                {t.social.day} {d.day} / 30
              </div>
              <div className="font-display text-[15px] font-semibold text-white first-letter:uppercase">{fmt(d.date, lang, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
            </div>
            <button onClick={() => go(1)} disabled={sel === 30} className="grid h-10 w-10 place-items-center rounded-full border border-white/12 disabled:opacity-30" aria-label={t.social.next}>
              <Icon name="right" size={16} />
            </button>
          </div>
          <div className="grid grid-cols-[110px_1fr] gap-4 p-4 sm:grid-cols-[140px_1fr]">
            <div className="aspect-[4/5] overflow-hidden rounded-2xl">
              <Photo src={d.image} alt={tr(d.topic, lang)} />
            </div>
            <div className="min-w-0">
              <FormatChip type={d.type} lang={lang} />
              <h4 className="mt-2 font-display text-lg font-semibold leading-snug text-white">{tr(d.topic, lang)}</h4>
              <p className="mt-1 text-[13.5px] text-silver">{tr(d.copy, lang)}</p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-px border-t border-white/[0.07] bg-white/[0.05] text-sm">
            {[
              [t.social.type, tr(info.label, lang)],
              [t.social.time, info.time],
              [t.social.goal, tr(info.goal, lang)],
              [t.social.kpi, tr(info.kpi, lang)],
              [t.social.platform, info.platform],
              [t.social.hashtags, [brandTag, ...info.tags].join(' ')],
            ].map(([k, v]) => (
              <div key={k} className="bg-ink-2 p-3.5">
                <dt className="text-[10.5px] uppercase tracking-[0.16em] text-mute">{k}</dt>
                <dd className="mt-1 break-words text-[13.5px] text-white">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="border-t border-white/[0.07] p-4">
            <div className="text-[10.5px] uppercase tracking-[0.16em] text-mute">{t.social.description}</div>
            <p className="mt-1 text-[14px] leading-relaxed text-silver">{tr(d.description, lang)}</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function SocialLab() {
  const { lang, t } = useLang();
  const { request } = useInquiry();
  const [tab, setTab] = useState<Tab>('grid');
  const [open, setOpen] = useState<CalendarDay | null>(null);
  const tabs: { id: Tab; icon: string }[] = [
    { id: 'grid', icon: 'grid' },
    { id: 'week', icon: 'compass' },
    { id: 'calendar', icon: 'calendar' },
    { id: 'reels', icon: 'play' },
    { id: 'stories', icon: 'social' },
    { id: 'campaigns', icon: 'bolt' },
  ];

  return (
    <Section id="social-lab" className="overflow-hidden">
      <div className="halo pointer-events-none absolute -left-40 top-40 h-[520px] w-[520px] opacity-50" />
      <SectionHead eyebrow={t.social.eyebrow} title={t.social.title} text={t.social.text} extra={<ConceptTag>{t.social.concept}</ConceptTag>} />
      <Reveal>
        <div className="glass metal-edge rounded-[32px] p-4 sm:p-8">
          <div className="scroll-x -mx-1 mb-8 flex gap-1 border-b border-white/[0.07] px-1 pb-4" role="tablist" aria-label="Social Media Lab">
            {tabs.map((x) => (
              <button
                key={x.id}
                role="tab"
                aria-selected={tab === x.id}
                onClick={() => setTab(x.id)}
                className={`flex min-h-11 flex-none items-center gap-2 rounded-full px-4 text-[14px] transition ${tab === x.id ? 'bg-white text-ink' : 'text-white/70 hover:bg-white/[0.06] hover:text-white'}`}
              >
                <Icon name={x.icon} size={16} />
                {t.social.tabs[x.id]}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={tab} role="tabpanel" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
              {tab === 'grid' && <Feed lang={lang} onOpen={setOpen} />}
              {tab === 'week' && <Week lang={lang} onOpen={setOpen} />}
              {tab === 'calendar' && <Calendar lang={lang} />}
              {tab === 'reels' && <Reels lang={lang} />}
              {tab === 'stories' && <Stories lang={lang} />}
              {tab === 'campaigns' && <Campaigns lang={lang} />}
            </motion.div>
          </AnimatePresence>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-6">
            <span className="text-[13px] text-mute">{t.social.concept}</span>
            <button className="btn btn-primary" onClick={() => request({ service: 'social-media-marketing', message: t.social.request })}>
              {t.social.request} <Icon name="arrow" size={16} />
            </button>
          </div>
        </div>
      </Reveal>
      <Modal open={!!open} onClose={() => setOpen(null)} label={open ? tr(open.topic, lang) : ''} wide>
        {open && <PostDetail d={open} lang={lang} />}
      </Modal>
    </Section>
  );
}
