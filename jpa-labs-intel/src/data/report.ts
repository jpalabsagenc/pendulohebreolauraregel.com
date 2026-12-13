// Informe diario de Max, generado a partir de los datos demo (ficticios).
import { COMPANIES, SIGNALS, byId, topService } from './demo';

export function dailyReport() {
  const open = COMPANIES.filter((c) => !['Ganada', 'Perdida'].includes(c.stage));
  const fresh = [...open].sort((a, b) => b.discovered.localeCompare(a.discovered)).slice(0, 6);
  const top = [...open].sort((a, b) => b.score - a.score).slice(0, 5);
  const signals = [...SIGNALS].sort((a, b) => b.relevance - a.relevance).slice(0, 4);
  const value = top.reduce((a, c) => a + c.deal + c.mrr * 12, 0);
  return {
    found: 37,
    analysed: 24,
    qualified: 12,
    fresh,
    top,
    signals,
    value,
    actions: [
      `Revisar y aprobar el email para ${top[0].name}`,
      `Preparar la llamada con ${byId(signals[0].company).name}: ${signals[0].need.toLowerCase()}`,
      `Mover a «Cualificada» las ${fresh.filter((c) => c.score >= 82).length} empresas nuevas con puntuación alta`,
    ],
    speech: `Informe de hoy. He encontrado 37 empresas nuevas que encajan con tu cliente ideal; 12 están cualificadas. Las tres mejores oportunidades son ${top.slice(0, 3).map((c) => `${c.name}, que necesita ${topService(c).toLowerCase()}`).join('; ')}. La señal más fuerte: ${byId(signals[0].company).name}, ${signals[0].type.toLowerCase()}. Tienes emails esperando tu aprobación en la bandeja. Recuerda: no envío nada sin tu permiso.`,
  };
}
