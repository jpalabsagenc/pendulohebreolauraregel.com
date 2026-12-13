// Navegación y textos de ayuda de cada pantalla, en un solo sitio.
import {
  LayoutDashboard, Radar, ScanSearch, Crosshair, Users, Swords, Activity, Bot, FileText, SquareKanban, Calculator, Cpu, Settings, Compass, Sunrise, Inbox, Workflow,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ViewId } from './store';

export interface NavItem {
  id: ViewId;
  label: string;
  icon: LucideIcon;
  code: string;
  group: string;
  short: string; // una línea: para qué sirve
}

export const NAV: NavItem[] = [
  { id: 'guide', label: 'Guía rápida', icon: Compass, code: '00', group: 'Empieza aquí', short: 'Qué es esta herramienta y por dónde empezar' },
  { id: 'command', label: 'Panel de control', icon: LayoutDashboard, code: '01', group: 'Empieza aquí', short: 'Resumen del día: cifras, mapa y empresas prioritarias' },
  { id: 'report', label: 'Informe diario', icon: Sunrise, code: 'M1', group: 'Max · tu asistente', short: 'Lo que Max ha encontrado hoy y qué te propone hacer' },
  { id: 'inbox', label: 'Bandeja de aprobación', icon: Inbox, code: 'M2', group: 'Max · tu asistente', short: 'Emails que Max ha redactado: tú apruebas o descartas' },
  { id: 'automations', label: 'Automatizaciones n8n', icon: Workflow, code: 'M3', group: 'Max · tu asistente', short: 'Conecta Max con n8n para que todo funcione solo' },
  { id: 'niche', label: 'Buscador de nichos', icon: Radar, code: '02', group: '1 · Encontrar clientes', short: 'Describe el cliente que buscas y obtén una lista' },
  { id: 'signals', label: 'Señales de compra', icon: Activity, code: '03', group: '1 · Encontrar clientes', short: 'Empresas que están a punto de necesitarte' },
  { id: 'scanner', label: 'Analizar empresa', icon: ScanSearch, code: '04', group: '2 · Analizar', short: 'Ficha completa de una empresa y sus problemas' },
  { id: 'opportunity', label: 'Oportunidades', icon: Crosshair, code: '05', group: '2 · Analizar', short: 'Ranking: qué empresa vale más y cuesta menos' },
  { id: 'leads', label: 'Decisores', icon: Users, code: '06', group: '2 · Analizar', short: 'Quién decide en cada empresa y cómo abordarle' },
  { id: 'competitors', label: 'Competencia', icon: Swords, code: '07', group: '2 · Analizar', short: 'Qué ofrecen otras agencias y dónde ganas tú' },
  { id: 'sales', label: 'Asistente de ventas', icon: Bot, code: '08', group: '3 · Vender', short: 'Estrategia, mensaje y objeciones para una empresa' },
  { id: 'proposal', label: 'Propuestas', icon: FileText, code: '09', group: '3 · Vender', short: 'Genera la propuesta comercial lista para enviar' },
  { id: 'crm', label: 'CRM · Embudo', icon: SquareKanban, code: '10', group: '4 · Seguimiento', short: 'En qué fase está cada cliente potencial' },
  { id: 'revenue', label: 'Simulador de ingresos', icon: Calculator, code: '11', group: '4 · Seguimiento', short: 'Cuánto facturarías con tus números' },
  { id: 'agents', label: 'Agentes de IA', icon: Cpu, code: '12', group: 'Sistema', short: 'Los “trabajadores” automáticos del sistema' },
  { id: 'settings', label: 'Configuración', icon: Settings, code: '13', group: 'Sistema', short: 'Tu cliente ideal, servicios y reglas' },
];

export const navById = (id: ViewId) => NAV.find((n) => n.id === id)!;

export interface Help {
  what: string;
  steps: string[];
  next?: { id: ViewId; label: string };
}

