// Modelos de dominio. Están pensados para mantenerse cuando los datos
// simulados se sustituyan por una API real (ver src/services/api.ts).

export type DepartmentId =
  | 'direccion'
  | 'comercial'
  | 'marketing'
  | 'audiovisual'
  | 'web'
  | 'ia'
  | 'finanzas';

export type EmployeeStatus = 'activo' | 'ocupado' | 'reunion' | 'pausa' | 'revision';

export interface Department {
  id: DepartmentId;
  name: string;
  short: string;
  color: string; // color de acento (hex)
  description: string;
  leadId: string;
  kpis: { label: string; value: string; trend?: number }[];
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  departmentId: DepartmentId;
  status: EmployeeStatus;
  isCoordinator?: boolean;
  summary: string;
  responsibilities: string[];
  skills: string[];
  currentTask: string;
  workload: number; // 0-100
  tasksDone: number;
  reportsTo?: string;
  // Apariencia en la oficina 3D
  look: { skin: string; hair: string; shirt: string; hairStyle: 'short' | 'long' | 'bun' | 'buzz' | 'curly' };
}

export type Priority = 'alta' | 'media' | 'baja';

export interface Project {
  id: string;
  name: string;
  clientId: string;
  departmentIds: DepartmentId[];
  ownerId: string;
  progress: number;
  status: 'planificación' | 'en curso' | 'revisión' | 'entregado' | 'en pausa';
  due: string; // ISO
  budget: number;
}

export interface Task {
  id: string;
  title: string;
  projectId: string;
  assigneeId: string;
  status: 'pendiente' | 'en curso' | 'revisión' | 'hecho';
  priority: Priority;
  due: string;
}

export interface Client {
  id: string;
  name: string;
  sector: string;
  city: string;
  contact: string;
  since: string;
  monthly: number;
  health: 'excelente' | 'buena' | 'en riesgo';
}

export interface Lead {
  id: string;
  company: string;
  contact: string;
  stage: 'nuevo' | 'contactado' | 'propuesta' | 'negociación' | 'ganado' | 'perdido';
  value: number;
  ownerId: string;
  source: string;
  lastTouch: string;
}

export type Network = 'Instagram' | 'TikTok' | 'LinkedIn' | 'YouTube' | 'Facebook' | 'X';

export interface ContentItem {
  id: string;
  title: string;
  network: Network;
  date: string; // ISO
  format: 'Reel' | 'Carrusel' | 'Post' | 'Vídeo' | 'Story' | 'Artículo';
  status: 'idea' | 'en producción' | 'pendiente aprobación' | 'programado' | 'publicado';
  ownerId: string;
  clientId: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  time: string;
  kind: 'info' | 'aviso' | 'éxito' | 'aprobación';
  employeeId?: string;
  read: boolean;
}

export interface Approval {
  id: string;
  title: string;
  type: 'Contenido' | 'Presupuesto' | 'Diseño' | 'Despliegue web' | 'Gasto' | 'Campaña';
  requestedBy: string;
  amount?: number;
  detail: string;
  date: string;
  status: 'pendiente' | 'aprobado' | 'rechazado';
}

export interface Conversation {
  id: string;
  title: string;
  participants: string[]; // ids de empleado o 'you'
  /** ai: respuesta real generada por Claude; pending: se está escribiendo. */
  messages: { from: string; text: string; time: string; ai?: boolean; pending?: boolean }[];
}

export interface FileItem {
  id: string;
  name: string;
  type: 'doc' | 'img' | 'video' | 'sheet' | 'pdf' | 'code' | 'zip';
  size: string;
  ownerId: string;
  folder: string;
  updated: string;
}

/** Orden dada por la dirección al equipo (texto y/o nota de voz). */
export interface Order {
  id: string;
  target: { kind: 'empleado' | 'departamento'; id: string };
  assigneeId: string;
  text: string;
  /** Nota de voz grabada en este dispositivo (URL local, no se sube a ningún sitio). */
  audio?: { url: string; seconds: number };
  priority: Priority;
  due: string;
  createdAt: string;
  taskId: string;
  reply?: string;
  /** La respuesta la ha escrito Claude (no es simulada). */
  replyAi?: boolean;
  replyPending?: boolean;
}
