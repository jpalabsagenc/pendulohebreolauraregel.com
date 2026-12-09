import type { MetadataRoute } from 'next';
import { insights } from '@/content/insights';
import { services } from '@/content/services';
import { site } from '@/content/site';
import { projects } from '@/content/work';
import { LANGS } from '@/lib/i18n';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', ...services.map((s) => `/services/${s.slug}`), ...projects.map((p) => `/work/${p.slug}`), ...insights.map((a) => `/insights/${a.slug}`)];
  return paths.flatMap((p) =>
    LANGS.map((lang) => ({
      url: `${site.url}/${lang}${p}`,
      changeFrequency: 'monthly' as const,
      priority: p === '' ? 1 : 0.7,
      alternates: { languages: Object.fromEntries(LANGS.map((l) => [l, `${site.url}/${l}${p}`])) },
    })),
  );
}
