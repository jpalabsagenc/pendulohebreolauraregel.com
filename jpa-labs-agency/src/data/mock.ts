// DATOS DE DEMOSTRACIÓN. Clientes, cifras y conversaciones son ficticios.
import type {
  Approval,
  Client,
  ContentItem,
  Conversation,
  FileItem,
  Lead,
  Notification,
  Project,
  Task,
  Invoice,
  Expense,
  Campaign,
  Production,
  Website,
  Automation,
} from './types';

export const clients: Client[] = [
  { id: 'c1', name: 'Aurora Cosmetics', sector: 'Cosmética', city: 'Madrid', contact: 'Irene Vidal', since: '2025-03-12', monthly: 3200, health: 'excelente' },
  { id: 'c2', name: 'Café Origen', sector: 'Hostelería', city: 'Valencia', contact: 'Marcos Sanz', since: '2025-06-01', monthly: 1800, health: 'buena' },
  { id: 'c3', name: 'Gimnasio Atlas', sector: 'Deporte', city: 'Sevilla', contact: 'Paula Ortega', since: '2025-09-20', monthly: 2400, health: 'buena' },
  { id: 'c4', name: 'Inmobiliaria Horizonte', sector: 'Inmobiliario', city: 'Málaga', contact: 'Jorge Lara', since: '2024-11-08', monthly: 4100, health: 'en riesgo' },
  { id: 'c5', name: 'Estudio Yoga Prana', sector: 'Bienestar', city: 'Barcelona', contact: 'Nuria Gil', since: '2026-11-25', monthly: 950, health: 'excelente' },
  { id: 'c6', name: 'Bodegas Valle Alto', sector: 'Vinos', city: 'Logroño', contact: 'Andrés Ruiz', since: '2025-01-15', monthly: 2750, health: 'buena' },
  { id: 'c7', name: 'TecnoReparaciones', sector: 'Servicios técnicos', city: 'Zaragoza', contact: 'Lucía Peña', since: '2026-02-03', monthly: 1200, health: 'buena' },
];


export const projects: Project[] = [
  { id: 'p1', name: 'Tienda online Aurora', clientId: 'c1', departmentIds: ['web', 'audiovisual', 'marketing'], ownerId: 'liam', progress: 68, status: 'en curso', due: '2026-12-22', budget: 9800 },
  { id: 'p2', name: 'Vídeo corporativo Café Origen', clientId: 'c2', departmentIds: ['audiovisual'], ownerId: 'noah', progress: 82, status: 'revisión', due: '2026-12-12', budget: 3400 },
  { id: 'p3', name: 'Campaña de Navidad', clientId: 'c1', departmentIds: ['marketing', 'audiovisual'], ownerId: 'maya', progress: 45, status: 'en curso', due: '2026-12-15', budget: 5200 },
  { id: 'p4', name: 'Landing Gimnasio Atlas', clientId: 'c3', departmentIds: ['web', 'marketing'], ownerId: 'ethan', progress: 30, status: 'en curso', due: '2027-01-10', budget: 2900 },
  { id: 'p5', name: 'Redes sociales Horizonte', clientId: 'c4', departmentIds: ['marketing'], ownerId: 'sofia', progress: 55, status: 'en curso', due: '2026-12-31', budget: 4100 },
  { id: 'p6', name: 'Asistente de reservas (prototipo)', clientId: 'c5', departmentIds: ['ia', 'web'], ownerId: 'emma', progress: 20, status: 'planificación', due: '2027-01-25', budget: 3600 },
  { id: 'p7', name: 'Identidad visual Valle Alto', clientId: 'c6', departmentIds: ['audiovisual', 'marketing'], ownerId: 'luna', progress: 100, status: 'entregado', due: '2026-11-28', budget: 4500 },
  { id: 'p8', name: 'Cuadro de mando de ventas', clientId: 'c7', departmentIds: ['ia'], ownerId: 'jack', progress: 60, status: 'en curso', due: '2026-12-19', budget: 2200 },
  { id: 'p9', name: 'Rediseño web Horizonte', clientId: 'c4', departmentIds: ['web'], ownerId: 'liam', progress: 10, status: 'en pausa', due: '2027-02-15', budget: 7600 },
];


