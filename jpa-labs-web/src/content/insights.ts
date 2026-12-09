import type { L } from '@/lib/i18n';

export type Insight = { slug: string; date: string; minutes: number; tag: L; title: L; excerpt: L; body: L[] };

export const insights: Insight[] = [
  {
    slug: 'ai-video-for-small-brands',
    date: '2026-12-09',
    minutes: 4,
    tag: { en: 'AI Video', es: 'Vídeo IA' },
    title: { en: 'AI video for small brands: what works and what to avoid', es: 'Vídeo con IA para pequeñas marcas: qué funciona y qué evitar' },
    excerpt: {
      en: 'Generative video can make a small brand look like a big one. But only if it is used with a clear idea and human judgement.',
      es: 'El vídeo generativo puede hacer que una pequeña marca parezca grande. Pero solo si se usa con una idea clara y criterio humano.',
    },
    body: [
      {
        en: 'Until recently, a cinematic product video meant a studio, a crew and several thousand francs. Today, AI tools can generate scenes, camera movements and voices from a few product photos. That changes what is possible for a small business.',
        es: 'Hasta hace poco, un vídeo de producto cinematográfico significaba un estudio, un equipo y varios miles de francos. Hoy, las herramientas de IA generan escenas, movimientos de cámara y voces a partir de unas pocas fotos del producto. Eso cambia lo que es posible para un pequeño negocio.',
      },
      {
        en: 'What works: short videos (10–30 seconds) with one message, a strong first second and a clear call to action. Product close-ups, atmospheres and transitions are where AI shines.',
        es: 'Lo que funciona: vídeos cortos (10-30 segundos) con un solo mensaje, un primer segundo potente y una llamada a la acción clara. Los primeros planos de producto, las atmósferas y las transiciones son donde la IA brilla.',
      },
      {
        en: 'What to avoid: fake people pretending to be real customers, invented claims, and visuals that do not match the real product. Trust takes years to build and one video to lose.',
        es: 'Lo que hay que evitar: personas falsas haciéndose pasar por clientes reales, afirmaciones inventadas y visuales que no se corresponden con el producto real. La confianza tarda años en construirse y se pierde con un solo vídeo.',
      },
      {
        en: 'Our rule: AI generates, humans decide. Every frame is reviewed before it reaches your audience.',
        es: 'Nuestra regla: la IA genera, las personas deciden. Cada fotograma se revisa antes de llegar a tu público.',
      },
    ],
  },
  {
    slug: 'five-automations-to-start-with',
    date: '2026-12-09',
    minutes: 5,
    tag: { en: 'Automation', es: 'Automatización' },
    title: { en: 'Five automations every service business should start with', es: 'Cinco automatizaciones con las que debería empezar cualquier empresa de servicios' },
    excerpt: {
      en: 'You do not need a complex system to save hours every week. Start with these five, in this order.',
      es: 'No necesitas un sistema complejo para ahorrar horas cada semana. Empieza por estas cinco, en este orden.',
    },
    body: [
      { en: '1. Instant reply to every enquiry. A fast, useful first answer is the single biggest factor in converting a lead.', es: '1. Respuesta inmediata a cada consulta. Una primera respuesta rápida y útil es el factor que más influye en convertir un contacto.' },
      { en: '2. Automatic registration in a CRM. No more copying names and phone numbers from emails into spreadsheets.', es: '2. Registro automático en un CRM. Se acabó copiar nombres y teléfonos de los correos a hojas de cálculo.' },
      { en: '3. Booking with reminders. Fewer calls, fewer no-shows.', es: '3. Reservas con recordatorios. Menos llamadas y menos ausencias.' },
      { en: '4. Follow-up sequences. Most sales are lost simply because nobody followed up.', es: '4. Secuencias de seguimiento. Muchas ventas se pierden simplemente porque nadie hizo seguimiento.' },
      { en: '5. Invoice reminders. Polite, automatic and on time.', es: '5. Recordatorios de facturas. Educados, automáticos y puntuales.' },
      { en: 'Keep a human approval step wherever money, commitments or sensitive data are involved. Automation should remove work, not control.', es: 'Mantén un paso de aprobación humana siempre que haya dinero, compromisos o datos sensibles. La automatización debe quitar trabajo, no control.' },
    ],
  },
  {
    slug: 'thirty-day-content-calendar',
    date: '2026-12-09',
    minutes: 3,
    tag: { en: 'Social Media', es: 'Redes sociales' },
    title: { en: 'Why a 30-day content calendar beats posting when inspired', es: 'Por qué un calendario de 30 días funciona mejor que publicar cuando llega la inspiración' },
    excerpt: {
      en: 'Consistency is not about posting more. It is about posting with intention.',
      es: 'La constancia no consiste en publicar más, sino en publicar con intención.',
    },
    body: [
      { en: 'Brands that grow on social media rarely improvise. They plan a month ahead, with a goal for every post: awareness, education, engagement, trust or conversion.', es: 'Las marcas que crecen en redes rara vez improvisan. Planifican con un mes de antelación y con un objetivo para cada publicación: notoriedad, educación, interacción, confianza o conversión.' },
      { en: 'A weekly rhythm (for example: Reel on Monday, carousel on Tuesday, Stories on Wednesday) makes production easier and teaches your audience when to expect you.', es: 'Un ritmo semanal (por ejemplo: Reel el lunes, carrusel el martes, Stories el miércoles) facilita la producción y enseña a tu público cuándo esperarte.' },
      { en: 'Approving the whole month in one meeting also means you spend one hour on social media decisions, not a little every day.', es: 'Aprobar el mes entero en una sola reunión también significa dedicar una hora a decidir sobre redes, no un poco cada día.' },
      { en: 'See an example in our Social Media Lab, built for a fictional skincare brand.', es: 'Puedes ver un ejemplo en nuestro Social Media Lab, creado para una marca ficticia de cosmética.' },
    ],
  },
];
