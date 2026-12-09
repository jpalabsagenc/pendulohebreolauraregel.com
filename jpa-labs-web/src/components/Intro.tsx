'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { useLang } from '@/lib/context';

const IntroScene = dynamic(() => import('@/three/IntroScene'), { ssr: false });

const KEY = 'jpa-intro-seen';

/**
 * Introducción cinematográfica: partículas → símbolo JPA metálico → nombre → eslogan → web.
 * Dura ~4,5 s, se puede saltar en cualquier momento y solo se reproduce una vez por sesión.
 * Con «reducir movimiento» se muestra una versión estática de 1 s.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const { t } = useLang();
  const [mode, setMode] = useState<'pending' | 'full' | 'static' | 'off'>('pending');
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {}
    document.documentElement.style.overflow = '';
    onDone();
    if (!root.current) return setMode('off');
    gsap.to(root.current, { opacity: 0, scale: 1.04, duration: 0.7, ease: 'power2.inOut', onComplete: () => setMode('off') });
  }, [onDone]);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === '1';
    } catch {}
    if (seen || new URLSearchParams(window.location.search).has('nointro') || window.location.hash) {
      finished.current = true;
      onDone();
      setMode('off');
      return;
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.style.overflow = 'hidden';
    setMode(reduce ? 'static' : 'full');
  }, [onDone]);

  // Línea de tiempo del texto (la escena 3D lleva su propio reloj).
  useEffect(() => {
    if (mode === 'static') {
      const id = window.setTimeout(finish, 1100);
      return () => window.clearTimeout(id);
    }
    if (mode !== 'full' || !root.current) return;
    const q = gsap.utils.selector(root.current);
    const t1 = gsap.timeline({ delay: 0.15 });
    t1.set(q('.intro-letter'), { opacity: 0, y: 24, filter: 'blur(8px)' })
      .set(q('.intro-word'), { opacity: 0, y: 12 })
      .set(q('.intro-line'), { scaleX: 0 })
      .to(q('.intro-letter'), { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.7, stagger: 0.05, ease: 'power3.out' }, 2.35)
      .to(q('.intro-line'), { scaleX: 1, duration: 0.8, ease: 'power3.inOut' }, 2.7)
      .to(q('.intro-word'), { opacity: 1, y: 0, duration: 0.5, stagger: 0.18, ease: 'power2.out' }, 2.95)
      .add(finish, 4.6);
    tl.current = t1;
    const onKey = (e: KeyboardEvent) => (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') && finish();
    window.addEventListener('keydown', onKey);
    return () => {
      t1.kill();
      window.removeEventListener('keydown', onKey);
    };
  }, [mode, finish]);

  if (mode === 'off' || mode === 'pending') return null;

  return (
    <div ref={root} className="fixed inset-0 z-[100] overflow-hidden bg-[#030302]" role="presentation">
      {mode === 'full' ? (
        <div className="absolute inset-0 -translate-y-[6vh]">
          <IntroScene />
        </div>
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-256.png" alt="" width={140} height={140} className="-mt-24 rounded-full opacity-90" />
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-[18vh] flex flex-col items-center text-center sm:bottom-[16vh]">
        <div className="flex font-display text-[clamp(28px,5vw,54px)] font-semibold tracking-[0.42em] text-white" aria-label="JPA LABS">
          {'JPA LABS'.split('').map((c, i) => (
            <span key={i} className="intro-letter chrome-static inline-block" style={{ opacity: mode === 'static' ? 1 : 0 }} aria-hidden>
              {c === ' ' ? ' ' : c}
            </span>
          ))}
        </div>
        <div className="intro-line mt-5 h-px w-[min(340px,70vw)] origin-center bg-gradient-to-r from-transparent via-gold-2 to-transparent" />
        <div className="mt-5 flex gap-3 font-display text-[clamp(11px,1.5vw,14px)] font-medium tracking-[0.38em] text-silver">
          {['CREATE.', 'INNOVATE.', 'ELEVATE.'].map((w) => (
            <span key={w} className="intro-word" style={{ opacity: mode === 'static' ? 1 : 0 }}>
              {w}
            </span>
          ))}
        </div>
      </div>
      <button onClick={finish} className="absolute bottom-6 right-6 min-h-11 rounded-full border border-white/15 px-5 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 transition hover:border-white/40 hover:text-white">
        {t.skip}
      </button>
    </div>
  );
}