export const tasks: Task[] = [
  { id: 't1', title: 'Configurar pasarela de pago (modo prueba)', projectId: 'p1', assigneeId: 'liam', status: 'en curso', priority: 'alta', due: '2026-12-09' },
  { id: 't2', title: 'Fotografía de producto: 24 referencias', projectId: 'p1', assigneeId: 'luna', status: 'revisión', priority: 'media', due: '2026-12-10' },
  { id: 't3', title: 'Corrección de color final', projectId: 'p2', assigneeId: 'noah', status: 'en curso', priority: 'alta', due: '2026-12-08' },
  { id: 't4', title: 'Guion del anuncio de Navidad', projectId: 'p3', assigneeId: 'olivia', status: 'revisión', priority: 'alta', due: '2026-12-07' },
  { id: 't5', title: 'Plan de medios de la campaña', projectId: 'p3', assigneeId: 'maya', status: 'en curso', priority: 'alta', due: '2026-12-09' },
  { id: 't6', title: 'Wireframes de la landing', projectId: 'p4', assigneeId: 'ethan', status: 'hecho', priority: 'media', due: '2026-12-03' },
  { id: 't7', title: 'Prototipo de alta fidelidad', projectId: 'p4', assigneeId: 'ethan', status: 'en curso', priority: 'media', due: '2026-12-14' },
  { id: 't8', title: 'Calendario editorial de diciembre', projectId: 'p5', assigneeId: 'sofia', status: 'hecho', priority: 'media', due: '2026-12-01' },
  { id: 't9', title: 'Respuesta a reseñas negativas', projectId: 'p5', assigneeId: 'grace', status: 'pendiente', priority: 'alta', due: '2026-12-08' },
  { id: 't10', title: 'Mapa de conversaciones del asistente', projectId: 'p6', assigneeId: 'emma', status: 'en curso', priority: 'media', due: '2026-12-16' },
  { id: 't11', title: 'Limpieza de datos de ventas', projectId: 'p8', assigneeId: 'jack', status: 'en curso', priority: 'media', due: '2026-12-11' },
  { id: 't12', title: 'Presupuesto rediseño Horizonte', projectId: 'p9', assigneeId: 'daniel', status: 'pendiente', priority: 'baja', due: '2026-12-18' },
  { id: 't13', title: 'Revisión semanal de prioridades', projectId: 'p3', assigneeId: 'alex', status: 'en curso', priority: 'alta', due: '2026-12-07' },
  { id: 't14', title: 'Propuesta Clínica Dental Sonrisa', projectId: 'p5', assigneeId: 'leo', status: 'en curso', priority: 'alta', due: '2026-12-10' },
  { id: 't15', title: 'Facturas de noviembre', projectId: 'p7', assigneeId: 'daniel', status: 'revisión', priority: 'media', due: '2026-12-07' },
  { id: 't16', title: 'Copys de producto (24 fichas)', projectId: 'p1', assigneeId: 'olivia', status: 'pendiente', priority: 'media', due: '2026-12-13' },
];

export const leads: Lead[] = [
  { id: 'l1', company: 'Clínica Dental Sonrisa', contact: 'Dra. Elena Mora', stage: 'propuesta', value: 6400, ownerId: 'leo', source: 'Recomendación', lastTouch: '2026-12-04' },
  { id: 'l2', company: 'Panadería La Espiga', contact: 'Tomás Rey', stage: 'contactado', value: 1900, ownerId: 'leo', source: 'Web', lastTouch: '2026-12-03' },
  { id: 'l3', company: 'Hotel Mirador', contact: 'Carmen Soto', stage: 'negociación', value: 12800, ownerId: 'leo', source: 'LinkedIn', lastTouch: '2026-12-05' },
  { id: 'l4', company: 'Academia Idiomas Plus', contact: 'Raúl Benítez', stage: 'nuevo', value: 3200, ownerId: 'grace', source: 'Instagram', lastTouch: '2026-12-05' },
  { id: 'l5', company: 'Óptica Visión Clara', contact: 'Sara Fuentes', stage: 'nuevo', value: 2500, ownerId: 'grace', source: 'Web', lastTouch: '2026-12-02' },
  { id: 'l6', company: 'Talleres Motor Sur', contact: 'Javier Núñez', stage: 'propuesta', value: 4300, ownerId: 'leo', source: 'Evento', lastTouch: '2026-11-30' },
  { id: 'l7', company: 'Floristería Jazmín', contact: 'Ana Prieto', stage: 'ganado', value: 1500, ownerId: 'leo', source: 'Recomendación', lastTouch: '2026-11-28' },
  { id: 'l8', company: 'Constructora Pilar', contact: 'Miguel Ángel Ros', stage: 'perdido', value: 8800, ownerId: 'leo', source: 'Web', lastTouch: '2026-11-20' },
  { id: 'l9', company: 'Escuela de Surf Ola', contact: 'Diego Marín', stage: 'contactado', value: 2100, ownerId: 'grace', source: 'TikTok', lastTouch: '2026-12-01' },
  { id: 'l10', company: 'Restaurante Brasa', contact: 'Laura Esteve', stage: 'negociación', value: 3600, ownerId: 'leo', source: 'Instagram', lastTouch: '2026-12-04' },
];

