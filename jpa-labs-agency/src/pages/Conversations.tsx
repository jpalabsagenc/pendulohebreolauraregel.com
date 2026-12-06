import { useEffect, useRef, useState } from 'react';
import { conversations as seed } from '../data/mock';
import { employeeById } from '../data/employees';
import { useRoute } from '../router';
import { Mono, PageHead } from '../components/ui';
import { Icon } from '../components/Icon';
import type { Conversation } from '../data/types';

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
  }, [conv.messages.length, active]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    const now = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    const other = conv.participants.find((p) => p !== 'you')!;
    setConvs((prev) => prev.map((c) => (c.id === conv.id ? { ...c, messages: [...c.messages, { from: 'you', text: t, time: now }] } : c)));
    setText('');
    // Respuesta automática fija: deja claro que no hay agente real.
    setTimeout(() => {
      setConvs((prev) =>
        prev.map((c) =>
          c.id === conv.id
            ? { ...c, messages: [...c.messages, { from: other, text: `[Respuesta simulada] Recibido. Cuando ${employeeById[other].name} sea un agente real, aquí verás su respuesta.`, time: now }] }
            : c,
        ),
      );
    }, 700);
  };

  return (
    <div className="page">
      <PageHead title="Conversaciones" desc="Mensajería interna con el equipo. Las respuestas son automáticas de demostración; los mensajes no salen de tu navegador." />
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
                  <div className="bubble">{m.text}</div>
                  <div className="faint" style={{ marginTop: 3, textAlign: m.from === 'you' ? 'right' : 'left' }}>{m.from === 'you' ? 'Tú' : employeeById[m.from].name} · {m.time}</div>
                </div>
              </div>
            ))}
            {conv.messages.length === 0 && <div className="empty">Escribe el primer mensaje.</div>}
            <div ref={end} />
          </div>
          <div className="composer">
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Escribe un mensaje…" />
            <button className="btn primary" onClick={send}><Icon name="send" /> Enviar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
