import { departments } from '../data/departments';
import { employees } from '../data/employees';
import type { DepartmentId } from '../data/types';

// Distribución de la planta. Unidades ≈ metros. El eje -Z es el fondo (pared del logotipo).
export interface Zone {
  id: DepartmentId;
  center: [number, number];
  size: [number, number];
  elevation: number;
  facing: number; // rotación Y de los puestos (0 = mirando al fondo)
}

export const FLOOR: [number, number] = [46, 34];

export const zones: Zone[] = [
  { id: 'direccion', center: [0, -9.6], size: [11, 6.2], elevation: 0.3, facing: Math.PI },
  { id: 'comercial', center: [-14.5, -8], size: [8.6, 5.6], elevation: 0, facing: 0 },
  { id: 'web', center: [14.5, -8], size: [8.6, 5.6], elevation: 0, facing: 0 },
  { id: 'marketing', center: [-14.5, 3.2], size: [9.6, 5.6], elevation: 0, facing: 0 },
  { id: 'ia', center: [14.5, 3.2], size: [8.6, 5.6], elevation: 0, facing: 0 },
  { id: 'audiovisual', center: [-6, 12], size: [8.6, 5.6], elevation: 0, facing: 0 },
  { id: 'finanzas', center: [7.5, 12], size: [6.4, 5.6], elevation: 0, facing: 0 },
];

export const zoneById = Object.fromEntries(zones.map((z) => [z.id, z])) as Record<DepartmentId, Zone>;

export interface Seat {
  employeeId: string;
  position: [number, number, number];
  rotation: number;
}

const SPACING = 2.6;

export const seats: Seat[] = zones.flatMap((z) => {
  const members = employees.filter((e) => e.departmentId === z.id);
  const n = members.length;
  return members.map((e, i) => {
    const offset = (i - (n - 1) / 2) * SPACING;
    // Las personas se sitúan algo por delante del centro de la zona (hacia la cámara).
    const dz = z.facing === Math.PI ? -0.6 : 1.1;
    return {
      employeeId: e.id,
      position: [z.center[0] + offset, z.elevation, z.center[1] + dz] as [number, number, number],
      rotation: z.facing,
    };
  });
});

export const seatByEmployee = Object.fromEntries(seats.map((s) => [s.employeeId, s])) as Record<string, Seat>;

export const deptColor = Object.fromEntries(departments.map((d) => [d.id, d.color])) as Record<DepartmentId, string>;
