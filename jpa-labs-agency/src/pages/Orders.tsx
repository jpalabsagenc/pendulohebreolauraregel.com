import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store/AppStore';
import { employees, employeeById } from '../data/employees';
import { departments, departmentById } from '../data/departments';
import type { Order, Priority, Task } from '../data/types';
import { useRoute, navigate } from '../router';
import { Badge, Mono, PageHead } from '../components/ui';
import { blobUrl, newId, uploadBlob } from '../services/data';
import { makeNotification } from '../services/events';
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

type SpeechRec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

/** Dictado del propio navegador (en el iPad usa el reconocimiento de voz de Apple). */
function speechRecognition(): SpeechRec | null {
  const w = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return C ? new C() : null;
}

/** Grabadora con el micrófono del dispositivo, con transcripción en directo si el navegador la ofrece. */
function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [clip, setClip] = useState<{ url: string; blob: Blob; seconds: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [canTranscribe] = useState(() => typeof window !== 'undefined' && !!speechRecognition());
  const rec = useRef<MediaRecorder | null>(null);
  const sr = useRef<SpeechRec | null>(null);
  const active = useRef(false);
  const finals = useRef('');
  const started = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  const stopSpeech = () => {
    active.current = false;
    try {
      sr.current?.stop();
    } catch {
      /* ya parado */
    }
  };

  const stop = () => {
    stopSpeech();
    if (rec.current && rec.current.state !== 'inactive') rec.current.stop();
  };

  const startSpeech = () => {
    const r = speechRecognition();
    if (!r) return;
    r.lang = 'es-ES';
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      let live = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finals.current = `${finals.current} ${res[0].transcript}`.trim();
        else live += res[0].transcript;
      }
      setTranscript(finals.current);
      setInterim(live);
    };
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') active.current = false;
    };
    // Safari corta el dictado tras unos segundos de silencio: lo reanudamos mientras se graba.
    r.onend = () => {
      setInterim('');
      if (active.current) {
        try {
          r.start();
        } catch {
          /* se reanudará en el siguiente intento */
        }
      }
    };
    sr.current = r;
    active.current = true;
    try {
      r.start();
    } catch {
      active.current = false;
    }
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
      const r = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 64000 });
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        window.clearInterval(timer.current);
        const secs = (performance.now() - started.current) / 1000;
        setRecording(false);
        if (chunks.length) {
          const blob = new Blob(chunks, { type: r.mimeType || 'audio/mp4' });
          setClip({ url: URL.createObjectURL(blob), blob, seconds: secs });
        }
      };
      rec.current = r;
      started.current = performance.now();
      finals.current = '';
      setTranscript('');
      setInterim('');
      setSeconds(0);
      setClip(null);
      r.start();
      setRecording(true);
      startSpeech();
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clear = () => {
    setClip(null);
    setTranscript('');
    setInterim('');
    finals.current = '';
  };

  return { recording, seconds, clip, error, start, stop, clear, transcript, setTranscript, interim, canTranscribe };
}

