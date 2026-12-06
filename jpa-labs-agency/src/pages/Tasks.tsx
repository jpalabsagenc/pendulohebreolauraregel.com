import { useStore } from '../store/AppStore';
import { projectById } from '../data/mock';
import { Mono, PageHead, Tone, fdate } from '../components/ui';
import type { Task } from '../data/types';

const cols: { id: Task['status']; label: string }[] = [
  { id: 'pendiente', label: 'Pendiente' },
  { id: 'en curso', label: 'En curso' },
  { id: 'revisión', label: 'En revisión' },
  { id: 'hecho', label: 'Hecho' },
];

export function Tasks() {
  const { state, dispatch } = useStore();
  const move = (t: Task, dir: 1 | -1) => {
    const i = cols.findIndex((c) => c.id === t.status) + dir;
    if (i < 0 || i >= cols.length) return;
    dispatch({ type: 'task/move', id: t.id, status: cols[i].id });
  };
  return (
    <div className="page">
      <PageHead title="Tareas" desc="Tablero del equipo. Puedes mover tarjetas entre columnas con las flechas (los cambios solo se guardan en esta sesión)." />
      <div className="kanban">
        {cols.map((c) => {
          const items = state.tasks.filter((t) => t.status === c.id);
          return (
            <div key={c.id} className="kcol">
              <h4>{c.label} <span className="count chip" style={{ padding: '0 8px' }}>{items.length}</span></h4>
              {items.map((t) => (
                <div key={t.id} className="kcard">
                  <div className="t">{t.title}</div>
                  <div className="faint" style={{ marginBottom: 8 }}>{projectById[t.projectId]?.name ?? 'Orden directa'}</div>
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <div className="row" style={{ gap: 6 }}><Mono id={t.assigneeId} status={false} /><Tone v={t.priority} /></div>
                    <span className="faint">{fdate(t.due)}</span>
                  </div>
                  <div className="row" style={{ marginTop: 8, justifyContent: 'flex-end', gap: 4 }}>
                    <button className="btn sm ghost" disabled={c.id === 'pendiente'} onClick={() => move(t, -1)} aria-label="Mover a la izquierda">←</button>
                    <button className="btn sm ghost" disabled={c.id === 'hecho'} onClick={() => move(t, 1)} aria-label="Mover a la derecha">→</button>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
