// El equipo de Max: 5 agentes con cara, voz y motivo de llamada.
// DEMO: las llamadas y los informes son simulados. Los agentes solo te llaman a ti, nunca a clientes,
// y nada se envía sin tu aprobación.
import { COMPANIES } from './demo';

export type CallReason = 'problema' | 'duda' | 'decisión' | 'urgente';

export interface CrewOption {
  label: string;
  reply: string; // lo que dice el agente tras tu respuesta
  draftFor?: string; // nombre de empresa: crea un borrador pendiente de aprobación
}

export interface CrewCall {
  reason: CallReason;
  topic: string;
  says: string;
  options: CrewOption[];
}

export interface CrewAgent {
  id: string;
  name: string;
  role: string;
  color: string; // color de sus luces
  pitch: number;
  rate: number;
  female: boolean;
  status: string;
  report: string; // lo que cuenta en la reunión de equipo
  call: CrewCall;
}

export const companyId = (prefix: string) => COMPANIES.find((c) => c.name.startsWith(prefix))?.id;

export const CREW: CrewAgent[] = [
  {
    id: 'buscador', name: 'Nova', role: 'Buscador', color: '#F5A524', pitch: 1.15, rate: 1.05, female: true,
    status: 'Buscando empresas de movilidad en Grisones',
    report: 'Hoy he encontrado 37 empresas nuevas. 12 encajan con tu cliente ideal, sobre todo alquiler de coches y clínicas en Zúrich.',
    call: {
      reason: 'problema', topic: 'Pocos resultados en Grisones',
      says: 'Te llamo por un problema: en Grisones solo salen 4 empresas que encajan. ¿Amplío la búsqueda a Tesino?',
      options: [
        { label: 'Sí, amplía a Tesino', reply: 'Perfecto, amplío a Tesino y te lo pongo en el informe de mañana.' },
        { label: 'No, quédate en Grisones', reply: 'Entendido, sigo solo en Grisones.' },
      ],
    },
  },
  {
    id: 'analista', name: 'Orion', role: 'Analista', color: '#A78BFA', pitch: 0.85, rate: 0.98, female: false,
    status: 'Puntuando 12 oportunidades',
    report: 'He analizado las 12 mejores. Velocità Prestige Rentals sigue arriba: reservas por teléfono y web lenta. Helix Precision tiene buena puntuación pero el presupuesto es dudoso.',
    call: {
      reason: 'decisión', topic: 'Helix Precision: ¿prioridad?',
      says: 'Necesito una decisión tuya: Helix Precision tiene 88 puntos, pero no sé si tienen presupuesto. ¿La subo a prioridad o la dejo en espera?',
      options: [
        { label: 'Súbela a prioridad', reply: 'Hecho, Helix pasa a prioridad alta.' },
        { label: 'Déjala en espera', reply: 'De acuerdo, la dejo en espera y la reviso en dos semanas.' },
      ],
    },
  },
  {
    id: 'redactor', name: 'Lyra', role: 'Redactor', color: '#F472B6', pitch: 1.1, rate: 1.0, female: true,
    status: 'Redactando 2 emails para reuniones',
    report: 'Tengo 2 emails nuevos esperando en tu bandeja. No he enviado nada: los tienes que aprobar tú.',
    call: {
      reason: 'duda', topic: 'Tono del email para Velocità',
      says: 'Tengo una duda: estoy escribiendo el email para Velocità Prestige Rentals. ¿Lo hago formal o más cercano?',
      options: [
        { label: 'Formal', reply: 'Vale, formal. Lo dejo en tu bandeja para que lo apruebes. No lo envío.', draftFor: 'Velocità' },
        { label: 'Cercano', reply: 'Vale, cercano. Lo dejo en tu bandeja para que lo apruebes. No lo envío.', draftFor: 'Velocità' },
      ],
    },
  },
  {
    id: 'seguimiento', name: 'Atlas', role: 'Seguimiento', color: '#18D69B', pitch: 0.95, rate: 1.04, female: false,
    status: 'Vigilando 6 conversaciones abiertas',
    report: 'Hay 6 conversaciones abiertas. Glacier Drive Engadin ha contestado y quiere una reunión. Alpine Dental tiene reunión agendada.',
    call: {
      reason: 'urgente', topic: 'Glacier Drive quiere reunión',
      says: 'Es urgente: Glacier Drive Engadin ha contestado y quiere una reunión el jueves. ¿Te preparo la respuesta para que la apruebes?',
      options: [
        { label: 'Sí, prepárala', reply: 'Te la dejo en la bandeja. Cuando la apruebes, la envías tú.', draftFor: 'Glacier' },
        { label: 'Mejor otro día', reply: 'Vale, propongo otro día en el borrador y te aviso.' },
      ],
    },
  },
  {
    id: 'contenido', name: 'Vega', role: 'Contenido', color: '#FACC15', pitch: 1.2, rate: 1.06, female: true,
    status: 'Preparando ideas de Reels',
    report: 'Tengo 3 ideas de Reels para esta semana. La mejor: un antes y después de una web lenta. Las tienes listas para revisar.',
    call: {
      reason: 'duda', topic: '¿Qué Reel primero?',
      says: 'Una duda rápida: tengo 3 ideas de Reels. ¿Preparo primero el antes y después de una web, o el de automatización?',
      options: [
        { label: 'Antes y después', reply: 'Genial, preparo el guion del antes y después.' },
        { label: 'Automatización', reply: 'Genial, preparo el guion de automatización.' },
      ],
    },
  },
];

export const REASON_LABEL: Record<CallReason, string> = {
  problema: 'Problema', duda: 'Duda', decisión: 'Necesita tu decisión', urgente: 'Urgente',
};
export const REASON_TONE: Record<CallReason, string> = {
  problema: '#FF5D6C', duda: '#00D9FF', decisión: '#F5B544', urgente: '#FF5D6C',
};

export const crewById = (id: string) => CREW.find((a) => a.id === id)!;
