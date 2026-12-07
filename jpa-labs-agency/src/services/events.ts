import type { Notification } from '../data/types';
import { newId } from './data';

/** Crea un aviso para el panel de notificaciones. */
export function makeNotification(n: Omit<Notification, 'id' | 'time' | 'read'>): Notification {
  return { ...n, id: newId('n'), time: new Date().toISOString(), read: false };
}
