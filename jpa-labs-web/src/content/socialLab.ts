import type { L } from '@/lib/i18n';

/**
 * Cliente ficticio de la demostración: una pizzería y bar de vinos inventada.
 * No es un cliente real de JPA LABS. Las fotos son imágenes de stock (Unsplash)
 * usadas solo como ejemplo visual.
 */
export const demoBrand = {
  handle: 'forno.oro',
  name: 'FORNO ORO',
  category: { en: 'Pizzeria · Wine bar', es: 'Pizzería · Bar de vinos' } as L,
  bio: {
    en: 'Wood-fired pizza, 48-hour dough & natural wines 🍕🍷\nFictional brand created by JPA LABS for this demo',
    es: 'Pizza al horno de leña, masa de 48 h y vinos naturales 🍕🍷\nMarca ficticia creada por JPA LABS para esta demo',
  } as L,
  avatar: '/social/pizza-margherita.webp',
  highlights: [
    { label: { en: 'Menu', es: 'Carta' }, image: '/social/pizza-top.webp' },
    { label: { en: 'Wines', es: 'Vinos' }, image: '/social/wine-toast.webp' },
    { label: { en: 'Kitchen', es: 'Cocina' }, image: '/social/chef-plating.webp' },
    { label: { en: 'Book', es: 'Reservas' }, image: '/social/dining-room.webp' },
    { label: { en: 'Desserts', es: 'Postres' }, image: '/social/cake.webp' },
  ] as { label: L; image: string }[],
};

export type ContentType = 'reel' | 'photo' | 'carousel' | 'stories' | 'promo' | 'ambience' | 'bts';
export type Format = 'reel' | 'photo' | 'carousel' | 'stories';

export const formatLabel: Record<Format, L> = {
  reel: { en: 'Reel', es: 'Reel' },
  photo: { en: 'Photo', es: 'Foto' },
  carousel: { en: 'Carousel', es: 'Carrusel' },
  stories: { en: 'Stories', es: 'Stories' },
};

export const typeInfo: Record<
  ContentType,
  { label: L; format: Format; time: string; goal: L; kpi: L; platform: string; color: string; tags: string[] }
> = {
  reel: {
    label: { en: 'Signature dish Reel', es: 'Reel del plato estrella' },
    format: 'reel',
    time: '19:00',
    goal: { en: 'Reach', es: 'Alcance' },
    kpi: { en: 'Views and shares', es: 'Reproducciones y compartidos' },
    platform: 'Instagram Reels · TikTok',
    color: '#d5b584',
    tags: ['#pizzanapoletana', '#woodfired', '#foodreels'],
  },
  photo: {
    label: { en: 'Dish photo', es: 'Foto de plato' },
    format: 'photo',
    time: '12:00',
    goal: { en: 'Appetite → lunch bookings', es: 'Antojo → reservas de mediodía' },
    kpi: { en: 'Saves and profile visits', es: 'Guardados y visitas al perfil' },
    platform: 'Instagram',
    color: '#f0dbb7',
    tags: ['#pizzalover', '#foodphotography', '#lunch'],
  },
  carousel: {
    label: { en: 'Menu & pairing carousel', es: 'Carrusel de carta y maridaje' },
    format: 'carousel',
    time: '18:30',
    goal: { en: 'Education', es: 'Educación' },
    kpi: { en: 'Saves', es: 'Guardados' },
    platform: 'Instagram',
    color: '#b8895a',
    tags: ['#winepairing', '#italianfood', '#menu'],
  },
  stories: {
    label: { en: 'Stories with poll', es: 'Stories con encuesta' },
    format: 'stories',
    time: '13:00 · 20:00',
    goal: { en: 'Engagement', es: 'Interacción' },
    kpi: { en: 'Poll replies and DMs', es: 'Respuestas y mensajes' },
    platform: 'Instagram Stories',
    color: '#e3c99c',
    tags: ['#poll'],
  },
  promo: {
    label: { en: 'Weekend ad Reel', es: 'Reel anuncio de fin de semana' },
    format: 'reel',
    time: '17:00',
    goal: { en: 'Bookings', es: 'Reservas' },
    kpi: { en: 'Clicks on “Book”', es: 'Clics en «Reservar»' },
    platform: 'Instagram · Meta Ads',
    color: '#c9a874',
    tags: ['#weekendplans', '#dinnerout', '#bookatable'],
  },
  ambience: {
    label: { en: 'Atmosphere photo', es: 'Foto de ambiente' },
    format: 'photo',
    time: '11:00',
    goal: { en: 'Trust', es: 'Confianza' },
    kpi: { en: 'Comments and tags', es: 'Comentarios y etiquetas' },
    platform: 'Instagram · Facebook',
    color: '#8f8c86',
    tags: ['#restaurantvibes', '#saturdaynight'],
  },
  bts: {
    label: { en: 'Behind the scenes', es: 'Detrás de cámaras' },
    format: 'stories',
    time: '10:30',
    goal: { en: 'Humanise the brand', es: 'Humanizar la marca' },
    kpi: { en: 'Replies and story completion', es: 'Respuestas y retención' },
    platform: 'Instagram Stories · TikTok',
    color: '#5f5c57',
    tags: ['#behindthescenes', '#chefslife'],
  },
};

