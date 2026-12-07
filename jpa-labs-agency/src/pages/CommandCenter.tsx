import { useStore } from '../store/AppStore';
import { departments } from '../data/departments';
import { employees, employeeById } from '../data/employees';
import { navigate } from '../router';
import { Card, Kpi, PageHead, Person, Progress, Tone, eur, fdate, Mono, Badge, today } from '../components/ui';
import { Icon } from '../components/Icon';
import { deptKpis } from './Departments';

export function CommandCenter() {
  const { data, isDemo } = useStore();
  const pendingApprovals = data.approvals.filter((a) => a.status === 'pendiente');
  const openTasks = data.tasks.filter((t) => t.status !== 'hecho');
  const lateTasks = openTasks.filter((t) => t.due && t.due < today());
  const active = data.projects.filter((p) => p.status !== 'entregado');
  const avgLoad = Math.round(employees.reduce((s, e) => s + e.workload, 0) / employees.length);
  const month = today().slice(0, 7);
  const billed = data.invoices.filter((i) => i.date?.startsWith(month)).reduce((s, i) => s + (i.amount || 0), 0);
  const upcoming = [...data.content].filter((c) => c.status !== 'publicado' && c.date >= today()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const busiest = employees.filter((e) => e.workload >= 80).map((e) => e.name);

  // Resumen calculado con tus datos (no lo escribe la IA): lo más urgente primero.
  const report = isDemo
    ? `Buenos días. Hoy tenemos ${active.length} proyectos activos y ${pendingApprovals.length} aprobaciones esperando tu decisión. La prioridad es el teaser de Navidad de Aurora (sale mañana) y la propuesta para la Clínica Dental Sonrisa. Inmobiliaria Horizonte está en riesgo: Grace se ocupa de las reseñas pendientes. La carga media del equipo es del ${avgLoad} %.`
    : data.clients.length + data.projects.length + data.tasks.length === 0
      ? 'Todo listo para empezar. Te propongo este orden: 1) da de alta tu primer cliente o proyecto, 2) dame una orden por escrito o con una nota de voz y la reparto en el equipo, 3) revisa aquí cada mañana lo que necesita tu decisión.'
      : [
          `Hoy hay ${active.length} proyecto${active.length === 1 ? '' : 's'} activo${active.length === 1 ? '' : 's'} y ${openTasks.length} tarea${openTasks.length === 1 ? '' : 's'} abierta${openTasks.length === 1 ? '' : 's'}.`,
          lateTasks.length ? `Ojo: ${lateTasks.length} tarea${lateTasks.length === 1 ? '' : 's'} ha${lateTasks.length === 1 ? '' : 'n'} pasado su fecha límite («${lateTasks[0].title}»${lateTasks.length > 1 ? ' y más' : ''}).` : 'No hay tareas fuera de plazo.',
          pendingApprovals.length ? `Tienes ${pendingApprovals.length} borrador${pendingApprovals.length === 1 ? '' : 'es'} esperando tu aprobación.` : 'No hay nada pendiente de aprobar.',
          busiest.length ? `Con más carga: ${busiest.join(', ')}.` : '',
        ]
          .filter(Boolean)
          .join(' ');

  return (
    <div className="page">
      <PageHead
        title="Centro de mando"
        desc="Visión global de la agencia: lo que está pasando hoy, lo que necesita tu decisión y cómo va cada departamento."
        actions={<button className="btn primary" onClick={() => navigate('/oficina?empleado=alex')}><Icon name="office" /> Ver a Alex en la oficina</button>}
      />

      <div className="grid g-4">
        <Kpi label="Proyectos activos" value={String(active.length)} />
        <Kpi label="Tareas abiertas" value={String(openTasks.length)} hint={`${openTasks.filter((t) => t.priority === 'alta').length} de prioridad alta`} />
        <Kpi label="Aprobaciones pendientes" value={String(pendingApprovals.length)} hint="Requieren tu decisión" />
        <Kpi label="Facturado este mes" value={eur(billed)} />
      </div>

      <div className="grid g-3 mt">
        <Card title={<><Mono id="alex" /> Resumen de Alex · Director de Operaciones</>} className="span-2">
          <p className="muted" style={{ marginTop: 0 }}>«{report}»</p>
          <div className="faint">{isDemo ? 'Mensaje de ejemplo de la demo.' : 'Resumen automático calculado con tus datos. Para hablar con Alex, usa «Hablar con Alex».'}</div>
          <div className="row wrap mt">
            <button className="btn" onClick={() => navigate('/aprobaciones')}><Icon name="approve" /> Revisar aprobaciones</button>
            <button className="btn" onClick={() => navigate('/ordenes?para=alex')}><Icon name="mic" /> Dar una orden</button>
            <button className="btn" onClick={() => navigate('/conversaciones?con=alex')}><Icon name="chat" /> Hablar con Alex</button>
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
          {pendingApprovals.length === 0 && <div className="empty">Nada pendiente ✓</div>}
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
                  const k = deptKpis(d.id, d.kpis, data, isDemo)[0];
                  return (
                    <tr key={d.id} className="click" onClick={() => navigate(`/departamentos/${d.id}`)}>
                      <td><Badge color={d.color}>{d.short}</Badge></td>
                      <td><Person id={d.leadId} sub={employeeById[d.leadId].role} /></td>
                      <td>{members.length}</td>
                      <td style={{ minWidth: 120 }}><div className="row"><div style={{ flex: 1 }}><Progress value={load} /></div><span className="faint">{load} %</span></div></td>
                      <td className="muted">{k.label}: <b style={{ color: '#fff' }}>{k.value}</b></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="Próximas publicaciones" sub={<a href="#/calendario">Calendario</a>}>
          {(isDemo ? data.content.filter((c) => c.status !== 'publicado').slice(0, 5) : upcoming).map((c) => (
            <div key={c.id} className="list-item">
              <div style={{ width: 44, textAlign: 'center' }}>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{Number(c.date.slice(8, 10))}</div>
                <div className="faint">{fdate(c.date, { month: 'short' })}</div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>{c.title}</div>
                <div className="faint">{c.network} · {c.format}</div>
              </div>
              <Tone v={c.status} />
            </div>
          ))}
          {!isDemo && upcoming.length === 0 && <div className="empty">Sin publicaciones próximas.</div>}
        </Card>
      </div>

      <Card title="Proyectos en marcha" sub={<a href="#/proyectos">Todos los proyectos</a>} className="mt">
        {active.length === 0 ? (
          <div className="empty">No hay proyectos activos. <a href="#/proyectos">Crea el primero</a>.</div>
        ) : (
          <div className="grid g-3">
            {active.slice(0, 6).map((p) => (
              <div key={p.id} className="card" style={{ background: 'var(--bg-2)' }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <b>{p.name}</b>
                  <Tone v={p.status} />
                </div>
                <div className="faint" style={{ margin: '4px 0 10px' }}>Entrega {fdate(p.due)} · responsable {employeeById[p.ownerId]?.name}</div>
                <Progress value={p.progress} />
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
