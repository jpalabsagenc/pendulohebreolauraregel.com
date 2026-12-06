import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store/AppStore';
import { employees, employeeById } from '../data/employees';
import { departments, departmentById } from '../data/departments';
import type { Order, Priority, Task } from '../data/types';
import { useRoute, navigate } from '../router';
import { Badge, Mono, PageHead, Sim } from '../components/ui';
import { Icon } from '../components/Icon';
import { streamReply } from '../services/ai';
import { AiStatus, ReplyTag } from '../components/AiStatus';

const MAX_SECONDS = 180;

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function plusDays(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Estado de la orden, derivado de su tarea (si mueves la tarea en «Tareas», la orden se actualiza). */
function orderStatus(task?: Task): { label: string; color: string } {
  if (!task || task.status === 'pendiente') return { label: 'Enviada', color: '#9ca3af' };
  if (task.status === 'hecho') return { label: 'Hecha', color: '#34d399' };
  return { label: task.status === 'revisión' ? 'En revisión' : 'En curso', color: '#65e3ff' };
}

/** Grabadora con el micrófono del dispositivo. El audio se queda en el navegador. */
function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [clip, setClip] = useState<{ url: string; seconds: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const started = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  const stop = () => {
    if (rec.current && rec.current.state !== 'inactive') rec.current.stop();
  };

  const start = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Este navegador no permite grabar audio aquí. Puedes escribir la orden.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t));
      const r = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        window.clearInterval(timer.current);
        const secs = (performance.now() - started.current) / 1000;
        setRecording(false);
        if (chunks.length) setClip({ url: URL.createObjectURL(new Blob(chunks, { type: r.mimeType })), seconds: secs });
      };
      rec.current = r;
      started.current = performance.now();
      setSeconds(0);
      setClip(null);
      r.start();
      setRecording(true);
      timer.current = window.setInterval(() => {
        const s = (performance.now() - started.current) / 1000;
        setSeconds(s);
        if (s >= MAX_SECONDS) stop();
      }, 200);
    } catch {
      setError('No hay acceso al micrófono. Revisa el permiso del navegador o escribe la orden.');
    }
  };

  useEffect(() => () => {
    window.clearInterval(timer.current);
    stop();
  }, []);

  return { recording, seconds, clip, error, start, stop, clear: () => setClip(null) };
}

