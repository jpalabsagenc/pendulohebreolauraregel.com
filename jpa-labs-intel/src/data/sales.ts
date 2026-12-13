// Generadores de texto locales (simulan al agente de IA a partir de los datos demo).
// No llaman a ningún modelo de lenguaje: todo se construye aquí con plantillas.
import { topService, type Company } from './demo';
import { CERTAINTY_ES } from './labels';

const fmt = (n: number) => `CHF ${Math.round(n).toLocaleString('de-CH')}`;
const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function strategy(c: Company) {
  const main = c.pains[0];
  const svc = topService(c);
  const owner = c.people[0];
  return {
    summary: `${c.name} es una empresa de ${low(c.sub)} en ${c.city} (~${c.employees} personas, ${low(c.model)}). Madurez digital ${c.maturity}/100; su mayor carencia: ${low(main.problem)}.`,
    pains: c.pains.map((p) => `${p.problem} (${CERTAINTY_ES[p.certainty]}, ${p.confidence} %)`),
    service: svc,
    angle: `Habla de dinero perdido, no de tecnología: “${main.impact}”.`,
    value: `${main.solution} para ${c.name}: menos horas manuales, respuestas más rápidas y resultados medibles en 30 días.`,
    opening: `Hola ${owner.name.split(' ')[0]}, he estado mirando cómo gestiona ${c.name} ${main.key === 'manualBooking' ? 'las reservas' : main.key === 'staticContent' ? 'su contenido' : 'las consultas nuevas'} y me he fijado en algo: ${low(main.evidence)}. Ayudamos a empresas de ${low(c.sub)} a resolver justo esto con ${low(main.solution)}. ¿Te vendría bien una llamada de 15 minutos la semana que viene? Si no, no te vuelvo a escribir.`,
    questions: [
      '¿Cómo os contactan hoy la mayoría de clientes y qué pasa fuera del horario de oficina?',
      `¿Cuántas horas a la semana dedica el equipo a esto: ${low(main.problem)}?`,
      '¿Qué tendría que cambiar en 90 días para que lo consideréis un éxito?',
      '¿Quién más participa en una decisión así?',
      '¿Habéis intentado resolverlo antes? ¿Qué pasó?',
    ],
    objections: [
      { o: '“Ahora mismo no tenemos presupuesto.”', a: `Empezar con un piloto cerrado (${fmt(Math.round(c.deal * 0.35))}) ligado a un solo resultado medible.` },
      { o: '“Ya usamos una herramienta para eso.”', a: 'Perfecto, la mantenemos. Nos integramos con lo que ya tenéis en vez de sustituirlo.' },
      { o: '“La IA con clientes nos da miedo.”', a: 'Cada respuesta de la IA puede pasar a una persona, y nada se envía sin vuestra aprobación.' },
    ],
    next: c.priority === 'ALTA' ? 'Enviar hoy el mensaje personalizado y agendar una llamada esta semana.' : 'Calentar primero: seguir a la empresa, interactuar con una publicación y enviar el mensaje en 3–5 días.',
  };
}

