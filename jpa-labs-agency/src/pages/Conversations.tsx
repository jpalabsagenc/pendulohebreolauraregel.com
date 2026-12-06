import { useEffect, useRef, useState } from 'react';
import { conversations as seed } from '../data/mock';
import { employeeById } from '../data/employees';
import { useRoute } from '../router';
import { Mono, PageHead } from '../components/ui';
import { Icon } from '../components/Icon';
import type { Conversation } from '../data/types';
import { streamReply, type AiTurn } from '../services/ai';
import { AiStatus, ReplyTag } from '../components/AiStatus';

export function Conversations() {
  const route = useRoute();
  const [convs, setConvs] = useState<Conversation[]>(() => structuredClone(seed));
  const [active, setActive] = useState(convs[0].id);
  const [text, setText] = useState('');
  const end = useRef<HTMLDivElement>(null);

  // #/conversaciones?con=leo abre (o crea) un chat directo con esa persona
  useEffect(() => {
    const who = route.query.get('con');
    if (!who || !employeeById[who]) return;
    setConvs((prev) => {
      const existing = prev.find((c) => c.participants.length === 2 && c.participants.includes(who));
      if (existing) {
        setActive(existing.id);
        return prev;
      }
      const c: Conversation = { id: `dm-${who}`, title: `${employeeById[who].name} · Chat directo`, participants: ['you', who], messages: [] };
      setActive(c.id);
      return [c, ...prev];
    });
  }, [route.query]);

  const conv = convs.find((c) => c.id === active) ?? convs[0];
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [conv.messages.length, conv.messages[conv.messages.length - 1]?.text.length, active]);

  const send = () => {
    const t = text.trim();
    if (!t || conv.messages.some((m) => m.pending)) return;
    const now = () => new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    const other = conv.participants.find((p) => p !== 'you')!;
    const convId = conv.id;
    // Historial para la IA: lo que dijo la dirección (user) y lo que respondió esta persona (assistant).
    const history: AiTurn[] = [...conv.messages, { from: 'you', text: t, time: '' }]
      .filter((m) => m.from === 'you' || m.from === other)
      .map((m) => ({ role: m.from === 'you' ? 'user' : 'assistant', content: m.text }));

    const patchLast = (patch: Partial<Conversation['messages'][number]>) =>
      setConvs((prev) =>
        prev.map((c) => (c.id === convId ? { ...c, messages: c.messages.map((m, i) => (i === c.messages.length - 1 ? { ...m, ...patch } : m)) } : c)),
      );

    setConvs((prev) =>
      prev.map((c) =>
        c.id === convId
          ? { ...c, messages: [...c.messages, { from: 'you', text: t, time: now() }, { from: other, text: '', time: now(), pending: true }] }
          : c,
      ),
    );
    setText('');

    streamReply({ employeeId: other, mode: 'chat', messages: history }, (soFar) => patchLast({ text: soFar, ai: true }))
      .then((full) => patchLast({ text: full, ai: true, pending: false, time: now() }))
      .catch(() =>
        // Sin IA disponible: respuesta fija que deja claro que no hay agente real.
        window.setTimeout(
          () =>
            patchLast({
              text: `[Respuesta simulada] Recibido. Cuando ${employeeById[other].name} esté conectado a la IA, aquí verás su respuesta.`,
              ai: false,
              pending: false,
            }),
          500,
        ),
      );
  };

  return (
    <div className="page">
      <PageHead
        title="Conversaciones"
        desc="Mensajería interna con el equipo. Con la IA conectada, cada persona responde según su puesto (solo texto: no envía ni publica nada). Sin conexión, las respuestas son de demostración."
        actions={<AiStatus />}
      />
      <div className="card chat">
        <div className="chat-list">
          {convs.map((c) => {
            const last = c.messages[c.messages.length - 1];
            return (
              <button key={c.id} className={c.id === active ? 'on' : ''} onClick={() => setActive(c.id)}>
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
        </div>
        <div className="chat-main">
          <div className="row" style={{ padding: '14px 18px', borderBottom: '1px solid var(--line)' }}>
            <b>{conv.title}</b>
            <span className="faint" style={{ marginLeft: 'auto' }}>{conv.participants.filter((p) => p !== 'you').map((p) => employeeById[p].name).join(', ')} y tú</span>
          </div>
          <div className="msgs">
            {conv.messages.map((m, i) => (
              <div key={i} className={`msg ${m.from === 'you' ? 'me' : ''}`}>
                {m.from !== 'you' && <Mono id={m.from} status={false} />}
                <div>
                  <div className="bubble">{m.pending && !m.text ? <span className="typing" aria-label="Escribiendo"><i /><i /><i /></span> : m.text}</div>
                  <div className="faint" style={{ marginTop: 3, textAlign: m.from === 'you' ? 'right' : 'left' }}>
                    {m.from === 'you' ? 'Tú' : employeeById[m.from].name} · {m.time}
                    {m.from !== 'you' && !m.pending && m.ai !== undefined && <ReplyTag ai={m.ai} />}
                  </div>
                </div>
              </div>
            ))}
            {conv.messages.length === 0 && <div className="empty">Escribe el primer mensaje.</div>}
            <div ref={end} />
          </div>
          <div className="composer">
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Escribe un mensaje…" />
            <button className="btn primary" onClick={send} disabled={conv.messages.some((m) => m.pending)}><Icon name="send" /> Enviar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
