// ─────────────────────────────────────────────────────────────────────────────
// DATOS DEMO CENTRALIZADOS
// Todas las empresas, personas, cifras y señales de este archivo son FICTICIAS.
// Los dominios usan el sufijo .demo para que nunca coincidan con una web real.
// Ninguna pantalla consulta fuentes externas: todo sale de aquí.
// ─────────────────────────────────────────────────────────────────────────────

export const SERVICES = [
  'AI Agents',
  'Business Automation',
  'Custom Software',
  'CRM Systems',
  'Lead Generation Systems',
  'Websites & Applications',
  'AI Consulting',
  'API Integrations',
  'Content & Social Media',
] as const;
export type Service = (typeof SERVICES)[number];

export const STAGES = [
  'Discovered',
  'Researched',
  'Qualified',
  'Contacted',
  'Meeting Scheduled',
  'Proposal Sent',
  'Negotiation',
  'Won',
  'Lost',
] as const;
export type Stage = (typeof STAGES)[number];

export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';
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
  status: 'Not contacted' | 'Researching' | 'Contacted' | 'Replied' | 'Meeting booked';
  score: number;
  approach: string;
}

export interface Company {
  id: string;
  name: string;
  domain: string;
  industry: string;
  sub: string;
  city: string;
  country: 'Switzerland' | 'Spain' | 'Germany' | 'Austria' | 'Italy';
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
    problem: 'Bookings handled manually by phone and email',
    evidence: 'Website offers only a contact form; no online booking flow',
    impact: 'Staff time lost on scheduling; bookings lost outside office hours',
    solution: 'AI booking assistant connected to the calendar',
    service: 'AI Agents',
  },
  slowResponse: {
    problem: 'No response to enquiries outside office hours',
    evidence: 'Simulated test enquiry answered after 26 hours',
    impact: 'Warm leads go to faster competitors',
    solution: '24/7 AI agent on web and WhatsApp with human hand-off',
    service: 'AI Agents',
  },
  noCrm: {
    problem: 'Leads tracked in spreadsheets',
    evidence: 'Job ad mentions “maintaining Excel lead lists”',
    impact: 'No pipeline visibility; follow-ups depend on memory',
    solution: 'CRM set-up with automatic lead capture',
    service: 'CRM Systems',
  },
  weakSocial: {
    problem: 'Irregular social media presence',
    evidence: '4 posts in the last 60 days, no Reels',
    impact: 'Low visibility with younger, mobile-first buyers',
    solution: 'Monthly content calendar with short-form video',
    service: 'Content & Social Media',
  },
  noFollowup: {
    problem: 'No automated follow-up after first contact',
    evidence: 'No nurture emails received after simulated enquiry',
    impact: 'Estimated 20–30 % of qualified leads never re-engaged',
    solution: 'Automated follow-up sequences and reminders',
    service: 'Business Automation',
  },
  legacySite: {
    problem: 'Outdated website with poor mobile performance',
    evidence: 'Simulated mobile performance score: 38/100',
    impact: 'High bounce rate on mobile traffic',
    solution: 'New conversion-focused website',
    service: 'Websites & Applications',
  },
  manualQuotes: {
    problem: 'Quotes and proposals created manually',
    evidence: 'Quote request form leads to a PDF sent “within 2 working days”',
    impact: 'Slow quoting lowers win rate',
    solution: 'Quote generator with templates and e-signature',
    service: 'Custom Software',
  },
  dataSilos: {
    problem: 'Webshop, ERP and accounting not connected',
    evidence: 'Stack shows separate systems with no integration layer',
    impact: 'Double data entry and stock errors',
    solution: 'API integration layer between core systems',
    service: 'API Integrations',
  },
  referralOnly: {
    problem: 'Growth depends on referrals only',
    evidence: 'No ads, no lead magnets, no newsletter sign-up found',
    impact: 'Unpredictable pipeline; hard to scale',
    solution: 'Outbound and inbound lead generation system',
    service: 'Lead Generation Systems',
  },
  supportLoad: {
    problem: 'Team answers the same questions repeatedly',
    evidence: 'FAQ page missing; reviews mention slow answers',
    impact: 'Support workload grows with every new customer',
    solution: 'AI support agent trained on company knowledge',
    service: 'AI Agents',
  },
  staticContent: {
    problem: 'Product shown only in static photos',
    evidence: 'Feed consists of studio photos; video content under 10 %',
    impact: 'Experience-driven products undersold',
    solution: 'Cinematic short-form video production',
    service: 'Content & Social Media',
  },
  noReviews: {
    problem: 'No system to collect customer reviews',
    evidence: 'Fewer than 25 reviews despite years in business',
    impact: 'Weaker trust signals in search results',
    solution: 'Automated review requests after each service',
    service: 'Business Automation',
  },
};

function pain(key: PainKey, severity: number, certainty: Certainty, confidence: number): Pain {
  return { key, severity, certainty, confidence, ...PAIN_LIBRARY[key] };
}

