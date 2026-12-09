import type { L } from '@/lib/i18n';

export type FlowNode = { title: L; tool: L; text: L; human?: boolean };
export type Flow = { id: string; name: L; sector: L; summary: L; nodes: FlowNode[] };

export const flows: Flow[] = [
  {
    id: 'real-estate',
    name: { en: 'Lead capture for real estate', es: 'Captación de clientes para inmobiliaria' },
    sector: { en: 'Real estate', es: 'Inmobiliaria' },
    summary: {
      en: 'Every enquiry from the website is answered, classified and assigned in under a minute, and nobody forgets to follow up.',
      es: 'Cada consulta de la web se responde, clasifica y asigna en menos de un minuto, y nadie se olvida de hacer seguimiento.',
    },
    nodes: [
      { title: { en: 'Web form', es: 'Formulario web' }, tool: { en: 'Website', es: 'Web' }, text: { en: 'A visitor asks about a flat: name, phone, budget, area and message.', es: 'Un visitante pregunta por un piso: nombre, teléfono, presupuesto, zona y mensaje.' } },
      { title: { en: 'Data received', es: 'Recepción de datos' }, tool: { en: 'Webhook', es: 'Webhook' }, text: { en: 'The system receives the data instantly, validates it and removes duplicates.', es: 'El sistema recibe los datos al instante, los valida y elimina duplicados.' } },
      { title: { en: 'AI classification', es: 'Clasificación con IA' }, tool: { en: 'AI model', es: 'Modelo de IA' }, text: { en: 'AI detects intent (buy, rent, sell), urgency and budget range, and scores the lead.', es: 'La IA detecta la intención (comprar, alquilar, vender), la urgencia y el rango de presupuesto, y puntúa el contacto.' } },
      { title: { en: 'CRM record', es: 'Registro en CRM' }, tool: { en: 'CRM', es: 'CRM' }, text: { en: 'The contact is created in the CRM with all the information and its score.', es: 'Se crea el contacto en el CRM con toda la información y su puntuación.' } },
      { title: { en: 'Personalised reply', es: 'Respuesta personalizada' }, tool: { en: 'AI + email', es: 'IA + correo' }, text: { en: 'A tailored reply with similar properties is drafted and sent with the agency’s tone.', es: 'Se redacta y envía una respuesta a medida, con propiedades similares y el tono de la agencia.' } },
      { title: { en: 'Agent notified', es: 'Aviso al comercial' }, tool: { en: 'Chat / mobile', es: 'Chat / móvil' }, text: { en: 'The right agent gets an alert with a summary and a button to call.', es: 'El comercial adecuado recibe un aviso con un resumen y un botón para llamar.' }, human: true },
      { title: { en: 'Automatic follow-up', es: 'Seguimiento automático' }, tool: { en: 'Scheduler', es: 'Programador' }, text: { en: 'If there is no reply, a follow-up is scheduled after 2 and 7 days.', es: 'Si no hay respuesta, se programa un seguimiento a los 2 y a los 7 días.' } },
    ],
  },
  {
    id: 'chatbot',
    name: { en: 'Website and WhatsApp chatbot', es: 'Chatbot para web y WhatsApp' },
    sector: { en: 'Any business', es: 'Cualquier negocio' },
    summary: { en: 'Answers frequent questions 24/7 and hands over to a person when needed.', es: 'Responde las preguntas frecuentes 24/7 y pasa a una persona cuando hace falta.' },
    nodes: [
      { title: { en: 'Incoming message', es: 'Mensaje entrante' }, tool: { en: 'Web / WhatsApp', es: 'Web / WhatsApp' }, text: { en: 'A customer writes at any time of the day.', es: 'Un cliente escribe a cualquier hora.' } },
      { title: { en: 'Intent detection', es: 'Detección de intención' }, tool: { en: 'AI model', es: 'Modelo de IA' }, text: { en: 'AI understands what the customer needs: prices, hours, an order, a complaint.', es: 'La IA entiende qué necesita: precios, horarios, un pedido, una queja.' } },
      { title: { en: 'Answer from your knowledge', es: 'Respuesta con tu información' }, tool: { en: 'Knowledge base', es: 'Base de conocimiento' }, text: { en: 'It answers only with your approved information, never invented.', es: 'Responde solo con tu información aprobada, nunca inventada.' } },
      { title: { en: 'Human handover', es: 'Paso a una persona' }, tool: { en: 'Inbox', es: 'Bandeja' }, text: { en: 'Complex or sensitive cases go to your team with the full conversation.', es: 'Los casos complejos o delicados pasan a tu equipo con toda la conversación.' }, human: true },
      { title: { en: 'Conversation log', es: 'Registro' }, tool: { en: 'CRM', es: 'CRM' }, text: { en: 'Every conversation is saved to improve answers each month.', es: 'Cada conversación se guarda para mejorar las respuestas cada mes.' } },
    ],
  },
  {
    id: 'bookings',
    name: { en: 'Automatic bookings', es: 'Reservas automáticas' },
    sector: { en: 'Restaurants · Clinics · Salons', es: 'Restaurantes · Clínicas · Salones' },
    summary: { en: 'Bookings without phone calls, with reminders that reduce no-shows.', es: 'Reservas sin llamadas, con recordatorios que reducen las ausencias.' },
    nodes: [
      { title: { en: 'Booking request', es: 'Solicitud de reserva' }, tool: { en: 'Web / Instagram', es: 'Web / Instagram' }, text: { en: 'The customer chooses day, time and service.', es: 'El cliente elige día, hora y servicio.' } },
      { title: { en: 'Availability check', es: 'Comprobación de disponibilidad' }, tool: { en: 'Calendar', es: 'Calendario' }, text: { en: 'The system checks your real calendar and capacity.', es: 'El sistema consulta tu calendario y capacidad reales.' } },
      { title: { en: 'Confirmation', es: 'Confirmación' }, tool: { en: 'Email / SMS', es: 'Correo / SMS' }, text: { en: 'Instant confirmation with all the details and a link to change it.', es: 'Confirmación inmediata con todos los detalles y un enlace para cambiarla.' } },
      { title: { en: 'Reminder', es: 'Recordatorio' }, tool: { en: 'Scheduler', es: 'Programador' }, text: { en: 'A reminder is sent 24 hours before.', es: 'Se envía un recordatorio 24 horas antes.' } },
      { title: { en: 'Review request', es: 'Petición de reseña' }, tool: { en: 'Email', es: 'Correo' }, text: { en: 'After the visit, a polite request for a review.', es: 'Tras la visita, una petición amable de reseña.' } },
    ],
  },
  {
    id: 'email',
    name: { en: 'Email management', es: 'Gestión de correos' },
    sector: { en: 'Service businesses', es: 'Empresas de servicios' },
    summary: { en: 'Your inbox sorted and replies drafted, ready for you to approve.', es: 'Tu bandeja ordenada y las respuestas redactadas, listas para que las apruebes.' },
    nodes: [
      { title: { en: 'New email', es: 'Correo nuevo' }, tool: { en: 'Inbox', es: 'Bandeja' }, text: { en: 'An email arrives at your business address.', es: 'Llega un correo a la dirección del negocio.' } },
      { title: { en: 'Classification', es: 'Clasificación' }, tool: { en: 'AI model', es: 'Modelo de IA' }, text: { en: 'AI labels it: client, supplier, invoice, spam or urgent.', es: 'La IA lo etiqueta: cliente, proveedor, factura, spam o urgente.' } },
      { title: { en: 'Draft reply', es: 'Borrador de respuesta' }, tool: { en: 'AI model', es: 'Modelo de IA' }, text: { en: 'A reply is drafted with your tone and the relevant information.', es: 'Se redacta una respuesta con tu tono y la información relevante.' } },
      { title: { en: 'Your approval', es: 'Tu aprobación' }, tool: { en: 'Approval panel', es: 'Panel de aprobación' }, text: { en: 'You read, edit and approve with one tap. Nothing is sent without you.', es: 'Lees, editas y apruebas con un toque. No se envía nada sin ti.' }, human: true },
      { title: { en: 'Send and archive', es: 'Envío y archivo' }, tool: { en: 'Email', es: 'Correo' }, text: { en: 'The reply is sent and the thread is archived in the right folder.', es: 'Se envía la respuesta y el hilo se archiva en su carpeta.' } },
    ],
  },
  {
    id: 'quotes',
    name: { en: 'Quote generation', es: 'Generación de presupuestos' },
    sector: { en: 'Trades · Agencies · B2B', es: 'Oficios · Agencias · B2B' },
    summary: { en: 'From request to professional quote in minutes, not days.', es: 'De la solicitud al presupuesto profesional en minutos, no en días.' },
    nodes: [
      { title: { en: 'Request', es: 'Solicitud' }, tool: { en: 'Form', es: 'Formulario' }, text: { en: 'The client describes what they need.', es: 'El cliente describe lo que necesita.' } },
      { title: { en: 'Price rules', es: 'Reglas de precio' }, tool: { en: 'Price list', es: 'Tarifa' }, text: { en: 'Your price list and rules calculate the amount.', es: 'Tu tarifa y tus reglas calculan el importe.' } },
      { title: { en: 'Proposal draft', es: 'Borrador de propuesta' }, tool: { en: 'AI + template', es: 'IA + plantilla' }, text: { en: 'AI writes the proposal on your branded template.', es: 'La IA redacta la propuesta en tu plantilla corporativa.' } },
      { title: { en: 'Review', es: 'Revisión' }, tool: { en: 'Approval panel', es: 'Panel de aprobación' }, text: { en: 'You check it and approve it.', es: 'Tú la revisas y la apruebas.' }, human: true },
      { title: { en: 'Send + follow-up', es: 'Envío + seguimiento' }, tool: { en: 'Email', es: 'Correo' }, text: { en: 'It is sent as a PDF and followed up automatically if unanswered.', es: 'Se envía en PDF y se hace seguimiento automático si no hay respuesta.' } },
    ],
  },
  {
    id: 'sales',
    name: { en: 'Sales follow-up', es: 'Seguimiento comercial' },
    sector: { en: 'Any business that sells', es: 'Cualquier negocio que vende' },
    summary: { en: 'No more forgotten leads: every contact gets the right message at the right time.', es: 'Se acabaron los contactos olvidados: cada uno recibe el mensaje adecuado en el momento adecuado.' },
    nodes: [
      { title: { en: 'New lead', es: 'Nuevo contacto' }, tool: { en: 'CRM', es: 'CRM' }, text: { en: 'A lead enters the pipeline.', es: 'Un contacto entra en el embudo.' } },
      { title: { en: 'Sequence', es: 'Secuencia' }, tool: { en: 'Scheduler', es: 'Programador' }, text: { en: 'Personalised messages on day 1, 3 and 7.', es: 'Mensajes personalizados los días 1, 3 y 7.' } },
      { title: { en: 'Reply detection', es: 'Detección de respuesta' }, tool: { en: 'AI model', es: 'Modelo de IA' }, text: { en: 'When the lead replies, the sequence stops and the tone is analysed.', es: 'Cuando responde, la secuencia se detiene y se analiza el tono.' } },
      { title: { en: 'Alert', es: 'Alerta' }, tool: { en: 'Chat / mobile', es: 'Chat / móvil' }, text: { en: 'Interested leads trigger an alert to your team.', es: 'Los contactos interesados generan una alerta a tu equipo.' }, human: true },
      { title: { en: 'Pipeline update', es: 'Actualización del embudo' }, tool: { en: 'CRM', es: 'CRM' }, text: { en: 'The stage is updated automatically.', es: 'La etapa se actualiza automáticamente.' } },
    ],
  },
  {
    id: 'invoices',
    name: { en: 'Invoice automation', es: 'Automatización de facturas' },
    sector: { en: 'Freelancers · SMEs', es: 'Autónomos · Pymes' },
    summary: { en: 'Invoices issued, sent and chased without spreadsheets.', es: 'Facturas emitidas, enviadas y reclamadas sin hojas de cálculo.' },
    nodes: [
      { title: { en: 'Job completed', es: 'Trabajo terminado' }, tool: { en: 'Project tool', es: 'Herramienta de proyectos' }, text: { en: 'A project is marked as delivered.', es: 'Un proyecto se marca como entregado.' } },
      { title: { en: 'Invoice generated', es: 'Factura generada' }, tool: { en: 'Accounting software', es: 'Software contable' }, text: { en: 'The invoice is created with the agreed amounts.', es: 'Se crea la factura con los importes acordados.' } },
      { title: { en: 'Check and send', es: 'Revisión y envío' }, tool: { en: 'Approval panel', es: 'Panel de aprobación' }, text: { en: 'You approve it and it is emailed to the client.', es: 'La apruebas y se envía por correo al cliente.' }, human: true },
      { title: { en: 'Payment check', es: 'Control de cobro' }, tool: { en: 'Bank / accounting', es: 'Banco / contabilidad' }, text: { en: 'The system checks whether it has been paid.', es: 'El sistema comprueba si se ha pagado.' } },
      { title: { en: 'Friendly reminder', es: 'Recordatorio amable' }, tool: { en: 'Email', es: 'Correo' }, text: { en: 'If overdue, a polite reminder is sent.', es: 'Si vence, se envía un recordatorio educado.' } },
    ],
  },
];