const d = (day: number) => `2026-12-${String(day).padStart(2, '0')}`;

export const content: ContentItem[] = [
  { id: 'k1', title: 'Teaser campaña Navidad', network: 'Instagram', date: d(7), format: 'Reel', status: 'pendiente aprobación', ownerId: 'sofia', clientId: 'c1' },
  { id: 'k2', title: '5 regalos de belleza', network: 'TikTok', date: d(8), format: 'Vídeo', status: 'en producción', ownerId: 'noah', clientId: 'c1' },
  { id: 'k3', title: 'Caso de éxito: Valle Alto', network: 'LinkedIn', date: d(9), format: 'Artículo', status: 'programado', ownerId: 'olivia', clientId: 'c6' },
  { id: 'k4', title: 'Nuevo café de temporada', network: 'Instagram', date: d(10), format: 'Carrusel', status: 'programado', ownerId: 'sofia', clientId: 'c2' },
  { id: 'k5', title: 'Rutina express de 15 min', network: 'YouTube', date: d(11), format: 'Vídeo', status: 'en producción', ownerId: 'noah', clientId: 'c3' },
  { id: 'k6', title: 'Pisos con vistas al mar', network: 'Facebook', date: d(12), format: 'Post', status: 'idea', ownerId: 'sofia', clientId: 'c4' },
  { id: 'k7', title: 'Detrás de cámaras', network: 'Instagram', date: d(14), format: 'Story', status: 'idea', ownerId: 'luna', clientId: 'c2' },
  { id: 'k8', title: 'Clase de yoga para principiantes', network: 'Instagram', date: d(15), format: 'Reel', status: 'pendiente aprobación', ownerId: 'sofia', clientId: 'c5' },
  { id: 'k9', title: 'Maridajes navideños', network: 'Instagram', date: d(17), format: 'Carrusel', status: 'en producción', ownerId: 'olivia', clientId: 'c6' },
  { id: 'k10', title: '¿Pantalla rota? Te ayudamos', network: 'TikTok', date: d(18), format: 'Vídeo', status: 'idea', ownerId: 'noah', clientId: 'c7' },
  { id: 'k11', title: 'Lanzamiento tienda online', network: 'Instagram', date: d(22), format: 'Reel', status: 'idea', ownerId: 'maya', clientId: 'c1' },
  { id: 'k12', title: 'Resumen del año de la agencia', network: 'LinkedIn', date: d(29), format: 'Artículo', status: 'idea', ownerId: 'olivia', clientId: 'c1' },
  { id: 'k13', title: 'Publicado: Black Friday', network: 'Instagram', date: d(1), format: 'Reel', status: 'publicado', ownerId: 'sofia', clientId: 'c1' },
  { id: 'k14', title: 'Publicado: Menú de invierno', network: 'Facebook', date: d(3), format: 'Post', status: 'publicado', ownerId: 'sofia', clientId: 'c2' },
  { id: 'k15', title: 'Publicado: Entrenador del mes', network: 'Instagram', date: d(4), format: 'Carrusel', status: 'publicado', ownerId: 'sofia', clientId: 'c3' },
];

export const notifications: Notification[] = [
  { id: 'n1', title: 'Aprobación requerida', body: 'Alex ha preparado el teaser de la campaña de Navidad para tu revisión.', time: 'Hace 5 min', kind: 'aprobación', employeeId: 'alex', read: false },
  { id: 'n2', title: 'Entrega en revisión', body: 'Noah ha subido el corte final del vídeo de Café Origen.', time: 'Hace 22 min', kind: 'info', employeeId: 'noah', read: false },
  { id: 'n3', title: 'Cliente en riesgo', body: 'Inmobiliaria Horizonte: 2 reseñas negativas sin responder.', time: 'Hace 1 h', kind: 'aviso', employeeId: 'grace', read: false },
  { id: 'n4', title: 'Oportunidad avanzada', body: 'Hotel Mirador ha pasado a negociación (12.800 €).', time: 'Hace 2 h', kind: 'éxito', employeeId: 'leo', read: true },
  { id: 'n5', title: 'Informe listo', body: 'Jack ha preparado el borrador del informe mensual.', time: 'Ayer', kind: 'info', employeeId: 'jack', read: true },
  { id: 'n6', title: 'Factura vencida', body: 'Gimnasio Atlas tiene una factura vencida de 2.400 €.', time: 'Ayer', kind: 'aviso', employeeId: 'daniel', read: false },
  { id: 'n7', title: 'Proyecto entregado', body: 'Identidad visual de Bodegas Valle Alto marcada como entregada.', time: 'Hace 3 días', kind: 'éxito', employeeId: 'luna', read: true },
];

