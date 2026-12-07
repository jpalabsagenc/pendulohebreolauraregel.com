import { useEffect, useRef, useState } from 'react';
import { employees, employeeById } from '../data/employees';
import { useRoute, navigate } from '../router';
import { useStore } from '../store/AppStore';
import { Mono, PageHead, today } from '../components/ui';
import { Icon } from '../components/Icon';
import type { Conversation } from '../data/types';
import { streamReply, type AiTurn } from '../services/ai';
import { newId } from '../services/data';
import { makeNotification } from '../services/events';
import { AiStatus, ReplyTag } from '../components/AiStatus';

type Msg = Conversation['messages'][number];

const now = () => new Date().toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function Conversations() {
  const route = useRoute();
  const { data, put, toast } = useStore();
  const convs = data.conversations;
  const [active, setActive] = useState<string | null>(convs[0]?.id ?? null);
  const [text, setText] = useState('');
  const [picking, setPicking] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  // Copia de la conversación que se está escribiendo (para guardar el texto final sin depender del estado).
  const live = useRef<Conversation | null>(null);

  const openWith = (who: string) => {
    const existing = convs.find((c) => c.participants.length === 2 && c.participants.includes(who));
    if (existing) {
      setActive(existing.id);
    } else {
      const c: Conversation = { id: `dm-${who}`, title: `${employeeById[who].name} · ${employeeById[who].role}`, participants: ['you', who], messages: [] };
      put('conversations', c, false); // se guarda al enviar el primer mensaje
      setActive(c.id);
    }
    setPicking(false);
  };

  // #/conversaciones?con=leo abre (o crea) un chat directo con esa persona
  useEffect(() => {
    const who = route.query.get('con');
    if (who && employeeById[who]) openWith(who);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.query]);

  const conv = convs.find((c) => c.id === active) ?? convs[0];
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [conv?.messages.length, conv?.messages[conv.messages.length - 1]?.text.length, active]);

  const busy = !!conv?.messages.some((m) => m.pending);

  const send = () => {
    const t = text.trim();
    if (!conv || !t || busy) return;
    const other = conv.participants.find((p) => p !== 'you')!;
    // Historial para la IA: lo que dijo la dirección (user) y lo que respondió esta persona (assistant).
    const history: AiTurn[] = [...conv.messages, { from: 'you', text: t, time: '' }]
      .filter((m) => (m.from === 'you' || m.from === other) && m.text)
      .map((m) => ({ role: m.from === 'you' ? 'user' : 'assistant', content: m.text }));

    const base: Conversation = { ...conv, messages: [...conv.messages, { from: 'you', text: t, time: now() }] };
    live.current = { ...base, messages: [...base.messages, { from: other, text: '', time: now(), pending: true }] };
    put('conversations', base); // guarda tu mensaje
    put('conversations', live.current, false);
    setText('');

    const patchLast = (patch: Partial<Msg>, persist = false) => {
      const c = live.current!;
      live.current = { ...c, messages: c.messages.map((m, i) => (i === c.messages.length - 1 ? { ...m, ...patch } : m)) };
      put('conversations', live.current, persist);
    };

    streamReply({ employeeId: other, mode: 'chat', messages: history }, (soFar) => patchLast({ text: soFar, ai: true }))
      .then((full) => patchLast({ text: full, ai: true, pending: false, time: now() }, true))
      .catch(() =>
        window.setTimeout(
          () =>
            patchLast(
              {
                text: `[Respuesta simulada] Recibido. Cuando ${employeeById[other].name} esté conectado a la IA, aquí verás su respuesta.`,
                ai: false,
                pending: false,
              },
              true,
            ),
          500,
        ),
      );
  };

  const toApproval = (m: Msg) => {
    const a = { id: newId('a'), title: `Borrador de ${employeeById[m.from]?.name}: ${conv!.title}`, type: 'Contenido' as const, requestedBy: m.from, detail: m.text, date: today(), status: 'pendiente' as const };
    put('approvals', a);
    put('notifications', makeNotification({ title: 'Borrador para aprobar', body: a.title, kind: 'aprobación', employeeId: m.from }));
    toast('Guardado en Aprobaciones.');
  };

  return (
    <div className="page">
      <PageHead
        title="Conversaciones"
        desc="Habla con cualquier miembro del equipo. Con la IA conectada, cada persona responde según su puesto (solo texto: no envía ni publica nada). Las conversaciones se guardan."
        actions={
          <>
            <AiStatus />
            <button className="btn primary" onClick={() => setPicking(true)}><Icon name="plus" /> Nueva conversación</button>
          </>
        }
        sim={false}
      />
      {picking && (
        <div className="modal-backdrop" onClick={() => setPicking(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 style={{ margin: 0 }}>¿Con quién quieres hablar?</h3>
              <button className="icon-btn" onClick={() => setPicking(false)} aria-label="Cerrar"><Icon name="x" /></button>
            </div>
            <div className="pick-grid">
              {employees.map((e) => (
                <button key={e.id} className="pick" onClick={() => openWith(e.id)}>
                  <Mono id={e.id} />
                  <span><b>{e.name}</b><small>{e.role}</small></span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <div className="card chat">
        <div className="chat-list">
          {convs.map((c) => {
            const last = c.messages[c.messages.length - 1];
            return (
              <button key={c.id} className={c.id === conv?.id ? 'on' : ''} onClick={() => setActive(c.id)}>
                <div className="row" style={{ gap: 10 }}>
                  <Mono id={c.participants.find((p) => p !== 'you')!} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600 }}>{c.title}</div>
                    <div className="faint" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{last ? last.text : 'Sin mensajes'}</div>
                  </div>
                </div>
              </button>
            );
          })}
          {convs.length === 0 && <div className="faint" style={{ padding: 16 }}>Aún no hay conversaciones.</div>}
        </div>
        {conv ? (
          <div className="chat-main">
            <div className="row" style={{ padding: '14px 18px', borderBottom: '1px solid var(--line)' }}>
              <b>{conv.title}</b>
              <span className="faint" style={{ marginLeft: 'auto' }}>{conv.participants.filter((p) => p !== 'you').map((p) => employeeById[p]?.name).join(', ')} y tú</span>
            </div>
            <div className="msgs">
              {conv.messages.map((m, i) => (
                <div key={i} className={`msg ${m.from === 'you' ? 'me' : ''}`}>
                  {m.from !== 'you' && <Mono id={m.from} status={false} />}
                  <div>
                    <div className="bubble" style={{ whiteSpace: 'pre-wrap' }}>{m.pending && !m.text ? <span className="typing" aria-label="Escribiendo"><i /><i /><i /></span> : m.text}</div>
                    <div className="faint row wrap" style={{ marginTop: 3, gap: 6, justifyContent: m.from === 'you' ? 'flex-end' : 'flex-start' }}>
                      <span>{m.from === 'you' ? 'Tú' : employeeById[m.from]?.name} · {m.time}</span>
                      {m.from !== 'you' && !m.pending && m.ai !== undefined && <ReplyTag ai={m.ai} />}
                      {m.from !== 'you' && !m.pending && m.ai && (
                        <>
                          <button className="btn sm ghost" onClick={() => toApproval(m)}><Icon name="approve" /> A aprobación</button>
                          <button className="btn sm ghost" onClick={() => void navigator.clipboard?.writeText(m.text).then(() => toast('Texto copiado.'))}><Icon name="doc" /> Copiar</button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {conv.messages.length === 0 && <div className="empty">Escribe el primer mensaje a {employeeById[conv.participants.find((p) => p !== 'you')!]?.name}.</div>}
              <div ref={end} />
            </div>
            <div className="composer">
              <input className="input" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Escribe un mensaje…" />
              <button className="btn primary" onClick={send} disabled={busy || !text.trim()}><Icon name="send" /> Enviar</button>
            </div>
          </div>
        ) : (
          <div className="chat-main" style={{ display: 'grid', placeItems: 'center' }}>
            <div className="empty" style={{ display: 'grid', gap: 12, justifyItems: 'center' }}>
              <span>Empieza hablando con Alex: él coordina al resto del equipo.</span>
              <div className="row" style={{ gap: 8 }}>
                <button className="btn primary" onClick={() => openWith('alex')}><Icon name="chat" /> Hablar con Alex</button>
                <button className="btn" onClick={() => setPicking(true)}>Elegir otra persona</button>
                <button className="btn ghost" onClick={() => navigate('/ordenes')}><Icon name="mic" /> Dar una orden</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
