import { useLookups, useStore } from '../store/AppStore';
import { Empty, Mono, PageHead, Tone, fdate, today } from '../components/ui';
import { Icon } from '../components/Icon';
import { useEditor, type Field } from '../components/EntityForm';
import type { Task } from '../data/types';

const cols: { id: Task['status']; label: string }[] = [
  { id: 'pendiente', label: 'Pendiente' },
  { id: 'en curso', label: 'En curso' },
  { id: 'revisión', label: 'En revisión' },
  { id: 'hecho', label: 'Hecho' },
];

export const taskFields: Field[] = [
  { key: 'title', label: 'Tarea', type: 'text', required: true, wide: true },
  { key: 'assigneeId', label: 'Asignada a', type: 'employee' },
  { key: 'projectId', label: 'Proyecto', type: 'project' },
  { key: 'status', label: 'Estado', type: 'select', options: cols.map((c) => ({ value: c.id, label: c.label })) },
  { key: 'priority', label: 'Prioridad', type: 'select', options: ['alta', 'media', 'baja'] },
  { key: 'due', label: 'Fecha límite', type: 'date' },
  { key: 'notes', label: 'Notas', type: 'textarea' },
];

export const blankTask = (): Omit<Task, 'id'> => ({ title: '', projectId: '', assigneeId: 'alex', status: 'pendiente', priority: 'media', due: today(), notes: '' });

export function Tasks() {
  const { data, put, isDemo } = useStore();
  const { projectById } = useLookups();
  const ed = useEditor<Task>({ col: 'tasks', noun: 'tarea', fields: taskFields, blank: blankTask, prefix: 't' });
  const move = (t: Task, dir: 1 | -1) => {
    const i = cols.findIndex((c) => c.id === t.status) + dir;
    if (i < 0 || i >= cols.length) return;
    put('tasks', { ...t, status: cols[i].id });
  };
  return (
    <div className="page">
      <PageHead
        title="Tareas"
        desc={`Tablero del equipo. Toca una tarjeta para editarla y usa las flechas para moverla de columna${isDemo ? ' (en la demo, los cambios se pierden al recargar)' : ''}.`}
        actions={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Nueva tarea</button>}
      />
      {data.tasks.length === 0 && <div className="card" style={{ marginBottom: 16 }}><Empty text="No hay tareas. Créalas aquí o da una orden al equipo desde «Dar órdenes»." action={<a className="btn" href="#/ordenes"><Icon name="mic" /> Dar una orden</a>} /></div>}
      <div className="kanban">
        {cols.map((c) => {
          const items = data.tasks.filter((t) => t.status === c.id);
          return (
            <div key={c.id} className="kcol">
              <h4>{c.label} <span className="count chip" style={{ padding: '0 8px' }}>{items.length}</span></h4>
              {items.map((t) => (
                <div key={t.id} className="kcard" onClick={() => ed.openEdit(t)} style={{ cursor: 'pointer' }}>
                  <div className="t">{t.title}</div>
                  <div className="faint" style={{ marginBottom: 8 }}>{projectById[t.projectId]?.name ?? 'Orden directa'}</div>
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <div className="row" style={{ gap: 6 }}><Mono id={t.assigneeId} status={false} /><Tone v={t.priority} /></div>
                    <span className="faint">{fdate(t.due)}</span>
                  </div>
                  <div className="row" style={{ marginTop: 8, justifyContent: 'flex-end', gap: 4 }} onClick={(e) => e.stopPropagation()}>
                    <button className="btn sm ghost" disabled={c.id === 'pendiente'} onClick={() => move(t, -1)} aria-label="Mover a la izquierda">←</button>
                    <button className="btn sm ghost" disabled={c.id === 'hecho'} onClick={() => move(t, 1)} aria-label="Mover a la derecha">→</button>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      {ed.modal}
    </div>
  );
}
