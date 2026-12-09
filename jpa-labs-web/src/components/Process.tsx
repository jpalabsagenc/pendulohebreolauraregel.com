'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { useLang } from '@/lib/context';
import { Reveal, Section, SectionHead } from './ui';

/** Cómo trabajamos: cuatro pasos unidos por una línea dorada que se rellena al hacer scroll. */
export function Process() {
  const { t } = useLang();
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const scale = reduce ? 1 : fill;

  return (
    <Section id="process">
      <SectionHead eyebrow={t.process.eyebrow} title={t.process.title} text={t.process.text} />
      <ol ref={ref} className="relative grid gap-10 pl-10 lg:grid-cols-4 lg:gap-8 lg:pl-0 lg:pt-12">
        {/* Línea base y línea dorada: vertical en móvil/iPad, horizontal en escritorio */}
        <span aria-hidden className="absolute bottom-2 left-[15px] top-2 w-px bg-white/10 lg:inset-x-0 lg:bottom-auto lg:left-0 lg:top-[15px] lg:h-px lg:w-auto" />
        <motion.span aria-hidden style={{ scaleY: scale }} className="absolute bottom-2 left-[15px] top-2 w-px origin-top bg-gradient-to-b from-champagne via-gold-2 to-gold lg:hidden" />
        <motion.span aria-hidden style={{ scaleX: scale }} className="absolute inset-x-0 top-[15px] hidden h-px origin-left bg-gradient-to-r from-champagne via-gold-2 to-gold lg:block" />
        {t.process.steps.map((s, i) => (
          <li key={s.t} className="relative list-none">
            <Reveal delay={i * 0.08}>
              <span className="absolute -left-10 top-0 grid h-[31px] w-[31px] place-items-center border border-gold-2/50 bg-ink font-mono text-[11px] text-champagne lg:static lg:mb-7 lg:-mt-12">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="font-display text-[22px] font-medium text-white">{s.t}</h3>
              <p className="mt-2 max-w-[34ch] text-[15.5px] leading-relaxed text-mute">{s.d}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
