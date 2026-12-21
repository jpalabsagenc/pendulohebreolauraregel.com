// ─────────────────────────────────────────────────────────────────────────────
// DATOS DEMO CENTRALIZADOS
// Todas las empresas, personas, cifras y señales de este archivo son FICTICIAS.
// Los dominios usan el sufijo .demo para que nunca coincidan con una web real.
// Ninguna pantalla consulta fuentes externas: todo sale de aquí.
// ─────────────────────────────────────────────────────────────────────────────

export const SERVICES = [
  'Agentes de IA',
  'Automatización',
  'Software a medida',
  'Sistemas CRM',
  'Captación de clientes',
  'Webs y aplicaciones',
  'Consultoría de IA',
  'Integraciones API',
  'Contenido y redes sociales',
] as const;
export type Service = (typeof SERVICES)[number];

export const STAGES = [
  'Descubierta',
  'Investigada',
  'Cualificada',
  'Contactada',
  'Reunión agendada',
  'Propuesta enviada',
  'Negociación',
  'Ganada',
  'Perdida',
] as const;
export type Stage = (typeof STAGES)[number];

export type Priority = 'ALTA' | 'MEDIA' | 'BAJA';
/** Nivel de certeza de un hallazgo. Ninguno es real: es una demo. */
export type Certainty = 'verified' | 'indication' | 'hypothesis';

export interface Pain {
  key: PainKey;
  problem: string;
  evidence: string;
  impact: string;
  severity: number; // 1-5
  solution: string;
  service: Service;
  certainty: Certainty;
  confidence: number; // %
}

export interface Person {
  name: string;
  title: string;
  department: string;
  profile: string;
  status: 'Sin contactar' | 'Investigando' | 'Contactado' | 'Ha respondido' | 'Reunión agendada';
  score: number;
  approach: string;
}

export type Country = 'Suiza' | 'España' | 'Alemania' | 'Austria' | 'Italia';

export interface Company {
  id: string;
  name: string;
  domain: string;
  industry: string;
  sub: string;
  city: string;
  country: Country;
  region: string;
  employees: number;
  revenue: number; // CHF millones, estimación
  maturity: number; // madurez digital 0-100
  stack: string[];
  model: string;
  offer: string;
  audience: string;
  presence: { website: number; social: number; reviews: number; ads: boolean };
  score: number;
  priority: Priority;
  deal: number; // CHF valor estimado del proyecto
  mrr: number; // CHF mensual recurrente estimado
  urgency: number; // 0-100
  difficulty: number; // 0-100 (más alto = más difícil)
  impact: number; // 0-100
  stage: Stage;
  pains: Pain[];
  people: Person[];
  discovered: string; // fecha ISO
}

type PainKey =
  | 'manualBooking'
  | 'slowResponse'
  | 'noCrm'
  | 'weakSocial'
  | 'noFollowup'
  | 'legacySite'
  | 'manualQuotes'
  | 'dataSilos'
  | 'referralOnly'
  | 'supportLoad'
  | 'staticContent'
  | 'noReviews';

const PAIN_LIBRARY: Record<PainKey, Omit<Pain, 'key' | 'certainty' | 'confidence' | 'severity'>> = {
  manualBooking: {
    problem: 'Reservas gestionadas a mano por teléfono y email',
    evidence: 'La web solo tiene un formulario de contacto; no hay reserva online',
    impact: 'Tiempo del equipo perdido en agendar; reservas perdidas fuera de horario',
    solution: 'Asistente de reservas con IA conectado al calendario',
    service: 'Agentes de IA',
  },
  slowResponse: {
    problem: 'No responden a consultas fuera del horario de oficina',
    evidence: 'Consulta de prueba simulada respondida tras 26 horas',
    impact: 'Los clientes interesados se van a competidores más rápidos',
    solution: 'Agente de IA 24/7 en web y WhatsApp con paso a una persona',
    service: 'Agentes de IA',
  },
  noCrm: {
    problem: 'Los contactos comerciales se llevan en hojas de cálculo',
    evidence: 'Una oferta de empleo menciona “mantener listas de clientes en Excel”',
    impact: 'Sin visión del embudo; los seguimientos dependen de la memoria',
    solution: 'Implantación de CRM con captura automática de contactos',
    service: 'Sistemas CRM',
  },
  weakSocial: {
    problem: 'Presencia irregular en redes sociales',
    evidence: '4 publicaciones en los últimos 60 días, ningún Reel',
    impact: 'Poca visibilidad entre clientes jóvenes que compran desde el móvil',
    solution: 'Calendario mensual de contenido con vídeo corto',
    service: 'Contenido y redes sociales',
  },
  noFollowup: {
    problem: 'Sin seguimiento automático tras el primer contacto',
    evidence: 'Ningún email de seguimiento tras la consulta simulada',
    impact: 'Se estima que el 20–30 % de los contactos cualificados no vuelve a ser contactado',
    solution: 'Secuencias automáticas de seguimiento y recordatorios',
    service: 'Automatización',
  },
  legacySite: {
    problem: 'Web anticuada que funciona mal en el móvil',
    evidence: 'Rendimiento móvil simulado: 38/100',
    impact: 'Muchas visitas desde el móvil abandonan la web',
    solution: 'Nueva web orientada a conseguir clientes',
    service: 'Webs y aplicaciones',
  },
  manualQuotes: {
    problem: 'Presupuestos y propuestas hechos a mano',
    evidence: 'El formulario de presupuesto promete un PDF “en 2 días laborables”',
    impact: 'Presupuestar despacio reduce las ventas cerradas',
    solution: 'Generador de presupuestos con plantillas y firma electrónica',
    service: 'Software a medida',
  },
  dataSilos: {
    problem: 'Tienda online, ERP y contabilidad sin conectar',
    evidence: 'Usan sistemas separados sin ninguna integración entre ellos',
    impact: 'Datos introducidos dos veces y errores de stock',
    solution: 'Capa de integración API entre los sistemas principales',
    service: 'Integraciones API',
  },
  referralOnly: {
    problem: 'Solo crecen por recomendaciones',
    evidence: 'Sin anuncios, sin captación de contactos ni newsletter',
    impact: 'Ventas imprevisibles; difícil crecer',
    solution: 'Sistema de captación de clientes (salientes y entrantes)',
    service: 'Captación de clientes',
  },
  supportLoad: {
    problem: 'El equipo responde una y otra vez las mismas preguntas',
    evidence: 'No hay página de preguntas frecuentes; las reseñas hablan de respuestas lentas',
    impact: 'La carga de atención crece con cada cliente nuevo',
    solution: 'Agente de atención con IA entrenado con la información de la empresa',
    service: 'Agentes de IA',
  },
  staticContent: {
    problem: 'El producto solo se muestra en fotos estáticas',
    evidence: 'El perfil son fotos de estudio; menos del 10 % es vídeo',
    impact: 'Productos de experiencia que se venden por debajo de su potencial',
    solution: 'Producción de vídeo corto cinematográfico',
    service: 'Contenido y redes sociales',
  },
  noReviews: {
    problem: 'No tienen sistema para conseguir reseñas de clientes',
    evidence: 'Menos de 25 reseñas tras años de actividad',
    impact: 'Menos confianza al aparecer en Google',
    solution: 'Petición automática de reseña tras cada servicio',
    service: 'Automatización',
  },
};

