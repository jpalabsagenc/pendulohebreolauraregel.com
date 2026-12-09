import type { L } from '@/lib/i18n';

/**
 * Sectores (nichos) con los que trabaja la agencia, los mismos de jpalabsagency.ch.
 * Son propuestas de servicio por sector: no son clientes ni resultados.
 * Las fotos (public/niches) vienen de jpalabsagency.ch.
 */
export type Niche = {
  id: string;
  image: string;
  name: L;
  tagline: L;
  what: L[];
};

export const niches: Niche[] = [
  {
    id: 'automotive',
    image: '/niches/automotive.webp',
    name: { en: 'Automotive & luxury vehicles', es: 'Automoción y vehículos de lujo' },
    tagline: { en: 'Every vehicle enquiry, answered right away.', es: 'Cada consulta sobre un vehículo, respondida al momento.' },
    what: [
      { en: 'Cinematic vehicle videos and AI campaign visuals', es: 'Vídeos cinematográficos de vehículos y visuales de campaña con IA' },
      { en: 'Showroom website with test-drive requests', es: 'Web de concesionario con solicitud de prueba de conducción' },
      { en: 'Enquiry routing and reply drafts for your sales team', es: 'Reparto de consultas y borradores de respuesta para tu equipo comercial' },
    ],
  },
  {
    id: 'beauty',
    image: '/niches/beauty.webp',
    name: { en: 'Beauty, aesthetics & wellness', es: 'Belleza, estética y wellness' },
    tagline: { en: 'A full agenda, without phone stress.', es: 'Agenda llena, sin estrés al teléfono.' },
    what: [
      { en: 'Treatment reels, product shots and monthly content', es: 'Reels de tratamientos, fotos de producto y contenido mensual' },
      { en: 'Online booking ready for mobile', es: 'Reserva online lista para móvil' },
      { en: 'Reminders and follow-up message drafts', es: 'Recordatorios y borradores de mensajes de seguimiento' },
    ],
  },
  {
    id: 'real-estate',
    image: '/niches/realestate.webp',
    name: { en: 'Real estate', es: 'Inmobiliaria' },
    tagline: { en: 'From enquiry to viewing.', es: 'De la consulta a la visita.' },
    what: [
      { en: 'Property films and AI-staged interiors', es: 'Vídeos de inmuebles e interiores ambientados con IA' },
      { en: 'A landing page per property with lead capture', es: 'Landing por inmueble con captación de contactos' },
      { en: 'Lead qualification and viewing scheduling', es: 'Cualificación de contactos y agenda de visitas' },
    ],
  },
  {
    id: 'hospitality',
    image: '/niches/hospitality.webp',
    name: { en: 'Restaurants & hospitality', es: 'Restaurantes y hostelería' },
    tagline: { en: 'More bookings. Fewer phone calls.', es: 'Más reservas. Menos llamadas.' },
    what: [
      { en: 'Dish, ambience and event content', es: 'Contenido de platos, ambiente y eventos' },
      { en: 'Website with menu, reservations and map', es: 'Web con carta, reservas y mapa' },
      { en: 'Review reply drafts and booking confirmations', es: 'Borradores de respuesta a reseñas y confirmación de reservas' },
    ],
  },
  {
    id: 'professional',
    image: '/niches/professional.webp',
    name: { en: 'Professional services & local businesses', es: 'Servicios profesionales y negocios locales' },
    tagline: { en: 'No missed call. No lost enquiry.', es: 'Ninguna llamada perdida. Ninguna consulta olvidada.' },
    what: [
      { en: 'A clear, trustworthy website and Google profile', es: 'Web clara y de confianza y perfil de Google cuidado' },
      { en: 'Contact forms and chat that collect every enquiry', es: 'Formularios y chat que recogen cada consulta' },
      { en: 'Quotes, emails and invoices with less manual work', es: 'Presupuestos, correos y facturas con menos trabajo manual' },
    ],
  },
  {
    id: 'ecommerce',
    image: '/niches/ecommerce.webp',
    name: { en: 'Retail & e-commerce', es: 'Comercio y e-commerce' },
    tagline: { en: 'More purchases. Fewer abandoned carts.', es: 'Más compras. Menos carritos abandonados.' },
    what: [
      { en: 'Product photography and AI ad creatives', es: 'Fotografía de producto y anuncios creados con IA' },
      { en: 'Shop with a premium product page', es: 'Tienda con ficha de producto premium' },
      { en: 'Abandoned-cart and post-purchase email flows', es: 'Correos de carrito abandonado y posventa' },
    ],
  },
];
