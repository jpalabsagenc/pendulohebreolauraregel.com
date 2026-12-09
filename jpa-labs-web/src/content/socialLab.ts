import type { L } from '@/lib/i18n';

/** Marca ficticia de la demostración. No es un cliente real. */
export const demoBrand = {
  handle: 'velune.skin',
  name: 'VELUNE',
  bio: {
    en: 'Clean skincare for real routines · Fictional brand created by JPA LABS for this demo',
    es: 'Cosmética limpia para rutinas reales · Marca ficticia creada por JPA LABS para esta demo',
  } as L,
};

export type ContentType = 'reel' | 'carousel' | 'stories' | 'aivideo' | 'testimonial' | 'bts' | 'inspo';

export const typeInfo: Record<ContentType, { label: L; goal: L; platform: string; color: string; tags: string[] }> = {
  reel: { label: { en: 'Brand Reel', es: 'Reel de marca' }, goal: { en: 'Awareness', es: 'Notoriedad' }, platform: 'Instagram Reels · TikTok', color: '#d4af37', tags: ['#skincare', '#glowskin', '#reels'] },
  carousel: { label: { en: 'Educational carousel', es: 'Carrusel educativo' }, goal: { en: 'Education', es: 'Educación' }, platform: 'Instagram', color: '#f1d79b', tags: ['#skincaretips', '#skineducation', '#routine'] },
  stories: { label: { en: 'Stories with poll', es: 'Stories con encuesta' }, goal: { en: 'Engagement', es: 'Interacción' }, platform: 'Instagram Stories', color: '#b8895a', tags: ['#poll', '#community'] },
  aivideo: { label: { en: 'AI advertising video', es: 'Vídeo publicitario con IA' }, goal: { en: 'Conversion', es: 'Conversión' }, platform: 'Instagram · Facebook Ads', color: '#e8c56a', tags: ['#newin', '#skincarelaunch', '#ad'] },
  testimonial: { label: { en: 'Customer story (concept)', es: 'Testimonio de cliente (concepto)' }, goal: { en: 'Trust', es: 'Confianza' }, platform: 'Instagram · Facebook', color: '#e2e8f0', tags: ['#realresults', '#skinjourney'] },
  bts: { label: { en: 'Behind the scenes', es: 'Detrás de cámaras' }, goal: { en: 'Humanise the brand', es: 'Humanizar la marca' }, platform: 'TikTok · Instagram Stories', color: '#94a3b8', tags: ['#behindthescenes', '#smallbusiness'] },
  inspo: { label: { en: 'Inspirational content', es: 'Contenido inspiracional' }, goal: { en: 'Community', es: 'Comunidad' }, platform: 'Instagram', color: '#cbd5e1', tags: ['#selfcare', '#sundayreset'] },
};

/** Orden semanal: lunes → domingo. */
export const weekPattern: ContentType[] = ['reel', 'carousel', 'stories', 'aivideo', 'testimonial', 'bts', 'inspo'];