export const approvals: Approval[] = [
  { id: 'a1', title: 'Teaser campaña de Navidad (Reel)', type: 'Contenido', requestedBy: 'sofia', detail: 'Reel de 15 s para Instagram de Aurora Cosmetics, previsto el 7 de diciembre.', date: '2026-12-06', status: 'pendiente' },
  { id: 'a2', title: 'Propuesta Clínica Dental Sonrisa', type: 'Presupuesto', requestedBy: 'leo', amount: 6400, detail: 'Pack de redes sociales y web durante 6 meses.', date: '2026-12-05', status: 'pendiente' },
  { id: 'a3', title: 'Diseño de la home de Aurora', type: 'Diseño', requestedBy: 'ethan', detail: 'Versión 3 de la portada de la tienda online, adaptada a móvil.', date: '2026-12-05', status: 'pendiente' },
  { id: 'a4', title: 'Publicar landing Gimnasio Atlas', type: 'Despliegue web', requestedBy: 'liam', detail: 'Paso de entorno de pruebas a producción. (En la demo no se despliega nada.)', date: '2026-12-04', status: 'pendiente' },
  { id: 'a5', title: 'Licencia de música para vídeos', type: 'Gasto', requestedBy: 'noah', amount: 180, detail: 'Suscripción anual a biblioteca musical libre de derechos.', date: '2026-12-03', status: 'pendiente' },
  { id: 'a6', title: 'Campaña de anuncios de Navidad', type: 'Campaña', requestedBy: 'maya', amount: 1200, detail: 'Inversión publicitaria propuesta para 3 semanas.', date: '2026-12-02', status: 'aprobado' },
];

export const conversations: Conversation[] = [
  {
    id: 'cv1',
    title: 'Alex · Coordinación general',
    participants: ['you', 'alex'],
    messages: [
      { from: 'alex', text: 'Buenos días. Resumen de hoy: 9 proyectos activos, 5 aprobaciones pendientes y un cliente en riesgo (Horizonte).', time: '09:02' },
      { from: 'you', text: '¿Qué es lo más urgente?', time: '09:05' },
      { from: 'alex', text: 'El teaser de Navidad: debe publicarse mañana y necesita tu aprobación. Después, la propuesta de la Clínica Dental Sonrisa.', time: '09:05' },
    ],
  },
  {
    id: 'cv2',
    title: 'Campaña de Navidad',
    participants: ['you', 'maya', 'sofia', 'olivia', 'noah'],
    messages: [
      { from: 'maya', text: 'Plan de medios cerrado: 3 semanas, foco en Instagram y TikTok.', time: 'Ayer 17:40' },
      { from: 'olivia', text: 'El guion v2 ya está en revisión.', time: 'Ayer 18:02' },
      { from: 'noah', text: 'Rodaje del teaser terminado; mañana subo el montaje.', time: 'Ayer 18:30' },
    ],
  },
  {
    id: 'cv3',
    title: 'Finanzas · Cierre de mes',
    participants: ['you', 'daniel'],
    messages: [
      { from: 'daniel', text: 'Noviembre cierra con 23.450 € facturados y un margen del 58 %.', time: 'Lun 10:15' },
      { from: 'daniel', text: 'Queda una factura vencida de Gimnasio Atlas; Grace hará el seguimiento.', time: 'Lun 10:16' },
    ],
  },
  {
    id: 'cv4',
    title: 'Desarrollo web',
    participants: ['you', 'liam', 'ethan'],
    messages: [
      { from: 'liam', text: 'La tienda de Aurora está al 68 %. La pasarela de pago está en modo de prueba.', time: 'Mar 12:20' },
      { from: 'ethan', text: 'He subido la v3 de la home para aprobación.', time: 'Mar 16:45' },
    ],
  },
];

