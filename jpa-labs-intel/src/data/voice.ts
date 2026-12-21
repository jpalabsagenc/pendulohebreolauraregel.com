// Intérprete de órdenes del asistente de voz.
// Funciona con reglas locales sobre los datos demo: no usa ninguna IA real ni envía nada.
import { COMPANIES, KPIS, SIGNALS, byId, topService, type Company } from './demo';
import { strategy } from './sales';
import { dailyReport } from './report';
import type { ViewId } from '../store';

export type VoiceAction =
  | { type: 'go'; view: ViewId; companyId?: string }
  | { type: 'niche'; query: string }
  | { type: 'dossier'; id: string }
  | { type: 'draft'; companyId: string };

export interface VoiceReply {
  text: string; // lo que se muestra y se lee en voz alta
  action?: VoiceAction;
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const chf = (n: number) => `${Math.round(n).toLocaleString('de-CH')} francos`;
const has = (t: string, re: RegExp) => re.test(t);

const STOP = new Set(['group', 'the', 'and', 'partner', 'collection', 'rent', 'club']);

/** Busca la empresa que más palabras de su nombre comparte con la frase. */
function findCompany(t: string): Company | null {
  let best: Company | null = null;
  let bestScore = 0;
  for (const c of COMPANIES) {
    const words = norm(c.name).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOP.has(w));
    const score = words.filter((w) => t.includes(w)).length;
    if (score > bestScore) { best = c; bestScore = score; }
  }
  return best;
}

const SECTIONS: [RegExp, ViewId, string][] = [
  [/\bguia\b|\bayuda\b|tutorial/, 'guide', 'la guía rápida'],
  [/informe|reporte/, 'report', 'el informe diario'],
  [/bandeja|aprobacion|pendiente|borrador/, 'inbox', 'la bandeja de aprobación'],
  [/panel|inicio|dashboard/, 'command', 'el panel de control'],
  [/buscador|nicho/, 'niche', 'el buscador de nichos'],
  [/senal/, 'signals', 'las señales de compra'],
  [/analizar empresa|escaner|scanner/, 'scanner', 'el análisis de empresa'],
  [/oportunidad|ranking/, 'opportunity', 'las oportunidades'],
  [/decisor|contacto|persona/, 'leads', 'los decisores'],
  [/competencia|competidor/, 'competitors', 'la competencia'],
  [/asistente de ventas|ventas|estrategia/, 'sales', 'el asistente de ventas'],
  [/propuesta/, 'proposal', 'las propuestas'],
  [/crm|embudo|pipeline|fase/, 'crm', 'el CRM'],
  [/simulador|ingreso|facturar|facturacion/, 'revenue', 'el simulador de ingresos'],
  [/agente/, 'agents', 'los agentes'],
  [/configuracion|ajustes|cliente ideal/, 'settings', 'la configuración'],
];

const top = () => [...COMPANIES].filter((c) => !['Ganada', 'Perdida'].includes(c.stage)).sort((a, b) => b.score - a.score);

export const HELP_TEXT =
  'Soy Max. Puedo darte el informe diario, redactar emails para conseguir reuniones (sin enviarlos nunca sin tu permiso), buscar empresas, abrir la ficha de una empresa, prepararte la estrategia de venta o el primer mensaje, generar una propuesta, decirte a quién priorizar hoy, contarte las últimas señales de compra o llevarte a cualquier sección. Por ejemplo: «Busca alquiler de coches de lujo en Suiza», «Estrategia para Velocità» o «Abre el CRM».';

