import { NextResponse, type NextRequest } from 'next/server';

/**
 * Redirige las rutas sin idioma (/, /privacy…) a /en o /es:
 * 1) idioma elegido antes (cookie jpa-lang), 2) idioma del navegador, 3) inglés.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (/^\/(en|es)(\/|$)/.test(pathname)) return NextResponse.next();
  const chosen = req.cookies.get('jpa-lang')?.value;
  const accept = req.headers.get('accept-language')?.toLowerCase() ?? '';
  const lang = chosen === 'es' || chosen === 'en' ? chosen : accept.startsWith('es') ? 'es' : 'en';
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url, 307);
}

export const config = {
  // Todo excepto la API, los archivos de Next, las imágenes de marca y los archivos con extensión.
  matcher: ['/((?!api|_next|brand|.*\\..*).*)'],
};
