export const LANGS = ['en', 'es'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'en';

/** Texto bilingüe. Todo el contenido de la web usa este formato. */
export type L = { en: string; es: string };

export const isLang = (v: string | undefined): v is Lang => !!v && (LANGS as readonly string[]).includes(v);
export const tr = (l: L, lang: Lang) => l[lang];

/** Precio en CHF con el formato suizo (1’290) o español (1.290). */
export function chf(n: number, lang: Lang) {
  const s = new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'de-CH', { maximumFractionDigits: 0, useGrouping: true }).format(n);
  // es-ES no agrupa los números de 4 cifras: lo forzamos para que se lea igual que el resto.
  const grouped = lang === 'es' && n >= 1000 && n < 10000 ? `${String(n).slice(0, -3)}.${String(n).slice(-3)}` : s;
  return `CHF ${grouped}`;
}
