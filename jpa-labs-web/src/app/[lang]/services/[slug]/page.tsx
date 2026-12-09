import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { process as steps, services } from '@/content/services';
import { dict } from '@/content/ui';
import { getService } from '@/lib/repository';
import { LANGS, chf, isLang, tr, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
import { serviceIcon } from '@/content/serviceIcons';
import { RequestButton } from '@/components/RequestButton';
import { Icon } from '@/components/ui';

type Params = Promise<{ lang: string; slug: string }>;

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.flatMap((lang) => services.map((s) => ({ lang, slug: s.slug })));

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params;
  const s = await getService(slug);
  if (!s || !isLang(lang)) return {};
  return meta(lang, `/services/${slug}`, s.title, tr(s.short, lang));
}

export default async function ServicePage({ params }: { params: Params }) {
  const { lang: l, slug } = await params;
  const s = await getService(slug);
  if (!s || !isLang(l)) notFound();
  const lang: Lang = l;
  const t = dict[lang];

  return (
    <article className="relative overflow-hidden px-[max(5vw,18px)] pb-24 pt-32 sm:pt-40">
      <div className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-[600px] opacity-50" />
      <div className="halo pointer-events-none absolute -right-40 top-10 h-[560px] w-[560px] opacity-70" />
      <div className="relative mx-auto max-w-[1240px]">
        <Link href={`/${lang}#expertise`} className="inline-flex min-h-11 items-center gap-2 text-sm text-mute hover:text-white">
          <Icon name="left" size={16} /> {t.service.back}
        </Link>

        <header className="mt-8 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <div className="flex items-center gap-4">
              <span className="grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-gradient-to-br from-white/15 to-white/[0.02] text-white shadow-[0_0_40px_-8px_rgba(213,181,132,0.8)]">
                <Icon name={serviceIcon[s.slug]} size={28} />
              </span>
              <span className="font-display text-sm tracking-[0.3em] text-white/35">{s.code} / 06</span>
            </div>
            <h1 className="mt-6 font-display text-[clamp(40px,7vw,88px)] font-bold leading-[0.95] tracking-tight text-white">{s.title}</h1>
            <p className="mt-6 max-w-2xl text-[19px] leading-relaxed text-silver">{tr(s.intro, lang)}</p>
          </div>
          <div className="glass metal-edge rounded-[28px] p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-mute">{t.expertise.from}</div>
            <div className="chrome-static font-display text-5xl font-bold">
              {chf(s.from, lang)}
              {s.fromPer && <span className="text-lg font-normal text-mute">{tr(s.fromPer, lang)}</span>}
            </div>
            <p className="mt-3 text-[14.5px] text-silver">{tr(s.timing, lang)}</p>
            <p className="mt-2 text-[14.5px] text-silver">
              <b className="text-white">{t.service.ideal}:</b> {tr(s.ideal, lang)}
            </p>
            <div className="mt-6">
              <RequestButton service={s.slug} message={s.title} label={t.service.cta} />
            </div>
          </div>
        </header>

        <section className="mt-20 grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <h2 className="font-display text-3xl font-semibold text-white">{t.service.includes}</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {s.items.map((i) => (
              <li key={i.en} className="glass flex items-center gap-3 rounded-2xl px-5 py-4 text-[15.5px] text-white">
                <Icon name="check" size={18} className="flex-none text-gold-2" />
                {tr(i, lang)}
              </li>
            ))}
          </ul>
        </section>

        {s.prices.length > 0 && (
          <section className="mt-20 grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
            <h2 className="font-display text-3xl font-semibold text-white">{t.service.prices}</h2>
            <ul className="divide-y divide-white/[0.07] overflow-hidden rounded-[24px] border border-white/[0.08]">
              {s.prices.map((p) => (
                <li key={p.label.en} className="flex items-center justify-between gap-4 px-5 py-4">
                  <span className="text-[15.5px] text-white">{tr(p.label, lang)}</span>
                  <span className="whitespace-nowrap font-display font-semibold text-white">
                    {p.from && <span className="mr-1.5 text-xs font-normal text-mute">{t.pricing.from}</span>}
                    {chf(p.price, lang)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {s.packages && (
          <section className="mt-20">
            <h2 className="font-display text-3xl font-semibold text-white">{t.service.packages}</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {s.packages.map((p) => (
                <div key={p.name} className={`flex flex-col rounded-[28px] p-7 ${p.highlight ? 'bg-gradient-to-b from-[#3a2c10]/70 to-ink-2 ring-1 ring-gold-2/70' : 'glass metal-edge'}`}>
                  <h3 className="font-display text-xl font-semibold text-white">{p.name}</h3>
                  <div className="mt-4 font-display text-4xl font-bold text-white">
                    {chf(p.price, lang)}
                    {p.per && <span className="text-base font-normal text-mute">{tr(p.per, lang)}</span>}
                  </div>
                  <ul className="mt-6 space-y-2.5">
                    {p.items.map((i) => (
                      <li key={i.en} className="flex gap-2.5 text-[15px] text-silver">
                        <Icon name="check" size={16} className="mt-0.5 flex-none text-gold-2" />
                        {tr(i, lang)}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-8">
                    <RequestButton service={s.slug} message={`${p.name} (${chf(p.price, lang)})`} label={`${t.pricing.choose} ${p.name}`} variant={p.highlight ? 'chrome' : 'ghost'} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        <p className="mt-8 text-[13.5px] text-mute">{t.service.vat}</p>

        <section className="mt-20">
          <h2 className="font-display text-3xl font-semibold text-white">{t.service.process}</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((p, i) => (
              <li key={p.title.en} className="glass rounded-[24px] p-6">
                <span className="font-display text-sm tracking-[0.2em] text-champagne">0{i + 1}</span>
                <h3 className="mt-3 font-display text-xl font-semibold text-white">{tr(p.title, lang)}</h3>
                <p className="mt-2 text-[14.5px] text-silver">{tr(p.text, lang)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-20 border-t border-white/[0.07] pt-12">
          <h2 className="font-display text-2xl font-semibold text-white">{t.service.other}</h2>
          <div className="scroll-x mt-6 flex gap-3">
            {services
              .filter((o) => o.slug !== s.slug)
              .map((o) => (
                <Link key={o.slug} href={`/${lang}/services/${o.slug}`} className="glass flex min-w-[220px] flex-none items-center gap-3 rounded-2xl p-4 text-white transition hover:bg-white/[0.07]">
                  <Icon name={serviceIcon[o.slug]} size={20} />
                  {o.title}
                </Link>
              ))}
          </div>
        </section>
      </div>
    </article>
  );
}
