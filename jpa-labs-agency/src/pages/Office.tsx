import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import type { Route } from '../router';
import { navigate } from '../router';
import { useStore } from '../store/AppStore';
import { departments, departmentById } from '../data/departments';
import { employees, employeeById, statusMeta } from '../data/employees';
import type { DepartmentId } from '../data/types';
import { Icon } from '../components/Icon';
import { Badge, Progress, Sim, Tone } from '../components/ui';
import { LOGO } from '../components/Shell';
import type { CameraCommand, CameraRequest } from '../office/OfficeScene';
import { ErrorBoundary } from '../components/ErrorBoundary';

const OfficeScene = lazy(() => import('../office/OfficeScene'));

export default function Office({ route }: { route: Route }) {
  const { state, dispatch } = useStore();
  const { settings } = state;
  const [selected, setSelected] = useState<string | null>(null);
  const [cmd, setCmd] = useState<CameraCommand>({ kind: 'overview', n: 0 });
  const issue = useCallback((c: CameraRequest) => setCmd((p) => ({ ...c, n: p.n + 1 }) as CameraCommand), []);

  // Enlaces profundos: #/oficina?empleado=alex  |  #/oficina?departamento=web
  useEffect(() => {
    const emp = route.query.get('empleado');
    const dep = route.query.get('departamento');
    if (emp && employeeById[emp]) {
      setSelected(emp);
      issue({ kind: 'employee', id: emp });
    } else if (dep && departmentById[dep as DepartmentId]) {
      issue({ kind: 'department', id: dep as DepartmentId });
    }
  }, [route.query, issue]);

  const selectEmployee = (id: string | null) => {
    setSelected(id);
    if (id) issue({ kind: 'employee', id });
  };

  const counts = Object.values(statusMeta).map((m, i) => ({
    ...m,
    n: employees.filter((e) => e.status === Object.keys(statusMeta)[i]).length,
  }));

  return (
    <div className={`office ${selected ? 'has-profile' : ''}`}>
      <div className="loading-3d">
        <div className="col" style={{ alignItems: 'center' }}>
          <img src={LOGO} alt="" />
          <span>Preparando la oficina…</span>
        </div>
      </div>
      <ErrorBoundary fallback={<NoWebGL />}>
      <Suspense fallback={null}>
        <div style={{ position: 'absolute', inset: 0, zIndex: 2 }}>
          <OfficeScene
            selectedId={selected}
            command={cmd}
            settings={settings}
            onSelectEmployee={(id) => (id ? selectEmployee(id) : setSelected(null))}
            onSelectDepartment={(id) => issue({ kind: 'department', id })}
          />
        </div>
      </Suspense>
      </ErrorBoundary>

      {/* Cabecera y departamentos */}
      <div className="ov ov-tl">
        <div className="glass">
          <div className="ov-title">
            <img src={LOGO} alt="" />
            <div>
              <div style={{ fontWeight: 700, letterSpacing: '.08em' }}>SEDE VIRTUAL</div>
              <div className="faint">13 personas · 7 departamentos</div>
            </div>
          </div>
          <div className="dept-legend">
            {departments.map((d) => (
              <button key={d.id} onClick={() => issue({ kind: 'department', id: d.id })}>
                <span className="sw" style={{ background: d.color }} />
                {d.short}
                <span className="n">{employees.filter((e) => e.departmentId === d.id).length}</span>
              </button>
            ))}
          </div>
          <div className="dept-legend" style={{ marginTop: 6, borderTop: '1px solid var(--line)', paddingTop: 6 }}>
            <button onClick={() => issue({ kind: 'spot', id: 'reuniones' })}><span className="sw" style={{ background: '#cfe3ea' }} />Sala de reuniones</button>
            <button onClick={() => issue({ kind: 'spot', id: 'cafe' })}><span className="sw" style={{ background: '#a7744f' }} />Zona de café</button>
          </div>
        </div>
      </div>

      {/* Estado del equipo */}
      {!selected && (
        <div className="ov ov-tr">
          <div className="glass">
            {counts.map((c) => (
              <span key={c.label} className="row" style={{ gap: 6 }}>
                <i className="status-dot" style={{ background: c.color }} />
                {c.label} <b style={{ color: '#fff' }}>{c.n}</b>
              </span>
            ))}
            <Sim label="Simulado" />
          </div>
        </div>
      )}

      {/* Controles de cámara */}
      <div className="ov ov-bottom">
        <div className="glass">
          <button className="icon-btn" title="Acercar" onClick={() => issue({ kind: 'zoom', factor: 0.7 })}><Icon name="plus" /></button>
          <button className="icon-btn" title="Alejar" onClick={() => issue({ kind: 'zoom', factor: 1.4 })}><Icon name="minus" /></button>
          <button className="icon-btn" title="Vista general" onClick={() => { setSelected(null); issue({ kind: 'overview' }); }}><Icon name="reset" /></button>
          <span className="sep" />
          <button className="icon-btn" title="Ir a Alex (coordinación)" onClick={() => selectEmployee('alex')}><Icon name="command" /></button>
          <button className={`icon-btn ${settings.showLabels ? 'on' : ''}`} title="Mostrar placas de nombre" onClick={() => dispatch({ type: 'settings/set', patch: { showLabels: !settings.showLabels } })}><Icon name="tag" /></button>
          <button className={`icon-btn ${settings.autoRotate ? 'on' : ''}`} title="Rotación automática" onClick={() => dispatch({ type: 'settings/set', patch: { autoRotate: !settings.autoRotate } })}><Icon name="rotate" /></button>
          <button className="icon-btn" title="Día / noche" onClick={() => dispatch({ type: 'settings/set', patch: { dayNight: settings.dayNight === 'noche' ? 'día' : 'noche' } })}><Icon name={settings.dayNight === 'noche' ? 'sun' : 'moon'} /></button>
        </div>
      </div>

      {!selected && (
        <div className="ov ov-hint">
          <div className="glass">Arrastra para girar · clic derecho o dos dedos para desplazarte · rueda o pellizco para zoom · clic en una persona para ver su perfil</div>
        </div>
      )}

      {selected && <ProfilePanel id={selected} onClose={() => { setSelected(null); issue({ kind: 'overview' }); }} />}
    </div>
  );
}

