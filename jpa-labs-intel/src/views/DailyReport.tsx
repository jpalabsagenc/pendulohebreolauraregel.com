import { useMemo, useState } from 'react';
import { Sunrise, Building2, Zap, Mail, Volume2, Square, CheckCircle2, Activity, ArrowRight, Send } from 'lucide-react';
import { useStore } from '../store';
import { byId, topService } from '../data/demo';
import { dailyReport } from '../data/report';
import { say, stopSpeaking, unlockBrowserVoice } from '../lib/speech';
import { useN8n } from '../lib/n8n';
import { Badge, Btn, DemoNote, Panel, ScoreBar, ViewHeader, chfK } from '../components/ui';
import { Reactor } from '../components/Max';

export default function DailyReport() {
  const r = useMemo(dailyReport, []);
  const { drafts, go, openDossier, addDraft, toast } = useStore();
  const n8n = useN8n();
  const [speaking, setSpeaking] = useState(false);
  const [done, setDone] = useState<number[]>([]);
  const pending = drafts.filter((d) => d.status === 'pendiente').length;
  const today = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  function read() {
    if (speaking) { stopSpeaking(); setSpeaking(false); return; }
    unlockBrowserVoice();
    say(r.speech, setSpeaking).then((ok) => { if (!ok) { setSpeaking(false); toast('La voz no está disponible aquí. Puedes leer el informe en pantalla.', 'amber'); } });
  }

  function sendToN8n() {
    n8n.emit('informe.diario', {
      empresas_nuevas: r.found, analizadas: r.analysed, cualificadas: r.qualified,
      prioridades: r.top.slice(0, 3).map((c) => ({ empresa: c.name, puntos: c.score, necesita: topService(c) })),
      acciones: r.actions,
    }, true);
    toast(n8n.url ? 'Informe enviado a tu flujo de n8n (mira el registro en Automatizaciones).' : 'Registrado. Conecta tu n8n en «Automatizaciones» para recibirlo por email cada mañana.', 'cyan');
  }

  return (
    <div className="space-y-5">
      <ViewHeader
        title="Informe diario de Max"
        subtitle={`Lo que Max ha encontrado para ti · ${today}`}
        actions={<>
          <Btn variant="outline" icon={Send} onClick={sendToN8n}>Mandar a n8n</Btn>
          <Btn variant="primary" icon={speaking ? Square : Volume2} onClick={read}>{speaking ? 'Parar' : 'Que Max me lo lea'}</Btn>
        </>}
      />

      <section className="relative overflow-hidden border border-cyan/25 bg-gradient-to-br from-[#06131F] to-surface/60 p-5">
        <div className="flex flex-col items-center gap-5 md:flex-row">
          <Reactor size={130} state={speaking ? 'speaking' : 'idle'} />
          <div className="min-w-0 flex-1">
            <div className="label text-cyan">Resumen de Max</div>
            <p className="mt-2 text-[15px] leading-relaxed text-fg">
              Buenos días. Esta noche he revisado el mercado y he encontrado <b className="text-cyan">{r.found} empresas nuevas</b> que encajan con tu cliente ideal.
              He analizado {r.analysed} y <b className="text-green">{r.qualified} están cualificadas</b>. La mejor oportunidad es <b>{r.top[0].name}</b>: necesita {topService(r.top[0]).toLowerCase()}.
              Tienes <b className="text-amber">{pending} emails</b> esperando tu aprobación.
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
              <Badge tone="green">Nada se ha enviado</Badge>
              <Badge tone="cyan">Valor en juego {chfK(r.value)}</Badge>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { icon: Building2, k: 'Empresas nuevas', v: r.found, tone: 'text-cyan', go: () => go('niche') },
          { icon: Zap, k: 'Cualificadas', v: r.qualified, tone: 'text-green', go: () => go('opportunity') },
          { icon: Activity, k: 'Señales de compra', v: r.signals.length, tone: 'text-blue', go: () => go('signals') },
          { icon: Mail, k: 'Emails por aprobar', v: pending, tone: 'text-amber', go: () => go('inbox') },
        ].map((s) => (
          <button key={s.k} onClick={s.go} className="group border border-line bg-surface/70 p-4 text-left hover:border-cyan/40">
            <div className="flex items-center justify-between"><span className="label">{s.k}</span><s.icon size={14} className="text-dim group-hover:text-cyan" /></div>
            <div className={`num mt-2 text-[30px] font-semibold ${s.tone}`}>{s.v}</div>
            <div className="mt-1 flex items-center gap-1 text-[11px] text-dim group-hover:text-cyan">Ver <ArrowRight size={11} /></div>
          </button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel title="Las 5 mejores oportunidades de hoy" icon={Sunrise}>
          <div className="divide-y divide-line-soft">
            {r.top.map((c, i) => (
              <div key={c.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
                <span className="num w-6 text-[13px] text-cyan">0{i + 1}</span>
                <button onClick={() => openDossier(c.id)} className="min-w-0 flex-1 text-left">
                  <span className="block text-[13.5px] text-fg hover:text-cyan">{c.name} <span className="text-[11.5px] text-dim">· {c.sub} · {c.city}</span></span>
                  <span className="block text-[12px] text-muted">Necesita: <span className="text-fg/90">{c.pains[0].problem}</span></span>
                  <span className="block text-[11.5px] text-dim">Le ofrecerías: {topService(c)} · {chfK(c.deal)} + {chfK(c.mrr)}/mes</span>
                </button>
                <ScoreBar value={c.score} />
                <Btn variant="outline" icon={Mail} onClick={() => { const d = addDraft(c.id); go('inbox'); toast(`Max ha redactado «${d.subject}». Revísalo antes de aprobar.`, 'amber'); n8n.emit('email.borrador_creado', { empresa: c.name, asunto: d.subject, cuerpo: d.body, estado: 'pendiente de aprobación' }); }}>
                  Email
                </Btn>
              </div>
            ))}
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel title="Qué te propone hacer hoy" icon={CheckCircle2}>
            <div className="space-y-2">
              {r.actions.map((a, i) => (
                <button key={a} onClick={() => setDone((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i]))} className="flex w-full items-start gap-2.5 border border-line-soft p-2.5 text-left hover:border-cyan/30">
                  <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border ${done.includes(i) ? 'border-green bg-green/20 text-green' : 'border-line'}`}>{done.includes(i) && '✓'}</span>
                  <span className={`text-[12.5px] ${done.includes(i) ? 'text-dim line-through' : 'text-fg'}`}>{a}</span>
                </button>
              ))}
            </div>
          </Panel>
          <Panel title="Señales más fuertes" icon={Activity}>
            <div className="space-y-2.5">
              {r.signals.map((s) => (
                <button key={s.id} onClick={() => openDossier(s.company)} className="block w-full text-left hover:text-cyan">
                  <div className="flex items-center justify-between text-[12.5px]"><span>{byId(s.company).name}</span><span className="num text-green">{s.relevance}</span></div>
                  <div className="text-[11.5px] text-muted">{s.type} · {s.need}</div>
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      <Panel title="Empresas descubiertas recientemente" icon={Building2}>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {r.fresh.map((c) => (
            <button key={c.id} onClick={() => openDossier(c.id)} className="border border-line-soft p-3 text-left hover:border-cyan/40">
              <div className="flex items-center justify-between"><span className="text-[13px] text-fg">{c.name}</span><span className="num text-[12px] text-cyan">{c.score}</span></div>
              <div className="text-[11.5px] text-muted">{c.sub} · {c.city}</div>
              <div className="mt-1 text-[11px] text-dim">Encontrada el {c.discovered}</div>
            </button>
          ))}
        </div>
      </Panel>

      <DemoNote>El informe se genera con las 24 empresas ficticias de la demo. En la versión real, n8n lo prepararía cada mañana a las 08:00 con datos reales y te lo mandaría solo a ti.</DemoNote>
    </div>
  );
}
