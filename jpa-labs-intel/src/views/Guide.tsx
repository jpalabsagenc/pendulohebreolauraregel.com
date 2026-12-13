import { ArrowRight, CheckCircle2, CircleDashed, Play, Search, Command, MousePointerClick, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore, type ViewId } from '../store';
import { NAV } from '../nav';
import { Btn, Panel, cx } from '../components/ui';
import { Reactor } from '../components/Max';
import { Lock, Mic } from 'lucide-react';

const STEPS = ['1 · Encontrar clientes', '2 · Analizar', '3 · Vender', '4 · Seguimiento'];
const STEP_TEXT: Record<string, string> = {
  '1 · Encontrar clientes': 'Busca empresas que encajan con tu cliente ideal y detecta las que están a punto de necesitarte.',
  '2 · Analizar': 'Entiende cada empresa: qué problemas tiene, cuánto vale para ti y quién toma la decisión.',
  '3 · Vender': 'Prepara la estrategia, el primer mensaje y la propuesta comercial personalizada.',
  '4 · Seguimiento': 'Controla en qué fase está cada cliente y calcula cuánto puedes facturar.',
};

const WANT: { q: string; id: ViewId; where: string }[] = [
  { q: 'Quiero ver un resumen de cómo va todo hoy', id: 'command', where: 'Panel de control' },
  { q: 'Quiero encontrar empresas de un sector (p. ej. alquiler de coches de lujo)', id: 'niche', where: 'Buscador de nichos' },
  { q: 'Quiero saber qué empresas necesitan ayuda ahora mismo', id: 'signals', where: 'Señales de compra' },
  { q: 'Quiero ver todos los datos y problemas de una empresa', id: 'scanner', where: 'Analizar empresa' },
  { q: 'Quiero saber a qué empresa dedicar mi tiempo primero', id: 'opportunity', where: 'Oportunidades' },
  { q: 'Quiero saber a quién escribir dentro de una empresa', id: 'leads', where: 'Decisores' },
  { q: 'Quiero el primer mensaje y qué decir en la llamada', id: 'sales', where: 'Asistente de ventas' },
  { q: 'Quiero preparar una propuesta con precio', id: 'proposal', where: 'Propuestas' },
  { q: 'Quiero ver en qué fase está cada cliente', id: 'crm', where: 'CRM · Embudo' },
  { q: 'Quiero calcular cuánto puedo facturar al mes', id: 'revenue', where: 'Simulador de ingresos' },
  { q: 'Quiero cambiar mi cliente ideal o mis servicios', id: 'settings', where: 'Configuración' },
];

const GLOSSARY: [string, string][] = [
  ['Puntuación de oportunidad (0–100)', 'Cuánto encaja una empresa contigo y cuánto puedes ayudarla. Más de 82 = prioridad ALTA.'],
  ['Verificado · Indicio · Hipótesis', 'Lo seguro que es un problema detectado. Verificado: hay prueba clara. Indicio: hay señales. Hipótesis: suposición a confirmar en la llamada.'],
  ['Señal de compra', 'Algo que indica que una empresa va a necesitar ayuda pronto: abre sede, contrata, cambia de software…'],
  ['Decisor', 'La persona que puede decir «sí» a tu propuesta (normalmente el dueño o el director).'],
  ['Embudo (pipeline)', 'Todas tus oportunidades ordenadas por fase, desde descubierta hasta ganada.'],
  ['Pago único + cuota mensual', 'Lo que cobras por montar el proyecto y lo que cobras cada mes por mantenerlo.'],
];

