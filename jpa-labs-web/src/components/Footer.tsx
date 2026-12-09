'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { services } from '@/content/services';
import { site } from '@/content/site';
import { useLang } from '@/lib/context';
import { postLead } from './Contact';
import { Logo, LangSwitch } from './Nav';
import { Icon, WhatsAppIcon, whatsappLink } from './ui';

function Newsletter() {
  const { lang, t } = useLang();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'not-connected' | 'error'>('idle');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return;
    setStatus('sending');
    setStatus(await postLead({ kind: 'newsletter', lang, email, consent: true }));
  };
  return (
    <div className="glass metal-edge rounded-[28px] p-6 sm:p-8">
      <h3 className="font-display text-xl font-semibold text-white">{t.newsletter.title}</h3>
      <p className="mt-2 text-[14.5px] text-silver">{t.newsletter.text}</p>
      <form onSubmit={submit} className="mt-5 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="nl-email" className="sr-only">{t.newsletter.placeholder}</label>
        <input id="nl-email" type="email" required inputMode="email" autoComplete="email" placeholder={t.newsletter.placeholder} className="field flex-1" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn btn-chrome" disabled={status === 'sending'}>{t.newsletter.submit}</button>
      </form>
      <p className="mt-3 min-h-5 text-[13px]" aria-live="polite">
        {status === 'ok' && <span className="text-emerald-200">{t.newsletter.ok}</span>}
        {(status === 'not-connected' || status === 'error') && <span className="text-amber-100">{t.newsletter.notConnected}</span>}
      </p>
    </div>
  );
}

export function Footer() {
  const { lang, t } = useLang();
  const home = `/${lang}`;
  const year = 2026;
  return (
    <footer className="relative mt-10 overflow-hidden border-t border-white/[0.07] px-[max(5vw,18px)] pb-10 pt-16">
      <div className="halo pointer-events-none absolute left-1/2 top-0 h-60 w-[900px] -translate-x-1/2 -translate-y-1/2 opacity-60" />
      <div className="relative mx-auto max-w-[1240px]">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <Logo lang={lang} />
            <p className="mt-5 max-w-sm text-[15px] text-silver">{t.footer.tagline}</p>
            <div className="mt-6">
              <LangSwitch />
            </div>
          </div>
          <Newsletter />
        </div>

        <div className="mt-14 grid grid-cols-2 gap-8 text-[14px] sm:grid-cols-3">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-mute">{t.footer.services}</div>
            <ul className="mt-4 space-y-2.5">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`${home}/services/${s.slug}`} className="text-white/75 transition hover:text-white">{s.title}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-mute">{t.footer.labs}</div>
            <ul className="mt-4 space-y-2.5">
              {[
                ['#social-lab', 'Social Media Lab'],
                ['#automation-lab', 'Automation Lab'],
                ['#gallery', 'AI Creative Gallery'],
                ['#configurator', t.config.eyebrow],
              ].map(([h, l]) => (
                <li key={h}>
                  <a href={`${home}${h}`} className="text-white/75 transition hover:text-white">{l}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-mute">{t.footer.studio}</div>
            <ul className="mt-4 space-y-2.5">
              {[
                ['#work', t.nav.work],
                ['#pricing', t.nav.pricing],
                ['#about', t.nav.about],
                ['#faq', t.faq.eyebrow],
                ['#contact', t.nav.contact],
              ].map(([h, l]) => (
                <li key={h}>
                  <a href={`${home}${h}`} className="text-white/75 transition hover:text-white">{l}</a>
                </li>
              ))}
              <li>
                <Link href={`${home}/privacy`} className="text-white/75 transition hover:text-white">{t.footer.privacy}</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 select-none overflow-hidden">
          <div className="chrome-static text-center font-display text-[clamp(40px,11.5vw,168px)] font-bold leading-[0.85] tracking-[-0.03em] opacity-90">JPA LABS</div>
          <div className="mt-3 text-center font-display text-[12px] tracking-[0.5em] text-mute">CREATE. INNOVATE. ELEVATE.</div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/[0.07] pt-6 text-[12.5px] text-mute sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {year} {site.contact.legalName ?? 'JPA LABS'}. {t.footer.rights}
          </span>
          <span>{t.footer.legal}</span>
        </div>
      </div>
    </footer>
  );
}

/** Botón flotante de contacto: aparece al bajar y se oculta cuando el formulario está a la vista. */
export function FloatingContact() {
  const { lang, t } = useLang();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const contact = () => document.getElementById('contact');
    const on = () => {
      const c = contact()?.getBoundingClientRect();
      const inView = c ? c.top < window.innerHeight && c.bottom > 0 : false;
      setShow(window.scrollY > window.innerHeight * 0.8 && !inView);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const wa = site.contact.whatsapp;
  const cls = `fixed bottom-5 right-5 z-40 transition-all duration-500 ${show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'}`;
  if (wa)
    return (
      <a
        href={whatsappLink(wa, t.contact.wa.msg)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.contact.wa.title}
        className={`group ${cls} flex items-center gap-3`}
      >
        <span className="hidden rounded-full border border-white/10 bg-ink-2/90 px-4 py-2.5 text-[13px] text-white/85 shadow-xl backdrop-blur transition duration-300 group-hover:border-[#25d366]/40 lg:block">
          {t.contact.wa.title}
        </span>
        <span className="relative grid h-[60px] w-[60px] place-items-center rounded-full bg-gradient-to-br from-[#3be27e] via-[#25d366] to-[#128c7e] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_16px_40px_-10px_rgba(37,211,102,0.8)] transition duration-300 group-hover:scale-105">
          <span aria-hidden className="absolute inset-0 rounded-full ring-1 ring-white/25" />
          <WhatsAppIcon size={30} />
        </span>
      </a>
    );
  return (
    <a href={`/${lang}#contact`} aria-label={t.fab} className={`btn btn-primary !min-h-14 !rounded-full !px-5 shadow-2xl ${cls}`}>
      <Icon name="chat" size={20} />
      <span className="hidden sm:inline">{t.fab}</span>
    </a>
  );
}

/** Aviso de cookies: solo aparece si se activa analítica (site.analytics). Hoy la web no usa cookies. */
export function CookieNotice() {
  const { t } = useLang();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!site.analytics) return;
    try {
      setShow(!localStorage.getItem('jpa-cookies'));
    } catch {}
  }, []);
  if (!show) return null;
  const choose = (v: string) => {
    try {
      localStorage.setItem('jpa-cookies', v);
    } catch {}
    setShow(false);
  };
  return (
    <div className="glass fixed inset-x-4 bottom-4 z-[60] mx-auto flex max-w-xl flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center" role="dialog" aria-label="Cookies">
      <p className="flex-1 text-[14px] text-silver">{t.cookies.text}</p>
      <div className="flex gap-2">
        <button className="btn btn-ghost !min-h-10" onClick={() => choose('rejected')}>{t.cookies.reject}</button>
        <button className="btn btn-primary !min-h-10" onClick={() => choose('accepted')}>{t.cookies.accept}</button>
      </div>
    </div>
  );
}