/** Semana tipo: lunes → domingo. */
export const weekPattern: ContentType[] = ['reel', 'photo', 'carousel', 'stories', 'promo', 'ambience', 'bts'];

type Week = { name: L; topics: Record<ContentType, L>; copy: Record<ContentType, L>; images: Record<ContentType, string> };

/** Temas de cada semana del mes (5 semanas para cubrir 30 días). */
const themes: Week[] = [
  {
    name: { en: 'Week 1 · Meet FORNO ORO', es: 'Semana 1 · Conoce FORNO ORO' },
    topics: {
      reel: { en: 'The Margherita, from dough to table', es: 'La Margherita, de la masa a la mesa' },
      photo: { en: 'Pasta of the day: penne all’arrabbiata', es: 'Pasta del día: penne all’arrabbiata' },
      carousel: { en: 'Our menu in 6 slides', es: 'Nuestra carta en 6 diapositivas' },
      stories: { en: 'Margherita or Diavola?', es: '¿Margherita o Diavola?' },
      promo: { en: 'Friday night: book your table', es: 'Viernes noche: reserva tu mesa' },
      ambience: { en: 'Saturday lunch, full house', es: 'Sábado a mediodía, sala llena' },
      bts: { en: '7:00 — lighting the oven', es: '7:00 — encendemos el horno' },
    },
    copy: {
      reel: { en: '90 seconds at 450 °C. That’s all it takes 🔥', es: '90 segundos a 450 °C. No hace falta más 🔥' },
      photo: { en: 'Spicy, simple, perfect. Today at lunch only.', es: 'Picante, sencilla, perfecta. Solo hoy a mediodía.' },
      carousel: { en: 'Swipe → and save it for your next visit.', es: 'Desliza → y guárdalo para tu próxima visita.' },
      stories: { en: 'Tell us your team. We read every reply.', es: 'Dinos de qué equipo eres. Leemos todas las respuestas.' },
      promo: { en: 'Tables go fast on Fridays. Book in 30 seconds.', es: 'Los viernes las mesas vuelan. Reserva en 30 segundos.' },
      ambience: { en: 'This is what Saturdays sound like.', es: 'Así suenan los sábados.' },
      bts: { en: 'Before the first pizza, there’s fire.', es: 'Antes de la primera pizza, hay fuego.' },
    },
    images: {
      reel: '/social/pizza-margherita.webp',
      photo: '/social/penne.webp',
      carousel: '/social/pizza-top.webp',
      stories: '/social/pizza-board.webp',
      promo: '/social/diners.webp',
      ambience: '/social/dining-room.webp',
      bts: '/social/kitchen.webp',
    },
  },
  {
    name: { en: 'Week 2 · The 48-hour dough', es: 'Semana 2 · La masa de 48 horas' },
    topics: {
      reel: { en: 'Why our dough rests 48 hours', es: 'Por qué nuestra masa reposa 48 horas' },
      photo: { en: 'Rustic pizza with fresh tomatoes', es: 'Pizza rústica con tomate fresco' },
      carousel: { en: '4 signs of a real Neapolitan pizza', es: '4 señales de una pizza napolitana de verdad' },
      stories: { en: 'Quiz: how long does our dough rest?', es: 'Quiz: ¿cuánto reposa nuestra masa?' },
      promo: { en: 'Pizza + wine for two', es: 'Pizza + vino para dos' },
      ambience: { en: 'Our dining room, at golden hour', es: 'Nuestra sala, a la hora dorada' },
      bts: { en: 'The chef plating the special', es: 'El chef emplatando la sugerencia' },
    },
    copy: {
      reel: { en: 'Time is our secret ingredient. Here’s the proof.', es: 'El tiempo es nuestro ingrediente secreto. Aquí la prueba.' },
      photo: { en: 'Tomatoes, basil, fire. Nothing else needed.', es: 'Tomate, albahaca y fuego. No hace falta nada más.' },
      carousel: { en: 'Leopard spots on the crust? Slide 2 explains.', es: '¿Manchas de leopardo en el borde? La diapositiva 2 lo explica.' },
      stories: { en: '12, 24 or 48 hours? Answer and find out.', es: '¿12, 24 o 48 horas? Responde y descúbrelo.' },
      promo: { en: 'Two pizzas, one bottle, zero excuses.', es: 'Dos pizzas, una botella, cero excusas.' },
      ambience: { en: 'Light, wood and a table waiting for you.', es: 'Luz, madera y una mesa esperándote.' },
      bts: { en: 'Steady hands, 12 minutes to service.', es: 'Pulso firme, 12 minutos para el servicio.' },
    },
    images: {
      reel: '/social/pizza-rustic.webp',
      photo: '/social/pizza-board.webp',
      carousel: '/social/grill.webp',
      stories: '/social/pizza-top.webp',
      promo: '/social/wine-toast.webp',
      ambience: '/social/hall.webp',
      bts: '/social/chef-plating.webp',
    },
  },
  {
    name: { en: 'Week 3 · Wine Nights campaign', es: 'Semana 3 · Campaña Noches de Vino' },
    topics: {
      reel: { en: 'Wine Nights: campaign film', es: 'Noches de Vino: película de campaña' },
      photo: { en: 'Seafood linguine in the pan', es: 'Linguine de marisco en la sartén' },
      carousel: { en: 'Which wine with which pizza?', es: '¿Qué vino con cada pizza?' },
      stories: { en: 'Countdown + early booking poll', es: 'Cuenta atrás + encuesta de reserva anticipada' },
      promo: { en: 'Wine Nights ad · 3 formats', es: 'Anuncio Noches de Vino · 3 formatos' },
      ambience: { en: 'The bar, Thursday night', es: 'La barra, jueves por la noche' },
      bts: { en: 'Tasting the new wines with the team', es: 'Catando los vinos nuevos con el equipo' },
    },
    copy: {
      reel: { en: 'Every Thursday in January. Four wines, one table.', es: 'Todos los jueves de enero. Cuatro vinos, una mesa.' },
      photo: { en: 'From the sea, straight to the pan.', es: 'Del mar, directo a la sartén.' },
      carousel: { en: 'Margherita → light red. Save this chart.', es: 'Margherita → tinto ligero. Guarda esta tabla.' },
      stories: { en: 'Want a seat? Vote and we’ll DM you the link first.', es: '¿Quieres sitio? Vota y te mandamos el enlace primero.' },
      promo: { en: 'Limited seats. Book your Wine Night.', es: 'Plazas limitadas. Reserva tu Noche de Vino.' },
      ambience: { en: 'Where the evening starts.', es: 'Donde empieza la noche.' },
      bts: { en: 'Four bottles in, two made the list.', es: 'Cuatro botellas abiertas, dos entraron en la carta.' },
    },
    images: {
      reel: '/social/pour.webp',
      photo: '/social/seafood-pan.webp',
      carousel: '/social/wine-toast.webp',
      stories: '/social/cocktails.webp',
      promo: '/social/bar.webp',
      ambience: '/social/bar.webp',
      bts: '/social/fine-dining.webp',
    },
  },
  {
    name: { en: 'Week 4 · Shared table', es: 'Semana 4 · Mesa compartida' },
    topics: {
      reel: { en: 'Your Saturdays, as we see them', es: 'Vuestros sábados, como los vemos' },
      photo: { en: 'Steak & fries, the off-menu classic', es: 'Entrecot con patatas, el clásico fuera de carta' },
      carousel: { en: 'How to order for a group of 6', es: 'Cómo pedir para un grupo de 6' },
      stories: { en: 'Ask the chef (Q&A)', es: 'Pregúntale al chef (Q&A)' },
      promo: { en: 'Group dinners: menu from 6 people', es: 'Cenas de grupo: menú desde 6 personas' },
      ambience: { en: 'Friends, plates in the middle', es: 'Amigos y platos al centro' },
      bts: { en: 'A morning at the market', es: 'Una mañana en el mercado' },
    },
    copy: {
      reel: { en: 'Long tables, loud laughs. Thank you for coming.', es: 'Mesas largas, risas fuertes. Gracias por venir.' },
      photo: { en: 'Ask for it. It’s not on the menu.', es: 'Pídelo. No está en la carta.' },
      carousel: { en: 'Two to share, one each, dessert for the table.', es: 'Dos para compartir, una por persona y postre para la mesa.' },
      stories: { en: 'Send your questions. The chef answers on Friday.', es: 'Mándanos tus preguntas. El chef responde el viernes.' },
      promo: { en: 'Birthday? Team dinner? We’ll set the table.', es: '¿Cumpleaños? ¿Cena de equipo? Nosotros ponemos la mesa.' },
      ambience: { en: 'The best plates are the ones you share.', es: 'Los mejores platos son los que se comparten.' },
      bts: { en: 'Choosing tomatoes, one by one.', es: 'Eligiendo tomates, uno a uno.' },
    },
    images: {
      reel: '/social/diners.webp',
      photo: '/social/steak.webp',
      carousel: '/social/pizza-top.webp',
      stories: '/social/chef-plating.webp',
      promo: '/social/dining-room.webp',
      ambience: '/social/table-share.webp',
      bts: '/social/brunch.webp',
    },
  },
  {
    name: { en: 'Week 5 · Spring menu preview', es: 'Semana 5 · Avance de la carta de primavera' },
    topics: {
      reel: { en: 'January in 20 seconds', es: 'Enero en 20 segundos' },
      photo: { en: 'Salmon with greens, a spring preview', es: 'Salmón con verduras, avance de primavera' },
      carousel: { en: 'Three new dishes coming in March', es: 'Tres platos nuevos que llegan en marzo' },
      stories: { en: 'Vote the next dessert', es: 'Vota el próximo postre' },
      promo: { en: 'Teaser: the spring menu', es: 'Teaser: la carta de primavera' },
      ambience: { en: 'Sunday coffee on the terrace', es: 'Café de domingo en la terraza' },
      bts: { en: 'Testing desserts in the kitchen', es: 'Probando postres en cocina' },
    },
    copy: {
      reel: { en: 'A month of fire, dough and good company.', es: 'Un mes de fuego, masa y buena compañía.' },
      photo: { en: 'Lighter plates are on their way.', es: 'Llegan platos más ligeros.' },
      carousel: { en: 'Swipe for a first look. Tell us which one you want.', es: 'Desliza para un primer vistazo. Dinos cuál quieres.' },
      stories: { en: 'Panna cotta or raspberry cake? You decide.', es: '¿Panna cotta o tarta de frambuesa? Tú decides.' },
      promo: { en: 'New season, new menu. Soon.', es: 'Nueva temporada, nueva carta. Muy pronto.' },
      ambience: { en: 'Slow Sundays start here.', es: 'Los domingos tranquilos empiezan aquí.' },
      bts: { en: 'Attempt number 6. Getting close.', es: 'Intento número 6. Ya casi.' },
    },
    images: {
      reel: '/social/hall.webp',
      photo: '/social/salmon.webp',
      carousel: '/social/pasta-salad.webp',
      stories: '/social/panna-cotta.webp',
      promo: '/social/fine-dining.webp',
      ambience: '/social/coffee.webp',
      bts: '/social/cake.webp',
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
  image: string;
};

const describe: Record<ContentType, L> = {
  reel: { en: 'Vertical 15–20 s video: hook in the first second (the oven, the stretch, the cheese pull), trending audio and subtitles.', es: 'Vídeo vertical de 15-20 s: gancho en el primer segundo (el horno, el estirado, el queso), audio en tendencia y subtítulos.' },
  photo: { en: 'One hero dish, natural light, close framing. Published before lunch to drive midday bookings.', es: 'Un plato protagonista, luz natural y encuadre cerrado. Se publica antes del mediodía para atraer reservas.' },
  carousel: { en: '6–8 slides with one idea each and a clear call to save the post.', es: 'De 6 a 8 diapositivas, una idea por diapositiva y una llamada clara a guardar la publicación.' },
  stories: { en: 'Sequence of 4–5 Stories with a poll or quiz sticker to collect opinions and start conversations.', es: 'Secuencia de 4-5 Stories con sticker de encuesta o quiz para recoger opiniones y abrir conversaciones.' },
  promo: { en: 'Short ad Reel with a booking button, run as a Meta Ads campaign for the weekend (budget not included).', es: 'Reel corto tipo anuncio con botón de reserva, lanzado como campaña de Meta Ads para el fin de semana (presupuesto no incluido).' },
  ambience: { en: 'Real atmosphere: the room, the team and guests (only with their permission).', es: 'Ambiente real: la sala, el equipo y los clientes (solo con su permiso).' },
  bts: { en: 'Spontaneous footage from the kitchen or the market to build closeness.', es: 'Grabación espontánea de cocina o del mercado para generar cercanía.' },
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
    image: theme.images[type],
  };
});