export const files: FileItem[] = [
  { id: 'f1', name: 'Brand book Aurora v2.pdf', type: 'pdf', size: '8,4 MB', ownerId: 'luna', folder: 'Aurora Cosmetics', updated: '2026-12-04' },
  { id: 'f2', name: 'Teaser Navidad 15s.mp4', type: 'video', size: '64 MB', ownerId: 'noah', folder: 'Campaña Navidad', updated: '2026-12-05' },
  { id: 'f3', name: 'Guion anuncio v2.docx', type: 'doc', size: '42 KB', ownerId: 'olivia', folder: 'Campaña Navidad', updated: '2026-12-05' },
  { id: 'f4', name: 'Facturación noviembre.xlsx', type: 'sheet', size: '210 KB', ownerId: 'daniel', folder: 'Finanzas', updated: '2026-12-02' },
  { id: 'f5', name: 'Home Aurora v3.png', type: 'img', size: '3,1 MB', ownerId: 'ethan', folder: 'Aurora Cosmetics', updated: '2026-12-05' },
  { id: 'f6', name: 'Propuesta Clínica Sonrisa.pdf', type: 'pdf', size: '1,2 MB', ownerId: 'leo', folder: 'Comercial', updated: '2026-12-04' },
  { id: 'f7', name: 'landing-atlas.zip', type: 'zip', size: '12 MB', ownerId: 'liam', folder: 'Gimnasio Atlas', updated: '2026-12-03' },
  { id: 'f8', name: 'Informe rendimiento noviembre.pdf', type: 'pdf', size: '2,6 MB', ownerId: 'jack', folder: 'Informes', updated: '2026-12-01' },
  { id: 'f9', name: 'flujo-asistente.json', type: 'code', size: '18 KB', ownerId: 'emma', folder: 'IA', updated: '2026-12-05' },
  { id: 'f10', name: 'Logotipo Valle Alto final.png', type: 'img', size: '900 KB', ownerId: 'luna', folder: 'Bodegas Valle Alto', updated: '2026-11-28' },
];

export const invoices: Invoice[] = [
  { id: 'i1', number: 'F-2026-118', clientId: 'c1', concept: 'Cuota mensual noviembre', amount: 3200, status: 'pagada', date: '2026-11-30', dueDate: '2026-12-15' },
  { id: 'i2', number: 'F-2026-119', clientId: 'c4', concept: 'Cuota mensual noviembre', amount: 4100, status: 'pendiente', date: '2026-11-30', dueDate: '2026-12-15' },
  { id: 'i3', number: 'F-2026-120', clientId: 'c3', concept: 'Campaña captación', amount: 2400, status: 'vencida', date: '2026-11-15', dueDate: '2026-11-30' },
  { id: 'i4', number: 'F-2026-121', clientId: 'c6', concept: 'Cuota mensual noviembre', amount: 4500, status: 'pagada', date: '2026-11-28', dueDate: '2026-12-13' },
  { id: 'i5', number: 'F-2026-122', clientId: 'c2', concept: 'Vídeo corporativo (50 %)', amount: 1800, status: 'pendiente', date: '2026-12-01', dueDate: '2026-12-16' },
  { id: 'i6', number: 'F-2026-123', clientId: 'c7', concept: 'Cuota mensual diciembre', amount: 1200, status: 'pagada', date: '2026-12-01', dueDate: '2026-12-16' },
  { id: 'i7', number: 'F-2026-101', clientId: 'c1', concept: 'Cuota mensual octubre', amount: 2900, status: 'pagada', date: '2026-10-30', dueDate: '2026-11-15' },
];

export const expenses: Expense[] = [
  { id: 'e1', concept: 'Licencias de software', category: 'Herramientas y software', amount: 2100, date: '2026-11-05' },
  { id: 'e2', concept: 'Anuncios de clientes', category: 'Publicidad', amount: 3600, date: '2026-11-12' },
  { id: 'e3', concept: 'Material de rodaje', category: 'Producción y material', amount: 1450, date: '2026-11-18' },
  { id: 'e4', concept: 'Coworking y suministros', category: 'Oficina y servicios', amount: 1900, date: '2026-11-01' },
  { id: 'e5', concept: 'Varios', category: 'Otros', amount: 800, date: '2026-11-25' },
  { id: 'e6', concept: 'Licencias de software', category: 'Herramientas y software', amount: 2050, date: '2026-10-05' },
];

