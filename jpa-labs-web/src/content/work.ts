import type { L } from '@/lib/i18n';
import type { ArtSubject } from '@/components/ConceptArt';

/**
 * Galería y casos de éxito. Hoy todo es conceptual: está marcado como tal en la web.
 * Para añadir clientes reales, añade entradas con status 'client' (o conéctalo a un CMS:
 * ver src/lib/repository.ts).
 */

export type Category = 'ai-video' | 'branding' | 'social' | 'web' | 'automation';
export const categories: { id: Category | 'all'; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'ai-video', label: 'AI Video' },
  { id: 'branding', label: 'Branding' },
  { id: 'social', label: 'Social Media' },
  { id: 'web', label: 'Web Development' },
  { id: 'automation', label: 'Automation' },
];

export type Art = { subject: ArtSubject; variant?: number; headline?: string; brand?: string };

export type GalleryItem = {
  id: string;
  sector: L;
  kind: L;
  title: L;
  art: Art;
  ratio: 'portrait' | 'square' | 'landscape';
  /** Ruta a un vídeo real (mp4/webm). Si no existe, no se muestra reproductor. */
  video?: string;
};

export const gallery: GalleryItem[] = [
  { id: 'g1', sector: { en: 'Cosmetics', es: 'Cosmética' }, kind: { en: 'AI product campaign', es: 'Campaña de producto con IA' }, title: { en: 'Liquid light serum', es: 'Sérum de luz líquida' }, art: { subject: 'cosmetics', variant: 0, headline: 'GLOW, DISTILLED.', brand: 'VELUNE' }, ratio: 'portrait' },
  { id: 'g2', sector: { en: 'Restaurants', es: 'Restaurantes' }, kind: { en: 'Social media design', es: 'Diseño para redes' }, title: { en: 'Tasting menu launch', es: 'Lanzamiento del menú degustación' }, art: { subject: 'restaurant', variant: 0, headline: 'SEVEN COURSES.', brand: 'MAISON ORA' }, ratio: 'square' },
  { id: 'g3', sector: { en: 'Fashion', es: 'Moda' }, kind: { en: 'AI editorial', es: 'Editorial con IA' }, title: { en: 'Monochrome capsule', es: 'Cápsula monocromo' }, art: { subject: 'fashion', variant: 0, headline: 'FORM / FUNCTION', brand: 'ATELIER NOIR' }, ratio: 'portrait' },
  { id: 'g4', sector: { en: 'Real estate', es: 'Inmobiliaria' }, kind: { en: 'Listing mockup', es: 'Mockup de anuncio' }, title: { en: 'Lakeside residences', es: 'Residencias junto al lago' }, art: { subject: 'realestate', variant: 0, headline: 'LIVE ABOVE THE LAKE', brand: 'HELVETIA HOMES' }, ratio: 'landscape' },
  { id: 'g5', sector: { en: 'Fitness', es: 'Fitness' }, kind: { en: 'Advertising campaign', es: 'Campaña publicitaria' }, title: { en: 'Strength season', es: 'Temporada de fuerza' }, art: { subject: 'fitness', variant: 0, headline: 'STRONGER BY DESIGN', brand: 'PULSE STUDIO' }, ratio: 'square' },
  { id: 'g6', sector: { en: 'Technology', es: 'Tecnología' }, kind: { en: 'Product launch visual', es: 'Visual de lanzamiento' }, title: { en: 'Smart device reveal', es: 'Presentación de dispositivo' }, art: { subject: 'tech', variant: 0, headline: 'QUIETLY POWERFUL', brand: 'ORBIT' }, ratio: 'landscape' },
  { id: 'g7', sector: { en: 'Luxury', es: 'Lujo' }, kind: { en: 'AI creative', es: 'Creatividad con IA' }, title: { en: 'Swiss timepiece', es: 'Reloj suizo' }, art: { subject: 'luxury', variant: 0, headline: 'TIME, REFINED.', brand: 'CHRONOS' }, ratio: 'portrait' },
  { id: 'g8', sector: { en: 'Cosmetics', es: 'Cosmética' }, kind: { en: 'Instagram grid', es: 'Parrilla de Instagram' }, title: { en: 'Winter Ritual set', es: 'Set Winter Ritual' }, art: { subject: 'cosmetics', variant: 1, headline: 'WINTER RITUAL', brand: 'VELUNE' }, ratio: 'square' },
  { id: 'g9', sector: { en: 'Restaurants', es: 'Restaurantes' }, kind: { en: 'Menu and brand mockup', es: 'Mockup de carta y marca' }, title: { en: 'Seasonal menu', es: 'Carta de temporada' }, art: { subject: 'restaurant', variant: 1, headline: 'AUTUMN TABLE', brand: 'MAISON ORA' }, ratio: 'portrait' },
  { id: 'g10', sector: { en: 'Luxury', es: 'Lujo' }, kind: { en: 'Fragrance campaign', es: 'Campaña de fragancia' }, title: { en: 'Midnight fragrance', es: 'Fragancia de medianoche' }, art: { subject: 'luxury', variant: 1, headline: 'NOCTURNE', brand: 'MAISON ÉLAN' }, ratio: 'square' },
];

export type Project = {
  slug: string;
  status: 'concept' | 'client';
  client: string;
  logo: string; // iniciales para el monograma (o ruta a un logo real)
  sector: L;
  title: string;
  categories: Category[];
  problem: L;
  solution: L;
  services: L[];
  images: Art[];
  /** Resultados medidos. En proyectos conceptuales no hay cifras: se indican los indicadores a medir. */
  results: { measured: false; kpis: L[] } | { measured: true; items: { value: string; label: L }[] };
  testimonial?: { quote: L; author: string; role: L };
};