export const campaigns: { name: string; image: string; period: L; goal: L; channels: string; offer: L; pieces: L[] }[] = [
  {
    name: 'Pizza del Mese',
    image: '/social/pizza-rustic.webp',
    period: { en: '4–17 January', es: '4-17 de enero' },
    goal: { en: 'Launch a monthly special and bring guests back.', es: 'Lanzar una pizza especial cada mes y hacer que los clientes vuelvan.' },
    channels: 'Instagram · TikTok · Google Business',
    offer: { en: 'Free dessert when booking online', es: 'Postre de regalo al reservar online' },
    pieces: [
      { en: 'Launch Reel (15 s)', es: 'Reel de lanzamiento (15 s)' },
      { en: 'Hero dish photo', es: 'Foto del plato estrella' },
      { en: 'Countdown Stories', es: 'Stories con cuenta atrás' },
    ],
  },
  {
    name: 'Noches de Vino',
    image: '/social/wine-toast.webp',
    period: { en: '18–24 January', es: '18-24 de enero' },
    goal: { en: 'Fill Thursdays, the quietest night of the week.', es: 'Llenar los jueves, la noche más floja de la semana.' },
    channels: 'Instagram · Facebook · Meta Ads',
    offer: { en: 'Pairing menu with 4 wines', es: 'Menú maridaje con 4 vinos' },
    pieces: [
      { en: 'Campaign film (30 s)', es: 'Película de campaña (30 s)' },
      { en: 'Ad in 3 formats', es: 'Anuncio en 3 formatos' },
      { en: 'Retargeting sequence', es: 'Secuencia de retargeting' },
    ],
  },
];