export const campaigns: Campaign[] = [
  { id: 'cp1', name: 'Navidad Aurora Cosmetics', clientId: 'c1', ownerId: 'maya', progress: 45, budget: 1200, channels: 'Instagram · TikTok', status: 'en curso', start: '2026-12-01', end: '2026-12-24', notes: '' },
  { id: 'cp2', name: 'Captación Gimnasio Atlas', clientId: 'c3', ownerId: 'maya', progress: 20, budget: 600, channels: 'Instagram · Google', status: 'planificación', start: '2026-12-10', end: '2027-01-31', notes: '' },
  { id: 'cp3', name: 'Marca personal JPA Labs', clientId: '', ownerId: 'olivia', progress: 60, budget: 0, channels: 'LinkedIn · Blog', status: 'en curso', start: '2026-11-01', end: '2027-03-31', notes: '' },
  { id: 'cp4', name: 'Reputación Horizonte', clientId: 'c4', ownerId: 'sofia', progress: 35, budget: 300, channels: 'Google · Facebook', status: 'revisión', start: '2026-11-20', end: '2026-12-20', notes: '' },
];

export const productions: Production[] = [
  { id: 'v1', title: 'Vídeo corporativo Café Origen', clientId: 'c2', type: 'Vídeo corporativo', stage: 'Revisión', ownerId: 'noah', progress: 82, duration: '2:30', due: '2026-12-12', brief: '' },
  { id: 'v2', title: 'Teaser campaña Navidad', clientId: 'c1', type: 'Reel', stage: 'Montaje', ownerId: 'noah', progress: 70, duration: '0:15', due: '2026-12-07', brief: '' },
  { id: 'v3', title: 'Animación logo Aurora', clientId: 'c1', type: 'Motion', stage: 'Animación', ownerId: 'luna', progress: 55, duration: '0:06', due: '2026-12-11', brief: '' },
  { id: 'v4', title: 'Rutina express Atlas', clientId: 'c3', type: 'YouTube', stage: 'Guion', ownerId: 'olivia', progress: 20, duration: '8:00', due: '2026-12-11', brief: '' },
  { id: 'v5', title: 'Fotografía producto Aurora', clientId: 'c1', type: 'Fotografía', stage: 'Revisión', ownerId: 'luna', progress: 64, duration: '24 fotos', due: '2026-12-10', brief: '' },
  { id: 'v6', title: 'Tutorial reparación móvil', clientId: 'c7', type: 'TikTok', stage: 'Preproducción', ownerId: 'noah', progress: 10, duration: '0:45', due: '2026-12-18', brief: '' },
];

export const websites: Website[] = [
  { id: 'w1', name: 'Tienda Aurora Cosmetics', clientId: 'c1', url: 'aurora-demo.local', kind: 'E-commerce', stage: 'Desarrollo', ownerId: 'liam', progress: 68, notes: '' },
  { id: 'w2', name: 'Landing Gimnasio Atlas', clientId: 'c3', url: 'atlas-demo.local', kind: 'Landing', stage: 'Diseño', ownerId: 'ethan', progress: 30, notes: '' },
  { id: 'w3', name: 'Web Bodegas Valle Alto', clientId: 'c6', url: 'vallealto-demo.local', kind: 'Corporativa', stage: 'Mantenimiento', ownerId: 'liam', progress: 100, notes: '' },
  { id: 'w4', name: 'Rediseño Horizonte', clientId: 'c4', url: 'horizonte-demo.local', kind: 'Corporativa', stage: 'En pausa', ownerId: 'liam', progress: 10, notes: '' },
];

export const automations: Automation[] = [
  { id: 'ai1', name: 'Clasificador de correos de clientes', ownerId: 'emma', state: 'Diseño', description: 'Propuesta para ordenar consultas entrantes por tipo y urgencia.' },
  { id: 'ai2', name: 'Borradores de copys para redes', ownerId: 'emma', state: 'Prototipo', description: 'Generaría borradores que Olivia revisaría antes de usarlos.' },
  { id: 'ai3', name: 'Informe semanal automático', ownerId: 'jack', state: 'Diseño', description: 'Uniría datos de proyectos, ventas y redes en un PDF semanal.' },
  { id: 'ai4', name: 'Asistente de reservas Yoga Prana', ownerId: 'emma', state: 'Idea', description: 'Prototipo de asistente para responder dudas y reservar clases.' },
  { id: 'ai5', name: 'Detección de clientes en riesgo', ownerId: 'jack', state: 'Idea', description: 'Alertas a partir de retrasos, reseñas y pagos.' },
];