export function interpret(input: string, focusId: string): VoiceReply {
  const raw = input.trim().replace(/^(oye |hola |eh )?max[,.:\s]*/i, '');
  const t = norm(raw.trim());
  if (!t) return { text: 'No te he oído bien. ¿Puedes repetirlo?' };

  // Ayuda
  if (has(t, /que (puedes|sabes) hacer|ayudame|como funcionas|\bayuda\b$/)) return { text: HELP_TEXT };

  // Regla de oro: Max nunca envía nada por su cuenta
  if (has(t, /\b(envia|enviale|mandale|manda|envialo|mandalo|publica|responde a)\b/)) {
    return { text: 'Eso no lo hago por mi cuenta: no envío ni publico nada sin tu aprobación. Te dejo los borradores en la bandeja de aprobación; cuando tú lo apruebes, se envía. En esta demo no se envía nada en ningún caso.', action: { type: 'go', view: 'inbox' } };
  }

  // Sin empresas todavía: no inventamos nada
  if (!COMPANIES.length) {
    const nav = navigateOnly(t);
    if (nav) return nav;
    if (has(t, /^(hola|buenos dias|buenas)/)) return { text: 'Hola, William. Todavía no tengo empresas cargadas: todos los datos están a cero. En cuanto cargue los primeros negocios reales te preparo el informe.' };
    return { text: 'Todavía no tengo empresas cargadas: todos los datos están a cero. Cuando cargue los primeros negocios reales podré darte informes, fichas, estrategias y borradores.' };
  }

  // Informe diario
  if (has(t, /informe|reporte|que has encontrado|que hay de nuevo/)) {
    return { text: dailyReport().speech, action: { type: 'go', view: 'report' } };
  }

  // Redactar email para conseguir reunión
  if (has(t, /(crea|creame|redacta|redactame|escribe|escribeme|prepara|preparame|haz|hazme)( un| el)? (email|correo|mail)/)) {
    const c = findCompany(t) ?? byId(focusId);
    return { text: `He redactado un email para conseguir una reunión con ${c.name}. Lo tienes en la bandeja de aprobación: revísalo, edítalo si quieres y apruébalo tú. Yo no lo envío.`, action: { type: 'draft', companyId: c.id } };
  }

  // Saludo
  if (has(t, /^(hola|buenos dias|buenas)/) && t.split(' ').length <= 4) {
    const h = top()[0];
    return { text: `Hola. Hoy tienes ${KPIS.highPriority} oportunidades de prioridad alta. La más interesante es ${h.name}, con ${h.score} puntos. ¿Qué quieres hacer?` };
  }

  // Búsqueda de empresas nuevas
  if (has(t, /^(busca|buscame|encuentra|encuentrame|quiero encontrar)|busca(me)? (empresas|clientes)/)) {
    return { text: `Hecho. Lanzo la búsqueda: «${raw.trim()}». Te enseño los resultados ordenados por oportunidad.`, action: { type: 'niche', query: raw.trim() } };
  }

  // Resumen general
  if (has(t, /resumen|como vamos|como va|estado|novedades del dia|briefing/)) {
    return {
      text: `Resumen de hoy: ${KPIS.analyzed.toLocaleString('de-CH')} empresas analizadas, ${KPIS.qualified} oportunidades cualificadas, ${KPIS.activeDeals} negociaciones activas y un embudo de unos ${chf(KPIS.pipeline)}. Son datos de demostración.`,
      action: { type: 'go', view: 'command' },
    };
  }

  // Prioridades
  if (has(t, /priori|a quien (llamo|escribo|contacto)|que hago hoy|por donde empiezo/)) {
    const list = top().slice(0, 3);
    return {
      text: `Hoy te recomiendo empezar por: ${list.map((c, i) => `${i + 1}, ${c.name}, porque ${c.pains[0].problem.toLowerCase()}`).join('; ')}.`,
      action: { type: 'go', view: 'opportunity' },
    };
  }

  // Señales de compra
  if (has(t, /senal|quien necesita|novedad/)) {
    const s = [...SIGNALS].sort((a, b) => b.relevance - a.relevance).slice(0, 3);
    return {
      text: `Las señales más fuertes ahora: ${s.map((x) => `${byId(x.company).name}: ${x.type.toLowerCase()}, ${x.need.toLowerCase()}`).join('. ')}.`,
      action: { type: 'go', view: 'signals' },
    };
  }

  // Órdenes sobre una empresa concreta
  const named = findCompany(t);
  const c = named ?? (has(t, /esta empresa|la empresa|esa empresa/) ? byId(focusId) : null);
  if (c) {
    const s = strategy(c);
    if (has(t, /propuesta|presupuesto/)) {
      return { text: `Te he preparado la propuesta para ${c.name}: ${topService(c).toLowerCase()}, con una inversión de ${chf(c.deal)} y ${chf(c.mrr)} al mes. Revísala antes de enviarla.`, action: { type: 'go', view: 'proposal', companyId: c.id } };
    }
    if (has(t, /mensaje|escrib|email|correo|dm/)) {
      return { text: `Este es el primer mensaje que te propongo para ${c.name}: ${s.opening}`, action: { type: 'go', view: 'sales', companyId: c.id } };
    }
    if (has(t, /estrategia|vender|como (le|la|lo) vendo|enfoque/)) {
      return { text: `Estrategia para ${c.name}. ${s.angle} Servicio recomendado: ${s.service}. Siguiente paso: ${s.next}`, action: { type: 'go', view: 'sales', companyId: c.id } };
    }
    if (has(t, /cuanto vale|valor|precio|cuanto (cobro|cobrar)/)) {
      return { text: `${c.name} vale unos ${chf(c.deal)} de proyecto más ${chf(c.mrr)} al mes: ${chf(c.deal + c.mrr * 12)} el primer año.` };
    }
    if (has(t, /quien decide|decisor|a quien/)) {
      const p = c.people[0];
      return { text: `En ${c.name} decide ${p.title.toLowerCase()}, la persona ficticia ${p.name}. Cómo abordarle: ${p.approach.toLowerCase()}.`, action: { type: 'go', view: 'leads' } };
    }
    return {
      text: `${c.name}: ${c.sub.toLowerCase()} en ${c.city}, ${c.score} puntos de oportunidad. Su mayor problema: ${c.pains[0].problem.toLowerCase()}. Te abro su ficha.`,
      action: { type: 'dossier', id: c.id },
    };
  }

  // Navegación a una sección
  if (has(t, /abre|abreme|ve a|vamos a|llevame|muestrame|ensename|ir a|pon/)) {
    const sec = SECTIONS.find(([re]) => re.test(t));
    if (sec) return { text: `Te llevo a ${sec[2]}.`, action: { type: 'go', view: sec[1] } };
  }
  const sec = SECTIONS.find(([re]) => re.test(t));
  if (sec) return { text: `Te llevo a ${sec[2]}.`, action: { type: 'go', view: sec[1] } };

  return { text: `No he entendido «${raw.trim()}». Prueba con algo como «Busca hoteles en Suiza», «Estrategia para Alpine Dental» o «¿A quién llamo hoy?».` };
}

/** Solo navegación ("abre el CRM", "ve a configuración"): funciona aunque no haya empresas. */
function navigateOnly(t: string): VoiceReply | null {
  const map: [RegExp, ViewId, string][] = [
    [/guia|ayuda rapida/, 'guide', 'la guía'], [/configuracion|ajustes/, 'settings', 'la configuración'], [/n8n|automatizacion/, 'automations', 'las automatizaciones'],
    [/crm|embudo|clientes/, 'crm', 'el CRM'], [/bandeja/, 'inbox', 'la bandeja'], [/panel|control/, 'command', 'el panel de control'],
  ];
  if (!/(abre|abreme|ve a|vamos a|ensename|llevame|muestra)/.test(t)) return null;
  const m = map.find(([re]) => re.test(t));
  return m ? { text: `Te abro ${m[2]}.`, action: { type: 'go', view: m[1] } } : null;
}
