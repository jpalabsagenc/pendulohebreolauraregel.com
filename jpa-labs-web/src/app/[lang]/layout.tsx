import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/dm-sans';
import '@fontsource/space-mono/400.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '../globals.css';
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { site } from '@/content/site';
import { Providers } from '@/lib/context';
import { LANGS, isLang } from '@/lib/i18n';
import { Nav } from '@/components/Nav';
import { CookieNotice, FloatingContact, Footer } from '@/components/Footer';

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'JPA LABS — Create. Innovate. Elevate.', template: '%s · JPA LABS' },
  applicationName: 'JPA LABS',
  icons: { icon: '/brand/favicon.png', apple: '/brand/apple-touch-icon.png' },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: '#050505', colorScheme: 'dark', width: 'device-width', initialScale: 1 };

export default async function LangLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();

  // Datos estructurados de la organización (sin datos de contacto inventados).
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.name,
    slogan: site.slogan,
    url: site.url,
    logo: `${site.url}/brand/icon-512.png`,
    ...(site.contact.email ? { email: site.contact.email } : {}),
    ...(site.socials.length ? { sameAs: site.socials.map((s) => s.url) } : {}),
  };

  return (
    <html lang={lang}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
        <Providers lang={lang}>
          <Nav />
          <main id="main">{children}</main>
          <Footer />
          <FloatingContact />
          <CookieNotice />
        </Providers>
      </body>
    </html>
  );
}
