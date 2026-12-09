'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { useLang } from '@/lib/context';
import { Icon } from './ui';

const HeroScene = dynamic(() => import('@/three/HeroScene'), { ssr: false });

export function Hero({ ready }: { ready: boolean }) {
  const { lang, t } = useLang();
  const root = useRef<HTMLElement>(null);
  const [reduced, setReduced] = useState(false);
  const [mountScene, setMountScene] = useState(false);

  useEffect(() => setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  // La escena 3D del hero se monta cuando termina la intro (así no compiten por la GPU).
  useEffect(() => {
    if (ready) setMountScene(true);
  }, [ready]);

  useEffect(() => {
    if (!ready || !root.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(root.current.querySelectorAll('[data-hero]'), { opacity: 1, y: 0 });
      return;
    }
    const q = gsap.utils.selector(root.current);
    const tl = gsap.timeline();
    tl.fromTo(q('.hero-word'), { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, stagger: 0.08, ease: 'expo.out' })
      .fromTo(q('[data-hero]'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, '-=0.6');
    return () => {
      tl.kill();
    };
  }, [ready]);

  const words = t.hero.title.split(' ');
  // La luz dorada sigue al puntero (ratón o dedo) sin re-renderizar React.
  const follow = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <section ref={root} onPointerMove={follow} className="relative flex min-h-[100svh] flex-col overflow-hidden" aria-labelledby="hero-title">
      {/* Fondo: rejilla, luz dorada que sigue al puntero y escena 3D */}
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
      <div className="hero-light pointer-events-none absolute inset-0" />
      <div className="absolute inset-x-0 top-[64px] h-[52svh] sm:h-[58svh] lg:inset-y-0 lg:left-auto lg:right-0 lg:top-0 lg:h-auto lg:w-[64%]">
        {mountScene && <HeroScene reduced={reduced} />}
        {!mountScene && (
          // Póster mientras carga: el logotipo plano con brillo.
          <div className="grid h-full place-items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-256.png" alt="" width={180} height={180} className="rounded-full opacity-25 blur-[1px]" />
          </div>
        )}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink via-ink/70 to-transparent lg:h-1/3" />

      <div className="relative z-10 mx-auto mt-auto w-full max-w-[1320px] px-[max(4vw,18px)] pb-10 pt-[56svh] sm:pt-[60svh] lg:pb-16 lg:pt-40">
        <p data-hero className="eyebrow opacity-0">{t.hero.kicker}</p>
        <h1 id="hero-title" className="mt-5 max-w-[11ch] font-display text-[clamp(44px,7.4vw,112px)] font-semibold leading-[0.95] tracking-[-0.035em] lg:max-w-[9.5ch]">
          {words.map((w, i) => (
            <span key={i} className="mr-[0.22em] inline-block overflow-hidden pb-[0.08em] align-bottom">
              {w.startsWith('*') ? (
                <em className="hero-word accent inline-block" style={{ opacity: 0 }}>
                  {w.replace(/\*/g, '')}
                </em>
              ) : (
                <span className="hero-word inline-block text-white" style={{ opacity: 0 }}>
                  {w}
                </span>
              )}
            </span>
          ))}
        </h1>
        <p data-hero className="mt-6 max-w-[46ch] text-[17px] leading-relaxed text-silver opacity-0 sm:text-lg">
          {t.hero.text}
        </p>
        <div data-hero className="mt-8 flex flex-wrap gap-3 opacity-0">
          <a href={`/${lang}#expertise`} className="btn btn-primary">
            {t.hero.explore} <Icon name="arrow" size={18} />
          </a>
          <a href={`/${lang}#contact`} className="btn btn-ghost">
            {t.hero.talk}
          </a>
        </div>
        <div data-hero className="mt-12 flex items-end justify-between gap-6 opacity-0">
          <ul className="scroll-x flex gap-2" aria-label="Services">
            {t.hero.pillars.map((p) => (
              <li key={p} className="flex-none rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[12px] tracking-wide text-white/70">
                {p}
              </li>
            ))}
          </ul>
          <a href={`/${lang}#expertise`} className="hidden flex-none flex-col items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-white/50 md:flex" aria-label={t.hero.scroll}>
            {t.hero.scroll}
            <span className="scrollcue" />
          </a>
        </div>
      </div>
    </section>
  );
}