export default function Guide() {
  const { go, setAssistant } = useStore();
  return (
    <div className="space-y-6">
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden border border-line bg-gradient-to-br from-blue/[0.12] via-surface/60 to-transparent p-6 lg:p-8">
        <div className="label mb-2 text-cyan">Guía rápida · empieza aquí</div>
        <h1 className="max-w-3xl text-[30px] font-semibold leading-[1.1] tracking-[-0.025em] text-fg lg:text-[36px]">
          Tu próximo cliente ya está ahí fuera. <span className="text-cyan">Esta herramienta te ayuda a encontrarlo.</span>
        </h1>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-muted">
          JPA LABS Intelligence busca empresas que necesitan tus servicios, detecta sus problemas, te dice a quién escribir y te prepara el mensaje y la propuesta. Todo en un mismo sitio, en 4 pasos.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Btn variant="primary" icon={Play} onClick={() => go('command')}>Empezar el recorrido guiado</Btn>
          <Btn variant="outline" icon={Search} onClick={() => go('niche')}>Ir directo a buscar clientes</Btn>
        </div>
        <p className="mt-3 text-[12px] text-dim">El recorrido te lleva pantalla a pantalla: en cada una verás un recuadro «Cómo usar esta pantalla» con un botón «Siguiente».</p>
      </motion.section>

      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="relative overflow-hidden border border-cyan/30 bg-gradient-to-r from-[#04121C] via-surface/70 to-surface/40 p-5 lg:p-6">
        <div className="flex flex-col items-center gap-6 md:flex-row">
          <button onClick={() => setAssistant(true)} aria-label="Abrir Max" className="shrink-0"><Reactor size={150} /></button>
          <div className="min-w-0 flex-1">
            <div className="label text-cyan">Nuevo · tu asistente de voz</div>
            <h2 className="mt-1 text-[24px] font-semibold tracking-[-0.02em] text-fg">Te presento a <span className="text-cyan">Max</span>.</h2>
            <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">
              Háblale o escríbele: «Dame el informe de hoy», «Busca clínicas dentales en Zúrich», «Crea un email para Velocità». Max busca empresas, te dice qué necesitan, te prepara el informe diario y redacta emails para conseguir reuniones.
            </p>
            <div className="mt-3 flex items-center gap-2 text-[12.5px] text-green"><Lock size={13} /> Max nunca escribe ni envía nada a nadie sin tu aprobación.</div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Btn variant="primary" icon={Mic} onClick={() => setAssistant(true)}>Hablar con Max</Btn>
              <Btn variant="outline" onClick={() => go('report')}>Ver el informe de hoy</Btn>
              <Btn variant="outline" onClick={() => go('inbox')}>Bandeja de aprobación</Btn>
            </div>
            <p className="mt-2 text-[11.5px] text-dim">Atajo: ⌘J (Mac) o Ctrl+J. En el iPad, si el micrófono no está disponible, pulsa el micrófono del teclado y dicta.</p>
          </div>
        </div>
      </motion.section>

      <div>
        <h2 className="mb-3 text-[17px] font-semibold text-fg">Cómo funciona: 4 pasos</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((g, i) => (
            <motion.div key={g} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }} className="flex flex-col border border-line bg-surface/70 p-4">
              <div className="num mb-2 flex h-8 w-8 items-center justify-center border border-cyan/50 text-[14px] text-cyan">{i + 1}</div>
              <div className="text-[15px] font-semibold text-fg">{g.split('· ')[1]}</div>
              <p className="mt-1 mb-3 text-[12.5px] leading-relaxed text-muted">{STEP_TEXT[g]}</p>
              <div className="space-y-1.5">
                {NAV.filter((n) => n.group === g).map((n) => (
                  <button key={n.id} onClick={() => go(n.id)} className="group flex w-full items-start gap-2.5 border border-line-soft px-2.5 py-2 text-left hover:border-cyan/50 hover:bg-cyan/[0.04]">
                    <n.icon size={15} className="mt-0.5 shrink-0 text-cyan" strokeWidth={1.6} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12.5px] font-medium text-fg">{n.label}</span>
                      <span className="block text-[11.5px] text-muted">{n.short}</span>
                    </span>
                    <ArrowRight size={13} className="mt-1 text-dim group-hover:text-cyan" />
                  </button>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel title="¿Qué quieres hacer? · Dónde encontrar cada cosa" icon={MousePointerClick} bodyClass="p-0">
          {WANT.map((w) => (
            <button key={w.q} onClick={() => go(w.id)} className="group flex w-full items-center gap-3 border-b border-line-soft px-4 py-2.5 text-left last:border-0 hover:bg-blue/[0.06]">
              <span className="min-w-0 flex-1 text-[13px] text-fg">{w.q}</span>
              <span className="shrink-0 text-[12px] text-cyan">{w.where}</span>
              <ArrowRight size={13} className="shrink-0 text-dim group-hover:text-cyan" />
            </button>
          ))}
        </Panel>

        <div className="space-y-5">
          <Panel title="Qué es real y qué es demo" icon={CheckCircle2}>
            <div className="space-y-3 text-[12.5px]">
              <div>
                <div className="mb-1 flex items-center gap-2 font-medium text-green"><CheckCircle2 size={13} /> Funciona de verdad en esta demo</div>
                <ul className="ml-5 list-disc space-y-0.5 text-muted">
                  <li>Todas las pantallas, botones, filtros y buscadores</li>
                  <li>Mover clientes por el embudo y ver su historial</li>
                  <li>Generar, editar y copiar propuestas y mensajes</li>
                  <li>El simulador de ingresos con tus propios números</li>
                </ul>
              </div>
              <div>
                <div className="mb-1 flex items-center gap-2 font-medium text-amber"><CircleDashed size={13} /> Simulado (todavía no conectado)</div>
                <ul className="ml-5 list-disc space-y-0.5 text-muted">
                  <li>Empresas, personas y cifras: son ficticias</li>
                  <li>Los agentes de IA y el chat: responden con plantillas, no con IA real</li>
                  <li>No se envía ningún mensaje ni se contacta a nadie</li>
                  <li>Los cambios se pierden al recargar la página</li>
                </ul>
              </div>
            </div>
          </Panel>

          <Panel title="Atajos útiles" icon={Command}>
            <ul className="space-y-2 text-[12.5px] text-muted">
              <li className="flex gap-2"><Search size={13} className="mt-0.5 shrink-0 text-cyan" /> <span>La <b className="text-fg">barra de búsqueda</b> de arriba encuentra cualquier empresa por nombre, sector o ciudad.</span></li>
              <li className="flex gap-2"><Command size={13} className="mt-0.5 shrink-0 text-cyan" /> <span><b className="text-fg">Búsqueda rápida</b> (o ⌘K / Ctrl+K) te lleva a cualquier sección o empresa.</span></li>
              <li className="flex gap-2"><MousePointerClick size={13} className="mt-0.5 shrink-0 text-cyan" /> <span>Haz clic en <b className="text-fg">cualquier nombre de empresa</b> para abrir su ficha lateral.</span></li>
              <li className="flex gap-2"><HelpCircle size={13} className="mt-0.5 shrink-0 text-cyan" /> <span>El botón <b className="text-fg">Ayuda</b> de arriba te devuelve siempre a esta guía.</span></li>
            </ul>
          </Panel>
        </div>
      </div>

      <Panel title="Palabras que verás en la herramienta" icon={HelpCircle}>
        <dl className="grid gap-x-6 gap-y-3 md:grid-cols-2">
          {GLOSSARY.map(([t, d]) => (
            <div key={t} className={cx('border-l-2 border-cyan/40 pl-3')}>
              <dt className="text-[13px] font-medium text-fg">{t}</dt>
              <dd className="text-[12.5px] leading-relaxed text-muted">{d}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </div>
  );
}
