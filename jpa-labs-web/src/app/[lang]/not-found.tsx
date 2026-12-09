'use client';

import Link from 'next/link';
import { useLang } from '@/lib/context';

export default function NotFound() {
  const { lang, t } = useLang();
  return (
    <section className="grid min-h-[80vh] place-items-center px-6 pt-24 text-center">
      <div>
        <div className="chrome font-display text-[clamp(80px,18vw,200px)] font-bold leading-none">404</div>
        <h1 className="mt-4 font-display text-2xl font-semibold text-white">{t.notFound.title}</h1>
        <Link href={`/${lang}`} className="btn btn-primary mt-8">
          {t.notFound.back}
        </Link>
      </div>
    </section>
  );
}