/** Temas de cada semana del mes (5 semanas para cubrir 30 días). */
const themes: { name: L; topics: Record<ContentType, L>; copy: Record<ContentType, L> }[] = [
  {
    name: { en: 'Week 1 · Meet VELUNE', es: 'Semana 1 · Conoce VELUNE' },
    topics: {
      reel: { en: 'Who we are in 15 seconds', es: 'Quiénes somos en 15 segundos' },
      carousel: { en: '3 steps to a simple routine', es: '3 pasos para una rutina sencilla' },
      stories: { en: 'Morning or night routine?', es: '¿Rutina de mañana o de noche?' },
      aivideo: { en: 'Glow Serum launch teaser', es: 'Teaser del lanzamiento de Glow Serum' },
      testimonial: { en: 'First impressions of the serum', es: 'Primeras impresiones del sérum' },
      bts: { en: 'Packing the first orders', es: 'Preparando los primeros pedidos' },
      inspo: { en: 'Slow mornings, glowing skin', es: 'Mañanas lentas, piel luminosa' },
    },
    copy: {
      reel: { en: 'Fewer steps. Better skin. This is VELUNE ✨', es: 'Menos pasos. Mejor piel. Esto es VELUNE ✨' },
      carousel: { en: 'Cleanse, treat, protect. Save this for tomorrow morning.', es: 'Limpia, trata, protege. Guárdalo para mañana.' },
      stories: { en: 'Tell us: are you team morning or team night?', es: 'Cuéntanos: ¿eres de rutina de mañana o de noche?' },
      aivideo: { en: 'Something luminous is coming. 04.01', es: 'Algo luminoso está llegando. 04.01' },
      testimonial: { en: '“Light texture, absorbs in seconds.” (concept quote)', es: '«Textura ligera, se absorbe en segundos». (cita de ejemplo)' },
      bts: { en: 'Every box is packed by hand. Here is how.', es: 'Cada caja se prepara a mano. Así lo hacemos.' },
      inspo: { en: 'Your skin, your pace. Happy Sunday.', es: 'Tu piel, tu ritmo. Feliz domingo.' },
    },
  },
  {
    name: { en: 'Week 2 · Skin education', es: 'Semana 2 · Educación de la piel' },
    topics: {
      reel: { en: 'Hydration vs. nutrition', es: 'Hidratación vs. nutrición' },
      carousel: { en: 'How to read an ingredient list', es: 'Cómo leer una lista de ingredientes' },
      stories: { en: 'Quiz: what is your skin type?', es: 'Quiz: ¿cuál es tu tipo de piel?' },
      aivideo: { en: 'Glow Serum: the science in 20 s', es: 'Glow Serum: la ciencia en 20 s' },
      testimonial: { en: 'A two-week routine diary', es: 'Diario de rutina de dos semanas' },
      bts: { en: 'Inside our formulation tests', es: 'Dentro de nuestras pruebas de fórmula' },
      inspo: { en: 'Five minutes just for you', es: 'Cinco minutos solo para ti' },
    },
    copy: {
      reel: { en: 'Thirsty skin and hungry skin are not the same. Here is the difference.', es: 'Piel sedienta y piel hambrienta no son lo mismo. Te contamos la diferencia.' },
      carousel: { en: 'The first five ingredients tell you 80 % of the story.', es: 'Los cinco primeros ingredientes cuentan el 80 % de la historia.' },
      stories: { en: 'Answer 3 questions and discover your ideal routine.', es: 'Responde 3 preguntas y descubre tu rutina ideal.' },
      aivideo: { en: 'Niacinamide + hyaluronic acid. Explained beautifully.', es: 'Niacinamida + ácido hialurónico. Explicado con belleza.' },
      testimonial: { en: 'Day 1 to day 14, documented. (concept story)', es: 'Del día 1 al 14, documentado. (historia de ejemplo)' },
      bts: { en: 'Texture test number 37. Still perfecting.', es: 'Prueba de textura número 37. Seguimos perfeccionando.' },
      inspo: { en: 'Self-care is not a luxury. It is maintenance.', es: 'Cuidarse no es un lujo. Es mantenimiento.' },
    },
  },
  {
    name: { en: 'Week 3 · Winter Ritual campaign', es: 'Semana 3 · Campaña Winter Ritual' },
    topics: {
      reel: { en: 'Winter Ritual: campaign film', es: 'Winter Ritual: película de campaña' },
      carousel: { en: 'Protecting skin from the cold', es: 'Proteger la piel del frío' },
      stories: { en: 'Countdown + early access poll', es: 'Cuenta atrás + encuesta de acceso anticipado' },
      aivideo: { en: 'Winter Ritual set — product ad', es: 'Set Winter Ritual — anuncio de producto' },
      testimonial: { en: 'Why the set makes a good gift', es: 'Por qué el set es un buen regalo' },
      bts: { en: 'Shooting the campaign with AI', es: 'Rodando la campaña con IA' },
      inspo: { en: 'Warm rituals for cold days', es: 'Rituales cálidos para días fríos' },
    },
    copy: {
      reel: { en: 'Cold outside. Calm inside. Winter Ritual is here.', es: 'Frío fuera. Calma dentro. Llega Winter Ritual.' },
      carousel: { en: 'Wind, heating, hot showers: the 3 winter enemies of your skin.', es: 'Viento, calefacción y duchas calientes: los 3 enemigos invernales de tu piel.' },
      stories: { en: 'Want early access? Vote and we will send you the link first.', es: '¿Quieres acceso anticipado? Vota y te enviamos el enlace primero.' },
      aivideo: { en: 'Serum, cream and balm. One ritual. Limited edition.', es: 'Sérum, crema y bálsamo. Un ritual. Edición limitada.' },
      testimonial: { en: '“The gift I would buy for myself.” (concept quote)', es: '«El regalo que me compraría a mí misma». (cita de ejemplo)' },
      bts: { en: 'No studio, no flights: how we created this campaign.', es: 'Sin estudio ni vuelos: así creamos esta campaña.' },
      inspo: { en: 'Light a candle. Take your time.', es: 'Enciende una vela. Tómate tu tiempo.' },
    },
  },
  {
    name: { en: 'Week 4 · Community', es: 'Semana 4 · Comunidad' },
    topics: {
      reel: { en: 'Your routines, our favourites', es: 'Vuestras rutinas, nuestras favoritas' },
      carousel: { en: 'Myths about sensitive skin', es: 'Mitos sobre la piel sensible' },
      stories: { en: 'Ask us anything (Q&A)', es: 'Pregúntanos lo que quieras (Q&A)' },
      aivideo: { en: 'Retargeting ad: “Still thinking?”', es: 'Anuncio de retargeting: «¿Aún lo piensas?»' },
      testimonial: { en: 'Community routine of the week', es: 'Rutina de la comunidad de la semana' },
      bts: { en: 'A day in the VELUNE studio', es: 'Un día en el estudio VELUNE' },
      inspo: { en: 'Monthly reflection', es: 'Reflexión del mes' },
    },
    copy: {
      reel: { en: 'You shared, we watched. These are our favourite routines.', es: 'Compartisteis y miramos. Estas son nuestras rutinas favoritas.' },
      carousel: { en: 'Myth 1: sensitive skin cannot use actives. Swipe →', es: 'Mito 1: la piel sensible no puede usar activos. Desliza →' },
      stories: { en: 'Drop your skincare questions. We answer them all on Friday.', es: 'Déjanos tus dudas de skincare. Las respondemos todas el viernes.' },
      aivideo: { en: 'Your skin is still waiting. Free shipping this week.', es: 'Tu piel sigue esperando. Envío gratis esta semana.' },
      testimonial: { en: 'Featuring a community routine (shared with permission).', es: 'Rutina de la comunidad (compartida con permiso).' },
      bts: { en: 'Coffee, samples and a lot of labels.', es: 'Café, muestras y muchas etiquetas.' },
      inspo: { en: 'Thirty days, one habit. Proud of you.', es: 'Treinta días, un hábito. Orgullosas de ti.' },
    },
  },
  {
    name: { en: 'Week 5 · Next month preview', es: 'Semana 5 · Avance del próximo mes' },
    topics: {
      reel: { en: 'Best moments of the month', es: 'Mejores momentos del mes' },
      carousel: { en: 'Your February routine plan', es: 'Tu plan de rutina para febrero' },
      stories: { en: 'Vote for the next product', es: 'Vota el próximo producto' },
      aivideo: { en: 'Teaser: new SPF coming soon', es: 'Teaser: nuevo SPF muy pronto' },
      testimonial: { en: 'Thank-you message', es: 'Mensaje de agradecimiento' },
      bts: { en: 'Planning next month', es: 'Planificando el próximo mes' },
      inspo: { en: 'New month, fresh start', es: 'Nuevo mes, nuevo comienzo' },
    },
    copy: {
      reel: { en: 'January, in 20 seconds. Thank you for being here.', es: 'Enero en 20 segundos. Gracias por estar aquí.' },
      carousel: { en: 'Save this plan: four weeks, four small upgrades.', es: 'Guarda este plan: cuatro semanas, cuatro pequeñas mejoras.' },
      stories: { en: 'Mask or SPF? You decide what we launch next.', es: '¿Mascarilla o SPF? Tú decides lo próximo que lanzamos.' },
      aivideo: { en: 'Daily protection, invisible finish. Soon.', es: 'Protección diaria, acabado invisible. Muy pronto.' },
      testimonial: { en: 'Every message you send us makes this possible.', es: 'Cada mensaje que nos enviáis hace esto posible.' },
      bts: { en: 'The calendar wall is ready for next month.', es: 'El muro del calendario ya está listo para el mes que viene.' },
      inspo: { en: 'Begin again, gently.', es: 'Empieza de nuevo, con calma.' },
    },
  },
];