export function Orders() {
  const { data, put, toast, isDemo } = useStore();
  const route = useRoute();
  const [mode, setMode] = useState<'empleado' | 'departamento'>('empleado');
  const [target, setTarget] = useState('alex');
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<Priority>('media');
  const [due, setDue] = useState(plusDays(2));
  const [sending, setSending] = useState(false);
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
  const canSend = !r.recording && !sending && (text.trim().length > 0 || r.clip);

  const send = async () => {
    if (!canSend) return;
    const id = newId('o');
    const transcript = r.transcript.trim();
    const body = text.trim() || transcript || `Nota de voz (${fmt(r.clip!.seconds)})`;

    // La nota de voz se guarda en el servidor (modo real) o se queda en este dispositivo (demo).
    let audio: Order['audio'];
    if (r.clip) {
      audio = { seconds: r.clip.seconds, transcript: transcript || undefined };
      if (isDemo) audio.url = r.clip.url;
      else {
        setSending(true);
        try {
          audio.blobId = await uploadBlob(r.clip.blob);
        } catch (e) {
          setSending(false);
          toast(e instanceof Error && e.message === 'too_large' ? 'La nota de voz es demasiado larga para guardarla. Grábala más corta.' : 'No se pudo guardar la nota de voz. Revisa la conexión.');
          return;
        }
        setSending(false);
      }
    }

    const task: Task = {
      id: `t-${id}`,
      title: body.length > 70 ? body.slice(0, 67) + '…' : body,
      projectId: '',
      assigneeId,
      status: 'pendiente',
      priority,
      due,
      notes: [text.trim(), transcript && `Nota de voz: ${transcript}`].filter(Boolean).join('\n\n'),
    };
    let order: Order = {
      id,
      target: { kind: mode, id: target },
      assigneeId,
      text: text.trim(),
      audio,
      priority,
      due,
      createdAt: new Date().toISOString(),
      taskId: task.id,
      replyPending: true,
    };
    put('tasks', task);
    put('orders', order);
    toast(`Orden enviada a ${targetName}.`);
    setText('');
    r.clear();

    // Acuse de recibo: con IA conectada lo escribe Claude en el papel de la persona;
    // si no, una respuesta fija marcada como simulada.
    const who = employeeById[assigneeId];
    const dueText = new Date(due + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    const prompt = [
      `ORDEN de la dirección${mode === 'departamento' ? ` para el departamento de ${departmentById[target as keyof typeof departmentById].name} (la recibes como responsable)` : ''}.`,
      `Prioridad: ${priority}. Fecha límite: ${dueText}.`,
      order.text ? `Orden escrita: ${order.text}` : '',
      audio ? (transcript ? `Nota de voz (transcripción automática, puede tener pequeños errores): ${transcript}` : `Además hay una nota de voz de ${fmt(audio.seconds)} que no se ha podido transcribir${order.text ? '' : ', así que no conoces su contenido: pide que te la resuman por escrito'}.`) : '',
    ]
      .filter(Boolean)
      .join('\n');

    const patch = (p: Partial<Order>, persist = false) => {
      order = { ...order, ...p };
      put('orders', order, persist);
    };
    const finish = (reply: string, ai: boolean) => {
      patch({ reply, replyAi: ai, replyPending: false }, true);
      put('tasks', { ...task, status: 'en curso' });
      put('notifications', makeNotification({ title: `${who.name} ha respondido a tu orden`, body: reply.replace(/\s+/g, ' ').slice(0, 140), kind: 'info', employeeId: assigneeId }));
    };
    streamReply({ employeeId: assigneeId, mode: 'order', messages: [{ role: 'user', content: prompt }] }, (soFar) => patch({ reply: soFar, replyAi: true }))
      .then((full) => finish(full, true))
      .catch(() =>
        window.setTimeout(
          () => finish(`[Respuesta simulada] Recibido. ${who.name} se pone con ello${mode === 'departamento' ? ' y lo reparte en su equipo' : ''}. Cuando esté conectado a la IA, aquí verás su respuesta.`, false),
          900,
        ),
      );
  };

  const people = [employeeById.alex, ...employees.filter((e) => e.id !== 'alex')];

  return (
    <div className="page">
      <PageHead
        title="Dar órdenes"
        desc="Da instrucciones al equipo por escrito o con una nota de voz (se transcribe sola). Cada orden se convierte en una tarea. Con la IA conectada, la persona responde de verdad (solo texto: no envía ni publica nada)."
        actions={<AiStatus />}
        sim={false}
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
                  <span className="faint">Toca el micrófono para grabar. {r.canTranscribe ? 'Se transcribe mientras hablas.' : 'Este navegador no transcribe: el audio se envía tal cual.'}</span>
                </div>
              </>
            )}
          </div>
          {(r.recording || r.clip) && r.canTranscribe && (
            <div>
              <div className="sec-title">Transcripción {r.recording ? '(en directo)' : '(revísala antes de enviar)'}</div>
              {r.recording ? (
                <div className="transcript">{r.transcript || r.interim ? <>{r.transcript} <span className="faint">{r.interim}</span></> : <span className="faint">Escuchando…</span>}</div>
              ) : (
                <textarea className="input area" rows={3} value={r.transcript} onChange={(e) => r.setTranscript(e.target.value)} placeholder="No se ha reconocido texto. Puedes escribirlo aquí." />
              )}
            </div>
          )}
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
            <button className="btn primary" disabled={!canSend} onClick={() => void send()}><Icon name="send" /> {sending ? 'Guardando audio…' : 'Enviar orden'}</button>
          </div>
        </div>

        <div className="card">
          <h3>Órdenes enviadas <span className="sub">{data.orders.length}</span></h3>
          {data.orders.length === 0 && <div className="empty">Aún no has dado ninguna orden.</div>}
          {data.orders.map((o) => <OrderItem key={o.id} order={o} />)}
          <div className="faint" style={{ marginTop: 12, fontSize: 12 }}>
            {isDemo
              ? 'Modo demo: las órdenes y audios se pierden al recargar la página.'
              : 'Las órdenes, respuestas y notas de voz se guardan. Los agentes todavía no ejecutan acciones en herramientas externas: lo que propongan, pásalo a «Aprobaciones».'}
          </div>
        </div>
      </div>
    </div>
  );
}

