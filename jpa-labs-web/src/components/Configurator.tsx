'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { configGroups } from '@/content/pricing';
import { useInquiry, useLang } from '@/lib/context';
import { chf, tr } from '@/lib/i18n';
import { Icon, Reveal, Section, SectionHead } from './ui';

/** Selección: por grupo, id de opción → cantidad. */
type Sel = Record<string, Record<string, number>>;

/** Lógica del cálculo, separada de la interfaz (también se usa al enviar la solicitud). */
export function computeQuote(sel: Sel) {
  const lines: { group: string; id: string; qty: number; price: number; monthly: boolean; from: boolean; label: { en: string; es: string } }[] = [];
  for (const g of configGroups) {
    for (const o of g.options) {
      const qty = sel[g.id]?.[o.id] ?? 0;
      if (qty > 0) lines.push({ group: g.id, id: o.id, qty, price: o.price * qty, monthly: !!o.monthly, from: !!o.from, label: o.label });
    }
  }
  const oneOff = lines.filter((l) => !l.monthly).reduce((s, l) => s + l.price, 0);
  const monthly = lines.filter((l) => l.monthly).reduce((s, l) => s + l.price, 0);
  return { lines, oneOff, monthly, firstMonth: oneOff + monthly, hasFrom: lines.some((l) => l.from) };
}

function AnimatedNumber({ value, lang }: { value: number; lang: 'en' | 'es' }) {
  const reduce = useReducedMotion();
  const spring = useSpring(value, { stiffness: 120, damping: 20 });
  const text = useTransform(spring, (v) => chf(Math.round(v), lang));
  const [shown, setShown] = useState(chf(value, lang));
  useEffect(() => {
    spring.set(value);
  }, [value, spring]);
  useEffect(() => text.on('change', setShown), [text]);
  return <span aria-live="polite">{reduce ? chf(value, lang) : shown}</span>;
}

