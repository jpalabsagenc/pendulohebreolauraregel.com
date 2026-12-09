'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { dict, type Dict } from '@/content/ui';
import type { Lang } from './i18n';

/** Idioma activo + diccionario de textos de interfaz. */
const LangCtx = createContext<{ lang: Lang; t: Dict }>({ lang: 'en', t: dict.en });
export const useLang = () => useContext(LangCtx);

/**
 * «Solicitud» compartida: el configurador, los precios y el Automation Lab rellenan
 * el formulario de contacto con lo que el visitante ha elegido.
 */
export type Inquiry = { service?: string; budget?: string; message?: string; nonce: number };
const InquiryCtx = createContext<{ inquiry: Inquiry; request: (i: Omit<Inquiry, 'nonce'>) => void }>({
  inquiry: { nonce: 0 },
  request: () => undefined,
});
export const useInquiry = () => useContext(InquiryCtx);

export function Providers({ lang, children }: { lang: Lang; children: ReactNode }) {
  const [inquiry, setInquiry] = useState<Inquiry>({ nonce: 0 });
  const request = useCallback((i: Omit<Inquiry, 'nonce'>) => {
    setInquiry((prev) => ({ ...i, nonce: prev.nonce + 1 }));
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    else {
      // Otra página: guardamos la selección para que el formulario de la portada la recupere.
      try {
        sessionStorage.setItem('jpa-inquiry', JSON.stringify(i));
      } catch {}
      const target = `/${document.documentElement.lang || 'en'}#contact`;
      // En la demo estática (archivos planos) un script traduce la ruta; en la web normal no existe.
      const map = (window as unknown as { __jpaMapHref?: (h: string) => string }).__jpaMapHref;
      window.location.href = map ? map(target) : target;
    }
  }, []);
  const langValue = useMemo(() => ({ lang, t: dict[lang] }), [lang]);
  const inqValue = useMemo(() => ({ inquiry, request }), [inquiry, request]);
  return (
    <LangCtx.Provider value={langValue}>
      <InquiryCtx.Provider value={inqValue}>{children}</InquiryCtx.Provider>
    </LangCtx.Provider>
  );
}
