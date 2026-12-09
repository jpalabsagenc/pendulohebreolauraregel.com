import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { projects } from '@/content/work';
import { dict } from '@/content/ui';
import { getProject } from '@/lib/repository';
import { LANGS, isLang, tr, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
import { ArtCard } from '@/components/ConceptArt';
import { RequestButton } from '@/components/RequestButton';
import { ConceptTag, Icon } from '@/components/ui';

type Params = Promise<{ lang: string; slug: string }>;

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.flatMap((lang) => projects.map((p) => ({ lang, slug: p.slug })));

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = await getProject(slug);
  if (!p || !isLang(lang)) return {};
  return meta(lang, `/work/${slug}`, `${p.title} (${p.status === 'concept' ? 'Concept project' : 'Case study'})`, tr(p.solution, lang));
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { lang: l, slug } = await params;
  const p = await getProject(slug);
  if (!p || !isLang(l)) notFound();
  const lang: Lang = l;
  const t = dict[lang];
  const idx = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(idx + 1) % projects.length];

  return (
    <article className="relative overflow-hidden px-[max(5vw,18px)] pb-24 pt-32 sm:pt-40">
      <div className="halo pointer-events-none absolute -left-40 top-20 h-[520px] w-[520px] opacity-60" />
      <div className="relative mx-auto max-w-[1240px]">
        <Link href={`/${lang}#work`} className="inline-flex min-h-11 items-center gap-2 text-sm text-mute hover:text-white">
          <Icon name="left" size={16} /> {t.work.back}
        </Link>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {p.status === 'concept' && <ConceptTag>{t.work.concept}</ConceptTag>}
          <span className="text-sm text-mute">{tr(p.sector, lang)}</span>
        </div>
        <h1 className="mt-5 font-display text-[clamp(38px,6.4vw,80px)] font-bold leading-[0.98] tracking-tight text-white">{p.title}</h1>
        <div className="mt-6 flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-white to-silver font-display text-lg font-bold text-ink">{p.logo}</span>
          <div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-mute">{t.work.client}</div>
            <div className="text-white">{p.client}</div>
          </div>
        </div>

        <div className="mt-12 grid gap-3 md:grid-cols-[1.4fr_1fr]">
          <ArtCard {...p.images[0]} className="aspect-[4/3] rounded-[28px] md:row-span-2 md:aspect-auto md:min-h-[520px]" />
          <ArtCard {...p.images[1]} className="aspect-[4/3] rounded-[28px]" />
          <ArtCard {...p.images[2]} className="aspect-[4/3] rounded-[28px]" />
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          <section className="glass rounded-[28px] p-7">
            <h2 className="text-[11px] uppercase tracking-[0.2em] text-champagne">{t.work.problem}</h2>
            <p className="mt-3 text-[18px] leading-relaxed text-white">{tr(p.problem, lang)}</p>
          </section>
          <section className="glass rounded-[28px] p-7">
            <h2 className="text-[11px] uppercase tracking-[0.2em] text-champagne">{t.work.solution}</h2>
            <p className="mt-3 text-[18px] leading-relaxed text-white">{tr(p.solution, lang)}</p>
          </section>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <section className="glass rounded-[28px] p-7">
            <h2 className="text-[11px] uppercase tracking-[0.2em] text-champagne">{t.work.services}</h2>
            <ul className="mt-4 space-y-2.5">
              {p.services.map((s) => (
                <li key={s.en} className="flex items-center gap-3 text-white">
                  <Icon name="check" size={16} className="text-gold-2" />
                  {tr(s, lang)}
                </li>
              ))}
            </ul>
          </section>
          <section className="glass metal-edge rounded-[28px] p-7">
            <h2 className="text-[11px] uppercase tracking-[0.2em] text-champagne">{t.work.results}</h2>
            {p.results.measured ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {p.results.items.map((r) => (
                  <div key={r.label.en}>
                    <div className="font-display text-3xl font-bold text-white">{r.value}</div>
                    <div className="text-sm text-silver">{tr(r.label, lang)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <p className="mt-3 text-silver">{t.work.notMeasured}</p>
                <ul className="mt-4 space-y-2">
                  {p.results.kpis.map((k) => (
                    <li key={k.en} className="flex gap-3 text-white">
                      <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-gold-2" />
                      {tr(k, lang)}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="mt-6 border-t border-white/[0.07] pt-5">
              <h3 className="text-[11px] uppercase tracking-[0.2em] text-mute">{t.work.testimonial}</h3>
              {p.testimonial ? (
                <blockquote className="mt-2 text-lg text-white">
                  “{tr(p.testimonial.quote, lang)}” <footer className="mt-2 text-sm text-mute">— {p.testimonial.author}, {tr(p.testimonial.role, lang)}</footer>
                </blockquote>
              ) : (
                <p className="mt-2 text-sm text-mute">{t.work.noTestimonial}</p>
              )}
            </div>
          </section>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-white/[0.07] pt-10">
          <RequestButton service={p.categories.includes('automation') ? 'ai-automation' : 'multiple'} message={`${p.title}`} label={t.nav.contact} />
          <Link href={`/${lang}/work/${next.slug}`} className="group flex items-center gap-3 text-right">
            <span>
              <span className="block text-[11px] uppercase tracking-[0.2em] text-mute">{t.work.view}</span>
              <span className="font-display text-xl font-semibold text-white">{next.title}</span>
            </span>
            <span className="grid h-12 w-12 place-items-center rounded-full border border-white/15 transition group-hover:bg-gold">
              <Icon name="arrow" size={18} />
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
