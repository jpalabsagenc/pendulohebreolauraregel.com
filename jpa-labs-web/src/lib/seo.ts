import type { Metadata } from 'next';
import { site } from '@/content/site';
import { LANGS, type Lang } from './i18n';

/** Metadatos comunes: título, descripción, idiomas alternativos y Open Graph. */
export function meta(lang: Lang, path: string, title: string, description: string): Metadata {
  const url = `/${lang}${path}`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { ...Object.fromEntries(LANGS.map((l) => [l, `/${l}${path}`])), 'x-default': `/en${path}` },
    },
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      siteName: site.name,
      locale: lang === 'es' ? 'es_ES' : 'en_US',
      images: [{ url: `/${lang}/opengraph-image`, width: 1200, height: 630, alt: `${site.name} — ${site.slogan}` }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [`/${lang}/opengraph-image`] },
  };
}