function OrderItem({ order: o }: { order: Order }) {
  const { data, put, toast } = useStore();
  const task = data.tasks.find((t) => t.id === o.taskId);
  const st = orderStatus(task);
  const who = employeeById[o.assigneeId];
  const to = o.target.kind === 'empleado' ? who.name : `${departmentById[o.target.id as keyof typeof departmentById].short} · ${who.name}`;
  const when = new Date(o.createdAt).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const src = o.audio?.blobId ? blobUrl(o.audio.blobId) : o.audio?.url;
  const saved = data.approvals.some((a) => a.orderId === o.id);
  // Si se cerró la app mientras respondía, la respuesta no llegó a guardarse.
  const stale = o.replyPending && Date.now() - Date.parse(o.createdAt) > 3 * 60_000;

  const toApproval = () => {
    put('approvals', {
      id: newId('a'),
      title: `Propuesta de ${who.name}: ${(o.text || o.audio?.transcript || 'orden por voz').slice(0, 60)}`,
      type: 'Contenido',
      requestedBy: o.assigneeId,
      detail: o.reply ?? '',
      date: new Date().toISOString().slice(0, 10),
      status: 'pendiente',
      orderId: o.id,
    });
    toast('Guardado en Aprobaciones.');
  };

  return (
    <div className="order-item">
      <div className="row" style={{ gap: 10 }}>
        <Mono id={o.assigneeId} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <b>{to}</b>
          <div className="faint">{when} · prioridad {o.priority} · para el {new Date(o.due + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</div>
        </div>
        <Badge color={st.color}>{st.label}</Badge>
      </div>
      {o.text && <div className="bubble-me">{o.text}</div>}
      {o.audio && (
        <div className="col" style={{ gap: 4 }}>
          {src ? <audio controls preload="none" src={src} /> : <span className="faint">Nota de voz ({fmt(o.audio.seconds)}) no disponible en este dispositivo.</span>}
          {o.audio.transcript ? (
            <div className="transcript"><span className="faint">Transcripción: </span>{o.audio.transcript}</div>
          ) : (
            <span className="faint" style={{ fontSize: 12 }}>Nota de voz · {fmt(o.audio.seconds)} · sin transcripción</span>
          )}
        </div>
      )}
      {stale && !o.reply && <div className="faint">No llegó a guardarse la respuesta. Pregúntale en el chat.</div>}
      {(o.reply || (o.replyPending && !stale)) && (
        <div className="bubble-them">
          <Mono id={o.assigneeId} status={false} />
          <span style={{ whiteSpace: 'pre-wrap' }}>
            {o.reply || <span className="typing" aria-label="Escribiendo"><i /><i /><i /></span>}
            {(!o.replyPending || stale) && o.replyAi !== undefined && <ReplyTag ai={o.replyAi} />}
          </span>
        </div>
      )}
      <div className="row wrap" style={{ gap: 6 }}>
        {task && task.status !== 'hecho' && (
          <button className="btn ok sm" onClick={() => put('tasks', { ...task, status: 'hecho' })}><Icon name="check" /> Marcar como hecha</button>
        )}
        {o.reply && o.replyAi && !o.replyPending && (
          <button className="btn sm" disabled={saved} onClick={toApproval}><Icon name="approve" /> {saved ? 'En aprobaciones' : 'Guardar para aprobar'}</button>
        )}
        <button className="btn ghost sm" onClick={() => navigate('/tareas')}><Icon name="tasks" /> Ver en Tareas</button>
        <button className="btn ghost sm" onClick={() => navigate(`/conversaciones?con=${o.assigneeId}`)}><Icon name="chat" /> Chat</button>
      </div>
    </div>
  );
}
