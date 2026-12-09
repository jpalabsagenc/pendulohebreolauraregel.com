import type { L } from '@/lib/i18n';
import type { ServiceSlug } from './services';

export type Plan = { name: string; price: number; highlight?: boolean; items: L[] };

export const plans: Plan[] = [
  {
    name: 'Digital Care',
    price: 390,
    items: [
      { en: '4 posts', es: '4 publicaciones' },
      { en: '1 short AI video', es: '1 vídeo corto con IA' },
      { en: 'Basic designs', es: 'Diseños básicos' },
      { en: 'Monthly digital advice', es: 'Asesoramiento digital mensual' },
    ],
  },
  {
    name: 'Growth',
    price: 790,
    highlight: true,
    items: [
      { en: '8 posts', es: '8 publicaciones' },
      { en: '2 AI videos', es: '2 vídeos IA' },
      { en: 'Management of 2 social networks', es: 'Gestión de 2 redes sociales' },
      { en: 'Content planning', es: 'Planificación de contenido' },
      { en: 'Monthly report', es: 'Informe mensual' },
    ],
  },
  {
    name: 'Elite',
    price: 1490,
    items: [
      { en: '12 posts', es: '12 publicaciones' },
      { en: '4 AI videos', es: '4 vídeos IA' },
      { en: 'Management of up to 3 social networks', es: 'Gestión de hasta 3 redes sociales' },
      { en: 'Marketing strategy', es: 'Estrategia de marketing' },
      { en: 'Advertising creatives', es: 'Creatividades publicitarias' },
      { en: 'Monitoring and optimisation', es: 'Seguimiento y optimización' },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Configurador: cada grupo es un servicio; cada opción tiene su precio. */

export type ConfigOption = { id: string; label: L; price: number; monthly?: boolean; from?: boolean };
export type ConfigGroup = {
  id: string;
  service: ServiceSlug;
  title: L;
  hint: L;
  /** single: una opción (o ninguna). multi: varias, con cantidad. */
  mode: 'single' | 'multi';
  options: ConfigOption[];
};

export const configGroups: ConfigGroup[] = [
  {
    id: 'video',
    service: 'ai-video-studio',
    title: { en: 'AI advertising video', es: 'Vídeo publicitario IA' },
    hint: { en: 'Choose the formats and how many of each.', es: 'Elige los formatos y cuántos de cada uno.' },
    mode: 'multi',
    options: [
      { id: 'v15', label: { en: '10–15 s video', es: 'Vídeo 10-15 s' }, price: 190 },
      { id: 'v30', label: { en: '30 s video', es: 'Vídeo 30 s' }, price: 290 },
      { id: 'v60', label: { en: '45–60 s video', es: 'Vídeo 45-60 s' }, price: 450 },
      { id: 'vav', label: { en: 'AI avatar video', es: 'Vídeo con avatar IA' }, price: 350 },
      { id: 'vco', label: { en: 'Corporate video', es: 'Vídeo corporativo' }, price: 590, from: true },
    ],
  },
  {
    id: 'branding',
    service: 'branding-identity',
    title: { en: 'Branding', es: 'Branding' },
    hint: { en: 'Pick the level that fits your brand.', es: 'Elige el nivel que encaja con tu marca.' },
    mode: 'single',
    options: [
      { id: 'b-kit', label: { en: 'Social media visual kit', es: 'Kit visual para redes' }, price: 120, from: true },
      { id: 'b-logo', label: { en: 'Logo design', es: 'Diseño de logotipo' }, price: 390, from: true },
      { id: 'b-id', label: { en: 'Corporate identity', es: 'Identidad corporativa' }, price: 590, from: true },
      { id: 'b-full', label: { en: 'Complete identity + brand manual', es: 'Identidad completa + manual' }, price: 950 },
    ],
  },
  {
    id: 'web',
    service: 'web-development',
    title: { en: 'Web development', es: 'Desarrollo web' },
    hint: { en: 'From a single landing page to a full online shop.', es: 'Desde una landing hasta una tienda online completa.' },
    mode: 'single',
    options: [
      { id: 'w-land', label: { en: 'Landing page', es: 'Landing page' }, price: 690 },
      { id: 'w-start', label: { en: 'Web Starter', es: 'Web Starter' }, price: 1490 },
      { id: 'w-biz', label: { en: 'Web Business', es: 'Web Business' }, price: 2490 },
      { id: 'w-shop', label: { en: 'E-commerce', es: 'E-commerce' }, price: 3490, from: true },
    ],
  },
  {
    id: 'social',
    service: 'social-media-marketing',
    title: { en: 'Social media management', es: 'Gestión de redes sociales' },
    hint: { en: 'Monthly plans. Billed every month.', es: 'Planes mensuales. Se facturan cada mes.' },
    mode: 'single',
    options: [
      { id: 's-start', label: { en: 'Starter', es: 'Starter' }, price: 490, monthly: true },
      { id: 's-biz', label: { en: 'Business', es: 'Business' }, price: 890, monthly: true },
      { id: 's-prem', label: { en: 'Premium', es: 'Premium' }, price: 1490, monthly: true },
    ],
  },
  {
    id: 'automation',
    service: 'ai-automation',
    title: { en: 'Automation', es: 'Automatización' },
    hint: { en: 'Indicative starting prices; the final quote depends on the tools you use.', es: 'Precios de partida orientativos; el presupuesto final depende de las herramientas que uses.' },
    mode: 'single',
    options: [
      { id: 'a-one', label: { en: 'Single automation', es: 'Automatización sencilla' }, price: 290, from: true },
      { id: 'a-bot', label: { en: 'Chatbot or assistant', es: 'Chatbot o asistente' }, price: 590, from: true },
      { id: 'a-sys', label: { en: 'Complete automated system', es: 'Sistema automatizado completo' }, price: 1290, from: true },
    ],
  },
];
