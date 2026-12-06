// Punto único de acceso a datos.
// FASE 1 (demo): todo sale de datos simulados en memoria (src/data/*).
// FASE 2: sustituir `mockSource` por una implementación que llame a la API real
// (mismo contrato `DataSource`), sin tocar las pantallas.
import { departments } from '../data/departments';
import { employees } from '../data/employees';
import * as mock from '../data/mock';
import type { Approval, Notification, Task } from '../data/types';

export interface InitialData {
  tasks: Task[];
  approvals: Approval[];
  notifications: Notification[];
}

export interface DataSource {
  kind: 'mock' | 'api';
  loadInitial(): InitialData;
}

export const mockSource: DataSource = {
  kind: 'mock',
  loadInitial: () => ({
    tasks: structuredClone(mock.tasks),
    approvals: structuredClone(mock.approvals),
    notifications: structuredClone(mock.notifications),
  }),
};

export const dataSource: DataSource = mockSource;

// Catálogos de solo lectura (en la demo, estáticos).
export const catalog = { departments, employees, ...mock };