/** Guiones de Reels (storyboards, no vídeos). */
export const reels: { title: L; image: string; hook: L; scenes: L[] }[] = [
  {
    title: { en: 'From dough to table in 15 s', es: 'De la masa a la mesa en 15 s' },
    image: '/social/pizza-margherita.webp',
    hook: { en: 'Close-up: hands stretching the dough', es: 'Primer plano: manos estirando la masa' },
    scenes: [
      { en: 'Tomato, mozzarella, basil — fast cuts', es: 'Tomate, mozzarella, albahaca — cortes rápidos' },
      { en: 'Into the oven: flames in slow motion', es: 'Al horno: llamas a cámara lenta' },
      { en: 'Cheese pull at the table', es: 'El queso estirándose en la mesa' },
      { en: 'Logo + “Book your table”', es: 'Logo + «Reserva tu mesa»' },
    ],
  },
  {
    title: { en: 'Wine Nights film', es: 'Película Noches de Vino' },
    image: '/social/pour.webp',
    hook: { en: 'The sound of a cork, black screen', es: 'El sonido de un corcho, pantalla en negro' },
    scenes: [
      { en: 'Wine pouring in warm light', es: 'Vino sirviéndose con luz cálida' },
      { en: 'Friends toasting at the bar', es: 'Amigos brindando en la barra' },
      { en: 'Pairing: pizza + glass, side by side', es: 'Maridaje: pizza + copa, lado a lado' },
      { en: '“Every Thursday · limited seats”', es: '«Todos los jueves · plazas limitadas»' },
    ],
  },
  {
    title: { en: 'A day in the kitchen', es: 'Un día en la cocina' },
    image: '/social/chef-plating.webp',
    hook: { en: '“7:00. The oven is still cold.”', es: '«7:00. El horno aún está frío».' },
    scenes: [
      { en: 'Lighting the fire', es: 'Encendiendo el fuego' },
      { en: 'Dough trays coming out of the fridge', es: 'Las bandejas de masa salen de la cámara' },
      { en: 'Chef plating the first order', es: 'El chef emplata la primera comanda' },
      { en: 'Full room at 21:00 · CTA', es: 'Sala llena a las 21:00 · llamada a la acción' },
    ],
  },
];
