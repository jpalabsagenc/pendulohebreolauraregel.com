import type { L } from '@/lib/i18n';
import type { ArtSubject } from '@/components/ConceptArt';

/**
 * Sectores (nichos) con los que trabaja la agencia.
 * Son propuestas de servicio por sector: no son clientes ni resultados.
 */
export type Niche = {
  id: string;
  art: ArtSubject;
  variant: number;
  name: L;
  tagline: L;
  what: L[];
};

export const niches: Niche[] = [
  {
    id: 'real-estate',
    art: 'realestate',
    variant: 0,
    name: { en: 'Real estate', es: 'Inmobiliaria' },
    tagline: { en: 'Listings that sell the lifestyle, not just square metres.', es: 'Anuncios que venden el estilo de vida, no solo metros cuadrados.' },
    what: [
      { en: 'Cinematic property videos and AI-staged interiors', es: 'Vídeos cinematográficos de inmuebles e interiores ambientados con IA' },
      { en: 'Landing pages per property with lead capture', es: 'Landing por inmueble con captación de contactos' },
      { en: 'Automatic lead routing and follow-up drafts', es: 'Reparto automático de contactos y borradores de seguimiento' },
    ],
  },
  {
    id: 'beauty',
    art: 'cosmetics',
    variant: 0,
    name: { en: 'Beauty & cosmetics', es: 'Belleza y cosmética' },
    tagline: { en: 'A feed as polished as the product.', es: 'Un feed tan cuidado como el producto.' },
    what: [
      { en: 'Product shots, reels and launch campaigns', es: 'Fotos de producto, reels y campañas de lanzamiento' },
      { en: 'Monthly content calendar and community care', es: 'Calendario mensual de contenido y gestión de comunidad' },
      { en: 'Online booking or shop, ready for mobile', es: 'Reserva online o tienda, lista para móvil' },
    ],
  },
  {
    id: 'restaurants',
    art: 'restaurant',
    variant: 0,
    name: { en: 'Restaurants & hospitality', es: 'Restaurantes y hostelería' },
    tagline: { en: 'Make people hungry before they arrive.', es: 'Que den ganas de reservar antes de llegar.' },
    what: [
      { en: 'Menu, dish and ambience content', es: 'Contenido de carta, platos y ambiente' },
      { en: 'Website with menu, reservations and maps', es: 'Web con carta, reservas y mapa' },
      { en: 'Reviews reply drafts and event promotion', es: 'Borradores de respuesta a reseñas y promoción de eventos' },
    ],
  },
  {
    id: 'fashion',
    art: 'fashion',
    variant: 2,
    name: { en: 'Fashion & retail', es: 'Moda y retail' },
    tagline: { en: 'Collections presented like a campaign.', es: 'Colecciones presentadas como una campaña.' },
    what: [
      { en: 'Lookbooks and AI campaign visuals', es: 'Lookbooks y visuales de campaña con IA' },
      { en: 'E-commerce with a premium product page', es: 'Tienda online con ficha de producto premium' },
      { en: 'Drops, stories and seasonal calendars', es: 'Lanzamientos, stories y calendarios por temporada' },
    ],
  },
  {
    id: 'fitness',
    art: 'fitness',
    variant: 0,
    name: { en: 'Fitness & wellness', es: 'Fitness y bienestar' },
    tagline: { en: 'Energy you can feel through the screen.', es: 'Energía que se nota a través de la pantalla.' },
    what: [
      { en: 'Short-form training and class videos', es: 'Vídeos cortos de entrenamientos y clases' },
      { en: 'Membership and trial-class landing pages', es: 'Landings de membresía y clase de prueba' },
      { en: 'Automated reminders and onboarding drafts', es: 'Recordatorios automáticos y borradores de bienvenida' },
    ],
  },
  {
    id: 'luxury',
    art: 'luxury',
    variant: 1,
    name: { en: 'Luxury & premium brands', es: 'Lujo y marcas premium' },
    tagline: { en: 'Quiet, precise, unmistakably premium.', es: 'Sobrio, preciso, inconfundiblemente premium.' },
    what: [
      { en: 'Brand identity and visual guidelines', es: 'Identidad de marca y guía visual' },
      { en: '3D and AI product films', es: 'Películas de producto en 3D y con IA' },
      { en: 'Bespoke website with editorial storytelling', es: 'Web a medida con narrativa editorial' },
    ],
  },
  {
    id: 'tech',
    art: 'tech',
    variant: 0,
    name: { en: 'Tech & startups', es: 'Tecnología y startups' },
    tagline: { en: 'Explain the product in seconds.', es: 'Explicar el producto en segundos.' },
    what: [
      { en: 'Product explainer videos and launch assets', es: 'Vídeos explicativos y material de lanzamiento' },
      { en: 'Conversion-focused website and pitch visuals', es: 'Web orientada a conversión y visuales para inversores' },
      { en: 'Workflow automation across your tools', es: 'Automatización de procesos entre tus herramientas' },
    ],
  },
];
