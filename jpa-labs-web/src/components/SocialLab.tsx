'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { calendar, campaigns, demoBrand, reels, typeInfo, type CalendarDay, type ContentType } from '@/content/socialLab';
import { useInquiry, useLang } from '@/lib/context';
import { tr, type Lang } from '@/lib/i18n';
import { ArtCard } from './ConceptArt';
import { ConceptTag, Icon, Modal, Reveal, Section, SectionHead } from './ui';

type Tab = 'grid' | 'reels' | 'stories' | 'campaigns' | 'calendar';

const artFor = (d: CalendarDay) => {
  const v: Record<ContentType, number> = { reel: 0, carousel: 2, stories: 1, aivideo: 0, testimonial: 1, bts: 2, inspo: 2 };
  return { subject: 'cosmetics' as const, variant: (v[d.type] + Math.floor((d.day - 1) / 7)) % 3 };
};

const fmt = (iso: string, lang: Lang, opts: Intl.DateTimeFormatOptions) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', { timeZone: 'UTC', ...opts });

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
  const a = artFor(d);
  return (
    <div className="grid gap-0 md:grid-cols-[1fr_1.05fr]">
      <ArtCard subject={a.subject} variant={a.variant} brand="VELUNE" headline={tr(d.topic, lang).toUpperCase()} className="aspect-[4/5] md:rounded-l-3xl" />
      <div className="flex flex-col gap-4 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <TypeBadge type={d.type} lang={lang} />
          <span className="text-[12px] text-mute">{fmt(d.date, lang, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        </div>
        <h3 className="font-display text-2xl font-semibold text-white">{tr(d.topic, lang)}</h3>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-3">
            <dt className="text-[11px] uppercase tracking-[0.16em] text-mute">{t.social.goal}</dt>
            <dd className="mt-1 text-white">{tr(info.goal, lang)}</dd>
          </div>
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-3">
            <dt className="text-[11px] uppercase tracking-[0.16em] text-mute">{t.social.platform}</dt>
            <dd className="mt-1 text-white">{info.platform}</dd>
          </div>
        </dl>
        <div>
          <div className="text-[11px] uppercase tracking-[0.16em] text-mute">{t.social.description}</div>
          <p className="mt-1 text-[15px] leading-relaxed text-silver">{tr(d.description, lang)}</p>
        </div>
        <div className="rounded-2xl border border-white/8 bg-black/30 p-4">
          <div className="text-[11px] uppercase tracking-[0.16em] text-mute">{t.social.copy}</div>
          <p className="mt-1 text-[15px] text-white">{tr(d.copy, lang)}</p>
          <p className="mt-2 text-[13px] text-gold-2">{['#velune', ...info.tags].join(' ')}</p>
        </div>
      </div>
    </div>
  );
}

function Feed({ lang, onOpen }: { lang: Lang; onOpen: (d: CalendarDay) => void }) {
  const { t } = useLang();
  const posts = calendar.filter((d) => d.type !== 'stories').slice(0, 12);
  return (
    <div className="mx-auto max-w-[760px]">
      <div className="flex items-center gap-5 sm:gap-8">
        <div className="grid h-20 w-20 flex-none place-items-center rounded-full bg-gradient-to-br from-[#f6e6c8] via-[#d5b584] to-[#1a1408] p-[3px] sm:h-24 sm:w-24">
          <div className="grid h-full w-full place-items-center rounded-full bg-ink font-display text-lg font-bold tracking-[0.2em] text-white">V</div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-lg font-semibold text-white">{demoBrand.handle}</span>
            <span className="rounded-lg bg-white/10 px-3 py-1 text-xs font-semibold text-white/70">{t.social.profileCta}</span>
          </div>
          <div className="mt-2 flex gap-5 text-sm text-silver">
            <span>
              <b className="text-white">30</b> {t.social.posts}
            </span>
            <span>
              <b className="text-white">—</b> {t.social.followers} ({t.social.demo})
            </span>
          </div>
          <p className="mt-2 text-[13px] leading-snug text-mute">{tr(demoBrand.bio, lang)}</p>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-1 sm:gap-1.5">
        {posts.map((d) => {
          const a = artFor(d);
          return (
            <button key={d.day} onClick={() => onOpen(d)} className="group relative aspect-[4/5] overflow-hidden" aria-label={tr(d.topic, lang)}>
              <ArtCard subject={a.subject} variant={a.variant} className="absolute inset-0 transition duration-700 group-hover:scale-[1.06]" label={tr(d.topic, lang)} />
              <span className="absolute right-2 top-2 text-white/90 drop-shadow">
                <Icon name={d.type === 'reel' || d.type === 'aivideo' ? 'play' : d.type === 'carousel' ? 'copy' : 'grid'} size={14} />
              </span>
              <span className="absolute inset-0 flex items-end bg-gradient-to-t from-black/80 via-black/10 to-transparent p-2 text-left text-[11px] font-medium leading-tight text-white opacity-0 transition group-hover:opacity-100 sm:p-3 sm:text-[12.5px]">
                {tr(d.topic, lang)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Stories({ lang }: { lang: Lang }) {
  const { t } = useLang();
  const [i, setI] = useState(0);
  const [vote, setVote] = useState<'a' | 'b' | null>(null);
  const slides = 3;
  return (
    <div className="mx-auto flex max-w-[860px] flex-col items-center gap-8 md:flex-row md:items-start">
      <div className="relative aspect-[9/16] w-[min(300px,80vw)] flex-none overflow-hidden rounded-[34px] border-[6px] border-[#1b1e26] bg-black shadow-[0_40px_80px_-30px_rgba(213,181,132,0.5)]">
        <ArtCard subject="cosmetics" variant={i === 1 ? 2 : 1} className="absolute inset-0" />
        <div className="absolute inset-x-3 top-3 flex gap-1">
          {Array.from({ length: slides }).map((_, n) => (
            <span key={n} className={`h-[3px] flex-1 rounded-full ${n <= i ? 'bg-white' : 'bg-white/35'}`} />
          ))}
        </div>
        <div className="absolute left-3 top-6 flex items-center gap-2 text-[12px] font-semibold text-white">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-[10px]">V</span>
          {demoBrand.handle}
        </div>
        <div className="absolute inset-x-5 bottom-10">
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
            <div className="rounded-2xl bg-black/55 p-4 text-white backdrop-blur">
              <div className="text-[11px] uppercase tracking-[0.2em] text-white/70">Quiz</div>
              <div className="mt-1 text-[15px] font-semibold">{lang === 'es' ? '¿Qué hace la niacinamida?' : 'What does niacinamide do?'}</div>
              <div className="mt-3 grid gap-1.5 text-[13px]">
                {(lang === 'es' ? ['Unifica el tono', 'Exfolia', 'Protege del sol'] : ['Evens skin tone', 'Exfoliates', 'Protects from sun']).map((o) => (
                  <span key={o} className="rounded-lg bg-white/15 px-3 py-2">{o}</span>
                ))}
              </div>
            </div>
          )}
          {i === 2 && (
            <div className="text-center">
              <div className="font-display text-xl font-bold text-white drop-shadow">WINTER RITUAL</div>
              <span className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-[13px] font-semibold text-ink">
                <Icon name="send" size={14} /> {lang === 'es' ? 'Acceso anticipado' : 'Early access'}
              </span>
            </div>
          )}
        </div>
        <button className="absolute inset-y-0 left-0 w-1/3" aria-label={t.gallery.prev} onClick={() => setI((n) => Math.max(0, n - 1))} />
        <button className="absolute inset-y-0 right-0 w-1/3" aria-label={t.gallery.next} onClick={() => setI((n) => Math.min(slides - 1, n + 1))} />
      </div>
      <div className="max-w-md">
        <h3 className="font-display text-2xl font-semibold text-white">{lang === 'es' ? 'Stories que conversan' : 'Stories that start conversations'}</h3>
        <p className="mt-3 text-silver">
          {lang === 'es'
            ? 'Encuestas, quizzes y enlaces convierten la audiencia pasiva en comunidad. Cada secuencia tiene un objetivo: escuchar, educar o llevar a la tienda.'
            : 'Polls, quizzes and links turn a passive audience into a community. Every sequence has one goal: listen, educate or drive to the shop.'}
        </p>
        <div className="mt-5 flex gap-2">
          <button className="btn btn-ghost !min-h-11 !px-4" onClick={() => setI((n) => Math.max(0, n - 1))} aria-label={t.gallery.prev}>
            <Icon name="left" size={16} />
          </button>
          <button className="btn btn-ghost !min-h-11 !px-4" onClick={() => setI((n) => Math.min(slides - 1, n + 1))} aria-label={t.gallery.next}>
            <Icon name="right" size={16} />
          </button>
          <span className="self-center text-sm text-mute">
            {i + 1} / {slides}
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
      {reels.map((r, n) => (
        <article key={r.title.en} className="glass overflow-hidden rounded-3xl">
          <div className="relative">
            <ArtCard subject="cosmetics" variant={n} brand="VELUNE" headline={tr(r.title, lang).toUpperCase()} className="aspect-[9/12]" />
            <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/85">{t.social.storyboard}</span>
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
      {campaigns.map((c, n) => (
        <article key={c.name} className="glass metal-edge grid overflow-hidden rounded-3xl sm:grid-cols-[0.8fr_1fr]">
          <ArtCard subject="cosmetics" variant={n === 0 ? 0 : 1} brand="VELUNE" headline={c.name.toUpperCase()} className="aspect-[4/5] sm:aspect-auto sm:min-h-[340px]" />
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
  const [filter, setFilter] = useState<ContentType | 'all'>('all');
  const d = calendar[sel - 1];
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) => fmt(calendar[i].date, lang, { weekday: 'short' })), [lang]);
  const go = (n: number) => setSel((s) => Math.min(30, Math.max(1, s + n)));

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
      <div>
        <div className="scroll-x -mx-1 mb-4 flex gap-1.5 px-1">
          {(['all', ...Object.keys(typeInfo)] as (ContentType | 'all')[]).map((k) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={`min-h-9 flex-none rounded-full border px-3 text-[12.5px] transition ${filter === k ? 'border-white bg-white text-ink' : 'border-white/12 text-white/70 hover:text-white'}`}
            >
              {k === 'all' ? t.social.filterAll : tr(typeInfo[k].label, lang)}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] uppercase tracking-[0.1em] text-mute">
          {weekdays.map((w) => (
            <div key={w} className="pb-1">{w}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1" role="listbox" aria-label={t.social.tabs.calendar}>
          {calendar.map((c) => {
            const dim = filter !== 'all' && c.type !== filter;
            const on = c.day === sel;
            return (
              <button
                key={c.day}
                role="option"
                aria-selected={on}
                onClick={() => setSel(c.day)}
                className={`relative flex aspect-square min-h-11 flex-col justify-between rounded-xl border p-1.5 text-left transition sm:p-2 ${on ? 'border-gold-2 bg-gold/20 shadow-[0_0_24px_-6px_rgba(213,181,132,0.9)]' : 'border-white/[0.07] bg-white/[0.025] hover:border-white/25'} ${dim ? 'opacity-25' : ''}`}
                aria-label={`${fmt(c.date, lang, { day: 'numeric', month: 'long' })} · ${tr(typeInfo[c.type].label, lang)}`}
              >
                <span className="text-[12px] font-semibold text-white sm:text-[13px]">{Number(c.date.slice(8))}</span>
                <span className="h-1.5 w-full rounded-full" style={{ background: typeInfo[c.type].color, opacity: 0.85 }} />
                <span className="hidden truncate text-[10px] leading-tight text-white/60 xl:block">{tr(typeInfo[c.type].label, lang)}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 text-[12px] text-mute">{fmt(calendar[0].date, lang, { month: 'long', year: 'numeric' })} · {tr(d.week, lang)}</div>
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
              <div className="font-display text-[15px] font-semibold capitalize text-white">{fmt(d.date, lang, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
            </div>
            <button onClick={() => go(1)} disabled={sel === 30} className="grid h-10 w-10 place-items-center rounded-full border border-white/12 disabled:opacity-30" aria-label={t.social.next}>
              <Icon name="right" size={16} />
            </button>
          </div>
          <div className="grid grid-cols-[110px_1fr] gap-4 p-4 sm:grid-cols-[140px_1fr]">
            <ArtCard subject="cosmetics" variant={artFor(d).variant} className="aspect-[4/5] rounded-2xl" label={tr(d.topic, lang)} />
            <div className="min-w-0">
              <TypeBadge type={d.type} lang={lang} />
              <h4 className="mt-2 font-display text-lg font-semibold leading-snug text-white">{tr(d.topic, lang)}</h4>
              <p className="mt-1 text-[13.5px] text-silver">{tr(d.copy, lang)}</p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-px border-t border-white/[0.07] bg-white/[0.05] text-sm">
            {[
              [t.social.type, tr(typeInfo[d.type].label, lang)],
              [t.social.goal, tr(typeInfo[d.type].goal, lang)],
              [t.social.platform, typeInfo[d.type].platform],
              [t.social.hashtags, ['#velune', ...typeInfo[d.type].tags].join(' ')],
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
    { id: 'reels', icon: 'play' },
    { id: 'stories', icon: 'social' },
    { id: 'campaigns', icon: 'bolt' },
    { id: 'calendar', icon: 'calendar' },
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
              {tab === 'reels' && <Reels lang={lang} />}
              {tab === 'stories' && <Stories lang={lang} />}
              {tab === 'campaigns' && <Campaigns lang={lang} />}
              {tab === 'calendar' && <Calendar lang={lang} />}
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
