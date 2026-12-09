/**
 * Datos de la empresa. Todo lo que no está confirmado queda en null y la web lo oculta:
 * no se inventan direcciones, teléfonos, correos ni redes sociales.
 * Para publicarlos, rellena estos campos (o las variables NEXT_PUBLIC_* indicadas en el README).
 */
export const site = {
  name: 'JPA LABS',
  slogan: 'CREATE. INNOVATE. ELEVATE.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://jpalabs.example',
  currency: 'CHF',
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || null,
    address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS || null,
    /** WhatsApp en formato internacional sin "+" ni espacios. Es el número publicado en jpalabsagency.ch. */
    whatsapp: process.env.NEXT_PUBLIC_CONTACT_WHATSAPP || '41779457819',
    /** Razón social para el aviso legal y la política de privacidad. */
    legalName: process.env.NEXT_PUBLIC_LEGAL_NAME || null,
  },
  /** Enlaces a redes. Vacío hasta que existan los perfiles reales. */
  socials: [] as { name: string; url: string }[],
  /** Si algún día se añade analítica con cookies, ponlo a true: se mostrará el aviso de cookies. */
  analytics: false,
};