export function Orders() {
  const { state, dispatch } = useStore();
  const route = useRoute();
  const [mode, setMode] = useState<'empleado' | 'departamento'>('empleado');
  const [target, setTarget] = useState('alex');
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<Priority>('media');
  const [due, setDue] = useState(plusDays(2));
  const r = useRecorder();

  // #/ordenes?para=leo  |  #/ordenes?departamento=web
  useEffect(() => {
    const p = route.query.get('para');
    const d = route.query.get('departamento');
    if (p && employeeById[p]) {
      setMode('empleado');
      setTarget(p);
    } else if (d && departmentById[d as keyof typeof departmentById]) {
      setMode('departamento');
      setTarget(d);
    }
  }, [route.query]);

  const assigneeId = mode === 'empleado' ? target : departmentById[target as keyof typeof departmentById].leadId;
  const targetName = mode === 'empleado' ? employeeById[target].name : `Departamento de ${departmentById[target as keyof typeof departmentById].name}`;
  const canSend = !r.recording && (text.trim().length > 0 || r.clip);

  const send = () => {
    if (!canSend) return;
    const id = `o${Date.now()}`;
    const body = text.trim() || `Nota de voz (${fmt(r.clip!.seconds)})`;
    const task: Task = {
      id: `t-${id}`,
      title: body.length > 70 ? body.slice(0, 67) + '…' : body,
      projectId: '',
      assigneeId,
      status: 'pendiente',
      priority,
      due,
    };
    const order: Order = {
      id,
      target: { kind: mode, id: target },
      assigneeId,
      text: text.trim(),
      audio: r.clip ?? undefined,
      priority,
      due,
      createdAt: new Date().toISOString(),
      taskId: task.id,
    };
    dispatch({ type: 'order/add', order, task });
    dispatch({ type: 'toast', text: `Orden enviada a ${targetName} (simulado)` });
    setText('');
    r.clear();

    // Acuse de recibo: con IA conectada lo escribe Claude en el papel de la persona;
    // si no, una respuesta fija marcada como simulada.
    const who = employeeById[assigneeId];
    const dueText = new Date(due).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    const prompt = [
      `ORDEN de la dirección${mode === 'departamento' ? ` para el departamento de ${departmentById[target as keyof typeof departmentById].name} (la recibes como responsable)` : ''}.`,
      `Prioridad: ${priority}. Fecha límite: ${dueText}.`,
      text.trim() ? `Orden: ${text.trim()}` : '',
      r.clip ? `Además hay una nota de voz de ${fmt(r.clip.seconds)} que todavía no se puede transcribir${text.trim() ? '' : ', así que no conoces su contenido: pide que te la resuman por escrito'}.` : '',
    ]
      .filter(Boolean)
      .join('\n');
    dispatch({ type: 'order/patch', id, patch: { replyPending: true } });
    const moveTask = () => dispatch({ type: 'task/move', id: task.id, status: 'en curso' });
    streamReply({ employeeId: assigneeId, mode: 'order', messages: [{ role: 'user', content: prompt }] }, (soFar) =>
      dispatch({ type: 'order/patch', id, patch: { reply: soFar, replyAi: true } }),
    )
      .then((full) => {
        dispatch({ type: 'order/patch', id, patch: { reply: full, replyAi: true, replyPending: false } });
        moveTask();
      })
      .catch(() =>
        window.setTimeout(() => {
          moveTask();
          dispatch({
            type: 'order/patch',
            id,
            patch: {
              replyAi: false,
              replyPending: false,
              reply: `[Respuesta simulada] Recibido. ${who.name} se pone con ello${mode === 'departamento' ? ' y lo reparte en su equipo' : ''}. Cuando esté conectado a la IA, aquí verás su respuesta.`,
            },
          });
        }, 900),
      );
  };

  const people = [employeeById.alex, ...employees.filter((e) => e.id !== 'alex')];

  return (
    <div className="page">
      <PageHead
        title="Dar órdenes"
        desc="Da instrucciones al equipo por escrito o con una nota de voz. Cada orden se convierte en una tarea. Con la IA conectada, la persona responde de verdad (solo texto: no envía ni publica nada); las notas de voz no salen de tu dispositivo."
        actions={<AiStatus />}
      />
      <div className="orders">
        <div className="card col" style={{ gap: 16 }}>
          <div>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
              <span className="sec-title" style={{ margin: 0 }}>¿Para quién?</span>
              <div className="tabs">
                <button className={mode === 'empleado' ? 'on' : ''} onClick={() => { setMode('empleado'); setTarget('alex'); }}>Persona</button>
                <button className={mode === 'departamento' ? 'on' : ''} onClick={() => { setMode('departamento'); setTarget('direccion'); }}>Departamento</button>
              </div>
            </div>
            <div className="pick-grid">
              {mode === 'empleado'
                ? people.map((e) => (
                    <button key={e.id} className={`pick ${target === e.id ? 'on' : ''}`} onClick={() => setTarget(e.id)}>
                      <Mono id={e.id} />
                      <span>
                        <b>{e.name}</b>
                        <small>{e.isCoordinator ? 'Coordina y reparte' : departmentById[e.departmentId].short}</small>
                      </span>
                    </button>
                  ))
                : departments.map((d) => (
                    <button key={d.id} className={`pick ${target === d.id ? 'on' : ''}`} onClick={() => setTarget(d.id)}>
                      <span className="sw-lg" style={{ background: d.color }} />
                      <span>
                        <b>{d.short}</b>
                        <small>Recibe {employeeById[d.leadId].name}</small>
                      </span>
                    </button>
                  ))}
            </div>
          </div>

          <div>
            <div className="sec-title">Orden</div>
            <textarea
              className="input area"
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Escribe la orden para ${targetName}… (opcional si grabas un audio)`}
            />
          </div>

          <div className="voice">
            {r.recording ? (
              <>
                <button className="rec on" onClick={r.stop} aria-label="Detener grabación"><Icon name="stop" /></button>
                <div className="col" style={{ gap: 2 }}>
                  <b>Grabando… {fmt(r.seconds)}</b>
                  <span className="faint">Toca para detener · máximo {fmt(MAX_SECONDS)}</span>
                </div>
                <div className="wave" aria-hidden>{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 0.07}s` }} />)}</div>
              </>
            ) : r.clip ? (
              <>
                <audio controls src={r.clip.url} />
                <button className="btn ghost sm" onClick={r.clear}><Icon name="trash" /> Borrar</button>
                <button className="btn sm" onClick={r.start}><Icon name="mic" /> Repetir</button>
              </>
            ) : (
              <>
                <button className="rec" onClick={r.start} aria-label="Grabar nota de voz"><Icon name="mic" /></button>
                <div className="col" style={{ gap: 2 }}>
                  <b>Nota de voz</b>
                  <span className="faint">Toca el micrófono para grabar. Podrás escucharla antes de enviarla.</span>
                </div>
              </>
            )}
          </div>
          {r.error && <div className="faint" style={{ color: '#fca5a5' }}>{r.error}</div>}

          <div className="row wrap" style={{ gap: 16 }}>
            <div>
              <div className="sec-title">Prioridad</div>
              <div className="tabs">
                {(['alta', 'media', 'baja'] as Priority[]).map((p) => (
                  <button key={p} className={priority === p ? 'on' : ''} onClick={() => setPriority(p)}>{p[0].toUpperCase() + p.slice(1)}</button>
                ))}
              </div>
            </div>
            <div>
              <div className="sec-title">Fecha límite</div>
              <input className="input" type="date" value={due} min={plusDays(0)} onChange={(e) => setDue(e.target.value)} style={{ width: 170 }} />
            </div>
          </div>

          <div className="row" style={{ justifyContent: 'space-between', borderTop: '1px solid var(--line)', paddingTop: 14 }}>
            <span className="faint">Se creará una tarea para <b style={{ color: '#fff' }}>{employeeById[assigneeId].name}</b></span>
            <button className="btn primary" disabled={!canSend} onClick={send}><Icon name="send" /> Enviar orden</button>
          </div>
        </div>

        <div className="card">
          <h3>Órdenes enviadas <span className="sub">{state.orders.length}</span></h3>
          {state.orders.length === 0 && <div className="empty">Aún no has dado ninguna orden.</div>}
          {state.orders.map((o) => <OrderItem key={o.id} order={o} />)}
          <div className="faint" style={{ marginTop: 12, fontSize: 12 }}>
            Las órdenes y audios se guardan solo mientras la página está abierta. Pendiente: transcripción automática de voz y que los agentes ejecuten acciones en herramientas externas.
          </div>
        </div>
      </div>
    </div>
  );
}