export function Configurator() {
  const { lang, t } = useLang();
  const { request } = useInquiry();
  const [sel, setSel] = useState<Sel>({});
  const q = useMemo(() => computeQuote(sel), [sel]);

  const toggleSingle = (g: string, id: string) => setSel((s) => ({ ...s, [g]: s[g]?.[id] ? {} : { [id]: 1 } }));
  const setQty = (g: string, id: string, n: number) => setSel((s) => ({ ...s, [g]: { ...s[g], [id]: Math.max(0, Math.min(20, n)) } }));

  const submit = () => {
    const lines = q.lines.map((l) => `• ${l.qty > 1 ? `${l.qty} × ` : ''}${tr(l.label, lang)}: ${l.from ? `${t.config.fromShort} ` : ''}${chf(l.price, lang)}${l.monthly ? t.config.perMonth : ''}`);
    const totals = [q.oneOff ? `${t.config.oneOff}: ${chf(q.oneOff, lang)}` : '', q.monthly ? `${t.config.monthly}: ${chf(q.monthly, lang)}${t.config.perMonth}` : ''].filter(Boolean);
    const services = [...new Set(q.lines.map((l) => configGroups.find((g) => g.id === l.group)!.service))];
    const budgets = [500, 1500, 3000, 6000];
    const idx = budgets.findIndex((b) => q.firstMonth < b);
    request({
      service: services.length === 1 ? services[0] : 'multiple',
      budget: t.contact.budgets[idx === -1 ? 4 : idx],
      message: `${t.config.summary}:\n${lines.join('\n')}\n${totals.join(' · ')}`,
    });
  };

  return (
    <Section id="configurator">
      <SectionHead eyebrow={t.config.eyebrow} title={t.config.title} text={t.config.text} />
      <Reveal>
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-4">
            {configGroups.map((g) => {
              const any = Object.values(sel[g.id] ?? {}).some((n) => n > 0);
              return (
                <fieldset key={g.id} className={`rounded-[24px] border p-5 transition sm:p-6 ${any ? 'border-gold-2/50 bg-gold/[0.06]' : 'border-white/[0.08] bg-white/[0.02]'}`}>
                  <legend className="sr-only">{tr(g.title, lang)}</legend>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-lg font-semibold text-white">{tr(g.title, lang)}</h3>
                    {any && (
                      <button className="text-[12.5px] text-mute underline-offset-4 hover:text-white hover:underline" onClick={() => setSel((s) => ({ ...s, [g.id]: {} }))}>
                        {t.config.none}
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-[13.5px] text-mute">{tr(g.hint, lang)}</p>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {g.options.map((o) => {
                      const qty = sel[g.id]?.[o.id] ?? 0;
                      const on = qty > 0;
                      const price = (
                        <span className="whitespace-nowrap font-display text-[14px] font-semibold text-white">
                          {o.from && <span className="mr-1 text-[11px] font-normal text-mute">{t.config.fromShort}</span>}
                          {chf(o.price, lang)}
                          {o.monthly && <span className="text-[11px] font-normal text-mute">{t.config.perMonth}</span>}
                        </span>
                      );
                      if (g.mode === 'multi')
                        return (
                          <div key={o.id} className={`flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border px-4 py-2 transition ${on ? 'border-gold-2 bg-gold/15' : 'border-white/10'}`}>
                            <div className="min-w-0">
                              <div className="text-[14.5px] text-white">{tr(o.label, lang)}</div>
                              {price}
                            </div>
                            <div className="flex items-center gap-1" role="group" aria-label={`${t.config.qty}: ${tr(o.label, lang)}`}>
                              <button className="grid h-10 w-10 place-items-center rounded-full border border-white/15 disabled:opacity-30" disabled={!qty} onClick={() => setQty(g.id, o.id, qty - 1)} aria-label="−">
                                <Icon name="minus" size={14} />
                              </button>
                              <span className="w-6 text-center font-display font-semibold text-white" aria-live="polite">{qty}</span>
                              <button className="grid h-10 w-10 place-items-center rounded-full border border-white/15" onClick={() => setQty(g.id, o.id, qty + 1)} aria-label="+">
                                <Icon name="plus" size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      return (
                        <button key={o.id} onClick={() => toggleSingle(g.id, o.id)} aria-pressed={on} className={`flex min-h-[60px] items-center justify-between gap-3 rounded-2xl border px-4 py-2 text-left transition ${on ? 'border-gold-2 bg-gold/15' : 'border-white/10 hover:border-white/30'}`}>
                          <span className="flex items-center gap-3">
                            <span className={`grid h-5 w-5 flex-none place-items-center rounded-full border ${on ? 'border-gold bg-gold' : 'border-white/30'}`}>{on && <Icon name="check" size={12} />}</span>
                            <span className="text-[14.5px] text-white">{tr(o.label, lang)}</span>
                          </span>
                          {price}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="glass metal-edge rounded-[28px] p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-white">{t.config.summary}</h3>
                {q.lines.length > 0 && (
                  <button className="text-[12.5px] text-mute hover:text-white" onClick={() => setSel({})}>
                    {t.config.reset}
                  </button>
                )}
              </div>
              <ul className="mt-4 min-h-[80px] space-y-2.5">
                <AnimatePresence initial={false}>
                  {q.lines.map((l) => (
                    <motion.li key={l.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex justify-between gap-3 text-[14px]">
                      <span className="text-silver">
                        {l.qty > 1 && `${l.qty} × `}
                        {tr(l.label, lang)}
                      </span>
                      <span className="whitespace-nowrap text-white">
                        {l.from && <span className="mr-1 text-[11px] text-mute">{t.config.fromShort}</span>}
                        {chf(l.price, lang)}
                        {l.monthly && <span className="text-[11px] text-mute">{t.config.perMonth}</span>}
                      </span>
                    </motion.li>
                  ))}
                </AnimatePresence>
                {q.lines.length === 0 && <li className="text-[14px] text-mute">{t.config.empty}</li>}
              </ul>
              <div className="mt-5 space-y-2 border-t border-white/[0.08] pt-5 text-[14px]">
                <div className="flex justify-between text-silver">
                  <span>{t.config.oneOff}</span>
                  <span className="text-white">{chf(q.oneOff, lang)}</span>
                </div>
                <div className="flex justify-between text-silver">
                  <span>{t.config.monthly}</span>
                  <span className="text-white">
                    {chf(q.monthly, lang)}
                    <span className="text-[11px] text-mute">{t.config.perMonth}</span>
                  </span>
                </div>
              </div>
              <div className="mt-5 rounded-2xl bg-gradient-to-br from-gold/25 to-transparent p-4 ring-1 ring-gold-2/30">
                <div className="text-[11px] uppercase tracking-[0.2em] text-champagne">
                  {t.config.total}
                  {q.monthly > 0 && ` · ${t.config.first}`}
                </div>
                <div className="mt-1 font-display text-[clamp(32px,4vw,44px)] font-bold leading-none text-white">
                  {q.hasFrom && <span className="mr-2 align-middle text-sm font-normal text-mute">{t.config.fromShort}</span>}
                  <AnimatedNumber value={q.firstMonth} lang={lang} />
                </div>
              </div>
              <p className="mt-4 text-[12.5px] leading-relaxed text-mute">{t.config.note}</p>
              <button className="btn btn-primary mt-5 w-full" disabled={!q.lines.length} onClick={submit} style={{ opacity: q.lines.length ? 1 : 0.5 }}>
                {t.config.request} <Icon name="arrow" size={16} />
              </button>
            </div>
          </aside>
        </div>
      </Reveal>
    </Section>
  );
}
