import type { IconName } from './components/Icon';

export interface NavItem {
  path: string;
  title: string;
  icon: IconName;
  group: string;
}

// Las 21 secciones de la demo, agrupadas para el menú lateral.
export const nav: NavItem[] = [
  { path: '/oficina', title: 'Oficina virtual', icon: 'office', group: 'Principal' },
  { path: '/mando', title: 'Centro de mando', icon: 'command', group: 'Principal' },
  { path: '/departamentos', title: 'Departamentos', icon: 'departments', group: 'Equipo' },
  { path: '/empleados', title: 'Empleados', icon: 'employees', group: 'Equipo' },
  { path: '/proyectos', title: 'Proyectos', icon: 'projects', group: 'Operaciones' },
  { path: '/tareas', title: 'Tareas', icon: 'tasks', group: 'Operaciones' },
  { path: '/aprobaciones', title: 'Aprobaciones', icon: 'approve', group: 'Operaciones' },
  { path: '/crm', title: 'CRM', icon: 'crm', group: 'Comercial' },
  { path: '/clientes', title: 'Clientes', icon: 'clients', group: 'Comercial' },
  { path: '/marketing', title: 'Marketing', icon: 'marketing', group: 'Marketing' },
  { path: '/redes', title: 'Redes sociales', icon: 'social', group: 'Marketing' },
  { path: '/calendario', title: 'Calendario de contenido', icon: 'calendar', group: 'Marketing' },
  { path: '/audiovisual', title: 'Producción audiovisual', icon: 'video', group: 'Producción' },
  { path: '/web', title: 'Desarrollo web', icon: 'web', group: 'Producción' },
  { path: '/ia', title: 'Inteligencia artificial', icon: 'ai', group: 'Producción' },
  { path: '/finanzas', title: 'Finanzas', icon: 'finance', group: 'Gestión' },
  { path: '/archivos', title: 'Archivos', icon: 'files', group: 'Gestión' },
  { path: '/ordenes', title: 'Dar órdenes', icon: 'mic', group: 'Comunicación' },
  { path: '/conversaciones', title: 'Conversaciones', icon: 'chat', group: 'Comunicación' },
  { path: '/notificaciones', title: 'Notificaciones', icon: 'bell', group: 'Comunicación' },
  { path: '/configuracion', title: 'Configuración', icon: 'settings', group: 'Sistema' },
];