const FIRST = ['Laura', 'Marco', 'Sandra', 'Thomas', 'Elena', 'Daniel', 'Nadia', 'Lukas', 'Sofia', 'Reto', 'Carla', 'Jonas', 'Mireia', 'Felix', 'Anna', 'David'];
const LAST = ['Keller', 'Brunner', 'Rossi', 'Meier', 'Navarro', 'Huber', 'Frei', 'Ortega', 'Baumann', 'Steiner', 'Vidal', 'Graf', 'Moser', 'Sala', 'Weber', 'Costa'];

function people(seed: number, titles: [string, string, string][]): Person[] {
  const statuses: Person['status'][] = ['Not contacted', 'Researching', 'Contacted', 'Replied', 'Meeting booked'];
  return titles.map(([title, department, approach], i) => ({
    name: `${FIRST[(seed * 3 + i * 5) % FIRST.length]} ${LAST[(seed * 7 + i * 3) % LAST.length]}`,
    title,
    department,
    profile: `Fictional persona · ${department} · ${5 + ((seed + i) % 14)} years in role`,
    status: statuses[(seed + i) % statuses.length],
    score: 92 - i * 14 - (seed % 9),
    approach,
  }));
}

const OWNER: [string, string, string] = ['Owner / Managing Director', 'Executive', 'Short personal DM with one concrete observation about the business'];
const OPS: [string, string, string] = ['Head of Operations', 'Operations', 'Lead with hours saved per week; offer a 20-min process review'];
const MKT: [string, string, string] = ['Marketing Manager', 'Marketing', 'Share a content or funnel audit with 3 quick wins'];
const SALES: [string, string, string] = ['Head of Sales', 'Sales', 'Show pipeline leakage numbers and a CRM demo'];
const IT: [string, string, string] = ['IT Lead', 'Technology', 'Technical brief on integration effort and security'];