function pain(key: PainKey, severity: number, certainty: Certainty, confidence: number): Pain {
  return { key, severity, certainty, confidence, ...PAIN_LIBRARY[key] };
}

const FIRST = ['Laura', 'Marco', 'Sandra', 'Thomas', 'Elena', 'Daniel', 'Nadia', 'Lukas', 'Sofia', 'Reto', 'Carla', 'Jonas', 'Mireia', 'Felix', 'Anna', 'David'];
const LAST = ['Keller', 'Brunner', 'Rossi', 'Meier', 'Navarro', 'Huber', 'Frei', 'Ortega', 'Baumann', 'Steiner', 'Vidal', 'Graf', 'Moser', 'Sala', 'Weber', 'Costa'];

function people(seed: number, titles: [string, string, string][]): Person[] {
  const statuses: Person['status'][] = ['Sin contactar', 'Investigando', 'Contactado', 'Ha respondido', 'Reunión agendada'];
  return titles.map(([title, department, approach], i) => ({
    name: `${FIRST[(seed * 3 + i * 5) % FIRST.length]} ${LAST[(seed * 7 + i * 3) % LAST.length]}`,
    title,
    department,
    profile: `Persona ficticia · ${department} · ${5 + ((seed + i) % 14)} años en el cargo`,
    status: statuses[(seed + i) % statuses.length],
    score: 92 - i * 14 - (seed % 9),
    approach,
  }));
}

const OWNER: [string, string, string] = ['Propietario / Director general', 'Dirección', 'Mensaje directo corto y personal con una observación concreta sobre su negocio'];
const OPS: [string, string, string] = ['Responsable de operaciones', 'Operaciones', 'Empezar por las horas que se ahorran a la semana; ofrecer revisión de procesos de 20 min'];
const MKT: [string, string, string] = ['Responsable de marketing', 'Marketing', 'Compartir una auditoría de contenido o embudo con 3 mejoras rápidas'];
const SALES: [string, string, string] = ['Director comercial', 'Ventas', 'Mostrar cuántos clientes se pierden por el camino y una demo de CRM'];
const IT: [string, string, string] = ['Responsable de IT', 'Tecnología', 'Resumen técnico del esfuerzo de integración y la seguridad'];

interface Seed {
  name: string;
  domain: string;
  industry: string;
  sub: string;
  city: string;
  country: Country;
  region: string;
  employees: number;
  revenue: number;
  maturity: number;
  stack: string[];
  model: string;
  offer: string;
  audience: string;
  presence: Company['presence'];
  pains: Pain[];
  roles: [string, string, string][];
  stage: Stage;
  deal: number;
  mrr: number;
  discovered: string;
}

