import type { Metadata } from 'next';
import { isLang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
import { Home } from './Home';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : 'en';
  return {
    ...meta(
      l,
      '',
      'JPA LABS — Create. Innovate. Elevate.',
      l === 'es'
        ? 'Estudio internacional de inteligencia artificial, creatividad y tecnología: vídeos publicitarios con IA, branding, redes sociales, desarrollo web y automatización. Precios en CHF.'
        : 'International studio for artificial intelligence, creativity and technology: AI advertising videos, branding, social media, web development and automation. Prices in CHF.',
    ),
    title: { absolute: 'JPA LABS — Create. Innovate. Elevate.' },
  };
}

export default function Page() {
  return <Home />;
}