function OrderItem({ order: o }: { order: Order }) {
  const { state, dispatch } = useStore();
  const task = state.tasks.find((t) => t.id === o.taskId);
  const st = orderStatus(task);
  const who = employeeById[o.assigneeId];
  const to = o.target.kind === 'empleado' ? who.name : `${departmentById[o.target.id as keyof typeof departmentById].short} · ${who.name}`;
  const time = new Date(o.createdAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="order-item">
      <div className="row" style={{ gap: 10 }}>
        <Mono id={o.assigneeId} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <b>{to}</b>
          <div className="faint">{time} · prioridad {o.priority} · para el {new Date(o.due).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</div>
        </div>
        <Badge color={st.color}>{st.label}</Badge>
      </div>
      {o.text && <div className="bubble-me">{o.text}</div>}
      {o.audio && (
        <div className="col" style={{ gap: 4 }}>
          <audio controls src={o.audio.url} />
          <span className="faint" style={{ fontSize: 12 }}>Nota de voz · {fmt(o.audio.seconds)} · <Sim label="Transcripción simulada" /> «Nota de voz para {who.name}; la transcripción automática llegará en la fase 2».</span>
        </div>
      )}
      {(o.reply || o.replyPending) && (
        <div className="bubble-them">
          <Mono id={o.assigneeId} status={false} />
          <span style={{ whiteSpace: 'pre-wrap' }}>
            {o.reply || <span className="typing" aria-label="Escribiendo"><i /><i /><i /></span>}
            {!o.replyPending && o.replyAi !== undefined && <ReplyTag ai={o.replyAi} />}
          </span>
        </div>
      )}
      <div className="row wrap" style={{ gap: 6 }}>
        {task && task.status !== 'hecho' && (
          <button className="btn ok sm" onClick={() => dispatch({ type: 'task/move', id: task.id, status: 'hecho' })}><Icon name="check" /> Marcar como hecha</button>
        )}
        <button className="btn ghost sm" onClick={() => navigate('/tareas')}><Icon name="tasks" /> Ver en Tareas</button>
        <button className="btn ghost sm" onClick={() => navigate(`/conversaciones?con=${o.assigneeId}`)}><Icon name="chat" /> Chat</button>
      </div>
    </div>
  );
}
