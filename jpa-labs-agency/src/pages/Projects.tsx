import { useState } from 'react';
import { useLookups, useStore } from '../store/AppStore';
import { Card, DeptBadge, Empty, PageHead, Person, Progress, Tone, eur, fdate, today } from '../components/ui';
import { Icon } from '../components/Icon';
import { useEditor, type Field } from '../components/EntityForm';
import type { Project } from '../data/types';

const filters = ['todos', 'en curso', 'revisión', 'planificación', 'en pausa', 'entregado'] as const;

export const projectFields: Field[] = [
  { key: 'name', label: 'Nombre del proyecto', type: 'text', required: true, wide: true },
  { key: 'clientId', label: 'Cliente', type: 'client' },
  { key: 'ownerId', label: 'Responsable', type: 'employee' },
  { key: 'status', label: 'Estado', type: 'select', options: ['planificación', 'en curso', 'revisión', 'entregado', 'en pausa'] },
  { key: 'due', label: 'Fecha de entrega', type: 'date' },
  { key: 'budget', label: 'Presupuesto (€)', type: 'number', min: 0 },
  { key: 'progress', label: 'Avance (%)', type: 'number', min: 0, max: 100 },
  { key: 'departmentIds', label: 'Departamentos implicados', type: 'departments' },
];

export const blankProject = (): Omit<Project, 'id'> => ({ name: '', clientId: '', departmentIds: [], ownerId: 'alex', progress: 0, status: 'planificación', due: today(), budget: 0 });

export function Projects() {
  const { data } = useStore();
  const { clientById } = useLookups();
  const [f, setF] = useState<(typeof filters)[number]>('todos');
  const ed = useEditor<Project>({ col: 'projects', noun: 'proyecto', fields: projectFields, blank: blankProject, prefix: 'p' });
  const list = data.projects.filter((p) => f === 'todos' || p.status === f);
  return (
    <div className="page">
      <PageHead
        title="Proyectos"
        desc="Todos los encargos, con su responsable, departamentos implicados y avance. Toca un proyecto para editarlo."
        actions={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Nuevo proyecto</button>}
      />
      <div className="tabs" style={{ marginBottom: 16 }}>
        {filters.map((x) => <button key={x} className={f === x ? 'on' : ''} onClick={() => setF(x)}>{x.charAt(0).toUpperCase() + x.slice(1)}</button>)}
      </div>
      {data.projects.length === 0 && (
        <Card><Empty text="Aún no hay proyectos. Crea uno (puede ser interno, sin cliente) y asígnale un responsable." action={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Crear proyecto</button>} /></Card>
      )}
      <div className="grid g-auto">
        {list.map((p) => {
          const tasks = data.tasks.filter((t) => t.projectId === p.id);
          return (
            <Card key={p.id} onClick={() => ed.openEdit(p)}>
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{p.name}</div>
                  <div className="faint">{clientById[p.clientId]?.name ?? 'Interno'}</div>
                </div>
                <Tone v={p.status} />
              </div>
              <div className="row wrap" style={{ gap: 6, margin: '12px 0' }}>{p.departmentIds.map((d) => <DeptBadge key={d} id={d} />)}</div>
              <div className="row" style={{ marginBottom: 12 }}><div style={{ flex: 1 }}><Progress value={p.progress} /></div><b>{p.progress} %</b></div>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <Person id={p.ownerId} sub="Responsable" />
                <div style={{ textAlign: 'right' }}>
                  <div className="faint">Entrega {fdate(p.due)}</div>
                  <div className="faint">{eur(p.budget || 0)} · {tasks.length} tareas</div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      {ed.modal}
    </div>
  );
}
