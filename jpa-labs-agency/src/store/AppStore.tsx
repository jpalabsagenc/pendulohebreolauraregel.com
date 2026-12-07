import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { employees } from '../data/employees';
const LOGO = `${import.meta.env.BASE_URL}brand/logo-256.png`;
import { deleteItem, loadData, saveItem, type Col, type Data, type ItemOf, type LoadResult, type StorageStatus } from '../services/data';
import type { Task } from '../data/types';

export interface Settings {
  quality: 'alta' | 'media' | 'baja';
  showLabels: boolean;
  autoRotate: boolean;
  reducedMotion: boolean;
  dayNight: 'noche' | 'día';
}

interface State {
  mode: 'real' | 'demo';
  status: StorageStatus;
  storage?: 'supabase' | 'local';
  setupSql?: string;
  data: Data;
  settings: Settings;
  toast: { id: number; text: string } | null;
}

type Action =
  | { type: 'put'; col: Col; item: { id: string } }
  | { type: 'del'; col: Col; id: string }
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
    case 'put': {
      const list = state.data[a.col] as { id: string }[];
      const i = list.findIndex((x) => x.id === a.item.id);
      const next = i >= 0 ? list.map((x, k) => (k === i ? a.item : x)) : [a.item, ...list];
      return { ...state, data: { ...state.data, [a.col]: next } };
    }
    case 'del':
      return { ...state, data: { ...state.data, [a.col]: (state.data[a.col] as { id: string }[]).filter((x) => x.id !== a.id) } };
    case 'settings/set':
      return { ...state, settings: { ...state.settings, ...a.patch } };
    case 'toast':
      return { ...state, toast: { id: Date.now(), text: a.text } };
    case 'toast/clear':
      return { ...state, toast: null };
  }
}

/**
 * En modo real, el estado de cada agente sale de sus tareas (no de datos de ejemplo):
 * con tareas en curso está «Concentrado», con tareas en revisión «En revisión» y si no, «Activo».
 */
function applyLiveEmployees(tasks: Task[]) {
  for (const e of employees) {
    const mine = tasks.filter((t) => t.assigneeId === e.id);
    const open = mine.filter((t) => t.status !== 'hecho');
    const doing = mine.find((t) => t.status === 'en curso');
    const review = mine.find((t) => t.status === 'revisión');
    e.status = doing ? 'ocupado' : review ? 'revision' : 'activo';
    e.currentTask = doing?.title ?? review?.title ?? open[0]?.title ?? 'Sin tareas asignadas';
    e.workload = Math.min(100, open.length * 20);
    e.tasksDone = mine.length - open.length;
  }
}

interface StoreValue {
  state: State;
  data: Data;
  dispatch: React.Dispatch<Action>;
  isDemo: boolean;
  /** Crea o actualiza un registro. Con persist=false solo cambia la pantalla (p. ej. mientras la IA escribe). */
  put: <C extends Col>(col: C, item: ItemOf<C>, persist?: boolean) => void;
  remove: (col: Col, id: string) => void;
  toast: (text: string) => void;
}

const Ctx = createContext<StoreValue | null>(null);

/** Carga los datos antes de mostrar la app. */
export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useReducer((_: LoadResult | null, v: LoadResult) => v, null);
  useEffect(() => {
    void loadData().then(setLoaded);
  }, []);
  if (!loaded)
    return (
      <div className="login-screen" aria-busy="true">
        <div className="login-card" style={{ textAlign: 'center' }}>
          <img src={LOGO} alt="JPA LABS" />
          <div className="login-title">JPA LABS AGENCY</div>
          <div className="faint">Cargando los datos de la agencia…</div>
        </div>
      </div>
    );
  return <LoadedStore initial={loaded}>{children}</LoadedStore>;
}

function LoadedStore({ initial, children }: { initial: LoadResult; children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    mode: initial.mode,
    status: initial.status,
    storage: initial.storage,
    setupSql: initial.setupSql,
    data: initial.data,
    settings: loadSettings(),
    toast: null,
  }));
  const isDemo = state.mode === 'demo';

  // Debe ocurrir antes de pintar las pantallas que leen el estado de los empleados.
  if (!isDemo) applyLiveEmployees(state.data.tasks);

  useEffect(() => {
    try {
      localStorage.setItem('jpa.settings.v2', JSON.stringify(state.settings));
    } catch {
      /* almacenamiento no disponible: las preferencias duran la sesión */
    }
  }, [state.settings]);

  useEffect(() => {
    if (!state.toast) return;
    const t = setTimeout(() => dispatch({ type: 'toast/clear' }), 3600);
    return () => clearTimeout(t);
  }, [state.toast]);

  const toast = useCallback((text: string) => dispatch({ type: 'toast', text }), []);

  const put = useCallback(
    <C extends Col>(col: C, item: ItemOf<C>, persist = true) => {
      dispatch({ type: 'put', col, item: item as { id: string } });
      if (!isDemo && persist)
        saveItem(col, item as { id: string }).catch((e: Error) =>
          toast(e.message === 'too_large' ? 'No se ha guardado: el contenido es demasiado grande.' : 'No se ha podido guardar. Revisa la conexión e inténtalo de nuevo.'),
        );
    },
    [isDemo, toast],
  );

  const remove = useCallback(
    (col: Col, id: string) => {
      dispatch({ type: 'del', col, id });
      if (!isDemo) deleteItem(col, id).catch(() => toast('No se ha podido borrar. Revisa la conexión.'));
    },
    [isDemo, toast],
  );

  const value = useMemo(() => ({ state, data: state.data, dispatch, isDemo, put, remove, toast }), [state, isDemo, put, remove, toast]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore fuera de AppStoreProvider');
  return v;
}

/** Búsquedas rápidas por id. */
export function useLookups() {
  const { data } = useStore();
  return useMemo(
    () => ({
      clientById: Object.fromEntries(data.clients.map((c) => [c.id, c])),
      projectById: Object.fromEntries(data.projects.map((p) => [p.id, p])),
    }),
    [data.clients, data.projects],
  );
}