function ProfilePanel({ id, onClose }: { id: string; onClose: () => void }) {
  const { state } = useStore();
  const e = employeeById[id];
  const dep = departmentById[e.departmentId];
  const st = statusMeta[e.status];
  const tasks = state.tasks.filter((t) => t.assigneeId === id && t.status !== 'hecho');
  const boss = e.reportsTo ? employeeById[e.reportsTo] : null;
  const team = e.isCoordinator ? employees.filter((x) => x.reportsTo === 'alex') : employees.filter((x) => x.reportsTo === id);

  return (
    <aside className="profile glass" aria-label={`Perfil de ${e.name}`}>
      <div className="ph">
        <div className="accent" style={{ background: `linear-gradient(90deg, ${dep.color}, transparent)` }} />
        <button className="icon-btn close" onClick={onClose} aria-label="Cerrar perfil"><Icon name="close" /></button>
        <div className="faint" style={{ letterSpacing: '.14em', textTransform: 'uppercase' }}>{dep.name}</div>
        <div style={{ fontSize: 24, fontWeight: 750, marginTop: 4 }}>{e.name}</div>
        <div className="muted">{e.role}</div>
        <div className="row wrap" style={{ marginTop: 10, gap: 6 }}>
          <Badge color={st.color}>{st.label}</Badge>
          {e.isCoordinator && <Badge color="#d4d4d6">Coordinador general</Badge>}
          <Sim label="Perfil simulado" />
        </div>
      </div>
      <div className="pb">
        <p className="muted" style={{ margin: 0 }}>{e.summary}</p>
        <div>
          <div className="sec-title">Ahora mismo</div>
          <div>{e.currentTask}</div>
        </div>
        <div>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="sec-title" style={{ margin: 0 }}>Carga de trabajo</span>
            <b>{e.workload} %</b>
          </div>
          <div style={{ marginTop: 8 }}><Progress value={e.workload} color={e.workload > 85 ? '#f87171' : undefined} /></div>
        </div>
        <div>
          <div className="sec-title">Responsabilidades</div>
          <ul className="clean">{e.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
        <div>
          <div className="sec-title">Tareas abiertas ({tasks.length})</div>
          {tasks.length === 0 && <div className="faint">Sin tareas abiertas.</div>}
          {tasks.map((t) => (
            <div key={t.id} className="list-item" style={{ padding: '7px 0' }}>
              <span style={{ flex: 1 }}>{t.title}</span>
              <Tone v={t.status} />
            </div>
          ))}
        </div>
        <div>
          <div className="sec-title">{e.isCoordinator ? 'Coordina a los responsables' : team.length ? 'Equipo a su cargo' : 'Reporta a'}</div>
          <div className="chips">
            {(team.length ? team : boss ? [boss] : []).map((p) => <span key={p.id} className="chip">{p.name} · {departmentById[p.departmentId].short}</span>)}
          </div>
        </div>
        <div>
          <div className="sec-title">Competencias</div>
          <div className="chips">{e.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
        </div>
      </div>
      <div className="pf">
        <button className="btn primary" onClick={() => navigate(`/empleados/${id}`)}>Ficha completa <Icon name="arrow" /></button>
        <button className="btn" onClick={() => navigate(`/conversaciones?con=${id}`)}><Icon name="chat" /> Mensaje</button>
        <button className="btn ghost" onClick={() => navigate(`/departamentos/${e.departmentId}`)}>{dep.short}</button>
      </div>
    </aside>
  );
}

function NoWebGL() {
  return (
    <div className="loading-3d" style={{ zIndex: 3, background: '#121213' }}>
      <div className="col" style={{ alignItems: 'center', textAlign: 'center', maxWidth: 420, padding: 20 }}>
        <img src={LOGO} alt="" style={{ animation: 'none' }} />
        <b style={{ color: '#fff' }}>Este navegador no puede mostrar la oficina 3D</b>
        <span>Tu dispositivo o navegador no tiene WebGL disponible. El resto de secciones funciona con normalidad.</span>
        <a className="btn primary" href="#/mando">Ir al centro de mando</a>
      </div>
    </div>
  );
}