export type CalendarDay = {
  day: number;
  date: string; // AAAA-MM-DD (fecha fija de la campaña de ejemplo)
  type: ContentType;
  week: L;
  topic: L;
  copy: L;
  description: L;
};

const describe: Record<ContentType, L> = {
  reel: { en: 'Vertical 15–20 s video with a strong hook in the first second, trending audio and subtitles.', es: 'Vídeo vertical de 15-20 s con gancho en el primer segundo, audio en tendencia y subtítulos.' },
  carousel: { en: '6–8 slides with one idea per slide and a clear call to save the post.', es: 'De 6 a 8 diapositivas, una idea por diapositiva y una llamada clara a guardar la publicación.' },
  stories: { en: 'Sequence of 4–5 Stories with a poll or quiz sticker to collect opinions.', es: 'Secuencia de 4-5 Stories con sticker de encuesta o quiz para recoger opiniones.' },
  aivideo: { en: 'Advertising video generated with AI from product photos, with voice-over and CTA.', es: 'Vídeo publicitario generado con IA a partir de fotos del producto, con locución y llamada a la acción.' },
  testimonial: { en: 'Customer-story format. In a real account it is only published with real, authorised content.', es: 'Formato de testimonio. En una cuenta real solo se publica con contenido real y autorizado.' },
  bts: { en: 'Spontaneous footage of the team and the process to build closeness.', es: 'Grabación espontánea del equipo y del proceso para generar cercanía.' },
  inspo: { en: 'Calm visual with a short message, designed to be shared.', es: 'Imagen serena con un mensaje breve, pensada para compartirse.' },
};

