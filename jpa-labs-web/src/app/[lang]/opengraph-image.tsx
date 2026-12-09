import { ImageResponse } from 'next/og';
import { LANGS } from '@/lib/i18n';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'JPA LABS — Create. Innovate. Elevate.';
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

/** Imagen para compartir en redes (Open Graph), generada en el build. */
export default async function OG({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const sub = lang === 'es' ? 'Creamos el futuro digital de tu negocio.' : 'We create what’s next.';
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 80,
          background: 'radial-gradient(circle at 75% 30%, #3a2c10 0%, #050505 55%)',
          color: '#fff',
        }}
      >
        <div style={{ fontSize: 30, letterSpacing: 14, color: '#e9cf9a' }}>AI · CREATIVITY · TECHNOLOGY</div>
        <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: 10, marginTop: 20, backgroundImage: 'linear-gradient(180deg,#fff4d6,#c9a24a)', backgroundClip: 'text', color: 'transparent' }}>JPA LABS</div>
        <div style={{ fontSize: 34, letterSpacing: 12, color: '#c3cad5', marginTop: 10 }}>CREATE. INNOVATE. ELEVATE.</div>
        <div style={{ fontSize: 30, color: '#8d96a5', marginTop: 40 }}>{sub}</div>
      </div>
    ),
    size,
  );
}
