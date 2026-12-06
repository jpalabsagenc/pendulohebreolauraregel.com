import { useStore } from '../store/AppStore';
import { departments } from '../data/departments';
import { employees, employeeById } from '../data/employees';
import { projects, finance, content } from '../data/mock';
import { navigate } from '../router';
import { Card, Kpi, PageHead, Person, Progress, Tone, eur, fdate, Mono, Badge } from '../components/ui';
import { Icon } from '../components/Icon';

export function CommandCenter() {
  const { state } = useStore();
  const pendingApprovals = state.approvals.filter((a) => a.status === 'pendiente');
  const openTasks = state.tasks.filter((t) => t.status !== 'hecho');
  const active = projects.filter((p) => p.status !== 'entregado');
  const avgLoad = Math.round(employees.reduce((s, e) => s + e.workload, 0) / employees.length);
  const alex = employeeById.alex;

  return (
    <div className="page">
      <PageHead
        title="Centro de mando"
        desc="Visión global de la agencia: lo que está pasando hoy, lo que necesita tu decisión y cómo va cada departamento."
        actions={<button className="btn primary" onClick={() => navigate('/oficina?empleado=alex')}><Icon name="office" /> Ver a Alex en la oficina</button>}
      />

      <div className="grid g-4">
        <Kpi label="Proyectos activos" value={String(active.length)} trend={2} />
        <Kpi label="Tareas abiertas" value={String(openTasks.length)} hint={`${openTasks.filter((t) => t.priority === 'alta').length} de prioridad alta`} />
        <Kpi label="Aprobaciones pendientes" value={String(pendingApprovals.length)} hint="Requieren tu decisión" />
        <Kpi label="Facturado en noviembre" value={eur(finance.revenue[4])} trend={10} />
      </div>

      <div className="grid g-3 mt">
        <Card title={<><Mono id="alex" /> Informe de Alex · Director de Operaciones</>} className="span-2">
          <p className="muted" style={{ marginTop: 0 }}>
            «Buenos días. Hoy tenemos {active.length} proyectos activos y {pendingApprovals.length} aprobaciones esperando tu decisión. La prioridad es el teaser de Navidad de Aurora (sale mañana) y la propuesta para la Clínica Dental Sonrisa. Inmobiliaria Horizonte está en riesgo: Grace se ocupa de las reseñas pendientes. La carga media del equipo es del {avgLoad} %; Noah y Maya están por encima del 85 %.»
          </p>
          <div className="faint">Mensaje de ejemplo redactado para la demo — {alex.name} todavía no es un agente real.</div>
          <div className="row wrap mt">
            <button className="btn" onClick={() => navigate('/aprobaciones')}><Icon name="approve" /> Revisar aprobaciones</button>
            <button className="btn" onClick={() => navigate('/ordenes?para=alex')}><Icon name="mic" /> Dar una orden</button>
            <button className="btn" onClick={() => navigate('/conversaciones')}><Icon name="chat" /> Hablar con Alex</button>
          </div>
        </Card>
        <Card title="Necesita tu decisión" sub={<a href="#/aprobaciones">Ver todo</a>}>
          {pendingApprovals.slice(0, 4).map((a) => (
            <div key={a.id} className="list-item">
              <Mono id={a.requestedBy} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>{a.title}</div>
                <div className="faint">{a.type}{a.amount ? ` · ${eur(a.amount)}` : ''}</div>
              </div>
            </div>
          ))}
          {pendingApprovals.length === 0 && <div className="empty">Todo aprobado ✓</div>}
        </Card>
      </div>

      <div className="grid g-3 mt">
        <Card title="Departamentos" className="span-2">
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Departamento</th><th>Responsable</th><th>Personas</th><th>Carga media</th><th>Indicador clave</th></tr></thead>
              <tbody>
                {departments.map((d) => {
                  const members = employees.filter((e) => e.departmentId === d.id);
                  const load = Math.round(members.reduce((s, e) => s + e.workload, 0) / members.length);
                  return (
                    <tr key={d.id} className="click" onClick={() => navigate(`/departamentos/${d.id}`)}>
                      <td><Badge color={d.color}>{d.short}</Badge></td>
                      <td><Person id={d.leadId} sub={employeeById[d.leadId].role} /></td>
                      <td>{members.length}</td>
                      <td style={{ minWidth: 120 }}><div className="row"><div style={{ flex: 1 }}><Progress value={load} /></div><span className="faint">{load} %</span></div></td>
                      <td className="muted">{d.kpis[0].label}: <b style={{ color: '#fff' }}>{d.kpis[0].value}</b></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="Próximas publicaciones" sub={<a href="#/calendario">Calendario</a>}>
          {content.filter((c) => c.status !== 'publicado').slice(0, 5).map((c) => (
            <div key={c.id} className="list-item">
              <div style={{ width: 44, textAlign: 'center' }}>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{new Date(c.date).getDate()}</div>
                <div className="faint">dic</div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>{c.title}</div>
                <div className="faint">{c.network} · {c.format}</div>
              </div>
              <Tone v={c.status} />
            </div>
          ))}
        </Card>
      </div>

      <Card title="Proyectos en marcha" sub={<a href="#/proyectos">Todos los proyectos</a>} className="mt">
        <div className="grid g-3">
          {active.slice(0, 6).map((p) => (
            <div key={p.id} className="card" style={{ background: 'var(--bg-2)' }}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <b>{p.name}</b>
                <Tone v={p.status} />
              </div>
              <div className="faint" style={{ margin: '4px 0 10px' }}>Entrega {fdate(p.due)} · responsable {employeeById[p.ownerId].name}</div>
              <Progress value={p.progress} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