/** Campaña de ejemplo: 30 días a partir del lunes 4 de enero de 2027. */
export const CAMPAIGN_START = '2027-01-04';

export const calendar: CalendarDay[] = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(Date.UTC(2027, 0, 4 + i));
  const type = weekPattern[i % 7];
  const theme = themes[Math.floor(i / 7)];
  return {
    day: i + 1,
    date: d.toISOString().slice(0, 10),
    type,
    week: theme.name,
    topic: theme.topics[type],
    copy: theme.copy[type],
    description: describe[type],
  };
});

export const campaigns: { name: string; period: L; goal: L; channels: string; offer: L; pieces: L[] }[] = [
  {
    name: 'Glow Serum Launch',
    period: { en: '4–10 January', es: '4-10 de enero' },
    goal: { en: 'Introduce the hero product and build a waiting list.', es: 'Presentar el producto estrella y crear lista de espera.' },
    channels: 'Instagram · TikTok · Meta Ads',
    offer: { en: 'Early access for subscribers', es: 'Acceso anticipado para suscriptoras' },
    pieces: [
      { en: 'Teaser AI video (15 s)', es: 'Vídeo teaser con IA (15 s)' },
      { en: 'Launch carousel', es: 'Carrusel de lanzamiento' },
      { en: 'Countdown Stories', es: 'Stories con cuenta atrás' },
    ],
  },
  {
    name: 'Winter Ritual',
    period: { en: '18–24 January', es: '18-24 de enero' },
    goal: { en: 'Sell the limited-edition set as a gift.', es: 'Vender el set de edición limitada como regalo.' },
    channels: 'Instagram · Facebook · Meta Ads',
    offer: { en: '-15 % on the set for 7 days', es: '-15 % en el set durante 7 días' },
    pieces: [
      { en: 'Campaign film (30 s)', es: 'Película de campaña (30 s)' },
      { en: 'Product ad in 3 formats', es: 'Anuncio de producto en 3 formatos' },
      { en: 'Retargeting sequence', es: 'Secuencia de retargeting' },
    ],
  },
];

/** Guiones de Reels (storyboards, no vídeos). */
export const reels: { title: L; hook: L; scenes: L[] }[] = [
  {
    title: { en: 'Who we are in 15 s', es: 'Quiénes somos en 15 s' },
    hook: { en: '“Your routine has too many steps.”', es: '«Tu rutina tiene demasiados pasos».' },
    scenes: [
      { en: 'Bathroom shelf full of products', es: 'Estantería llena de productos' },
      { en: 'Swipe: only 3 VELUNE bottles remain', es: 'Transición: solo quedan 3 frascos VELUNE' },
      { en: 'Close-up of serum texture', es: 'Primer plano de la textura del sérum' },
      { en: 'Logo + “Fewer steps. Better skin.”', es: 'Logo + «Menos pasos. Mejor piel».' },
    ],
  },
  {
    title: { en: 'Winter Ritual film', es: 'Película Winter Ritual' },
    hook: { en: 'Frost forming on a window', es: 'Escarcha formándose en una ventana' },
    scenes: [
      { en: 'Hands warming around a cup', es: 'Manos calentándose con una taza' },
      { en: 'The three products appear in soft light', es: 'Los tres productos aparecen con luz suave' },
      { en: 'Application ritual, slow motion', es: 'Ritual de aplicación a cámara lenta' },
      { en: 'Gift box closes · “Limited edition”', es: 'Se cierra la caja regalo · «Edición limitada»' },
    ],
  },
  {
    title: { en: 'Myth vs. fact', es: 'Mito vs. realidad' },
    hook: { en: '“Sensitive skin can’t use actives.” ✕', es: '«La piel sensible no puede usar activos». ✕' },
    scenes: [
      { en: 'Text on screen: MYTH', es: 'Texto en pantalla: MITO' },
      { en: 'Explanation in 2 lines', es: 'Explicación en 2 líneas' },
      { en: 'Gentle product demo', es: 'Demostración suave del producto' },
      { en: 'CTA: “Save it for later”', es: 'CTA: «Guárdalo para después»' },
    ],
  },
];
