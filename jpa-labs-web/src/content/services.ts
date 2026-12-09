import type { L } from '@/lib/i18n';

export type ServiceSlug = 'ai-video-studio' | 'branding-identity' | 'social-media-marketing' | 'web-development' | 'ai-automation' | 'digital-consulting';

export type PriceLine = { label: L; price: number; from?: boolean; per?: L };
export type Package = { name: string; price: number; per?: L; highlight?: boolean; items: L[] };

export type Service = {
  slug: ServiceSlug;
  code: string;
  title: string;
  short: L;
  intro: L;
  items: L[];
  prices: PriceLine[];
  packages?: Package[];
  /** Precio mínimo para la tarjeta: «desde CHF …». */
  from: number;
  fromPer?: L;
  timing: L;
  ideal: L;
};

const month: L = { en: '/month', es: '/mes' };

export const services: Service[] = [
  {
    slug: 'ai-video-studio',
    code: '01',
    title: 'AI Video Studio',
    short: { en: 'Advertising videos produced with artificial intelligence: fast, cinematic and made for social media.', es: 'Vídeos publicitarios producidos con inteligencia artificial: rápidos, cinematográficos y pensados para redes.' },
    intro: {
      en: 'We combine scriptwriting, art direction and generative AI to produce advertising videos that look like big-budget productions, at a fraction of the time and cost. Every video is reviewed frame by frame by a human team before delivery.',
      es: 'Combinamos guion, dirección de arte e IA generativa para producir vídeos publicitarios con aspecto de gran producción, en mucho menos tiempo y con menos coste. Cada vídeo lo revisa fotograma a fotograma un equipo humano antes de entregarlo.',
    },
    items: [
      { en: 'Advertising videos for small brands', es: 'Vídeos publicitarios para pequeñas marcas' },
      { en: 'Ads for Instagram, TikTok and Facebook', es: 'Anuncios para Instagram, TikTok y Facebook' },
      { en: 'Product videos', es: 'Vídeos de productos' },
      { en: 'Cinematic videos', es: 'Vídeos cinematográficos' },
      { en: 'Commercial spots', es: 'Spots comerciales' },
      { en: 'Videos with AI avatars and voices', es: 'Vídeos con avatares y voces generadas por IA' },
      { en: 'Advertising Reels', es: 'Reels publicitarios' },
      { en: 'Corporate promotional videos', es: 'Vídeos promocionales corporativos' },
    ],
    prices: [
      { label: { en: '10–15 second video', es: 'Vídeo de 10-15 segundos' }, price: 190 },
      { label: { en: '30 second video', es: 'Vídeo de 30 segundos' }, price: 290 },
      { label: { en: '45–60 second video', es: 'Vídeo de 45-60 segundos' }, price: 450 },
      { label: { en: 'AI avatar video', es: 'Vídeo con avatar IA' }, price: 350 },
      { label: { en: 'Corporate video', es: 'Vídeo corporativo' }, price: 590, from: true },
    ],
    packages: [
      {
        name: 'AI Video Starter',
        price: 290,
        items: [
          { en: '1 video up to 30 s', es: '1 vídeo de hasta 30 s' },
          { en: 'Script and storyboard', es: 'Guion y storyboard' },
          { en: 'Vertical format (Reels / TikTok)', es: 'Formato vertical (Reels / TikTok)' },
          { en: '1 round of revisions', es: '1 ronda de cambios' },
        ],
      },
      {
        name: 'AI Video Business',
        price: 690,
        highlight: true,
        items: [
          { en: '3 videos up to 30 s', es: '3 vídeos de hasta 30 s' },
          { en: 'Script, storyboard and AI voice-over', es: 'Guion, storyboard y locución con IA' },
          { en: 'Vertical and square formats', es: 'Formatos vertical y cuadrado' },
          { en: '2 rounds of revisions', es: '2 rondas de cambios' },
        ],
      },
      {
        name: 'AI Video Premium',
        price: 1290,
        items: [
          { en: '5 videos, including one of 45–60 s', es: '5 vídeos, uno de ellos de 45-60 s' },
          { en: 'Creative concept and campaign direction', es: 'Concepto creativo y dirección de campaña' },
          { en: 'AI avatar or voice in your language', es: 'Avatar o voz IA en tu idioma' },
          { en: 'All formats + 3 rounds of revisions', es: 'Todos los formatos + 3 rondas de cambios' },
        ],
      },
    ],
    from: 190,
    timing: { en: 'Typical delivery: 3–7 working days per video.', es: 'Entrega habitual: 3-7 días laborables por vídeo.' },
    ideal: { en: 'Brands that need fresh ads every month without hiring a film crew.', es: 'Marcas que necesitan anuncios nuevos cada mes sin contratar un equipo de rodaje.' },
  },
  {
    slug: 'branding-identity',
    code: '02',
    title: 'Branding & Identity',
    short: { en: 'Logos, visual identities and brand systems that make small businesses look international.', es: 'Logotipos, identidades visuales y sistemas de marca que hacen que un pequeño negocio parezca internacional.' },
    intro: {
      en: 'A strong brand is the shortcut to trust. We design identities with a clear strategy behind them: who you are, who you speak to and how you should look everywhere, from your profile picture to your shop window.',
      es: 'Una marca sólida es el atajo hacia la confianza. Diseñamos identidades con una estrategia clara detrás: quién eres, a quién hablas y cómo debes verte en todas partes, desde la foto de perfil hasta el escaparate.',
    },
    items: [
      { en: 'Logo design', es: 'Diseño de logotipos' },
      { en: 'Corporate identity', es: 'Identidad corporativa' },
      { en: 'Brand manual', es: 'Manual de marca' },
      { en: 'Rebranding', es: 'Rebranding' },
      { en: 'Graphic design', es: 'Diseños gráficos' },
      { en: 'Visual kits for social media', es: 'Kits visuales para redes sociales' },
    ],
    prices: [
      { label: { en: 'Social media visual kit', es: 'Kit visual para redes sociales' }, price: 120, from: true },
      { label: { en: 'Graphic design pieces', es: 'Piezas de diseño gráfico' }, price: 190, from: true },
      { label: { en: 'Logo design', es: 'Diseño de logotipo' }, price: 390, from: true },
      { label: { en: 'Corporate identity', es: 'Identidad corporativa' }, price: 590, from: true },
      { label: { en: 'Rebranding', es: 'Rebranding' }, price: 790, from: true },
      { label: { en: 'Complete identity + brand manual', es: 'Identidad completa + manual de marca' }, price: 950 },
    ],
    from: 120,
    timing: { en: 'Typical delivery: 1–3 weeks depending on scope.', es: 'Entrega habitual: 1-3 semanas según el alcance.' },
    ideal: { en: 'New businesses and brands that have outgrown their first logo.', es: 'Negocios que empiezan y marcas que se han quedado pequeñas con su primer logo.' },
  },
  {
    slug: 'social-media-marketing',
    code: '03',
    title: 'Social Media & Marketing',
    short: { en: 'Strategy, content and management for Instagram, TikTok and Facebook, with a plan for every day of the month.', es: 'Estrategia, contenido y gestión de Instagram, TikTok y Facebook, con un plan para cada día del mes.' },
    intro: {
      en: 'We plan, design, write and publish your content with a monthly calendar you approve in advance. Every post has a goal: attract, educate, build trust or sell.',
      es: 'Planificamos, diseñamos, redactamos y publicamos tu contenido con un calendario mensual que apruebas antes. Cada publicación tiene un objetivo: atraer, educar, generar confianza o vender.',
    },
    items: [
      { en: 'Social media management', es: 'Gestión de redes sociales' },
      { en: 'Post design', es: 'Diseño de publicaciones' },
      { en: 'Content calendars', es: 'Calendarios de contenido' },
      { en: 'Reels creation', es: 'Creación de Reels' },
      { en: 'Digital strategy', es: 'Estrategias digitales' },
      { en: 'Advertising campaigns', es: 'Campañas publicitarias' },
      { en: 'Copywriting', es: 'Copywriting' },
      { en: 'Instagram, TikTok and Facebook management', es: 'Gestión de Instagram, TikTok y Facebook' },
    ],
    prices: [],
    packages: [
      {
        name: 'Starter',
        price: 490,
        per: month,
        items: [
          { en: '1 network', es: '1 red social' },
          { en: '8 posts per month', es: '8 publicaciones al mes' },
          { en: 'Monthly content calendar', es: 'Calendario mensual de contenido' },
          { en: 'Copywriting and hashtags', es: 'Copys y hashtags' },
        ],
      },
      {
        name: 'Business',
        price: 890,
        per: month,
        highlight: true,
        items: [
          { en: '2 networks', es: '2 redes sociales' },
          { en: '12 posts + 4 Reels per month', es: '12 publicaciones + 4 Reels al mes' },
          { en: 'Weekly Stories', es: 'Stories semanales' },
          { en: 'Monthly report', es: 'Informe mensual' },
        ],
      },
      {
        name: 'Premium',
        price: 1490,
        per: month,
        items: [
          { en: 'Up to 3 networks', es: 'Hasta 3 redes sociales' },
          { en: '16 posts + 8 Reels per month', es: '16 publicaciones + 8 Reels al mes' },
          { en: 'Ad campaign management', es: 'Gestión de campañas de anuncios' },
          { en: 'Strategy meeting every month', es: 'Reunión de estrategia cada mes' },
        ],
      },
    ],
    from: 490,
    fromPer: month,
    timing: { en: 'Start within 1–2 weeks, after the strategy session.', es: 'Inicio en 1-2 semanas, tras la sesión de estrategia.' },
    ideal: { en: 'Businesses that know they should post but never find the time.', es: 'Negocios que saben que deberían publicar pero nunca encuentran el tiempo.' },
  },
  {
    slug: 'web-development',
    code: '04',
    title: 'Web Development',
    short: { en: 'Fast, beautiful websites and online shops designed to turn visitors into customers.', es: 'Webs y tiendas online rápidas y bonitas, diseñadas para convertir visitas en clientes.' },
    intro: {
      en: 'We design and build websites that load fast, look premium on every screen and are built to rank and convert. You get a site you can grow with, not a template you will want to replace next year.',
      es: 'Diseñamos y desarrollamos webs que cargan rápido, se ven premium en cualquier pantalla y están hechas para posicionar y convertir. Tendrás una web con la que crecer, no una plantilla que querrás cambiar el año que viene.',
    },
    items: [
      { en: 'Landing pages', es: 'Landing pages' },
      { en: 'Corporate websites', es: 'Páginas corporativas' },
      { en: 'Online shops', es: 'Tiendas online' },
      { en: 'Responsive design', es: 'Diseño responsive' },
      { en: 'Web development', es: 'Desarrollo web' },
      { en: 'SEO optimisation', es: 'Optimización SEO' },
      { en: 'Website maintenance', es: 'Mantenimiento web' },
    ],
    prices: [
      { label: { en: 'Landing page', es: 'Landing page' }, price: 690 },
      { label: { en: 'Web Starter', es: 'Web Starter' }, price: 1490 },
      { label: { en: 'Web Business', es: 'Web Business' }, price: 2490 },
      { label: { en: 'E-commerce', es: 'E-commerce' }, price: 3490, from: true },
    ],
    from: 690,
    timing: { en: 'Typical delivery: 1 week (landing) to 6 weeks (e-commerce).', es: 'Entrega habitual: de 1 semana (landing) a 6 semanas (e-commerce).' },
    ideal: { en: 'Businesses without a website, or with one that no longer represents them.', es: 'Negocios sin web o con una web que ya no los representa.' },
  },
  {
    slug: 'ai-automation',
    code: '05',
    title: 'AI Automation',
    short: { en: 'Chatbots, assistants and automated workflows that save hours every week.', es: 'Chatbots, asistentes y flujos automáticos que ahorran horas cada semana.' },
    intro: {
      en: 'We map the repetitive tasks in your business and automate them: answering enquiries, registering clients, booking appointments, sending quotes and following up. You stay in control: sensitive steps always wait for a human approval.',
      es: 'Analizamos las tareas repetitivas de tu negocio y las automatizamos: responder consultas, registrar clientes, reservar citas, enviar presupuestos y hacer seguimiento. Tú mantienes el control: los pasos delicados siempre esperan a una aprobación humana.',
    },
    items: [
      { en: 'Process automation', es: 'Automatización de procesos' },
      { en: 'Chatbots', es: 'Chatbots' },
      { en: 'Virtual assistants', es: 'Asistentes virtuales' },
      { en: 'Email automation', es: 'Automatización de correos' },
      { en: 'Automatic client management', es: 'Gestión automática de clientes' },
      { en: 'CRM integrations', es: 'Integraciones CRM' },
      { en: 'Booking automation', es: 'Automatización de reservas' },
      { en: 'Business task automation', es: 'Automatización de tareas empresariales' },
    ],
    prices: [
      { label: { en: 'Single automation (one workflow)', es: 'Automatización sencilla (un flujo)' }, price: 290, from: true },
      { label: { en: 'Chatbot or virtual assistant', es: 'Chatbot o asistente virtual' }, price: 590, from: true },
      { label: { en: 'Complete automated system', es: 'Sistema automatizado completo' }, price: 1290, from: true },
    ],
    from: 290,
    timing: { en: 'Typical delivery: 1–4 weeks. External software licences are billed separately.', es: 'Entrega habitual: 1-4 semanas. Las licencias de software externo se facturan aparte.' },
    ideal: { en: 'Teams that answer the same questions and copy the same data every day.', es: 'Equipos que responden las mismas preguntas y copian los mismos datos cada día.' },
  },
  {
    slug: 'digital-consulting',
    code: '06',
    title: 'Digital Consulting',
    short: { en: 'Clear, practical advice to decide what to digitalise first and how to do it well.', es: 'Asesoramiento claro y práctico para decidir qué digitalizar primero y cómo hacerlo bien.' },
    intro: {
      en: 'One hour with us is enough to leave with a clear plan. We review your current situation, detect quick wins and prioritise what will have the biggest impact on your business.',
      es: 'Una hora con nosotros basta para salir con un plan claro. Revisamos tu situación actual, detectamos mejoras rápidas y priorizamos lo que más impacto tendrá en tu negocio.',
    },
    items: [
      { en: 'Technology consulting', es: 'Consultoría tecnológica' },
      { en: 'Digital strategy', es: 'Estrategia digital' },
      { en: 'Digital transformation', es: 'Transformación digital' },
      { en: 'Marketing consulting', es: 'Consultoría de marketing' },
      { en: 'Digital audits', es: 'Auditorías digitales' },
      { en: 'Business optimisation', es: 'Optimización de negocios' },
    ],
    prices: [{ label: { en: 'Consulting session (60 minutes)', es: 'Sesión de consultoría (60 minutos)' }, price: 120 }],
    from: 120,
    fromPer: { en: '/60 min', es: '/60 min' },
    timing: { en: 'Online sessions, usually available within the week.', es: 'Sesiones online, normalmente disponibles en la misma semana.' },
    ideal: { en: 'Owners who want a second opinion before investing.', es: 'Propietarios que quieren una segunda opinión antes de invertir.' },
  },
];

export const serviceBySlug = Object.fromEntries(services.map((s) => [s.slug, s])) as Record<ServiceSlug, Service>;

/** Proceso común a todos los servicios (página de detalle). */
export const process: { title: L; text: L }[] = [
  { title: { en: 'Discover', es: 'Descubrir' }, text: { en: 'A short call to understand your business, goals and budget.', es: 'Una llamada breve para entender tu negocio, objetivos y presupuesto.' } },
  { title: { en: 'Design', es: 'Diseñar' }, text: { en: 'A written proposal with scope, timing and a closed price in CHF.', es: 'Una propuesta por escrito con alcance, plazos y precio cerrado en CHF.' } },
  { title: { en: 'Create', es: 'Crear' }, text: { en: 'We produce, you review. Nothing is published without your approval.', es: 'Nosotros producimos, tú revisas. Nada se publica sin tu aprobación.' } },
  { title: { en: 'Elevate', es: 'Elevar' }, text: { en: 'We measure, learn and improve the next round.', es: 'Medimos, aprendemos y mejoramos la siguiente ronda.' } },
];
