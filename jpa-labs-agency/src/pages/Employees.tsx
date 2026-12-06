import { useState } from 'react';
import { employees, employeeById, statusMeta } from '../data/employees';
import { departments, departmentById } from '../data/departments';
import { projects } from '../data/mock';
import { useStore } from '../store/AppStore';
import { navigate } from '../router';
import { Card, DeptBadge, Mono, PageHead, Progress, Sim, StatusBadge, Tone, fdate } from '../components/ui';
import { Icon } from '../components/Icon';

export function Employees() {
  const [dep, setDep] = useState<string>('todos');
  const list = employees.filter((e) => dep === 'todos' || e.departmentId === dep);
  return (
    <div className="page">
      <PageHead
        title="Empleados"
        desc="Los 13 perfiles del equipo de JPA Labs. En esta fase son perfiles de demostración: todavía no hay agentes reales conectados."
      />
      <div className="tabs" style={{ marginBottom: 16 }}>
        <button className={dep === 'todos' ? 'on' : ''} onClick={() => setDep('todos')}>Todos ({employees.length})</button>
        {departments.map((d) => (
          <button key={d.id} className={dep === d.id ? 'on' : ''} onClick={() => setDep(d.id)}>{d.short}</button>
        ))}
      </div>
      <div className="grid g-auto">
        {list.map((e) => (
          <Card key={e.id} onClick={() => navigate(`/empleados/${e.id}`)}>
            <div className="row" style={{ gap: 12 }}>
              <Mono id={e.id} lg />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{e.name}</div>
                <div className="faint">{e.role}</div>
              </div>
            </div>
            <div className="row wrap" style={{ gap: 6, margin: '12px 0' }}>
              <DeptBadge id={e.departmentId} />
              <StatusBadge id={e.id} />
              {e.isCoordinator && <span className="badge">Coordinador general</span>}
            </div>
            <div className="faint" style={{ marginBottom: 6 }}>Ahora: {e.currentTask}</div>
            <div className="row"><div style={{ flex: 1 }}><Progress value={e.workload} /></div><span className="faint">{e.workload} %</span></div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function EmployeeDetail({ id }: { id: string }) {
  const { state } = useStore();
  const e = employeeById[id];
  if (!e) return <div className="page"><h2>Empleado no encontrado</h2></div>;
  const dep = departmentById[e.departmentId];
  const tasks = state.tasks.filter((t) => t.assigneeId === id);
  const projs = projects.filter((p) => p.ownerId === id);
  const reports = employees.filter((x) => x.reportsTo === id);
  const boss = e.reportsTo ? employeeById[e.reportsTo] : null;

  return (
    <div className="page">
      <a className="btn ghost sm" href="#/empleados" style={{ marginBottom: 12 }}><Icon name="back" /> Empleados</a>
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ height: 3, background: `linear-gradient(90deg, ${dep.color}, transparent)`, margin: '-18px -18px 18px', borderRadius: '14px 14px 0 0' }} />
        <div className="row wrap" style={{ gap: 16 }}>
          <Mono id={id} lg />
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="row wrap" style={{ gap: 10 }}>
              <h2 style={{ margin: 0, fontSize: 26 }}>{e.name}</h2>
              <Sim label="Perfil simulado" />
            </div>
            <div className="muted">{e.role} · {dep.name}</div>
          </div>
          <div className="row wrap">
            <button className="btn primary" onClick={() => navigate(`/oficina?empleado=${id}`)}><Icon name="office" /> Ver en la oficina</button>
            <button className="btn" onClick={() => navigate(`/ordenes?para=${id}`)}><Icon name="mic" /> Dar orden</button>
            <button className="btn" onClick={() => navigate(`/conversaciones?con=${id}`)}><Icon name="chat" /> Mensaje</button>
          </div>
        </div>
      </div>
      <div className="grid g-3">
        <Card title="Perfil" className="span-2">
          <p className="muted" style={{ marginTop: 0 }}>{e.summary}</p>
          <div className="grid g-2">
            <div>
              <div className="sec-title">Responsabilidades</div>
              <ul className="clean">{e.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
            </div>
            <div>
              <div className="sec-title">Competencias</div>
              <div className="chips">{e.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
              <div className="sec-title mt">Organización</div>
              <div className="muted">
                {boss ? <>Reporta a <a href={`#/empleados/${boss.id}`}><b>{boss.name}</b></a></> : 'Reporta a la dirección de la agencia'}
                {reports.length > 0 && <> · Coordina a {reports.map((r) => r.name).join(', ')}</>}
              </div>
            </div>
          </div>
        </Card>
        <Card title="Estado">
          <div className="col">
            <div className="row" style={{ justifyContent: 'space-between' }}><span className="muted">Estado</span><StatusBadge id={id} /></div>
            <div className="row" style={{ justifyContent: 'space-between' }}><span className="muted">Tareas completadas</span><b>{e.tasksDone}</b></div>
            <div><div className="row" style={{ justifyContent: 'space-between' }}><span className="muted">Carga de trabajo</span><b>{e.workload} %</b></div><div style={{ marginTop: 6 }}><Progress value={e.workload} /></div></div>
            <div><span className="muted">Ahora mismo</span><div>{e.currentTask}</div></div>
            <div className="faint">Leyenda de estados: {Object.values(statusMeta).map((s) => s.label).join(' · ')}</div>
          </div>
        </Card>
      </div>
      <div className="grid g-2 mt">
        <Card title={`Tareas (${tasks.length})`}>
          {tasks.map((t) => (
            <div key={t.id} className="list-item">
              <div style={{ flex: 1 }}><div>{t.title}</div><div className="faint">Entrega {fdate(t.due)}</div></div>
              <Tone v={t.status} />
            </div>
          ))}
          {tasks.length === 0 && <div className="empty">Sin tareas asignadas.</div>}
        </Card>
        <Card title={`Proyectos que lidera (${projs.length})`}>
          {projs.map((p) => (
            <div key={p.id} className="list-item">
              <div style={{ flex: 1 }}><div style={{ fontWeight: 600 }}>{p.name}</div><div style={{ marginTop: 6 }}><Progress value={p.progress} /></div></div>
              <Tone v={p.status} />
            </div>
          ))}
          {projs.length === 0 && <div className="empty">No lidera proyectos actualmente.</div>}
        </Card>
      </div>
    </div>
  );
}
