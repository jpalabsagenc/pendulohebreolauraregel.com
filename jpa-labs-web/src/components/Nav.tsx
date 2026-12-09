'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLang } from '@/lib/context';
import { Icon } from './ui';

export function Logo({ lang, small }: { lang: string; small?: boolean }) {
  return (
    <Link href={`/${lang}`} className="group flex items-center gap-3" aria-label="JPA LABS — Home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-256.png" alt="" width={small ? 34 : 40} height={small ? 34 : 40} className="rounded-full ring-1 ring-white/15 transition group-hover:ring-gold-2/60" />
      <span className="font-display text-[15px] font-semibold tracking-[0.32em] text-white">
        JPA <span className="text-silver/80">LABS</span>
      </span>
    </Link>
  );
}

export function LangSwitch({ compact }: { compact?: boolean }) {
  const { lang } = useLang();
  const path = usePathname() || `/${lang}`;
  const swap = (l: string) => path.replace(/^\/(en|es)(?=\/|$)/, `/${l}`);
  return (
    <div className="flex items-center rounded-full border border-white/12 bg-white/[0.03] p-1" role="group" aria-label="Language / Idioma">
      {(['en', 'es'] as const).map((l) => (
        <Link
          key={l}
          href={swap(l)}
          hrefLang={l}
          lang={l}
          scroll={false}
          onClick={() => {
            document.cookie = `jpa-lang=${l};path=/;max-age=31536000;samesite=lax`;
          }}
          aria-current={l === lang ? 'true' : undefined}
          className={`grid min-h-9 min-w-10 place-items-center rounded-full px-3 font-display text-xs font-semibold tracking-[0.14em] transition ${l === lang ? 'bg-white text-ink' : 'text-white/70 hover:text-white'} ${compact ? '' : ''}`}
        >
          {l.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}

export function Nav() {
  const { lang, t } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const home = `/${lang}`;
  const items = [
    { href: `${home}#expertise`, label: t.nav.services },
    { href: `${home}#niches`, label: t.nav.niches },
    { href: `${home}#social-lab`, label: t.nav.lab },
    { href: `${home}#work`, label: t.nav.work },
    { href: `${home}#pricing`, label: t.nav.pricing },
    { href: `${home}#about`, label: t.nav.about },
    { href: `${home}#insights`, label: t.nav.insights },
  ];

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? 'border-b border-white/[0.06] bg-ink/70 backdrop-blur-xl' : 'bg-transparent'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-ink">
        {t.skipToContent}
      </a>
      <nav className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between gap-4 px-[max(4vw,16px)]" aria-label="Main">
        <Logo lang={lang} />
        <ul className="hidden items-center gap-1 lg:flex">
          {items.map((i) => (
            <li key={i.href}>
              <a href={i.href} className="relative rounded-full px-3.5 py-2 text-[14px] text-white/75 transition hover:text-white after:absolute after:inset-x-3.5 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-gold-2 after:transition hover:after:scale-x-100">
                {i.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <LangSwitch />
          </div>
          <a href={`${home}#contact`} className="btn btn-primary hidden !min-h-10 !px-5 md:inline-flex">
            {t.nav.contact}
          </a>
          <button className="grid h-11 w-11 place-items-center rounded-full border border-white/12 text-white lg:hidden" onClick={() => setOpen(true)} aria-label={t.menu} aria-expanded={open}>
            <Icon name="menu" />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[70] flex flex-col bg-ink/95 px-6 pb-10 pt-5 backdrop-blur-2xl lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label={t.menu}
          >
            <div className="flex items-center justify-between">
              <Logo lang={lang} small />
              <button className="grid h-11 w-11 place-items-center rounded-full border border-white/12" onClick={() => setOpen(false)} aria-label={t.close}>
                <Icon name="x" />
              </button>
            </div>
            <ul className="mt-12 flex flex-col gap-2">
              {[...items, { href: `${home}#contact`, label: t.nav.contact }].map((i, n) => (
                <motion.li key={i.href} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * n }}>
                  <a href={i.href} onClick={() => setOpen(false)} className="block py-2 font-display text-[clamp(26px,7vw,40px)] font-semibold text-white">
                    {i.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="mt-auto flex items-center justify-between">
              <LangSwitch />
              <span className="font-display text-[11px] tracking-[0.3em] text-mute">CREATE. INNOVATE. ELEVATE.</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
