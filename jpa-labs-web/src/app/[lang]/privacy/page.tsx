import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { site } from '@/content/site';
import { isLang } from '@/lib/i18n';
import { meta } from '@/lib/seo';

type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { ...meta(lang, '/privacy', lang === 'es' ? 'Política de privacidad' : 'Privacy policy', 'JPA LABS'), robots: { index: false } };
}

const owner = site.contact.legalName ?? 'JPA LABS';
const mail = site.contact.email;

const content = {
  en: {
    title: 'Privacy policy',
    draft: 'Template pending legal review. Company details will be completed before publication.',
    sections: [
      ['Who is responsible', `${owner}${site.contact.address ? `, ${site.contact.address}` : ''}. ${mail ? `Contact: ${mail}.` : 'Contact details will be published on this page.'}`],
      ['What data we collect', 'Only the data you send us through the contact form or the newsletter: name, company, email, country, the service you are interested in, approximate budget and your message.'],
      ['Why we use it', 'To answer your request and prepare a proposal (legitimate interest / pre-contractual measures), and, only if you subscribe, to send you our newsletter (consent).'],
      ['Where it is stored', 'Form submissions are stored in our private database hosted by our infrastructure providers, which act as data processors under appropriate agreements. We do not sell or share your data for advertising.'],
      ['How long we keep it', 'Requests: up to 24 months after the last contact, unless a contract is signed. Newsletter: until you unsubscribe.'],
      ['Cookies', 'This website does not use advertising or analytics cookies. It stores only your language preference and a note that you have seen the introduction in your own browser. If analytics are added in the future, we will ask for your consent first.'],
      ['Your rights', 'You can request access, correction, deletion, restriction or portability of your data, and withdraw consent at any time, under the Swiss Federal Act on Data Protection (nFADP) and, where applicable, the EU GDPR. You may also lodge a complaint with the competent authority (FDPIC in Switzerland).'],
    ],
  },
  es: {
    title: 'Política de privacidad',
    draft: 'Plantilla pendiente de revisión legal. Los datos de la empresa se completarán antes de publicarla.',
    sections: [
      ['Responsable', `${owner}${site.contact.address ? `, ${site.contact.address}` : ''}. ${mail ? `Contacto: ${mail}.` : 'Los datos de contacto se publicarán en esta página.'}`],
      ['Qué datos recogemos', 'Solo los que nos envías por el formulario de contacto o la newsletter: nombre, empresa, correo, país, servicio que te interesa, presupuesto aproximado y tu mensaje.'],
      ['Para qué los usamos', 'Para responder a tu solicitud y preparar una propuesta (interés legítimo / medidas precontractuales) y, solo si te suscribes, para enviarte nuestra newsletter (consentimiento).'],
      ['Dónde se guardan', 'Las solicitudes se guardan en nuestra base de datos privada, alojada por nuestros proveedores de infraestructura, que actúan como encargados del tratamiento con los acuerdos correspondientes. No vendemos ni cedemos tus datos con fines publicitarios.'],
      ['Cuánto tiempo', 'Solicitudes: hasta 24 meses desde el último contacto, salvo que se firme un contrato. Newsletter: hasta que te des de baja.'],
      ['Cookies', 'Esta web no usa cookies publicitarias ni de analítica. Solo guarda en tu navegador tu preferencia de idioma y que ya has visto la introducción. Si en el futuro se añade analítica, te pediremos consentimiento antes.'],
      ['Tus derechos', 'Puedes solicitar acceso, rectificación, supresión, limitación o portabilidad de tus datos y retirar tu consentimiento en cualquier momento, conforme a la Ley Federal Suiza de Protección de Datos (nLPD) y, cuando proceda, al RGPD de la UE. También puedes reclamar ante la autoridad competente (PFPDT en Suiza).'],
    ],
  },
};

export default async function Privacy({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const c = content[lang];
  return (
    <article className="px-[max(5vw,18px)] pb-24 pt-32 sm:pt-40">
      <div className="mx-auto max-w-[760px]">
        <h1 className="font-display text-[clamp(34px,5vw,52px)] font-bold text-white">{c.title}</h1>
        <p className="mt-4 rounded-2xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-[14px] text-amber-50">{c.draft}</p>
        <div className="mt-10 space-y-8">
          {c.sections.map(([h, p]) => (
            <section key={h}>
              <h2 className="font-display text-xl font-semibold text-white">{h}</h2>
              <p className="mt-2 text-[16px] leading-relaxed text-silver">{p}</p>
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