export const projects: Project[] = [
  {
    slug: 'beauty-brand-transformation',
    status: 'concept',
    client: 'VELUNE (fictional brand)',
    logo: 'V',
    sector: { en: 'Cosmetics', es: 'Cosmética' },
    title: 'Beauty Brand Transformation',
    categories: ['branding', 'social', 'ai-video'],
    problem: {
      en: 'A small skincare brand with a good product but an inconsistent image: home-made logo, irregular posts and no budget for photo shoots.',
      es: 'Una pequeña marca de cosmética con buen producto pero una imagen inconsistente: logo casero, publicaciones irregulares y sin presupuesto para sesiones de fotos.',
    },
    solution: {
      en: 'A refined identity system, a 30-day content calendar and a series of AI product videos built from simple product photos.',
      es: 'Un sistema de identidad refinado, un calendario de contenido de 30 días y una serie de vídeos de producto con IA creados a partir de fotos sencillas.',
    },
    services: [
      { en: 'Branding & Identity', es: 'Branding e identidad' },
      { en: 'Social Media & Marketing', es: 'Redes sociales y marketing' },
      { en: 'AI Video Studio', es: 'AI Video Studio' },
    ],
    images: [
      { subject: 'cosmetics', variant: 0, headline: 'GLOW, DISTILLED.', brand: 'VELUNE' },
      { subject: 'cosmetics', variant: 1, headline: 'WINTER RITUAL', brand: 'VELUNE' },
      { subject: 'cosmetics', variant: 2, headline: 'LESS IS MORE', brand: 'VELUNE' },
    ],
    results: {
      measured: false,
      kpis: [
        { en: 'Profile visits and follower growth', es: 'Visitas al perfil y crecimiento de seguidores' },
        { en: 'Saves and shares per post', es: 'Guardados y compartidos por publicación' },
        { en: 'Cost per click of video ads vs. static ads', es: 'Coste por clic de anuncios en vídeo frente a estáticos' },
      ],
    },
  },
  {
    slug: 'restaurant-digital-growth',
    status: 'concept',
    client: 'MAISON ORA (fictional restaurant)',
    logo: 'O',
    sector: { en: 'Restaurants', es: 'Restaurantes' },
    title: 'Restaurant Digital Growth',
    categories: ['web', 'social', 'ai-video'],
    problem: {
      en: 'A neighbourhood restaurant that depended on walk-ins and phone bookings, with an outdated website and no presence on Instagram.',
      es: 'Un restaurante de barrio que dependía de clientes de paso y reservas por teléfono, con una web anticuada y sin presencia en Instagram.',
    },
    solution: {
      en: 'A fast website with online booking, a seasonal content plan and short AI videos of each new dish for Reels and TikTok.',
      es: 'Una web rápida con reservas online, un plan de contenido de temporada y vídeos cortos con IA de cada plato nuevo para Reels y TikTok.',
    },
    services: [
      { en: 'Web Development', es: 'Desarrollo web' },
      { en: 'Social Media & Marketing', es: 'Redes sociales y marketing' },
      { en: 'AI Video Studio', es: 'AI Video Studio' },
    ],
    images: [
      { subject: 'restaurant', variant: 0, headline: 'SEVEN COURSES.', brand: 'MAISON ORA' },
      { subject: 'restaurant', variant: 1, headline: 'AUTUMN TABLE', brand: 'MAISON ORA' },
      { subject: 'restaurant', variant: 2, headline: 'BOOK YOUR TABLE', brand: 'MAISON ORA' },
    ],
    results: {
      measured: false,
      kpis: [
        { en: 'Online bookings per week', es: 'Reservas online por semana' },
        { en: 'Reach of dish videos', es: 'Alcance de los vídeos de platos' },
        { en: 'Share of bookings outside peak hours', es: 'Porcentaje de reservas fuera de horas punta' },
      ],
    },
  },
  {
    slug: 'real-estate-automation',
    status: 'concept',
    client: 'HELVETIA HOMES (fictional agency)',
    logo: 'H',
    sector: { en: 'Real estate', es: 'Inmobiliaria' },
    title: 'Real Estate Automation',
    categories: ['automation', 'web'],
    problem: {
      en: 'A real estate agency losing enquiries: answers took up to two days, data was copied by hand and follow-ups depended on memory.',
      es: 'Una inmobiliaria que perdía consultas: las respuestas tardaban hasta dos días, los datos se copiaban a mano y el seguimiento dependía de la memoria.',
    },
    solution: {
      en: 'An automated lead system: AI classification, CRM registration, personalised replies, alerts for agents and scheduled follow-ups (see the Automation Lab).',
      es: 'Un sistema automático de captación: clasificación con IA, registro en CRM, respuestas personalizadas, avisos a comerciales y seguimientos programados (ver el Automation Lab).',
    },
    services: [
      { en: 'AI Automation', es: 'Automatización con IA' },
      { en: 'Web Development', es: 'Desarrollo web' },
    ],
    images: [
      { subject: 'realestate', variant: 0, headline: 'LIVE ABOVE THE LAKE', brand: 'HELVETIA HOMES' },
      { subject: 'realestate', variant: 1, headline: 'NEW LISTING', brand: 'HELVETIA HOMES' },
      { subject: 'tech', variant: 1, headline: 'LEAD SCORE 92', brand: 'CRM' },
    ],
    results: {
      measured: false,
      kpis: [
        { en: 'Time to first reply', es: 'Tiempo hasta la primera respuesta' },
        { en: 'Enquiries followed up vs. lost', es: 'Consultas con seguimiento frente a perdidas' },
        { en: 'Hours of manual data entry saved', es: 'Horas de introducción manual de datos ahorradas' },
      ],
    },
  },
];
