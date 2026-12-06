import { useState } from 'react';
import { projects, clientById } from '../data/mock';
import { useStore } from '../store/AppStore';
import { Card, DeptBadge, PageHead, Person, Progress, Tone, eur, fdate } from '../components/ui';
import { Icon } from '../components/Icon';

const filters = ['todos', 'en curso', 'revisión', 'planificación', 'en pausa', 'entregado'] as const;

export function Projects() {
  const { state, dispatch } = useStore();
  const [f, setF] = useState<(typeof filters)[number]>('todos');
  const list = projects.filter((p) => f === 'todos' || p.status === f);
  return (
    <div className="page">
      <PageHead
        title="Proyectos"
        desc="Todos los encargos de clientes, con su responsable, departamentos implicados y avance."
        actions={<button className="btn primary" onClick={() => dispatch({ type: 'toast', text: 'Crear proyectos estará disponible en la siguiente fase (demo).' })}><Icon name="plus" /> Nuevo proyecto</button>}
      />
      <div className="tabs" style={{ marginBottom: 16 }}>
        {filters.map((x) => <button key={x} className={f === x ? 'on' : ''} onClick={() => setF(x)}>{x.charAt(0).toUpperCase() + x.slice(1)}</button>)}
      </div>
      <div className="grid g-auto">
        {list.map((p) => {
          const tasks = state.tasks.filter((t) => t.projectId === p.id);
          return (
            <Card key={p.id}>
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{p.name}</div>
                  <div className="faint">{clientById[p.clientId].name}</div>
                </div>
                <Tone v={p.status} />
              </div>
              <div className="row wrap" style={{ gap: 6, margin: '12px 0' }}>{p.departmentIds.map((d) => <DeptBadge key={d} id={d} />)}</div>
              <div className="row" style={{ marginBottom: 12 }}><div style={{ flex: 1 }}><Progress value={p.progress} /></div><b>{p.progress} %</b></div>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <Person id={p.ownerId} sub="Responsable" />
                <div style={{ textAlign: 'right' }}>
                  <div className="faint">Entrega {fdate(p.due)}</div>
                  <div className="faint">{eur(p.budget)} · {tasks.length} tareas</div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