const SEEDS: Seed[] = [
  {
    name: 'Alpine Dental Group', domain: 'alpinedental.demo', industry: 'Salud', sub: 'Clínicas dentales', city: 'Zúrich', country: 'Suiza', region: 'Zúrich',
    employees: 48, revenue: 9.4, maturity: 34, stack: ['WordPress', 'Citas solo por teléfono', 'Excel'], model: 'B2C, 4 clínicas',
    offer: 'Odontología general, implantes y estética dental', audience: 'Familias y profesionales de Zúrich', presence: { website: 52, social: 31, reviews: 64, ads: false },
    pains: [pain('manualBooking', 5, 'verified', 92), pain('slowResponse', 4, 'indication', 74), pain('noReviews', 3, 'hypothesis', 55)],
    roles: [OWNER, OPS, MKT], stage: 'Reunión agendada', deal: 8000, mrr: 690, discovered: '2026-12-09',
  },
  {
    name: 'Velocità Prestige Rentals', domain: 'velocita-rentals.demo', industry: 'Movilidad', sub: 'Alquiler de coches de lujo', city: 'Zúrich', country: 'Suiza', region: 'Zúrich',
    employees: 12, revenue: 3.1, maturity: 41, stack: ['Wix', 'WhatsApp Business', 'Google Calendar'], model: 'B2C, 18 vehículos',
    offer: 'Alquiler de superdeportivos y SUV de lujo con entrega a domicilio', audience: 'Turistas, eventos y clientes locales de alto poder adquisitivo', presence: { website: 58, social: 46, reviews: 71, ads: true },
    pains: [pain('staticContent', 5, 'verified', 90), pain('slowResponse', 4, 'indication', 70), pain('manualBooking', 4, 'verified', 85)],
    roles: [OWNER, MKT], stage: 'Propuesta enviada', deal: 6500, mrr: 1790, discovered: '2026-12-02',
  },
  {
    name: 'Lakeview Hotels Collection', domain: 'lakeview-collection.demo', industry: 'Hostelería', sub: 'Hoteles boutique', city: 'Lucerna', country: 'Suiza', region: 'Suiza central',
    employees: 86, revenue: 14.2, maturity: 52, stack: ['Motor de reservas', 'Mailchimp', 'Opera PMS'], model: 'B2C, 3 hoteles',
    offer: 'Estancias boutique, spa y eventos', audience: 'Viajeros internacionales de ocio', presence: { website: 66, social: 58, reviews: 82, ads: true },
    pains: [pain('supportLoad', 4, 'indication', 76), pain('dataSilos', 4, 'hypothesis', 61), pain('weakSocial', 3, 'verified', 84)],
    roles: [OWNER, OPS, MKT], stage: 'Cualificada', deal: 14000, mrr: 1200, discovered: '2026-12-05',
  },
  {
    name: 'Helix Precision AG', domain: 'helix-precision.demo', industry: 'Industria', sub: 'Piezas de precisión', city: 'San Galo', country: 'Suiza', region: 'Suiza oriental',
    employees: 74, revenue: 18.6, maturity: 29, stack: ['SAP Business One', 'Outlook', 'Excel'], model: 'Proveedor B2B, 140 clientes activos',
    offer: 'Componentes CNC de precisión para tecnología médica', audience: 'Fabricantes médicos y de automoción', presence: { website: 38, social: 12, reviews: 20, ads: false },
    pains: [pain('manualQuotes', 5, 'verified', 88), pain('noCrm', 4, 'indication', 72), pain('legacySite', 3, 'verified', 91)],
    roles: [OWNER, SALES, IT], stage: 'Investigada', deal: 22000, mrr: 900, discovered: '2026-12-10',
  },
  {
    name: 'Nordwand Immobilien', domain: 'nordwand-immo.demo', industry: 'Inmobiliaria', sub: 'Agencia inmobiliaria', city: 'Zug', country: 'Suiza', region: 'Suiza central',
    employees: 22, revenue: 5.8, maturity: 47, stack: ['Webflow', 'HubSpot Free', 'DocuSign'], model: 'Intermediación B2C/B2B',
    offer: 'Venta y alquiler de viviendas premium', audience: 'Directivos que se trasladan e inversores', presence: { website: 72, social: 44, reviews: 55, ads: true },
    pains: [pain('noFollowup', 4, 'verified', 86), pain('slowResponse', 4, 'indication', 68), pain('staticContent', 3, 'hypothesis', 58)],
    roles: [OWNER, SALES], stage: 'Contactada', deal: 9500, mrr: 850, discovered: '2026-12-07',
  },
  {
    name: 'Rhône Logistics SA', domain: 'rhone-logistics.demo', industry: 'Logística', sub: 'Transitario', city: 'Ginebra', country: 'Suiza', region: 'Lago Lemán',
    employees: 64, revenue: 21.0, maturity: 38, stack: ['TMS antiguo', 'Outlook', 'Excel'], model: 'Transporte B2B',
    offer: 'Transporte por carretera y aéreo, aduanas', audience: 'Importadores y exportadores de la Suiza francesa', presence: { website: 41, social: 18, reviews: 33, ads: false },
    pains: [pain('dataSilos', 5, 'indication', 79), pain('manualQuotes', 4, 'verified', 83), pain('supportLoad', 3, 'hypothesis', 57)],
    roles: [OWNER, OPS, IT], stage: 'Cualificada', deal: 26000, mrr: 1100, discovered: '2026-12-03',
  },
  {
    name: 'Maison Lumen Atelier', domain: 'maisonlumen.demo', industry: 'Comercio y e-commerce', sub: 'Marca de moda', city: 'Lausana', country: 'Suiza', region: 'Lago Lemán',
    employees: 16, revenue: 2.4, maturity: 55, stack: ['Shopify', 'Klaviyo', 'Instagram Shop'], model: 'Moda directa al consumidor',
    offer: 'Colecciones de moda sostenible', audience: 'Mujeres de 25 a 45 años, Suiza y Francia', presence: { website: 74, social: 61, reviews: 48, ads: true },
    pains: [pain('staticContent', 4, 'verified', 87), pain('dataSilos', 3, 'indication', 66), pain('supportLoad', 3, 'hypothesis', 54)],
    roles: [OWNER, MKT], stage: 'Descubierta', deal: 5200, mrr: 1790, discovered: '2026-12-11',
  },
  {
    name: 'Bellavista Ristoranti', domain: 'bellavista-group.demo', industry: 'Hostelería', sub: 'Grupo de restaurantes', city: 'Lugano', country: 'Suiza', region: 'Tesino',
    employees: 58, revenue: 6.9, maturity: 36, stack: ['Widget de reservas', 'Instagram', 'TPV'], model: 'B2C, 4 restaurantes',
    offer: 'Alta cocina italiana y eventos', audience: 'Clientes locales, turistas y empresas', presence: { website: 49, social: 53, reviews: 79, ads: false },
    pains: [pain('weakSocial', 4, 'verified', 89), pain('manualBooking', 3, 'indication', 71), pain('noReviews', 2, 'hypothesis', 50)],
    roles: [OWNER, MKT], stage: 'Investigada', deal: 4800, mrr: 990, discovered: '2026-12-08',
  },
  {
    name: 'Kessler Rechtsanwälte', domain: 'kessler-law.demo', industry: 'Servicios profesionales', sub: 'Despacho de abogados', city: 'Berna', country: 'Suiza', region: 'Berna',
    employees: 31, revenue: 7.7, maturity: 31, stack: ['CMS antiguo', 'Outlook', 'Abacus'], model: 'Servicios legales B2B/B2C',
    offer: 'Derecho mercantil, laboral e inmobiliario', audience: 'Pymes y particulares', presence: { website: 35, social: 9, reviews: 40, ads: false },
    pains: [pain('legacySite', 4, 'verified', 93), pain('referralOnly', 4, 'indication', 69), pain('supportLoad', 2, 'hypothesis', 48)],
    roles: [OWNER, OPS], stage: 'Descubierta', deal: 12000, mrr: 600, discovered: '2026-12-12',
  },
  {
    name: 'Summit Fitness Clubs', domain: 'summitfit.demo', industry: 'Deporte y bienestar', sub: 'Cadena de gimnasios', city: 'Basilea', country: 'Suiza', region: 'Noroeste de Suiza',
    employees: 95, revenue: 11.5, maturity: 49, stack: ['Software de socios', 'Meta Ads', 'Excel'], model: 'Cuotas B2C, 6 centros',
    offer: 'Gimnasios premium y entrenamiento personal', audience: 'Profesionales urbanos de 25 a 50 años', presence: { website: 63, social: 67, reviews: 74, ads: true },
    pains: [pain('noFollowup', 5, 'verified', 85), pain('noCrm', 4, 'indication', 73), pain('supportLoad', 3, 'indication', 65)],
    roles: [OWNER, SALES, MKT], stage: 'Negociación', deal: 16500, mrr: 1450, discovered: '2026-11-24',
  },
  {
    name: 'Glacier Drive Engadin', domain: 'glacierdrive.demo', industry: 'Movilidad', sub: 'Alquiler de coches de lujo', city: 'St. Moritz', country: 'Suiza', region: 'Grisones',
    employees: 9, revenue: 2.2, maturity: 33, stack: ['Jimdo', 'Teléfono', 'Contratos en papel'], model: 'Alquiler B2C de temporada',
    offer: 'SUV 4x4 de lujo y servicio de chófer', audience: 'Turistas de invierno y hoteles de lujo', presence: { website: 40, social: 28, reviews: 52, ads: false },
    pains: [pain('manualBooking', 5, 'verified', 90), pain('staticContent', 4, 'verified', 86), pain('slowResponse', 4, 'hypothesis', 60)],
    roles: [OWNER], stage: 'Contactada', deal: 5800, mrr: 1790, discovered: '2026-12-06',
  },
  {
    name: 'Prime Motion Geneva', domain: 'primemotion.demo', industry: 'Movilidad', sub: 'Alquiler de coches de lujo', city: 'Ginebra', country: 'Suiza', region: 'Lago Lemán',
    employees: 15, revenue: 3.8, maturity: 51, stack: ['WordPress', 'Stripe', 'WhatsApp'], model: 'Alquiler B2C y eventos',
    offer: 'Superdeportivos para eventos, bodas y diplomáticos', audience: 'Clientes internacionales y agencias de eventos', presence: { website: 62, social: 57, reviews: 66, ads: true },
    pains: [pain('slowResponse', 4, 'indication', 75), pain('noCrm', 3, 'hypothesis', 58), pain('staticContent', 3, 'verified', 82)],
    roles: [OWNER, SALES], stage: 'Cualificada', deal: 7200, mrr: 1790, discovered: '2026-12-04',
  },
  {
    name: 'Terra Viva Wines', domain: 'terraviva.demo', industry: 'Comercio y e-commerce', sub: 'Tienda de vinos', city: 'Valencia', country: 'España', region: 'Comunidad Valenciana',
    employees: 19, revenue: 3.3, maturity: 44, stack: ['WooCommerce', 'Holded', 'Mailchimp'], model: 'Venta directa + hostelería',
    offer: 'Vinos mediterráneos y suscripciones', audience: 'Aficionados al vino y restaurantes en España', presence: { website: 57, social: 49, reviews: 61, ads: true },
    pains: [pain('dataSilos', 4, 'verified', 84), pain('noFollowup', 3, 'indication', 67), pain('weakSocial', 3, 'verified', 80)],
    roles: [OWNER, MKT], stage: 'Investigada', deal: 7800, mrr: 790, discovered: '2026-12-09',
  },
  {
    name: 'Clínica Mediterrània', domain: 'clinica-med.demo', industry: 'Salud', sub: 'Fisioterapia', city: 'Barcelona', country: 'España', region: 'Cataluña',
    employees: 27, revenue: 2.1, maturity: 39, stack: ['Wix', 'Teléfono', 'Google Sheets'], model: 'B2C, 2 clínicas',
    offer: 'Fisioterapia y medicina deportiva', audience: 'Deportistas y trabajadores de oficina', presence: { website: 48, social: 42, reviews: 77, ads: false },
    pains: [pain('manualBooking', 5, 'verified', 91), pain('noReviews', 3, 'indication', 64), pain('slowResponse', 3, 'hypothesis', 56)],
    roles: [OWNER, OPS], stage: 'Descubierta', deal: 5400, mrr: 450, discovered: '2026-12-12',
  },
  {
    name: 'Brava Interiors', domain: 'brava-interiors.demo', industry: 'Servicios profesionales', sub: 'Interiorismo', city: 'Madrid', country: 'España', region: 'Madrid',
    employees: 14, revenue: 1.9, maturity: 46, stack: ['Squarespace', 'Pinterest', 'Excel'], model: 'Proyectos B2C/B2B',
    offer: 'Interiorismo residencial y hotelero', audience: 'Propietarios y hoteles boutique', presence: { website: 69, social: 64, reviews: 45, ads: false },
    pains: [pain('referralOnly', 4, 'verified', 83), pain('manualQuotes', 3, 'indication', 66), pain('noCrm', 3, 'hypothesis', 52)],
    roles: [OWNER], stage: 'Perdida', deal: 6000, mrr: 590, discovered: '2026-11-18',
  },
  {
    name: 'Isar Medical Devices', domain: 'isar-medical.demo', industry: 'Industria', sub: 'Productos sanitarios', city: 'Múnich', country: 'Alemania', region: 'Baviera',
    employees: 92, revenue: 24.5, maturity: 57, stack: ['Salesforce (parcial)', 'SAP', 'Confluence'], model: 'Red de distribuidores B2B',
    offer: 'Instrumental quirúrgico', audience: 'Hospitales y distribuidores en Alemania, Austria y Suiza', presence: { website: 68, social: 34, reviews: 30, ads: false },
    pains: [pain('supportLoad', 4, 'indication', 71), pain('dataSilos', 4, 'verified', 82), pain('manualQuotes', 3, 'hypothesis', 55)],
    roles: [OWNER, SALES, IT], stage: 'Ganada', deal: 31000, mrr: 1600, discovered: '2026-10-28',
  },
  {
    name: 'Donau Event Studio', domain: 'donau-events.demo', industry: 'Hostelería', sub: 'Agencia de eventos', city: 'Viena', country: 'Austria', region: 'Viena',
    employees: 23, revenue: 4.1, maturity: 53, stack: ['HubSpot Starter', 'Canva', 'Asana'], model: 'Eventos B2B',
    offer: 'Eventos corporativos y viajes de incentivo', audience: 'Equipos de RR. HH. y marketing', presence: { website: 71, social: 59, reviews: 50, ads: true },
    pains: [pain('manualQuotes', 4, 'verified', 85), pain('noFollowup', 3, 'indication', 63), pain('staticContent', 2, 'hypothesis', 47)],
    roles: [OWNER, SALES], stage: 'Ganada', deal: 9800, mrr: 1200, discovered: '2026-11-02',
  },
  {
    name: 'Milano Moto Club Rent', domain: 'milanomoto.demo', industry: 'Movilidad', sub: 'Alquiler de vehículos premium', city: 'Milán', country: 'Italia', region: 'Lombardía',
    employees: 17, revenue: 2.7, maturity: 42, stack: ['WordPress', 'Teléfono', 'Excel'], model: 'Alquiler B2C y rutas',
    offer: 'Motos premium y deportivos, rutas guiadas', audience: 'Turistas y aficionados', presence: { website: 55, social: 63, reviews: 69, ads: false },
    pains: [pain('manualBooking', 4, 'verified', 84), pain('noCrm', 3, 'indication', 62), pain('weakSocial', 2, 'hypothesis', 46)],
    roles: [OWNER, MKT], stage: 'Descubierta', deal: 6100, mrr: 990, discovered: '2026-12-11',
  },
  {
    name: 'Swiss Alpine Properties', domain: 'swissalpine-prop.demo', industry: 'Inmobiliaria', sub: 'Alquiler vacacional', city: 'St. Moritz', country: 'Suiza', region: 'Grisones',
    employees: 11, revenue: 2.9, maturity: 37, stack: ['Airbnb', 'Booking.com', 'Excel'], model: 'B2C, 34 alojamientos',
    offer: 'Chalets y apartamentos de lujo', audience: 'Familias internacionales', presence: { website: 46, social: 39, reviews: 81, ads: false },
    pains: [pain('supportLoad', 4, 'verified', 80), pain('dataSilos', 3, 'indication', 68), pain('staticContent', 3, 'verified', 78)],
    roles: [OWNER, OPS], stage: 'Contactada', deal: 8800, mrr: 990, discovered: '2026-12-01',
  },
  {
    name: 'Bodensee Bikes', domain: 'bodensee-bikes.demo', industry: 'Comercio y e-commerce', sub: 'Tienda de bicis eléctricas', city: 'Stuttgart', country: 'Alemania', region: 'Baden-Wurtemberg',
    employees: 38, revenue: 8.2, maturity: 61, stack: ['Shopware', 'Weclapp', 'Zendesk'], model: 'Tienda física y online',
    offer: 'Bicis eléctricas, taller y renting', audience: 'Gente que va al trabajo en bici y ciclistas de ocio', presence: { website: 77, social: 55, reviews: 72, ads: true },
    pains: [pain('supportLoad', 4, 'verified', 86), pain('dataSilos', 3, 'indication', 64), pain('noFollowup', 2, 'hypothesis', 49)],
    roles: [OWNER, OPS, IT], stage: 'Reunión agendada', deal: 13500, mrr: 1100, discovered: '2026-11-27',
  },
  {
    name: 'Aare Treuhand Partner', domain: 'aare-treuhand.demo', industry: 'Servicios profesionales', sub: 'Asesoría contable', city: 'Berna', country: 'Suiza', region: 'Berna',
    employees: 26, revenue: 4.6, maturity: 35, stack: ['Bexio', 'Outlook', 'Archivos en papel'], model: 'Asesoría B2B',
    offer: 'Contabilidad, nóminas e impuestos para pymes', audience: 'Pymes y startups suizas', presence: { website: 44, social: 14, reviews: 39, ads: false },
    pains: [pain('supportLoad', 4, 'indication', 72), pain('referralOnly', 3, 'verified', 81), pain('legacySite', 3, 'verified', 88)],
    roles: [OWNER, OPS], stage: 'Investigada', deal: 10500, mrr: 750, discovered: '2026-12-10',
  },
  {
    name: 'Costa Brava Yachts', domain: 'costabrava-yachts.demo', industry: 'Movilidad', sub: 'Alquiler de yates', city: 'Barcelona', country: 'España', region: 'Cataluña',
    employees: 13, revenue: 3.6, maturity: 48, stack: ['WordPress', 'WhatsApp', 'Stripe'], model: 'Chárter B2C',
    offer: 'Alquiler de yates por día o semana', audience: 'Turistas y grupos de empresa', presence: { website: 60, social: 66, reviews: 70, ads: true },
    pains: [pain('slowResponse', 5, 'verified', 87), pain('noCrm', 3, 'indication', 61), pain('manualBooking', 3, 'indication', 66)],
    roles: [OWNER, SALES], stage: 'Cualificada', deal: 7400, mrr: 990, discovered: '2026-12-05',
  },
  {
    name: 'Zürichberg Private Clinic', domain: 'zuerichberg-clinic.demo', industry: 'Salud', sub: 'Medicina estética', city: 'Zúrich', country: 'Suiza', region: 'Zúrich',
    employees: 34, revenue: 8.8, maturity: 58, stack: ['Webflow', 'Herramienta de citas', 'HubSpot'], model: 'Clínica privada B2C',
    offer: 'Dermatología y medicina preventiva', audience: 'Profesionales con ingresos altos', presence: { website: 79, social: 62, reviews: 76, ads: true },
    pains: [pain('noFollowup', 3, 'indication', 69), pain('supportLoad', 3, 'hypothesis', 57), pain('noReviews', 2, 'verified', 77)],
    roles: [OWNER, MKT, OPS], stage: 'Propuesta enviada', deal: 11200, mrr: 1200, discovered: '2026-11-29',
  },
  {
    name: 'Ticino Gourmet Supply', domain: 'ticino-gourmet.demo', industry: 'Logística', sub: 'Distribución alimentaria', city: 'Lugano', country: 'Suiza', region: 'Tesino',
    employees: 41, revenue: 12.4, maturity: 30, stack: ['ERP antiguo', 'Pedidos por fax / email', 'Excel'], model: 'Mayorista B2B para hostelería',
    offer: 'Producto fresco y especialidades italianas', audience: 'Restaurantes y hoteles del sur de Suiza', presence: { website: 33, social: 21, reviews: 42, ads: false },
    pains: [pain('dataSilos', 5, 'verified', 89), pain('manualQuotes', 4, 'indication', 70), pain('legacySite', 3, 'verified', 90)],
    roles: [OWNER, OPS, IT], stage: 'Descubierta', deal: 19500, mrr: 950, discovered: '2026-12-12',
  },
];

