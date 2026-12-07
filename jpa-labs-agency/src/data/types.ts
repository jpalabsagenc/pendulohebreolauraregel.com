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
  notes?: string;
  title: string;
  projectId: string;
  assigneeId: string;
  status: 'pendiente' | 'en curso' | 'revisión' | 'hecho';
  priority: Priority;
  due: string;
}

export interface Client {
  id: string;
  email?: string;
  phone?: string;
  notes?: string;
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
  notes?: string;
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
  /** Texto de la publicación (copy). */
  copy?: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  /** Texto relativo en la demo («Hace 5 min») o fecha ISO en modo real. */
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
  /** Orden de la que sale este borrador (si la hay). */
  orderId?: string;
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
  type: 'doc' | 'img' | 'video' | 'sheet' | 'pdf' | 'code' | 'zip' | 'audio';
  size: string;
  ownerId: string;
  folder: string;
  updated: string;
  /** Archivo guardado de verdad en el almacenamiento (se descarga con /api/blob?id=…). */
  blobId?: string;
  mime?: string;
}

export interface Campaign {
  id: string;
  name: string;
  clientId: string;
  ownerId: string;
  channels: string;
  budget: number;
  progress: number;
  status: 'planificación' | 'en curso' | 'revisión' | 'entregado' | 'en pausa';
  start: string;
  end: string;
  notes: string;
}

export interface Production {
  id: string;
  title: string;
  clientId: string;
  type: 'Reel' | 'Vídeo corporativo' | 'Anuncio' | 'YouTube' | 'TikTok' | 'Motion' | 'Fotografía' | 'Otro';
  stage: 'Idea' | 'Guion' | 'Preproducción' | 'Rodaje' | 'Montaje' | 'Animación' | 'Revisión' | 'Entregado';
  ownerId: string;
  progress: number;
  duration: string;
  due: string;
  brief: string;
}

export interface Website {
  id: string;
  name: string;
  clientId: string;
  url: string;
  kind: 'Landing' | 'Corporativa' | 'E-commerce' | 'Blog' | 'App web' | 'Otro';
  stage: 'Propuesta' | 'Diseño' | 'Desarrollo' | 'Revisión' | 'Publicada' | 'Mantenimiento' | 'En pausa';
  ownerId: string;
  progress: number;
  notes: string;
}

export interface Automation {
  id: string;
  name: string;
  ownerId: string;
  state: 'Idea' | 'Diseño' | 'Prototipo' | 'En pruebas' | 'Activa' | 'Pausada';
  description: string;
}

export interface Invoice {
  id: string;
  number: string;
  clientId: string;
  concept: string;
  amount: number;
  date: string;
  dueDate: string;
  status: 'pendiente' | 'pagada' | 'vencida';
}

export interface Expense {
  id: string;
  concept: string;
  category: 'Herramientas y software' | 'Publicidad' | 'Producción y material' | 'Oficina y servicios' | 'Personal' | 'Impuestos' | 'Otros';
  amount: number;
  date: string;
}

/** Orden dada por la dirección al equipo (texto y/o nota de voz). */
export interface Order {
  id: string;
  target: { kind: 'empleado' | 'departamento'; id: string };
  assigneeId: string;
  text: string;
  /** Nota de voz: url local (modo demo) o blobId guardado en el servidor. */
  audio?: { url?: string; blobId?: string; seconds: number; transcript?: string };
  priority: Priority;
  due: string;
  createdAt: string;
  taskId: string;
  reply?: string;
  /** La respuesta la ha escrito Claude (no es simulada). */
  replyAi?: boolean;
  replyPending?: boolean;
}
