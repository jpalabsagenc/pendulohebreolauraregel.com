import type { Department } from './types';

// DATOS PROVISIONALES: el documento maestro no estaba disponible en el repositorio.
// Ajusta nombres, descripciones y responsables aquí; el resto de la app se adapta.
export const departments: Department[] = [
  {
    id: 'direccion',
    name: 'Dirección de Operaciones',
    short: 'Dirección',
    color: '#65e3ff',
    description:
      'Coordina todos los departamentos, fija prioridades, reparte el trabajo y supervisa la calidad de cada entrega.',
    leadId: 'alex',
    kpis: [
      { label: 'Proyectos activos', value: '9', trend: 2 },
      { label: 'Entregas a tiempo', value: '94 %', trend: 3 },
      { label: 'Aprobaciones pendientes', value: '5' },
    ],
  },
  {
    id: 'comercial',
    name: 'Comercial y Clientes',
    short: 'Comercial',
    color: '#34d399',
    description: 'Captación, CRM, propuestas comerciales y relación continua con los clientes.',
    leadId: 'leo',
    kpis: [
      { label: 'Pipeline abierto', value: '48.600 €', trend: 12 },
      { label: 'Tasa de cierre', value: '31 %', trend: 4 },
      { label: 'Satisfacción', value: '4,8 / 5' },
    ],
  },
  {
    id: 'marketing',
    name: 'Marketing y Redes Sociales',
    short: 'Marketing',
    color: '#f472b6',
    description: 'Estrategia de marca, campañas, redes sociales, copywriting y calendario de contenido.',
    leadId: 'maya',
    kpis: [
      { label: 'Piezas este mes', value: '64', trend: 18 },
      { label: 'Alcance (sim.)', value: '212 k', trend: 9 },
      { label: 'Engagement (sim.)', value: '5,4 %', trend: 1 },
    ],
  },
  {
    id: 'audiovisual',
    name: 'Producción Audiovisual',
    short: 'Audiovisual',
    color: '#fb923c',
    description: 'Vídeo, edición, motion graphics, fotografía y dirección de arte.',
    leadId: 'noah',
    kpis: [
      { label: 'Vídeos en producción', value: '7' },
      { label: 'Horas de render (sim.)', value: '36 h' },
      { label: 'Revisiones medias', value: '1,6' },
    ],
  },
  {
    id: 'web',
    name: 'Desarrollo Web',
    short: 'Web',
    color: '#a78bfa',
    description: 'Diseño UX/UI, desarrollo de webs, tiendas online, landing pages y mantenimiento.',
    leadId: 'liam',
    kpis: [
      { label: 'Webs en curso', value: '4' },
      { label: 'Rendimiento medio', value: '92 / 100' },
      { label: 'Incidencias abiertas', value: '3' },
    ],
  },
  {
    id: 'ia',
    name: 'Inteligencia Artificial y Datos',
    short: 'IA',
    color: '#22d3ee',
    description: 'Diseño de asistentes, automatizaciones, análisis de datos e informes.',
    leadId: 'emma',
    kpis: [
      { label: 'Flujos diseñados', value: '12' },
      { label: 'Informes semanales', value: '6' },
      { label: 'Horas ahorradas (est.)', value: '41 h' },
    ],
  },
  {
    id: 'finanzas',
    name: 'Finanzas y Administración',
    short: 'Finanzas',
    color: '#facc15',
    description: 'Facturación, presupuestos, control de gastos, tesorería y administración.',
    leadId: 'daniel',
    kpis: [
      { label: 'Facturado (mes)', value: '23.450 €', trend: 7 },
      { label: 'Cobros pendientes', value: '6.180 €' },
      { label: 'Margen bruto', value: '58 %', trend: 2 },
    ],
  },
];

export const departmentById = Object.fromEntries(departments.map((d) => [d.id, d])) as Record<
  Department['id'],
  Department
>;
