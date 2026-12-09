'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { services } from '@/content/services';
import { site } from '@/content/site';
import { useInquiry, useLang } from '@/lib/context';
import { Icon, Reveal, Section, SectionHead } from './ui';

type Status = 'idle' | 'sending' | 'ok' | 'not-connected' | 'error';
type Form = { name: string; company: string; email: string; country: string; service: string; budget: string; message: string; consent: boolean; website: string };
const empty: Form = { name: '', company: '', email: '', country: '', service: '', budget: '', message: '', consent: false, website: '' };

const COUNTRIES = ['Switzerland', 'Spain', 'Germany', 'France', 'Italy', 'Austria', 'Portugal', 'United Kingdom', 'United States', 'Mexico', 'Argentina', 'Colombia', 'Chile', 'Liechtenstein', 'Luxembourg'];
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

/** Envía al servidor. Devuelve el estado según la respuesta (sin servidor → «no conectado»). */
export async function postLead(body: Record<string, unknown>): Promise<Status> {
  try {
    const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (r.ok) return 'ok';
    if (r.status === 503 || r.status === 404 || r.status === 405) return 'not-connected';
    return 'error';
  } catch {
    return 'error';
  }
}

export function Contact() {
  const { lang, t } = useLang();
  const { inquiry } = useInquiry();
  const [f, setF] = useState<Form>(empty);
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [note, setNote] = useState(false);
  const [copied, setCopied] = useState(false);
  const msgRef = useRef<HTMLTextAreaElement>(null);
  const c = t.contact;

  const apply = (i: { service?: string; budget?: string; message?: string }) => {
    setF((p) => ({ ...p, service: i.service ?? p.service, budget: i.budget ?? p.budget, message: i.message ? (p.message ? `${p.message}\n\n${i.message}` : i.message) : p.message }));
    setNote(true);
    setStatus('idle');
    window.setTimeout(() => msgRef.current?.focus({ preventScroll: true }), 700);
  };

  useEffect(() => {
    if (inquiry.nonce > 0) apply(inquiry);
  }, [inquiry]);
  // Selección hecha en otra página (detalle de servicio)
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('jpa-inquiry');
      if (raw) {
        sessionStorage.removeItem('jpa-inquiry');
        apply(JSON.parse(raw));
      }
    } catch {}
  }, []);

  const errors = {
    name: !f.name.trim(),
    email: !emailOk(f.email),
    message: f.message.trim().length < 10,
    consent: !f.consent,
  };
  const invalid = Object.values(errors).some(Boolean);

  const text = () =>
    [`${c.name}: ${f.name}`, f.company && `${c.company}: ${f.company}`, `${c.email}: ${f.email}`, f.country && `${c.country}: ${f.country}`, f.service && `${c.service}: ${f.service}`, f.budget && `${c.budget}: ${f.budget}`, '', f.message].filter((x) => typeof x === 'string').join('\n');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (invalid) return;
    setStatus('sending');
    setStatus(await postLead({ kind: 'contact', lang, ...f }));
  };

  const set = (k: keyof Form) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));
  const err = (k: keyof typeof errors, msg: string) =>
    touched && errors[k] ? (
      <span className="mt-1 block text-[12.5px] text-[#ff9b8a]" role="alert">
        {msg}
      </span>
    ) : null;
  const label = 'mb-1.5 block text-[13px] font-medium text-white/80';
  const serviceOptions = [
    ...services.map((s) => ({ v: s.slug, l: s.title })),
    { v: 'subscription', l: lang === 'es' ? 'Suscripción mensual' : 'Monthly subscription' },
    { v: 'multiple', l: lang === 'es' ? 'Varios servicios' : 'Several services' },
    { v: 'other', l: c.otherService },
  ];
  const hasDirect = site.contact.email || site.contact.phone || site.contact.address || site.socials.length;

  return (
    <Section id="contact" className="overflow-hidden">
      <div className="halo pointer-events-none absolute -right-40 bottom-0 h-[600px] w-[600px] opacity-50" />
      <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <SectionHead eyebrow={c.eyebrow} title={c.title} text={c.text} />
          <Reveal className="glass rounded-[24px] p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-champagne">{c.direct}</div>
            {hasDirect ? (
              <ul className="mt-3 space-y-2 text-[15px] text-white">
                {site.contact.email && (
                  <li>
                    <a href={`mailto:${site.contact.email}`} className="hover:text-champagne">{site.contact.email}</a>
                  </li>
                )}
                {site.contact.phone && (
                  <li>
                    <a href={`tel:${site.contact.phone.replace(/\s/g, '')}`} className="hover:text-champagne">{site.contact.phone}</a>
                  </li>
                )}
                {site.contact.address && <li className="text-silver">{site.contact.address}</li>}
                {site.socials.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-champagne">{s.name}</a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[15px] text-silver">{c.soon}</p>
            )}
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <form onSubmit={submit} noValidate className="glass metal-edge rounded-[32px] p-6 sm:p-9" aria-describedby="contact-status">
            <AnimatePresence>
              {note && status === 'idle' && (
                <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-5 flex items-center gap-2 rounded-2xl border border-gold-2/40 bg-gold/10 px-4 py-3 text-[14px] text-white">
                  <Icon name="check" size={16} className="text-champagne" /> {c.prefilled}
                </motion.p>
              )}
            </AnimatePresence>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="cf-name" className={label}>{c.name} *</label>
                <input id="cf-name" className="field" autoComplete="name" value={f.name} onChange={set('name')} aria-invalid={touched && errors.name} required />
                {err('name', c.required)}
              </div>
              <div>
                <label htmlFor="cf-company" className={label}>{c.company}</label>
                <input id="cf-company" className="field" autoComplete="organization" value={f.company} onChange={set('company')} />
              </div>
              <div>
                <label htmlFor="cf-email" className={label}>{c.email} *</label>
                <input id="cf-email" type="email" inputMode="email" className="field" autoComplete="email" value={f.email} onChange={set('email')} aria-invalid={touched && errors.email} required />
                {err('email', c.invalidEmail)}
              </div>
              <div>
                <label htmlFor="cf-country" className={label}>{c.country}</label>
                <input id="cf-country" className="field" list="cf-countries" autoComplete="country-name" value={f.country} onChange={set('country')} />
                <datalist id="cf-countries">
                  {COUNTRIES.map((x) => (
                    <option key={x} value={x} />
                  ))}
                </datalist>
              </div>
              <div>
                <label htmlFor="cf-service" className={label}>{c.service}</label>
                <select id="cf-service" className="field" value={f.service} onChange={set('service')}>
                  <option value="">{c.select}</option>
                  {serviceOptions.map((o) => (
                    <option key={o.v} value={o.v}>{o.l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="cf-budget" className={label}>{c.budget}</label>
                <select id="cf-budget" className="field" value={f.budget} onChange={set('budget')}>
                  <option value="">{c.select}</option>
                  {c.budgets.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cf-message" className={label}>{c.message} *</label>
                <textarea id="cf-message" ref={msgRef} rows={6} className="field resize-y" value={f.message} onChange={set('message')} aria-invalid={touched && errors.message} required />
                {err('message', c.required)}
              </div>
              {/* Campo trampa contra bots: invisible para personas */}
              <div className="hidden" aria-hidden>
                <label htmlFor="cf-website">Website</label>
                <input id="cf-website" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} />
              </div>
              <div className="sm:col-span-2">
                <label className="flex cursor-pointer gap-3 text-[13.5px] leading-snug text-silver">
                  <input type="checkbox" className="mt-0.5 h-5 w-5 flex-none accent-[#d5b584]" checked={f.consent} onChange={(e) => setF((p) => ({ ...p, consent: e.target.checked }))} aria-invalid={touched && errors.consent} />
                  <span>
                    {c.consent}{' '}
                    <Link href={`/${lang}/privacy`} className="text-champagne underline underline-offset-4">{c.privacy}</Link>.
                  </span>
                </label>
                {err('consent', c.required)}
              </div>
            </div>

            <button type="submit" disabled={status === 'sending'} className="btn btn-primary mt-8 w-full !min-h-14 !text-[13px] sm:!text-[14px]">
              {status === 'sending' ? c.sending : c.submit}
              <Icon name="send" size={18} />
            </button>

            <div id="contact-status" aria-live="polite">
              {status === 'ok' && <p className="mt-5 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-[14.5px] text-emerald-100">{c.ok}</p>}
              {(status === 'not-connected' || status === 'error') && (
                <div className="mt-5 rounded-2xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-[14.5px] text-amber-50">
                  <p>{status === 'error' ? c.error : c.notConnected}</p>
                  <button
                    type="button"
                    className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 px-4 text-[13px]"
                    onClick={() =>
                      navigator.clipboard?.writeText(text()).then(
                        () => setCopied(true),
                        () => setCopied(false),
                      )
                    }
                  >
                    <Icon name="copy" size={14} /> {copied ? c.copied : c.copy}
                  </button>
                </div>
              )}
            </div>
          </form>
        </Reveal>
      </div>
    </Section>
  );
}