interface Seed {
  name: string;
  domain: string;
  industry: string;
  sub: string;
  city: string;
  country: Company['country'];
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
    name: 'Alpine Dental Group', domain: 'alpinedental.demo', industry: 'Healthcare', sub: 'Dental clinics', city: 'Zurich', country: 'Switzerland', region: 'Zurich',
    employees: 48, revenue: 9.4, maturity: 34, stack: ['WordPress', 'Doctolib-like booking (phone only)', 'Excel'], model: 'B2C clinics (4 locations)',
    offer: 'General dentistry, implants, aesthetic treatments', audience: 'Families and professionals in Zurich', presence: { website: 52, social: 31, reviews: 64, ads: false },
    pains: [pain('manualBooking', 5, 'verified', 92), pain('slowResponse', 4, 'indication', 74), pain('noReviews', 3, 'hypothesis', 55)],
    roles: [OWNER, OPS, MKT], stage: 'Meeting Scheduled', deal: 8000, mrr: 690, discovered: '2026-12-09',
  },
  {
    name: 'Velocità Prestige Rentals', domain: 'velocita-rentals.demo', industry: 'Mobility', sub: 'Luxury car rental', city: 'Zurich', country: 'Switzerland', region: 'Zurich',
    employees: 12, revenue: 3.1, maturity: 41, stack: ['Wix', 'WhatsApp Business', 'Google Calendar'], model: 'B2C rentals, 18 vehicles',
    offer: 'Supercar and luxury SUV rental, delivery service', audience: 'Tourists, events, high-income locals', presence: { website: 58, social: 46, reviews: 71, ads: true },
    pains: [pain('staticContent', 5, 'verified', 90), pain('slowResponse', 4, 'indication', 70), pain('manualBooking', 4, 'verified', 85)],
    roles: [OWNER, MKT], stage: 'Proposal Sent', deal: 6500, mrr: 1790, discovered: '2026-12-02',
  },
  {
    name: 'Lakeview Hotels Collection', domain: 'lakeview-collection.demo', industry: 'Hospitality', sub: 'Boutique hotels', city: 'Lucerne', country: 'Switzerland', region: 'Central Switzerland',
    employees: 86, revenue: 14.2, maturity: 52, stack: ['Booking engine', 'Mailchimp', 'Opera PMS'], model: 'B2C hospitality, 3 hotels',
    offer: 'Boutique stays, spa, events', audience: 'International leisure travellers', presence: { website: 66, social: 58, reviews: 82, ads: true },
    pains: [pain('supportLoad', 4, 'indication', 76), pain('dataSilos', 4, 'hypothesis', 61), pain('weakSocial', 3, 'verified', 84)],
    roles: [OWNER, OPS, MKT], stage: 'Qualified', deal: 14000, mrr: 1200, discovered: '2026-12-05',
  },
  {
    name: 'Helix Precision AG', domain: 'helix-precision.demo', industry: 'Manufacturing', sub: 'Precision parts', city: 'St. Gallen', country: 'Switzerland', region: 'Eastern Switzerland',
    employees: 74, revenue: 18.6, maturity: 29, stack: ['SAP Business One', 'Outlook', 'Excel'], model: 'B2B supplier, 140 active accounts',
    offer: 'CNC precision components for medtech', audience: 'Medtech and automotive OEMs', presence: { website: 38, social: 12, reviews: 20, ads: false },
    pains: [pain('manualQuotes', 5, 'verified', 88), pain('noCrm', 4, 'indication', 72), pain('legacySite', 3, 'verified', 91)],
    roles: [OWNER, SALES, IT], stage: 'Researched', deal: 22000, mrr: 900, discovered: '2026-12-10',
  },
  {
    name: 'Nordwand Immobilien', domain: 'nordwand-immo.demo', industry: 'Real Estate', sub: 'Property brokerage', city: 'Zug', country: 'Switzerland', region: 'Central Switzerland',
    employees: 22, revenue: 5.8, maturity: 47, stack: ['Webflow', 'HubSpot Free', 'DocuSign'], model: 'B2C/B2B brokerage',
    offer: 'Premium residential sales and rentals', audience: 'Relocating executives, investors', presence: { website: 72, social: 44, reviews: 55, ads: true },
    pains: [pain('noFollowup', 4, 'verified', 86), pain('slowResponse', 4, 'indication', 68), pain('staticContent', 3, 'hypothesis', 58)],
    roles: [OWNER, SALES], stage: 'Contacted', deal: 9500, mrr: 850, discovered: '2026-12-07',
  },
  {
    name: 'Rhône Logistics SA', domain: 'rhone-logistics.demo', industry: 'Logistics', sub: 'Freight forwarding', city: 'Geneva', country: 'Switzerland', region: 'Lake Geneva',
    employees: 64, revenue: 21.0, maturity: 38, stack: ['Legacy TMS', 'Outlook', 'Excel'], model: 'B2B forwarding',
    offer: 'Road and air freight, customs', audience: 'Importers and exporters in Romandie', presence: { website: 41, social: 18, reviews: 33, ads: false },
    pains: [pain('dataSilos', 5, 'indication', 79), pain('manualQuotes', 4, 'verified', 83), pain('supportLoad', 3, 'hypothesis', 57)],
    roles: [OWNER, OPS, IT], stage: 'Qualified', deal: 26000, mrr: 1100, discovered: '2026-12-03',
  },
  {
    name: 'Maison Lumen Atelier', domain: 'maisonlumen.demo', industry: 'Retail & E-commerce', sub: 'Fashion brand', city: 'Lausanne', country: 'Switzerland', region: 'Lake Geneva',
    employees: 16, revenue: 2.4, maturity: 55, stack: ['Shopify', 'Klaviyo', 'Instagram Shop'], model: 'D2C fashion',
    offer: 'Sustainable ready-to-wear collections', audience: 'Women 25–45, Switzerland and France', presence: { website: 74, social: 61, reviews: 48, ads: true },
    pains: [pain('staticContent', 4, 'verified', 87), pain('dataSilos', 3, 'indication', 66), pain('supportLoad', 3, 'hypothesis', 54)],
    roles: [OWNER, MKT], stage: 'Discovered', deal: 5200, mrr: 1790, discovered: '2026-12-11',
  },
  {
    name: 'Bellavista Ristoranti', domain: 'bellavista-group.demo', industry: 'Hospitality', sub: 'Restaurant group', city: 'Lugano', country: 'Switzerland', region: 'Ticino',
    employees: 58, revenue: 6.9, maturity: 36, stack: ['OpenTable-like widget', 'Instagram', 'POS'], model: 'B2C, 4 restaurants',
    offer: 'Italian fine dining and events', audience: 'Locals, tourists, corporate events', presence: { website: 49, social: 53, reviews: 79, ads: false },
    pains: [pain('weakSocial', 4, 'verified', 89), pain('manualBooking', 3, 'indication', 71), pain('noReviews', 2, 'hypothesis', 50)],
    roles: [OWNER, MKT], stage: 'Researched', deal: 4800, mrr: 990, discovered: '2026-12-08',
  },
  {
    name: 'Kessler Rechtsanwälte', domain: 'kessler-law.demo', industry: 'Professional Services', sub: 'Law firm', city: 'Bern', country: 'Switzerland', region: 'Bern',
    employees: 31, revenue: 7.7, maturity: 31, stack: ['Legacy CMS', 'Outlook', 'Abacus'], model: 'B2B/B2C legal services',
    offer: 'Corporate, employment and real estate law', audience: 'SMEs and private clients', presence: { website: 35, social: 9, reviews: 40, ads: false },
    pains: [pain('legacySite', 4, 'verified', 93), pain('referralOnly', 4, 'indication', 69), pain('supportLoad', 2, 'hypothesis', 48)],
    roles: [OWNER, OPS], stage: 'Discovered', deal: 12000, mrr: 600, discovered: '2026-12-12',
  },
  {
    name: 'Summit Fitness Clubs', domain: 'summitfit.demo', industry: 'Health & Fitness', sub: 'Gym chain', city: 'Basel', country: 'Switzerland', region: 'Northwestern Switzerland',
    employees: 95, revenue: 11.5, maturity: 49, stack: ['Membership software', 'Meta Ads', 'Excel'], model: 'B2C memberships, 6 clubs',
    offer: 'Premium gyms and personal training', audience: 'Urban professionals 25–50', presence: { website: 63, social: 67, reviews: 74, ads: true },
    pains: [pain('noFollowup', 5, 'verified', 85), pain('noCrm', 4, 'indication', 73), pain('supportLoad', 3, 'indication', 65)],
    roles: [OWNER, SALES, MKT], stage: 'Negotiation', deal: 16500, mrr: 1450, discovered: '2026-11-24',
  },
  {
    name: 'Glacier Drive Engadin', domain: 'glacierdrive.demo', industry: 'Mobility', sub: 'Luxury car rental', city: 'St. Moritz', country: 'Switzerland', region: 'Graubünden',
    employees: 9, revenue: 2.2, maturity: 33, stack: ['Jimdo', 'Phone', 'Paper contracts'], model: 'B2C seasonal rentals',
    offer: '4x4 luxury SUVs and chauffeur service', audience: 'Winter tourists, luxury hotels', presence: { website: 40, social: 28, reviews: 52, ads: false },
    pains: [pain('manualBooking', 5, 'verified', 90), pain('staticContent', 4, 'verified', 86), pain('slowResponse', 4, 'hypothesis', 60)],
    roles: [OWNER], stage: 'Contacted', deal: 5800, mrr: 1790, discovered: '2026-12-06',
  },
  {
    name: 'Prime Motion Geneva', domain: 'primemotion.demo', industry: 'Mobility', sub: 'Luxury car rental', city: 'Geneva', country: 'Switzerland', region: 'Lake Geneva',
    employees: 15, revenue: 3.8, maturity: 51, stack: ['WordPress', 'Stripe', 'WhatsApp'], model: 'B2C rentals and events',
    offer: 'Supercars for events, weddings and diplomats', audience: 'International clients, event agencies', presence: { website: 62, social: 57, reviews: 66, ads: true },
    pains: [pain('slowResponse', 4, 'indication', 75), pain('noCrm', 3, 'hypothesis', 58), pain('staticContent', 3, 'verified', 82)],
    roles: [OWNER, SALES], stage: 'Qualified', deal: 7200, mrr: 1790, discovered: '2026-12-04',
  },
  {
    name: 'Terra Viva Wines', domain: 'terraviva.demo', industry: 'Retail & E-commerce', sub: 'Wine merchant', city: 'Valencia', country: 'Spain', region: 'Valencia',
    employees: 19, revenue: 3.3, maturity: 44, stack: ['WooCommerce', 'Holded', 'Mailchimp'], model: 'D2C + HORECA',
    offer: 'Mediterranean wines, subscriptions', audience: 'Wine lovers and restaurants in Spain', presence: { website: 57, social: 49, reviews: 61, ads: true },
    pains: [pain('dataSilos', 4, 'verified', 84), pain('noFollowup', 3, 'indication', 67), pain('weakSocial', 3, 'verified', 80)],
    roles: [OWNER, MKT], stage: 'Researched', deal: 7800, mrr: 790, discovered: '2026-12-09',
  },
  {
    name: 'Clínica Mediterrània', domain: 'clinica-med.demo', industry: 'Healthcare', sub: 'Physiotherapy', city: 'Barcelona', country: 'Spain', region: 'Catalonia',
    employees: 27, revenue: 2.1, maturity: 39, stack: ['Wix', 'Phone', 'Google Sheets'], model: 'B2C clinics, 2 locations',
    offer: 'Physiotherapy and sports medicine', audience: 'Athletes and office workers', presence: { website: 48, social: 42, reviews: 77, ads: false },
    pains: [pain('manualBooking', 5, 'verified', 91), pain('noReviews', 3, 'indication', 64), pain('slowResponse', 3, 'hypothesis', 56)],
    roles: [OWNER, OPS], stage: 'Discovered', deal: 5400, mrr: 450, discovered: '2026-12-12',
  },
  {
    name: 'Brava Interiors', domain: 'brava-interiors.demo', industry: 'Professional Services', sub: 'Interior design', city: 'Madrid', country: 'Spain', region: 'Madrid',
    employees: 14, revenue: 1.9, maturity: 46, stack: ['Squarespace', 'Pinterest', 'Excel'], model: 'B2C/B2B projects',
    offer: 'Residential and hospitality interiors', audience: 'Homeowners and boutique hotels', presence: { website: 69, social: 64, reviews: 45, ads: false },
    pains: [pain('referralOnly', 4, 'verified', 83), pain('manualQuotes', 3, 'indication', 66), pain('noCrm', 3, 'hypothesis', 52)],
    roles: [OWNER], stage: 'Lost', deal: 6000, mrr: 590, discovered: '2026-11-18',
  },
  {
    name: 'Isar Medical Devices', domain: 'isar-medical.demo', industry: 'Manufacturing', sub: 'Medical devices', city: 'Munich', country: 'Germany', region: 'Bavaria',
    employees: 92, revenue: 24.5, maturity: 57, stack: ['Salesforce (partial)', 'SAP', 'Confluence'], model: 'B2B distributor network',
    offer: 'Surgical instruments', audience: 'Hospitals and distributors in DACH', presence: { website: 68, social: 34, reviews: 30, ads: false },
    pains: [pain('supportLoad', 4, 'indication', 71), pain('dataSilos', 4, 'verified', 82), pain('manualQuotes', 3, 'hypothesis', 55)],
    roles: [OWNER, SALES, IT], stage: 'Won', deal: 31000, mrr: 1600, discovered: '2026-10-28',
  },
  {
    name: 'Donau Event Studio', domain: 'donau-events.demo', industry: 'Hospitality', sub: 'Event agency', city: 'Vienna', country: 'Austria', region: 'Vienna',
    employees: 23, revenue: 4.1, maturity: 53, stack: ['HubSpot Starter', 'Canva', 'Asana'], model: 'B2B events',
    offer: 'Corporate events and incentives', audience: 'HR and marketing teams', presence: { website: 71, social: 59, reviews: 50, ads: true },
    pains: [pain('manualQuotes', 4, 'verified', 85), pain('noFollowup', 3, 'indication', 63), pain('staticContent', 2, 'hypothesis', 47)],
    roles: [OWNER, SALES], stage: 'Won', deal: 9800, mrr: 1200, discovered: '2026-11-02',
  },
  {
    name: 'Milano Moto Club Rent', domain: 'milanomoto.demo', industry: 'Mobility', sub: 'Premium vehicle rental', city: 'Milan', country: 'Italy', region: 'Lombardy',
    employees: 17, revenue: 2.7, maturity: 42, stack: ['WordPress', 'Phone', 'Excel'], model: 'B2C rentals and tours',
    offer: 'Premium motorbikes and sports cars, guided tours', audience: 'Tourists and enthusiasts', presence: { website: 55, social: 63, reviews: 69, ads: false },
    pains: [pain('manualBooking', 4, 'verified', 84), pain('noCrm', 3, 'indication', 62), pain('weakSocial', 2, 'hypothesis', 46)],
    roles: [OWNER, MKT], stage: 'Discovered', deal: 6100, mrr: 990, discovered: '2026-12-11',
  },
  {
    name: 'Swiss Alpine Properties', domain: 'swissalpine-prop.demo', industry: 'Real Estate', sub: 'Holiday rentals', city: 'St. Moritz', country: 'Switzerland', region: 'Graubünden',
    employees: 11, revenue: 2.9, maturity: 37, stack: ['Airbnb', 'Booking.com', 'Excel'], model: 'B2C holiday homes, 34 units',
    offer: 'Luxury chalets and apartments', audience: 'International families', presence: { website: 46, social: 39, reviews: 81, ads: false },
    pains: [pain('supportLoad', 4, 'verified', 80), pain('dataSilos', 3, 'indication', 68), pain('staticContent', 3, 'verified', 78)],
    roles: [OWNER, OPS], stage: 'Contacted', deal: 8800, mrr: 990, discovered: '2026-12-01',
  },
  {
    name: 'Bodensee Bikes', domain: 'bodensee-bikes.demo', industry: 'Retail & E-commerce', sub: 'E-bike retail', city: 'Stuttgart', country: 'Germany', region: 'Baden-Württemberg',
    employees: 38, revenue: 8.2, maturity: 61, stack: ['Shopware', 'Weclapp', 'Zendesk'], model: 'Omnichannel retail',
    offer: 'E-bikes, service and leasing', audience: 'Commuters and leisure riders', presence: { website: 77, social: 55, reviews: 72, ads: true },
    pains: [pain('supportLoad', 4, 'verified', 86), pain('dataSilos', 3, 'indication', 64), pain('noFollowup', 2, 'hypothesis', 49)],
    roles: [OWNER, OPS, IT], stage: 'Meeting Scheduled', deal: 13500, mrr: 1100, discovered: '2026-11-27',
  },
  {
    name: 'Aare Treuhand Partner', domain: 'aare-treuhand.demo', industry: 'Professional Services', sub: 'Accounting firm', city: 'Bern', country: 'Switzerland', region: 'Bern',
    employees: 26, revenue: 4.6, maturity: 35, stack: ['Bexio', 'Outlook', 'Paper files'], model: 'B2B fiduciary services',
    offer: 'Accounting, payroll and tax for SMEs', audience: 'Swiss SMEs and start-ups', presence: { website: 44, social: 14, reviews: 39, ads: false },
    pains: [pain('supportLoad', 4, 'indication', 72), pain('referralOnly', 3, 'verified', 81), pain('legacySite', 3, 'verified', 88)],
    roles: [OWNER, OPS], stage: 'Researched', deal: 10500, mrr: 750, discovered: '2026-12-10',
  },
  {
    name: 'Costa Brava Yachts', domain: 'costabrava-yachts.demo', industry: 'Mobility', sub: 'Yacht charter', city: 'Barcelona', country: 'Spain', region: 'Catalonia',
    employees: 13, revenue: 3.6, maturity: 48, stack: ['WordPress', 'WhatsApp', 'Stripe'], model: 'B2C charters',
    offer: 'Day and week yacht charters', audience: 'Tourists and corporate groups', presence: { website: 60, social: 66, reviews: 70, ads: true },
    pains: [pain('slowResponse', 5, 'verified', 87), pain('noCrm', 3, 'indication', 61), pain('manualBooking', 3, 'indication', 66)],
    roles: [OWNER, SALES], stage: 'Qualified', deal: 7400, mrr: 990, discovered: '2026-12-05',
  },
  {
    name: 'Zürichberg Private Clinic', domain: 'zuerichberg-clinic.demo', industry: 'Healthcare', sub: 'Aesthetic medicine', city: 'Zurich', country: 'Switzerland', region: 'Zurich',
    employees: 34, revenue: 8.8, maturity: 58, stack: ['Webflow', 'Booking tool', 'HubSpot'], model: 'B2C private clinic',
    offer: 'Dermatology and preventive medicine', audience: 'High-income professionals', presence: { website: 79, social: 62, reviews: 76, ads: true },
    pains: [pain('noFollowup', 3, 'indication', 69), pain('supportLoad', 3, 'hypothesis', 57), pain('noReviews', 2, 'verified', 77)],
    roles: [OWNER, MKT, OPS], stage: 'Proposal Sent', deal: 11200, mrr: 1200, discovered: '2026-11-29',
  },
  {
    name: 'Ticino Gourmet Supply', domain: 'ticino-gourmet.demo', industry: 'Logistics', sub: 'Food wholesale', city: 'Lugano', country: 'Switzerland', region: 'Ticino',
    employees: 41, revenue: 12.4, maturity: 30, stack: ['Legacy ERP', 'Fax / email orders', 'Excel'], model: 'B2B wholesale to HORECA',
    offer: 'Fresh produce and Italian specialities', audience: 'Restaurants and hotels in southern Switzerland', presence: { website: 33, social: 21, reviews: 42, ads: false },
    pains: [pain('dataSilos', 5, 'verified', 89), pain('manualQuotes', 4, 'indication', 70), pain('legacySite', 3, 'verified', 90)],
    roles: [OWNER, OPS, IT], stage: 'Discovered', deal: 19500, mrr: 950, discovered: '2026-12-12',
  },
];

