import { departments, departmentById } from '../data/departments';
import { employees, employeeById } from '../data/employees';
import { useStore } from '../store/AppStore';
import { navigate } from '../router';
import { Card, PageHead, Person, Progress, StatusBadge, Tone, fdate } from '../components/ui';
import { Icon } from '../components/Icon';
import type { DepartmentId } from '../data/types';
import type { Data } from '../services/data';

export function Departments() {
  return (
    <div className="page">
      <PageHead title="Departamentos" desc="Siete departamentos coordinados por Alex desde Dirección de Operaciones." sim={false} />
      <div className="grid g-auto">
        {departments.map((d) => {
          const members = employees.filter((e) => e.departmentId === d.id);
          return (
            <Card key={d.id} onClick={() => navigate(`/departamentos/${d.id}`)}>
              <div style={{ height: 3, background: d.color, borderRadius: 3, margin: '-18px -18px 16px', opacity: 0.9 }} />
              <div style={{ fontSize: 17, fontWeight: 700 }}>{d.name}</div>
              <p className="muted" style={{ minHeight: 44 }}>{d.description}</p>
              <div className="row wrap" style={{ gap: 6 }}>
                {members.map((m) => <span key={m.id} className="chip">{m.name}</span>)}
              </div>
              <div className="row mt" style={{ justifyContent: 'space-between' }}>
                <span className="faint">Responsable: {employeeById[d.leadId].name}</span>
                <span className="row faint" style={{ gap: 4 }}>Entrar <Icon name="arrow" size={14} /></span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/** Indicadores del departamento: de ejemplo en la demo y calculados con tus datos en modo real. */
export function deptKpis(id: DepartmentId, demo: { label: string; value: string; trend?: number }[], data: Data, isDemo: boolean) {
  if (isDemo) return demo;
  const members = employees.filter((e) => e.departmentId === id).map((e) => e.id);
  const tasks = data.tasks.filter((t) => members.includes(t.assigneeId));
  const projs = data.projects.filter((p) => p.departmentIds.includes(id) && p.status !== 'entregado');
  return [
    { label: 'Proyectos activos', value: String(projs.length) },
    { label: 'Tareas abiertas', value: String(tasks.filter((t) => t.status !== 'hecho').length) },
    { label: 'Tareas completadas', value: String(tasks.filter((t) => t.status === 'hecho').length) },
  ];
}

export function DepartmentDetail({ id }: { id: string }) {
  const { data, isDemo } = useStore();
  const d = departmentById[id as DepartmentId];
  if (!d) return <div className="page"><h2>Departamento no encontrado</h2></div>;
  const members = employees.filter((e) => e.departmentId === d.id);
  const projs = data.projects.filter((p) => p.departmentIds.includes(d.id));
  const tasks = data.tasks.filter((t) => members.some((m) => m.id === t.assigneeId));

  return (
    <div className="page">
      <a className="btn ghost sm" href="#/departamentos" style={{ marginBottom: 12 }}><Icon name="back" /> Departamentos</a>
      <PageHead
        title={d.name}
        desc={d.description}
        actions={<button className="btn primary" onClick={() => navigate(`/oficina?departamento=${d.id}`)}><Icon name="office" /> Ver en la oficina 3D</button>}
      />
      <div className="grid g-3">
        {deptKpis(d.id, d.kpis, data, isDemo).map((k) => (
          <div key={k.label} className="card kpi" style={{ borderTop: `2px solid ${d.color}` }}>
            <span className="label">{k.label}</span>
            <span className="value">{k.value}</span>
            {'trend' in k && k.trend !== undefined && <span className="trend up">▲ {k.trend} %</span>}
          </div>
        ))}
      </div>
      <div className="grid g-2 mt">
        <Card title="Equipo">
          {members.map((m) => (
            <div key={m.id} className="list-item">
              <div style={{ flex: 1 }}><Person id={m.id} /></div>
              <StatusBadge id={m.id} />
            </div>
          ))}
        </Card>
        <Card title="Proyectos del departamento">
          {projs.map((p) => (
            <div key={p.id} className="list-item">
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>{p.name}</div>
                <div className="faint">Entrega {fdate(p.due)}</div>
                <div style={{ marginTop: 6 }}><Progress value={p.progress} color={d.color} /></div>
              </div>
              <Tone v={p.status} />
            </div>
          ))}
          {projs.length === 0 && <div className="empty">Sin proyectos asignados.</div>}
        </Card>
      </div>
      <Card title="Tareas del equipo" className="mt">
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Tarea</th><th>Persona</th><th>Prioridad</th><th>Estado</th><th>Fecha</th></tr></thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td>{employeeById[t.assigneeId]?.name}</td>
                  <td><Tone v={t.priority} /></td>
                  <td><Tone v={t.status} /></td>
                  <td className="faint">{fdate(t.due)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
