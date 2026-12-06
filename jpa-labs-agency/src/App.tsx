import { lazy, Suspense } from 'react';
import { useRoute } from './router';
import { Shell } from './components/Shell';
import { CommandCenter } from './pages/CommandCenter';
import { Departments, DepartmentDetail } from './pages/Departments';
import { Employees, EmployeeDetail } from './pages/Employees';
import { Projects } from './pages/Projects';
import { Tasks } from './pages/Tasks';
import { Crm } from './pages/Crm';
import { Clients } from './pages/Clients';
import { Marketing } from './pages/Marketing';
import { Social } from './pages/Social';
import { ContentCalendar } from './pages/ContentCalendar';
import { Audiovisual } from './pages/Audiovisual';
import { WebDev } from './pages/WebDev';
import { AI } from './pages/AI';
import { Finance } from './pages/Finance';
import { Files } from './pages/Files';
import { Conversations } from './pages/Conversations';
import { Orders } from './pages/Orders';
import { Notifications } from './pages/Notifications';
import { Approvals } from './pages/Approvals';
import { SettingsPage } from './pages/Settings';

// La oficina 3D se carga bajo demanda: el resto de pantallas no descarga Three.js.
const Office = lazy(() => import('./pages/Office'));

export function App() {
  const route = useRoute();
  const [section, id] = route.segments;

  let page;
  switch (section ?? 'oficina') {
    case 'oficina': page = <Office route={route} />; break;
    case 'mando': page = <CommandCenter />; break;
    case 'departamentos': page = id ? <DepartmentDetail id={id} /> : <Departments />; break;
    case 'empleados': page = id ? <EmployeeDetail id={id} /> : <Employees />; break;
    case 'proyectos': page = <Projects />; break;
    case 'tareas': page = <Tasks />; break;
    case 'crm': page = <Crm />; break;
    case 'clientes': page = <Clients />; break;
    case 'marketing': page = <Marketing />; break;
    case 'redes': page = <Social />; break;
    case 'calendario': page = <ContentCalendar />; break;
    case 'audiovisual': page = <Audiovisual />; break;
    case 'web': page = <WebDev />; break;
    case 'ia': page = <AI />; break;
    case 'finanzas': page = <Finance />; break;
    case 'archivos': page = <Files />; break;
    case 'ordenes': page = <Orders />; break;
    case 'conversaciones': page = <Conversations />; break;
    case 'notificaciones': page = <Notifications />; break;
    case 'aprobaciones': page = <Approvals />; break;
    case 'configuracion': page = <SettingsPage />; break;
    default: page = <div className="page"><h2>Página no encontrada</h2><a className="btn" href="#/oficina">Volver a la oficina</a></div>;
  }

  return (
    <Shell route={route}>
      <Suspense fallback={<div className="loading-3d"><span>Cargando…</span></div>}>{page}</Suspense>
    </Shell>
  );
}