export const HELP: Partial<Record<ViewId, Help>> = {
  report: {
    what: 'Cada mañana Max resume lo que ha encontrado: empresas nuevas, las mejores oportunidades, señales de compra y qué hacer hoy.',
    steps: ['Pulsa «Que Max me lo lea» para escucharlo.', 'Toca una empresa para ver su ficha completa.', 'Pulsa «Email» y Max redactará un borrador para pedir una reunión.'],
    next: { id: 'inbox', label: 'Revisar los emails de Max' },
  },
  inbox: {
    what: 'Aquí esperan los emails que Max ha escrito. Nada se envía hasta que tú lo apruebas.',
    steps: ['Elige un borrador de la lista.', 'Léelo y, si quieres, pulsa «Editar» para cambiar el texto.', 'Pulsa «Aprobar» o «Descartar». También puedes «Copiar» y enviarlo tú.'],
    next: { id: 'automations', label: 'Ver cómo se automatiza con n8n' },
  },
  automations: {
    what: 'Une Max con n8n para que el informe llegue solo cada mañana y los borradores aparezcan en tu Gmail, siempre con tu aprobación.',
    steps: ['Pulsa «Copiar» en un flujo y pégalo en tu n8n.', 'Conecta tu Gmail dentro de n8n y activa el flujo.', 'Pega la dirección del webhook aquí y pulsa «Guardar».'],
  },
  command: {
    what: 'Es la pantalla de inicio. Te dice de un vistazo cuántas empresas hay analizadas, cuántas merecen tu atención hoy y cuánto dinero hay en juego.',
    steps: ['Lee el «Resumen de inteligencia» de la derecha: son las 5 empresas a priorizar hoy.', 'Pulsa sobre cualquier empresa (en la lista o en el mapa) para abrir su ficha.', 'Abajo verás de qué sectores, países y servicios vienen las oportunidades.'],
    next: { id: 'niche', label: 'Buscar clientes nuevos' },
  },
  niche: {
    what: 'Aquí describes con tus palabras qué tipo de empresa buscas. El sistema lo convierte en filtros y te devuelve una lista ordenada por oportunidad.',
    steps: ['Escribe lo que buscas en el recuadro (o pulsa uno de los ejemplos de debajo).', 'Ajusta los filtros de la izquierda si quieres afinar: país, sector, tamaño…', 'Pulsa «Ejecutar búsqueda» y haz clic en cualquier fila para ver la ficha de la empresa.'],
    next: { id: 'scanner', label: 'Analizar una empresa a fondo' },
  },
  signals: {
    what: 'Una señal de compra es algo que indica que una empresa va a necesitar ayuda pronto: abre una sede, contrata, cambia de software…',
    steps: ['Filtra por tipo de señal o por relevancia mínima arriba a la derecha.', 'Lee la «Posible necesidad» y el servicio recomendado de cada señal.', 'Pulsa «Actuar» para abrir la ficha y preparar el contacto.'],
    next: { id: 'sales', label: 'Preparar la venta' },
  },
  scanner: {
    what: 'La ficha completa de una empresa: quién es, cómo está en internet, qué problemas tiene (con su prueba) y qué servicio tuyo los resuelve.',
    steps: ['Elige una empresa con los botones de arriba o escribe su nombre.', 'Revisa el «Diagnóstico»: cada problema indica si es Verificado, Indicio o Hipótesis.', 'Desde aquí puedes saltar a «Estrategia de venta» o «Generar propuesta».'],
    next: { id: 'sales', label: 'Ver estrategia de venta' },
  },
  opportunity: {
    what: 'Ordena todas las empresas por lo que valen para ti: puntuación, valor del proyecto, urgencia y dificultad.',
    steps: ['Haz clic en una empresa del ranking para ver su detalle a la derecha.', 'En el gráfico «Valor vs. esfuerzo», lo mejor está arriba a la izquierda: mucho valor, poco esfuerzo.', 'La matriz de abajo muestra qué problema se resuelve con qué servicio.'],
    next: { id: 'leads', label: 'Ver quién decide' },
  },
  leads: {
    what: 'Las personas que deciden en cada empresa y la mejor forma de abordarlas. En la demo son personas ficticias; nunca se muestran emails ni teléfonos.',
    steps: ['Busca o filtra en la lista de la izquierda.', 'Haz clic en una persona para ver su perfil y el enfoque recomendado.', 'Pulsa «Preparar mensaje» para que el asistente de ventas redacte un borrador.'],
    next: { id: 'sales', label: 'Redactar el mensaje' },
  },
  competitors: {
    what: 'Compara JPA LABS con otras agencias (ficticias) para saber en qué eres más fuerte y qué decir cuando te comparen.',
    steps: ['Mira la tabla: qué servicios ofrece cada una y a qué precio.', 'Elige una agencia abajo para ver la comparación directa.', 'Usa sus puntos débiles como argumentos de venta.'],
  },
  sales: {
    what: 'Tu asistente comercial. Elige una empresa y te prepara la estrategia, el primer mensaje, las preguntas para la llamada y las respuestas a objeciones.',
    steps: ['Elige la empresa en el desplegable de arriba.', 'Lee las tarjetas de la izquierda: problema, servicio recomendado y mensaje de apertura (con botón Copiar).', 'En la consola de la derecha pulsa un botón o escribe una petición: «Prepara una estrategia», «Escribe un mensaje»…'],
    next: { id: 'proposal', label: 'Generar la propuesta' },
  },
  proposal: {
    what: 'Convierte el análisis en una propuesta comercial con resumen, problemas, solución, plan de trabajo e inversión.',
    steps: ['Elige la empresa y marca las secciones que quieres incluir.', 'Pulsa «Generar propuesta» y, si quieres, «Editar» para cambiar cualquier texto.', 'Usa «Copiar propuesta» para pegarla en un email o documento, y «Marcar como enviada» para moverla en el CRM.'],
    next: { id: 'crm', label: 'Ver el embudo de ventas' },
  },
  crm: {
    what: 'El embudo de ventas: cada columna es una fase, desde «Descubierta» hasta «Ganada» o «Perdida».',
    steps: ['Arrastra una tarjeta a otra columna para cambiarla de fase (en iPad usa las flechas ‹ ›).', 'Pulsa «Ficha» en una tarjeta para ver todos los datos y su historial.', 'Arriba ves el valor total del embudo y lo ya ganado.'],
    next: { id: 'revenue', label: 'Simular ingresos' },
  },
  revenue: {
    what: 'Una calculadora: mueve los controles con tus números reales y te dice cuántos clientes y cuánto dinero tendrías mes a mes.',
    steps: ['Mueve los controles de la izquierda: empresas contactadas, % de conversión, precio…', 'El gráfico se actualiza al instante; la línea discontinua es tu objetivo mensual.', 'Abajo ves el embudo y de qué sectores y servicios viene el dinero.'],
  },
  agents: {
    what: 'Los agentes son los “trabajadores” automáticos del sistema: uno busca empresas, otro las investiga, otro prepara propuestas… En esta demo están simulados.',
    steps: ['La cadena de arriba muestra el orden en que trabajan.', 'Cada tarjeta indica su estado, tareas realizadas y última actividad.', 'Puedes pausar o reanudar cualquier agente (solo en la demo).'],
  },
  settings: {
    what: 'Define a quién buscas (cliente ideal), qué servicios vendes y las reglas de seguridad del sistema.',
    steps: ['Ajusta mercados, tamaño de empresa y nichos prioritarios.', 'Marca o desmarca los servicios que ofreces.', 'Las integraciones aparecen como «Planificada»: todavía no están conectadas.'],
  },
};