export function agentReply(c: Company, cmd: string): string {
  const s = strategy(c);
  const t = cmd.toLowerCase();
  if (/automatiz|oportunidad/.test(t)) {
    const best = [...c.pains].sort((a, b) => b.severity * b.confidence - a.severity * a.confidence)[0];
    return `Mayor oportunidad de automatización en ${c.name}: ${low(best.problem)}.\n\nPrueba (${CERTAINTY_ES[best.certainty]}): ${best.evidence}.\nImpacto: ${best.impact}.\nSolución: ${best.solution} → ${best.service}.\nValor estimado: proyecto de ${fmt(c.deal)} + ${fmt(c.mrr)}/mes.`;
  }
  if (/estrategia|plan/.test(t)) {
    return `Estrategia de venta para ${c.name}\n\n1. Enfoque: ${s.angle}\n2. Oferta: ${s.value}\n3. Por dónde entrar: ${c.people[0].title} (persona ficticia ${c.people[0].name}).\n4. Siguiente paso: ${s.next}`;
  }
  if (/mensaje|email|correo|dm|escrib/.test(t)) {
    return `Borrador de mensaje (revísalo antes de enviarlo — no se envía nada automáticamente):\n\n${s.opening}`;
  }
  if (/objeci/.test(t)) {
    return s.objections.map((x) => `${x.o}\n→ ${x.a}`).join('\n\n');
  }
  if (/precio|cuesta|coste|presupuesto|valor/.test(t)) {
    return `Inversión sugerida para ${c.name}: ${fmt(c.deal)} pago único + ${fmt(c.mrr)}/mes. Valor el primer año: ${fmt(c.deal + c.mrr * 12)}. Si el presupuesto es el freno, ofrece un piloto de ${fmt(Math.round(c.deal * 0.35))}.`;
  }
  if (/analiz|resumen|quién|quien/.test(t)) {
    return `${s.summary}\n\nProblemas detectados:\n• ${s.pains.join('\n• ')}\n\nPuntuación de oportunidad ${c.score}/100 · prioridad ${c.priority}.`;
  }
  return `Puedo analizar ${c.name}, encontrar su mayor oportunidad de automatización, preparar una estrategia de venta, redactar un mensaje, responder objeciones o calcular el valor del proyecto. Prueba uno de los botones de abajo.`;
}

export function proposal(c: Company) {
  const svc = topService(c);
  const pilot = Math.round(c.deal * 0.35);
  return {
    title: `${svc} para ${c.name}`,
    summary: `${c.name} pierde tiempo e ingresos porque: ${low(c.pains[0].problem)}. JPA LABS propone ${low(c.pains[0].solution)}, entregado en 6 semanas y con un resultado medible desde el principio.`,
    problems: c.pains.map((p) => `${p.problem} — ${p.impact}`),
    solution: c.pains.map((p) => p.solution),
    scope: ['Taller inicial y mapa de procesos', `Construcción y configuración: ${low(c.pains[0].solution)}`, 'Integración con sus herramientas actuales (' + c.stack.slice(0, 2).join(', ') + ')', 'Formación del equipo y entrega', '30 días de optimización y soporte'],
    roadmap: [
      { w: 'Semana 1', t: 'Descubrimiento y métrica de éxito' },
      { w: 'Semanas 2–3', t: 'Construcción e integración' },
      { w: 'Semana 4', t: 'Pruebas con casos reales' },
      { w: 'Semana 5', t: 'Lanzamiento' },
      { w: 'Semana 6+', t: 'Medir y optimizar' },
    ],
    impact: ['Menos horas manuales cada semana', 'Respuesta más rápida a cada consulta', 'Embudo de ventas visible e informe mensual'],
    investment: [
      { k: 'Implementación (pago único)', v: fmt(c.deal) },
      { k: 'Piloto opcional (solo primera fase)', v: fmt(pilot) },
      { k: 'Mantenimiento y optimización', v: `${fmt(c.mrr)} / mes` },
    ],
    next: ['Confirmar el alcance en una llamada de 30 minutos', 'Firmar la propuesta', 'Arranque en un máximo de 5 días laborables'],
  };
}

/** Borrador de email para pedir una reunión. Solo se redacta: nunca se envía solo. */
export function emailDraft(c: Company) {
  const main = c.pains[0];
  const p = c.people[0];
  return {
    to: `${p.name} · ${p.title} (persona ficticia, sin email)`,
    subject: `${c.name}: una idea para ${main.key === 'staticContent' ? 'vuestro contenido' : main.key === 'manualBooking' ? 'las reservas' : 'ahorrar horas cada semana'}`,
    body: `Hola ${p.name.split(' ')[0]}:\n\nHe estado analizando cómo trabaja ${c.name} y me ha llamado la atención una cosa: ${low(main.evidence)}.\n\nEn empresas de ${low(c.sub)} esto suele significar algo muy concreto: ${low(main.impact)}.\n\nEn JPA LABS lo resolvemos con ${low(main.solution)}, sin cambiar las herramientas que ya usáis.\n\n¿Te encaja una llamada de 15 minutos la semana que viene para enseñarte cómo quedaría en vuestro caso? Si no es buen momento, dímelo y no insisto.\n\nUn saludo,\nJPA LABS`,
  };
}
