'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { flows } from '@/content/automations';
import { useInquiry, useLang } from '@/lib/context';
import { tr } from '@/lib/i18n';
import { ConceptTag, Icon, Reveal, Section, SectionHead } from './ui';

type Line = { d: string; i: number };

export function AutomationLab() {
  const { lang, t } = useLang();
  const { request } = useInquiry();
  const [fi, setFi] = useState(0);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const wrap = useRef<HTMLDivElement>(null);
  const flow = flows[fi];

  // Conecta cada nodo con el siguiente usando su posición real en pantalla (sirve en cualquier ancho).
  const measure = useCallback(() => {
    const el = wrap.current;
    if (!el) return;
    const base = el.getBoundingClientRect();
    const nodes = Array.from(el.querySelectorAll<HTMLElement>('[data-node]'));
    const out: Line[] = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i].getBoundingClientRect();
      const b = nodes[i + 1].getBoundingClientRect();
      const sameRow = Math.abs(a.top - b.top) < 10;
      if (sameRow) {
        const x1 = a.right - base.left, y1 = a.top + a.height / 2 - base.top;
        const x2 = b.left - base.left, y2 = b.top + b.height / 2 - base.top;
        out.push({ i, d: `M${x1},${y1} C${x1 + 30},${y1} ${x2 - 30},${y2} ${x2},${y2}` });
      } else {
        const x1 = a.left + a.width / 2 - base.left, y1 = a.bottom - base.top;
        const x2 = b.left + b.width / 2 - base.left, y2 = b.top - base.top;
        const my = (y1 + y2) / 2;
        out.push({ i, d: `M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}` });
      }
    }
    setLines(out);
    setBox({ w: base.width, h: base.height });
  }, []);

  useLayoutEffect(() => {
    measure();
  }, [fi, measure]);
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    if (wrap.current) ro.observe(wrap.current);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    setActive(0);
  }, [fi]);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % flow.nodes.length), 1700);
    return () => window.clearInterval(id);
  }, [playing, flow.nodes.length]);

  const node = flow.nodes[active];

  return (
    <Section id="automation-lab">
      <SectionHead eyebrow={t.automation.eyebrow} title={t.automation.title} text={t.automation.text} extra={<ConceptTag>{t.automation.concept}</ConceptTag>} />
      <Reveal>
        <div className="scroll-x -mx-1 mb-6 flex gap-2 px-1" role="tablist" aria-label={t.automation.eyebrow}>
          {flows.map((f, i) => (
            <button
              key={f.id}
              role="tab"
              aria-selected={fi === i}
              onClick={() => setFi(i)}
              className={`min-h-11 flex-none rounded-full border px-4 text-[13.5px] transition ${fi === i ? 'border-gold-2 bg-gold/20 text-white' : 'border-white/12 text-white/65 hover:text-white'}`}
            >
              {tr(f.name, lang)}
            </button>
          ))}
        </div>

        <div className="glass metal-edge overflow-hidden rounded-[32px]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-4 sm:px-8">
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-champagne">{tr(flow.sector, lang)}</div>
              <h3 className="font-display text-xl font-semibold text-white sm:text-2xl">{tr(flow.name, lang)}</h3>
              <p className="mt-1 max-w-2xl text-[14.5px] text-silver">{tr(flow.summary, lang)}</p>
            </div>
            <button onClick={() => setPlaying((p) => !p)} className="btn btn-ghost !min-h-11">
              <Icon name={playing ? 'pause' : 'play'} size={16} />
              {playing ? t.automation.pause : t.automation.play}
            </button>
          </div>

          <div className="grid lg:grid-cols-[1.6fr_1fr]">
            <div ref={wrap} className="relative p-5 sm:p-8">
              <svg className="pointer-events-none absolute inset-0" width={box.w} height={box.h} aria-hidden>
                <defs>
                  <linearGradient id="flowline" x1="0" x2="1">
                    <stop offset="0" stopColor="#c9a24a" stopOpacity="0.2" />
                    <stop offset="0.5" stopColor="#f0dbb7" />
                    <stop offset="1" stopColor="#c9a24a" stopOpacity="0.2" />
                  </linearGradient>
                </defs>
                {lines.map((l) => {
                  const done = l.i < active;
                  return (
                    <g key={`${fi}-${l.i}`}>
                      <path d={l.d} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
                      <path d={l.d} fill="none" stroke={done ? '#d5b584' : 'url(#flowline)'} strokeWidth="2" strokeDasharray="6 6" className="animate-dash" opacity={done ? 1 : 0.55} />
                      {l.i === active - 1 && (
                        <circle r="4" fill="#fff">
                          <animateMotion dur="1s" repeatCount="indefinite" path={l.d} />
                        </circle>
                      )}
                    </g>
                  );
                })}
              </svg>
              <ol className="relative grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-4">
                {flow.nodes.map((n, i) => {
                  const on = i === active;
                  const done = i < active;
                  return (
                    <li key={`${fi}-${i}`}>
                      <button
                        data-node
                        onClick={() => {
                          setActive(i);
                          setPlaying(false);
                        }}
                        aria-pressed={on}
                        className={`relative w-full rounded-2xl border p-4 text-left transition duration-300 ${on ? 'border-gold-2 bg-gold/15 shadow-[0_0_40px_-10px_rgba(213,181,132,0.9)]' : done ? 'border-white/20 bg-white/[0.05]' : 'border-white/10 bg-ink-2/80 hover:border-white/30'}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`grid h-8 w-8 place-items-center rounded-full font-display text-[12px] font-semibold ${on || done ? 'bg-gold text-ink' : 'bg-white/10 text-white/70'}`}>{done ? <Icon name="check" size={14} /> : i + 1}</span>
                          {n.human && (
                            <span className="flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10.5px] text-white/80" title={t.automation.human}>
                              <Icon name="hand" size={12} /> {t.automation.human}
                            </span>
                          )}
                        </div>
                        <div className="mt-3 font-display text-[15px] font-semibold leading-snug text-white">{tr(n.title, lang)}</div>
                        <div className="mt-1 text-[12px] text-mute">{tr(n.tool, lang)}</div>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="border-t border-white/[0.07] bg-black/20 p-6 sm:p-8 lg:border-l lg:border-t-0">
              <AnimatePresence mode="wait">
                <motion.div key={`${fi}-${active}`} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.25 }}>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-champagne">
                    {t.automation.step} {active + 1} / {flow.nodes.length}
                  </div>
                  <h4 className="mt-2 font-display text-2xl font-semibold text-white">{tr(node.title, lang)}</h4>
                  <div className="mt-1 text-[13px] text-mute">{tr(node.tool, lang)}</div>
                  <p className="mt-5 text-[16px] leading-relaxed text-silver">{tr(node.text, lang)}</p>
                  {node.human && (
                    <p className="mt-4 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-[13.5px] text-white/85">
                      <Icon name="hand" size={16} /> {t.automation.human}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
              <div className="mt-8 flex gap-2">
                <button className="grid h-11 w-11 place-items-center rounded-full border border-white/12 disabled:opacity-30" disabled={active === 0} onClick={() => setActive((a) => a - 1)} aria-label={t.gallery.prev}>
                  <Icon name="left" size={16} />
                </button>
                <button className="grid h-11 w-11 place-items-center rounded-full border border-white/12 disabled:opacity-30" disabled={active === flow.nodes.length - 1} onClick={() => setActive((a) => a + 1)} aria-label={t.gallery.next}>
                  <Icon name="right" size={16} />
                </button>
              </div>
              <button className="btn btn-primary mt-8 w-full" onClick={() => request({ service: 'ai-automation', message: `${t.automation.request}: ${tr(flow.name, lang)}` })}>
                {t.automation.request} <Icon name="arrow" size={16} />
              </button>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