function clamp(n: number, lo = 0, hi = 100) {
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

/** false = datos a cero (versión real). Para ver la demo: VITE_DATOS_DEMO=1 npm run build */
export const DATOS_DEMO = import.meta.env.VITE_DATOS_DEMO === '1';

export const COMPANIES: Company[] = (DATOS_DEMO ? SEEDS : []).map((s, i) => {
  const sev = s.pains.reduce((a, p) => a + p.severity * (p.confidence / 100), 0);
  const score = clamp(48 + sev * 4.2 + (60 - s.maturity) * 0.35);
  const urgency = clamp(40 + sev * 4 + (s.pains[0].severity - 3) * 6);
  const difficulty = clamp(25 + s.employees * 0.3 + (s.maturity > 50 ? 10 : 0) - (s.roles.length === 1 ? 8 : 0));
  const impact = clamp(45 + sev * 3.6 + Math.log10(s.revenue + 1) * 8);
  const priority: Priority = score >= 82 ? 'ALTA' : score >= 70 ? 'MEDIA' : 'BAJA';
  return {
    id: `c${String(i + 1).padStart(2, '0')}`,
    name: s.name, domain: s.domain, industry: s.industry, sub: s.sub, city: s.city, country: s.country, region: s.region,
    employees: s.employees, revenue: s.revenue, maturity: s.maturity, stack: s.stack, model: s.model, offer: s.offer,
    audience: s.audience, presence: s.presence, score, priority, deal: s.deal, mrr: s.mrr, urgency, difficulty, impact,
    stage: s.stage, pains: s.pains, people: people(i + 1, s.roles), discovered: s.discovered,
  };
});

export const byId = (id: string) => COMPANIES.find((c) => c.id === id)!;
export const topService = (c: Company): Service =>
  [...c.pains].sort((a, b) => b.severity * b.confidence - a.severity * a.confidence)[0].service;

export const INDUSTRIES = [...new Set(COMPANIES.map((c) => c.industry))].sort();
export const COUNTRIES = [...new Set(COMPANIES.map((c) => c.country))].sort();

// ── Señales de compra (ficticias) ──────────────────────────────────────────
export type SignalType =
  | 'Expansión'
  | 'Nueva sede'
  | 'Contratando'
  | 'Nuevo servicio'
  | 'Financiación'
  | 'Cambio tecnológico'
  | 'Transformación digital';

export interface Signal {
  id: string;
  company: string; // id
  type: SignalType;
  date: string;
  relevance: number;
  evidence: string;
  need: string;
  service: Service;
}

export const SIGNALS: Signal[] = !DATOS_DEMO ? [] : [
  { id: 's1', company: 'c01', type: 'Nueva sede', date: '2026-12-11', relevance: 94, evidence: 'Fuente simulada · nota de prensa sobre una 5.ª clínica en Winterthur', need: 'El volumen de citas superará lo que se puede gestionar por teléfono', service: 'Agentes de IA' },
  { id: 's2', company: 'c02', type: 'Expansión', date: '2026-12-10', relevance: 91, evidence: 'Fuente simulada · 4 vehículos nuevos en la página de la flota', need: 'Contenido de lanzamiento para cada vehículo nuevo', service: 'Contenido y redes sociales' },
  { id: 's3', company: 'c04', type: 'Contratando', date: '2026-12-10', relevance: 88, evidence: 'Fuente simulada · oferta de empleo “Asistente comercial – presupuestos y Excel”', need: 'Los presupuestos son un cuello de botella', service: 'Software a medida' },
  { id: 's4', company: 'c06', type: 'Cambio tecnológico', date: '2026-12-09', relevance: 86, evidence: 'Fuente simulada · licitación para un nuevo TMS', need: 'Integrar el nuevo TMS con la contabilidad', service: 'Integraciones API' },
  { id: 's5', company: 'c10', type: 'Nueva sede', date: '2026-12-08', relevance: 84, evidence: 'Fuente simulada · 7.º gimnasio anunciado para primavera de 2027', need: 'Seguimiento de contactos a gran escala para la preventa', service: 'Automatización' },
  { id: 's6', company: 'c03', type: 'Transformación digital', date: '2026-12-08', relevance: 81, evidence: 'Fuente simulada · publicación en LinkedIn sobre experiencia del huésped', need: 'Responder automáticamente las preguntas de los huéspedes', service: 'Agentes de IA' },
  { id: 's7', company: 'c11', type: 'Nuevo servicio', date: '2026-12-07', relevance: 83, evidence: 'Fuente simulada · servicio de chófer añadido a la web', need: 'Reserva online para la nueva línea de servicio', service: 'Agentes de IA' },
  { id: 's8', company: 'c24', type: 'Contratando', date: '2026-12-07', relevance: 79, evidence: 'Fuente simulada · oferta de empleo “Administrativo de pedidos (fax/email)”', need: 'Entrada manual de pedidos que se puede automatizar', service: 'Automatización' },
  { id: 's9', company: 'c05', type: 'Financiación', date: '2026-12-05', relevance: 72, evidence: 'Fuente simulada · anuncio de alianza con un inversor', need: 'Más captación de clientes para nuevas promociones', service: 'Captación de clientes' },
  { id: 's10', company: 'c07', type: 'Nuevo servicio', date: '2026-12-04', relevance: 76, evidence: 'Fuente simulada · anuncian su primera colección de hombre', need: 'Vídeo para el lanzamiento de producto', service: 'Contenido y redes sociales' },
  { id: 's11', company: 'c12', type: 'Expansión', date: '2026-12-03', relevance: 80, evidence: 'Fuente simulada · nuevo punto de recogida en el aeropuerto', need: 'Respuestas más rápidas a consultas internacionales', service: 'Agentes de IA' },
  { id: 's12', company: 'c21', type: 'Transformación digital', date: '2026-12-02', relevance: 70, evidence: 'Fuente simulada · anuncian el paso a contabilidad en la nube', need: 'Portal de clientes y preguntas frecuentes automatizadas', service: 'Agentes de IA' },
  { id: 's13', company: 'c13', type: 'Cambio tecnológico', date: '2026-11-30', relevance: 68, evidence: 'Fuente simulada · nuevo módulo de ERP instalado', need: 'Sincronizar el stock entre tienda y ERP', service: 'Integraciones API' },
  { id: 's14', company: 'c18', type: 'Contratando', date: '2026-11-28', relevance: 66, evidence: 'Fuente simulada · oferta “Becario de redes sociales”', need: 'Externalizar la producción de contenido', service: 'Contenido y redes sociales' },
  { id: 's15', company: 'c09', type: 'Transformación digital', date: '2026-11-26', relevance: 64, evidence: 'Fuente simulada · concurso para renovar la web', need: 'Web nueva con captación de contactos', service: 'Webs y aplicaciones' },
  { id: 's16', company: 'c22', type: 'Expansión', date: '2026-11-24', relevance: 74, evidence: 'Fuente simulada · segundo barco para la temporada 2027', need: 'Respuesta inmediata a las consultas de alquiler', service: 'Agentes de IA' },
];

// ── Competidores (agencias ficticias) ──────────────────────────────────────
export interface Competitor {
  name: string;
  hq: string;
  services: Service[];
  positioning: string;
  priceLevel: 1 | 2 | 3;
  digital: number;
  aiDepth: number;
  speed: number;
  nicheFocus: number;
  differentiator: string;
  weakness: string;
  self?: boolean;
}

export const COMPETITORS: Competitor[] = [
  { name: 'JPA LABS', hq: 'Suiza', services: ['Agentes de IA', 'Automatización', 'Software a medida', 'Webs y aplicaciones', 'Contenido y redes sociales', 'Integraciones API'], positioning: 'Estudio nativo en IA: análisis, automatización y contenido en un solo equipo', priceLevel: 2, digital: 82, aiDepth: 90, speed: 88, nicheFocus: 84, differentiator: 'Encuentra el problema antes de vender el servicio', weakness: 'Marca joven, casos de éxito en preparación', self: true },
  { name: 'Helvetic Digital AG (ficticia)', hq: 'Zúrich', services: ['Webs y aplicaciones', 'Captación de clientes', 'Sistemas CRM'], positioning: 'Agencia digital integral para grandes empresas', priceLevel: 3, digital: 88, aiDepth: 42, speed: 45, nicheFocus: 30, differentiator: 'Equipo grande y referencias corporativas', weakness: 'Lenta y cara para pymes' },
  { name: 'Lakeside Automation GmbH (ficticia)', hq: 'Lucerna', services: ['Automatización', 'Integraciones API', 'Sistemas CRM'], positioning: 'Consultores de automatización de procesos', priceLevel: 2, digital: 54, aiDepth: 61, speed: 63, nicheFocus: 48, differentiator: 'Mucha experiencia en integraciones', weakness: 'No hacen contenido ni marca' },
  { name: 'NordPeak Studio (ficticia)', hq: 'Ginebra', services: ['Contenido y redes sociales', 'Webs y aplicaciones'], positioning: 'Estudio creativo para marcas de lujo', priceLevel: 3, digital: 79, aiDepth: 25, speed: 52, nicheFocus: 72, differentiator: 'Portfolio visual potente', weakness: 'Sin automatización ni IA' },
  { name: 'SwiftBot Solutions (ficticia)', hq: 'Basilea', services: ['Agentes de IA', 'Consultoría de IA'], positioning: 'Chatbots de atención al cliente', priceLevel: 1, digital: 60, aiDepth: 70, speed: 74, nicheFocus: 35, differentiator: 'Precio de entrada bajo', weakness: 'Bots genéricos, poco análisis del negocio' },
];

// ── Agentes (simulados) ────────────────────────────────────────────────────
export type AgentState = 'ACTIVO' | 'EN ESPERA' | 'PROCESANDO' | 'APAGADO';
export interface Agent {
  id: string;
  name: string;
  role: string;
  state: AgentState;
  last: string;
  tasks: number;
  success: number;
  load: number[];
}

const series = (seed: number) => Array.from({ length: 16 }, (_, i) => Math.round(40 + 30 * Math.sin((i + seed) / 2.3) + ((seed * 13 + i * 7) % 17)));

export const AGENTS: Agent[] = [
  { id: 'scout', name: 'Agente Explorador', role: 'Descubre empresas que encajan con tu cliente ideal', state: 'PROCESANDO', last: 'Buscando empresas de movilidad en Grisones', tasks: 1284, success: 97, load: series(1) },
  { id: 'research', name: 'Agente Investigador', role: 'Prepara la ficha de cada empresa con datos públicos', state: 'ACTIVO', last: 'Ficha completada · Ticino Gourmet Supply', tasks: 642, success: 95, load: series(2) },
  { id: 'pain', name: 'Detector de problemas', role: 'Detecta ineficiencias y clasifica las pruebas', state: 'PROCESANDO', last: 'Clasificando 3 hallazgos · Kessler Rechtsanwälte', tasks: 538, success: 91, load: series(3) },
  { id: 'match', name: 'Emparejador de oportunidades', role: 'Une cada problema con un servicio de JPA LABS y lo valora', state: 'ACTIVO', last: 'Asistente de reservas propuesto · Alpine Dental Group', tasks: 512, success: 93, load: series(4) },
  { id: 'signal', name: 'Agente de señales', role: 'Vigila expansiones, contrataciones y cambios tecnológicos', state: 'ACTIVO', last: 'Nueva señal · Alpine Dental Group abre su 5.ª clínica', tasks: 2210, success: 89, load: series(5) },
  { id: 'lead', name: 'Agente de decisores', role: 'Identifica quién decide y cómo abordarle', state: 'EN ESPERA', last: 'Esperando nuevas empresas cualificadas', tasks: 318, success: 88, load: series(6) },
  { id: 'sales', name: 'Agente comercial', role: 'Prepara la estrategia de venta y borradores de mensajes', state: 'ACTIVO', last: 'Borrador de mensaje listo · Velocità Prestige Rentals', tasks: 205, success: 92, load: series(7) },
  { id: 'proposal', name: 'Agente de propuestas', role: 'Genera propuestas personalizadas', state: 'EN ESPERA', last: 'Propuesta v2 · Zürichberg Private Clinic', tasks: 64, success: 96, load: series(8) },
  { id: 'follow', name: 'Agente de seguimiento', role: 'Programa recordatorios y seguimientos (requiere tu aprobación)', state: 'APAGADO', last: 'Pausado por el usuario', tasks: 147, success: 90, load: series(9) },
];

// ── Series temporales (ficticias) ───────────────────────────────────────────
const TREND_DEMO = [
  { m: 'Ene', discovered: 120, qualified: 22, won: 1 },
  { m: 'Feb', discovered: 148, qualified: 27, won: 1 },
  { m: 'Mar', discovered: 176, qualified: 31, won: 2 },
  { m: 'Abr', discovered: 210, qualified: 38, won: 2 },
  { m: 'May', discovered: 236, qualified: 41, won: 3 },
  { m: 'Jun', discovered: 262, qualified: 47, won: 3 },
  { m: 'Jul', discovered: 251, qualified: 44, won: 2 },
  { m: 'Ago', discovered: 289, qualified: 53, won: 4 },
  { m: 'Sep', discovered: 334, qualified: 61, won: 4 },
  { m: 'Oct', discovered: 371, qualified: 68, won: 5 },
  { m: 'Nov', discovered: 412, qualified: 79, won: 6 },
  { m: 'Dic', discovered: 458, qualified: 86, won: 7 },
];
export const OPPORTUNITY_TREND = DATOS_DEMO ? TREND_DEMO : TREND_DEMO.map((t) => ({ ...t, discovered: 0, qualified: 0, won: 0 }));

export const KPIS = {
  analyzed: DATOS_DEMO ? 3412 : COMPANIES.length,
  qualified: DATOS_DEMO ? 286 : 0,
  highPriority: COMPANIES.filter((c) => c.priority === 'ALTA').length + (DATOS_DEMO ? 31 : 0),
  activeDeals: COMPANIES.filter((c) => ['Reunión agendada', 'Propuesta enviada', 'Negociación'].includes(c.stage)).length + (DATOS_DEMO ? 9 : 0),
  pipeline: COMPANIES.filter((c) => !['Perdida', 'Ganada'].includes(c.stage)).reduce((a, c) => a + c.deal + c.mrr * 12, 0),
  meetings: DATOS_DEMO ? 23 : 0,
};

export const ACTIVITY_TEMPLATES: { kind: 'discovered' | 'opportunity' | 'analysis' | 'signal' | 'proposal'; text: (c: Company) => string }[] = [
  { kind: 'discovered', text: (c) => `Nueva empresa descubierta · ${c.name} (${c.city})` },
  { kind: 'opportunity', text: (c) => `Oportunidad de alto valor · ${c.name} · CHF ${c.deal.toLocaleString('de-CH')}` },
  { kind: 'analysis', text: (c) => `Análisis completado · ${c.name} · puntuación ${c.score}` },
  { kind: 'signal', text: (c) => `Nueva señal de compra · ${c.name}` },
  { kind: 'proposal', text: (c) => `Propuesta generada · ${c.name}` },
];

/** Historial de actividad CRM (ficticio) por etapa. */
export function stageHistory(c: Company): { date: string; text: string }[] {
  const steps: Record<Stage, string> = {
    Descubierta: 'Descubierta por el Agente Explorador',
    Investigada: 'Ficha completada por el Agente Investigador',
    Cualificada: `Cualificada · puntuación ${c.score}`,
    Contactada: 'Primer mensaje enviado (a mano, aprobado por ti)',
    'Reunión agendada': 'Llamada de descubrimiento agendada',
    'Propuesta enviada': 'Propuesta enviada',
    Negociación: 'Negociando alcance y fecha de inicio',
    Ganada: 'Contrato firmado',
    Perdida: 'Perdida · no era el momento',
  };
  const idx = STAGES.indexOf(c.stage);
  const order = c.stage === 'Perdida' ? [0, 1, 2, 3, 8] : STAGES.slice(0, idx + 1).map((_, i) => i);
  const base = new Date(c.discovered).getTime();
  return order.map((s, i) => ({ date: new Date(base + i * 2.5 * 86400000).toISOString().slice(0, 10), text: steps[STAGES[s]] })).reverse();
}
