import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { dataSource } from '../services/api';
import type { Approval, Notification, Order, Task } from '../data/types';

export interface Settings {
  quality: 'alta' | 'media' | 'baja';
  showLabels: boolean;
  autoRotate: boolean;
  reducedMotion: boolean;
  dayNight: 'noche' | 'día';
}

interface State {
  tasks: Task[];
  orders: Order[];
  approvals: Approval[];
  notifications: Notification[];
  settings: Settings;
  toast: { id: number; text: string } | null;
}

type Action =
  | { type: 'task/move'; id: string; status: Task['status'] }
  | { type: 'order/add'; order: Order; task: Task }
  | { type: 'order/patch'; id: string; patch: Partial<Order> }
  | { type: 'approval/decide'; id: string; status: Approval['status'] }
  | { type: 'notif/read'; id: string }
  | { type: 'notif/readAll' }
  | { type: 'settings/set'; patch: Partial<Settings> }
  | { type: 'toast'; text: string }
  | { type: 'toast/clear' };

const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches;

const defaultSettings: Settings = {
  quality: isMobile ? 'media' : 'alta',
  showLabels: true,
  autoRotate: false,
  reducedMotion: false,
  dayNight: 'día',
};

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem('jpa.settings.v2');
    return raw ? { ...defaultSettings, ...JSON.parse(raw) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

function reducer(state: State, a: Action): State {
  switch (a.type) {
    case 'task/move':
      return { ...state, tasks: state.tasks.map((t) => (t.id === a.id ? { ...t, status: a.status } : t)) };
    case 'order/add':
      return { ...state, orders: [a.order, ...state.orders], tasks: [a.task, ...state.tasks] };
    case 'order/patch':
      return { ...state, orders: state.orders.map((o) => (o.id === a.id ? { ...o, ...a.patch } : o)) };
    case 'approval/decide':
      return { ...state, approvals: state.approvals.map((x) => (x.id === a.id ? { ...x, status: a.status } : x)) };
    case 'notif/read':
      return { ...state, notifications: state.notifications.map((n) => (n.id === a.id ? { ...n, read: true } : n)) };
    case 'notif/readAll':
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) };
    case 'settings/set':
      return { ...state, settings: { ...state.settings, ...a.patch } };
    case 'toast':
      return { ...state, toast: { id: Date.now(), text: a.text } };
    case 'toast/clear':
      return { ...state, toast: null };
  }
}

const Ctx = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    ...dataSource.loadInitial(),
    orders: [],
    settings: loadSettings(),
    toast: null,
  }));

  useEffect(() => {
    try {
      localStorage.setItem('jpa.settings.v2', JSON.stringify(state.settings));
    } catch {
      /* almacenamiento no disponible: las preferencias duran la sesión */
    }
  }, [state.settings]);

  useEffect(() => {
    if (!state.toast) return;
    const t = setTimeout(() => dispatch({ type: 'toast/clear' }), 3200);
    return () => clearTimeout(t);
  }, [state.toast]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore fuera de AppStoreProvider');
  return v;
}
