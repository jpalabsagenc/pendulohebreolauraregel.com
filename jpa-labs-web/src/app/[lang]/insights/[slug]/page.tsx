import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { insights } from '@/content/insights';
import { dict } from '@/content/ui';
import { getInsight } from '@/lib/repository';
import { LANGS, isLang, tr, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
import { Icon } from '@/components/ui';

type Params = Promise<{ lang: string; slug: string }>;

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.flatMap((lang) => insights.map((a) => ({ lang, slug: a.slug })));

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  const a = await getInsight(slug);
  if (!a || !isLang(lang)) return {};
  return meta(lang, `/insights/${slug}`, tr(a.title, lang), tr(a.excerpt, lang));
}

export default async function InsightPage({ params }: { params: Params }) {
  const { lang: l, slug } = await params;
  const a = await getInsight(slug);
  if (!a || !isLang(l)) notFound();
  const lang: Lang = l;
  const t = dict[lang];
  const date = new Date(`${a.date}T12:00:00Z`).toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const jsonLd = { '@context': 'https://schema.org', '@type': 'Article', headline: tr(a.title, lang), datePublished: a.date, inLanguage: lang, author: { '@type': 'Organization', name: 'JPA LABS' } };

  return (
    <article className="relative px-[max(5vw,18px)] pb-24 pt-32 sm:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <div className="halo pointer-events-none absolute right-0 top-10 h-[420px] w-[420px] opacity-50" />
      <div className="relative mx-auto max-w-[720px]">
        <Link href={`/${lang}#insights`} className="inline-flex min-h-11 items-center gap-2 text-sm text-mute hover:text-white">
          <Icon name="left" size={16} /> {t.insights.back}
        </Link>
        <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-mute">
          <span className="rounded-full border border-white/12 px-3 py-1 text-white/85">{tr(a.tag, lang)}</span>
          <time dateTime={a.date}>{date}</time>
          <span>·</span>
          <span>
            {a.minutes} {t.insights.min}
          </span>
        </div>
        <h1 className="text-balance mt-5 font-display text-[clamp(32px,5vw,52px)] font-bold leading-[1.05] tracking-tight text-white">{tr(a.title, lang)}</h1>
        <p className="mt-6 text-[20px] leading-relaxed text-silver">{tr(a.excerpt, lang)}</p>
        <div className="mt-10 space-y-6 border-t border-white/[0.07] pt-10 text-[17px] leading-[1.75] text-white/85">
          {a.body.map((p, i) => (
            <p key={i}>{tr(p, lang)}</p>
          ))}
        </div>
        <div className="mt-14 border-t border-white/[0.07] pt-8">
          <div className="text-[11px] uppercase tracking-[0.2em] text-mute">{t.insights.more}</div>
          <ul className="mt-4 space-y-3">
            {insights
              .filter((x) => x.slug !== a.slug)
              .map((x) => (
                <li key={x.slug}>
                  <Link href={`/${lang}/insights/${x.slug}`} className="group flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] p-4 text-white transition hover:bg-white/[0.04]">
                    {tr(x.title, lang)}
                    <Icon name="arrow" size={16} className="flex-none transition group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