function clamp(n: number, lo = 0, hi = 100) {
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

export const COMPANIES: Company[] = SEEDS.map((s, i) => {
  const sev = s.pains.reduce((a, p) => a + p.severity * (p.confidence / 100), 0);
  const score = clamp(48 + sev * 4.2 + (60 - s.maturity) * 0.35);
  const urgency = clamp(40 + sev * 4 + (s.pains[0].severity - 3) * 6);
  const difficulty = clamp(25 + s.employees * 0.3 + (s.maturity > 50 ? 10 : 0) - (s.roles.length === 1 ? 8 : 0));
  const impact = clamp(45 + sev * 3.6 + Math.log10(s.revenue + 1) * 8);
  const priority: Priority = score >= 82 ? 'HIGH' : score >= 70 ? 'MEDIUM' : 'LOW';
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
  | 'Company expansion'
  | 'New office opening'
  | 'Hiring activity'
  | 'New service launch'
  | 'Funding announcement'
  | 'Technology change'
  | 'Digital transformation';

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

export const SIGNALS: Signal[] = [
  { id: 's1', company: 'c01', type: 'New office opening', date: '2026-12-11', relevance: 94, evidence: 'Simulated source · press note on a 5th clinic in Winterthur', need: 'Booking volume will outgrow phone scheduling', service: 'AI Agents' },
  { id: 's2', company: 'c02', type: 'Company expansion', date: '2026-12-10', relevance: 91, evidence: 'Simulated source · 4 new vehicles added to the fleet page', need: 'Launch content for each new vehicle', service: 'Content & Social Media' },
  { id: 's3', company: 'c04', type: 'Hiring activity', date: '2026-12-10', relevance: 88, evidence: 'Simulated source · job ad “Sales Assistant – quotes & Excel”', need: 'Quote process is a bottleneck', service: 'Custom Software' },
  { id: 's4', company: 'c06', type: 'Technology change', date: '2026-12-09', relevance: 86, evidence: 'Simulated source · tender for a new TMS', need: 'Integration between new TMS and accounting', service: 'API Integrations' },
  { id: 's5', company: 'c10', type: 'New office opening', date: '2026-12-08', relevance: 84, evidence: 'Simulated source · 7th club announced for spring 2027', need: 'Lead follow-up at scale for pre-sales', service: 'Business Automation' },
  { id: 's6', company: 'c03', type: 'Digital transformation', date: '2026-12-08', relevance: 81, evidence: 'Simulated source · LinkedIn post about guest-experience project', need: 'Guest questions answered automatically', service: 'AI Agents' },
  { id: 's7', company: 'c11', type: 'New service launch', date: '2026-12-07', relevance: 83, evidence: 'Simulated source · chauffeur service added to website', need: 'Online booking for a new service line', service: 'AI Agents' },
  { id: 's8', company: 'c24', type: 'Hiring activity', date: '2026-12-07', relevance: 79, evidence: 'Simulated source · job ad “Order entry clerk (fax/email)”', need: 'Manual order entry to automate', service: 'Business Automation' },
  { id: 's9', company: 'c05', type: 'Funding announcement', date: '2026-12-05', relevance: 72, evidence: 'Simulated source · investor partnership announced', need: 'Scale lead generation for new developments', service: 'Lead Generation Systems' },
  { id: 's10', company: 'c07', type: 'New service launch', date: '2026-12-04', relevance: 76, evidence: 'Simulated source · first menswear capsule announced', need: 'Video content for a product launch', service: 'Content & Social Media' },
  { id: 's11', company: 'c12', type: 'Company expansion', date: '2026-12-03', relevance: 80, evidence: 'Simulated source · new pick-up point at the airport', need: 'Faster replies to international enquiries', service: 'AI Agents' },
  { id: 's12', company: 'c21', type: 'Digital transformation', date: '2026-12-02', relevance: 70, evidence: 'Simulated source · switch to cloud accounting announced', need: 'Client portal and FAQ automation', service: 'AI Agents' },
  { id: 's13', company: 'c13', type: 'Technology change', date: '2026-11-30', relevance: 68, evidence: 'Simulated source · new ERP module installed', need: 'Shop and ERP stock sync', service: 'API Integrations' },
  { id: 's14', company: 'c18', type: 'Hiring activity', date: '2026-11-28', relevance: 66, evidence: 'Simulated source · job ad “Social media intern”', need: 'Outsourced content production', service: 'Content & Social Media' },
  { id: 's15', company: 'c09', type: 'Digital transformation', date: '2026-11-26', relevance: 64, evidence: 'Simulated source · website relaunch tender', need: 'New website with lead capture', service: 'Websites & Applications' },
  { id: 's16', company: 'c22', type: 'Company expansion', date: '2026-11-24', relevance: 74, evidence: 'Simulated source · second boat added for 2027 season', need: 'Instant replies to charter enquiries', service: 'AI Agents' },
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
  { name: 'JPA LABS', hq: 'Switzerland', services: ['AI Agents', 'Business Automation', 'Custom Software', 'Websites & Applications', 'Content & Social Media', 'API Integrations'], positioning: 'AI-native studio: intelligence, automation and content in one team', priceLevel: 2, digital: 82, aiDepth: 90, speed: 88, nicheFocus: 84, differentiator: 'Finds the problem before pitching the service', weakness: 'Young brand, case studies in progress', self: true },
  { name: 'Helvetic Digital AG (fictional)', hq: 'Zurich', services: ['Websites & Applications', 'Lead Generation Systems', 'CRM Systems'], positioning: 'Full-service digital agency for corporates', priceLevel: 3, digital: 88, aiDepth: 42, speed: 45, nicheFocus: 30, differentiator: 'Large team, enterprise references', weakness: 'Slow and expensive for SMEs' },
  { name: 'Lakeside Automation GmbH (fictional)', hq: 'Lucerne', services: ['Business Automation', 'API Integrations', 'CRM Systems'], positioning: 'Process automation consultants', priceLevel: 2, digital: 54, aiDepth: 61, speed: 63, nicheFocus: 48, differentiator: 'Deep integration know-how', weakness: 'No content or brand capability' },
  { name: 'NordPeak Studio (fictional)', hq: 'Geneva', services: ['Content & Social Media', 'Websites & Applications'], positioning: 'Creative studio for luxury brands', priceLevel: 3, digital: 79, aiDepth: 25, speed: 52, nicheFocus: 72, differentiator: 'Strong visual portfolio', weakness: 'No automation or AI offering' },
  { name: 'SwiftBot Solutions (fictional)', hq: 'Basel', services: ['AI Agents', 'AI Consulting'], positioning: 'Chatbots for customer service', priceLevel: 1, digital: 60, aiDepth: 70, speed: 74, nicheFocus: 35, differentiator: 'Low entry price', weakness: 'Generic bots, little business analysis' },
];

// ── Agentes (simulados) ────────────────────────────────────────────────────
export type AgentState = 'ONLINE' | 'IDLE' | 'PROCESSING' | 'OFFLINE';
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
  { id: 'scout', name: 'Scout Agent', role: 'Discovers companies that match the ideal customer profile', state: 'PROCESSING', last: 'Scanning mobility companies in Graubünden', tasks: 1284, success: 97, load: series(1) },
  { id: 'research', name: 'Research Agent', role: 'Builds a company dossier from public signals', state: 'ONLINE', last: 'Dossier completed · Ticino Gourmet Supply', tasks: 642, success: 95, load: series(2) },
  { id: 'pain', name: 'Pain Detector', role: 'Detects inefficiencies and classifies evidence', state: 'PROCESSING', last: 'Classifying 3 findings · Kessler Rechtsanwälte', tasks: 538, success: 91, load: series(3) },
  { id: 'match', name: 'Opportunity Matcher', role: 'Maps problems to JPA LABS services and values them', state: 'ONLINE', last: 'Matched AI booking assistant · Alpine Dental Group', tasks: 512, success: 93, load: series(4) },
  { id: 'signal', name: 'Buying Signal Agent', role: 'Monitors expansions, hiring and technology changes', state: 'ONLINE', last: 'New signal · Alpine Dental Group opens 5th clinic', tasks: 2210, success: 89, load: series(5) },
  { id: 'lead', name: 'Lead Intelligence Agent', role: 'Identifies decision makers and the best approach', state: 'IDLE', last: 'Waiting for new qualified companies', tasks: 318, success: 88, load: series(6) },
  { id: 'sales', name: 'Sales Agent', role: 'Prepares sales strategy and outreach drafts', state: 'ONLINE', last: 'Outreach draft ready · Velocità Prestige Rentals', tasks: 205, success: 92, load: series(7) },
  { id: 'proposal', name: 'Proposal Agent', role: 'Generates tailored proposals', state: 'IDLE', last: 'Proposal v2 · Zürichberg Private Clinic', tasks: 64, success: 96, load: series(8) },
  { id: 'follow', name: 'Follow-up Agent', role: 'Schedules reminders and follow-ups (requires approval)', state: 'OFFLINE', last: 'Paused by user', tasks: 147, success: 90, load: series(9) },
];

// ── Series temporales (ficticias) ───────────────────────────────────────────
export const OPPORTUNITY_TREND = [
  { m: 'Jan', discovered: 120, qualified: 22, won: 1 },
  { m: 'Feb', discovered: 148, qualified: 27, won: 1 },
  { m: 'Mar', discovered: 176, qualified: 31, won: 2 },
  { m: 'Apr', discovered: 210, qualified: 38, won: 2 },
  { m: 'May', discovered: 236, qualified: 41, won: 3 },
  { m: 'Jun', discovered: 262, qualified: 47, won: 3 },
  { m: 'Jul', discovered: 251, qualified: 44, won: 2 },
  { m: 'Aug', discovered: 289, qualified: 53, won: 4 },
  { m: 'Sep', discovered: 334, qualified: 61, won: 4 },
  { m: 'Oct', discovered: 371, qualified: 68, won: 5 },
  { m: 'Nov', discovered: 412, qualified: 79, won: 6 },
  { m: 'Dec', discovered: 458, qualified: 86, won: 7 },
];

export const KPIS = {
  analyzed: 3412,
  qualified: 286,
  highPriority: COMPANIES.filter((c) => c.priority === 'HIGH').length + 31,
  activeDeals: COMPANIES.filter((c) => ['Meeting Scheduled', 'Proposal Sent', 'Negotiation'].includes(c.stage)).length + 9,
  pipeline: COMPANIES.filter((c) => !['Lost', 'Won'].includes(c.stage)).reduce((a, c) => a + c.deal + c.mrr * 12, 0),
  meetings: 23,
};

export const ACTIVITY_TEMPLATES: { kind: 'discovered' | 'opportunity' | 'analysis' | 'signal' | 'proposal'; text: (c: Company) => string }[] = [
  { kind: 'discovered', text: (c) => `New company discovered · ${c.name} (${c.city})` },
  { kind: 'opportunity', text: (c) => `High-value opportunity detected · ${c.name} · CHF ${c.deal.toLocaleString('de-CH')}` },
  { kind: 'analysis', text: (c) => `Company analysis completed · ${c.name} · score ${c.score}` },
  { kind: 'signal', text: (c) => `New buying signal identified · ${c.name}` },
  { kind: 'proposal', text: (c) => `Proposal generated · ${c.name}` },
];

/** Historial de actividad CRM (ficticio) por etapa. */
export function stageHistory(c: Company): { date: string; text: string }[] {
  const steps: Record<Stage, string> = {
    Discovered: 'Discovered by Scout Agent',
    Researched: 'Dossier completed by Research Agent',
    Qualified: `Qualified · score ${c.score}`,
    Contacted: 'First message sent (manual, approved by user)',
    'Meeting Scheduled': 'Discovery call booked',
    'Proposal Sent': 'Proposal sent',
    Negotiation: 'Negotiating scope and start date',
    Won: 'Contract signed',
    Lost: 'Closed lost · timing',
  };
  const idx = STAGES.indexOf(c.stage);
  const order = c.stage === 'Lost' ? [0, 1, 2, 3, 8] : STAGES.slice(0, idx + 1).map((_, i) => i);
  const base = new Date(c.discovered).getTime();
  return order.map((s, i) => ({ date: new Date(base + i * 2.5 * 86400000).toISOString().slice(0, 10), text: steps[STAGES[s]] })).reverse();
}
