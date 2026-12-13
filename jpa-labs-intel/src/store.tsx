import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { COMPANIES, type Stage } from './data/demo';

export type ViewId =
  | 'guide'
  | 'command'
  | 'niche'
  | 'scanner'
  | 'opportunity'
  | 'leads'
  | 'competitors'
  | 'signals'
  | 'sales'
  | 'proposal'
  | 'crm'
  | 'revenue'
  | 'agents'
  | 'settings';

export interface Toast {
  id: number;
  text: string;
  tone: 'cyan' | 'green' | 'amber';
}

interface Store {
  view: ViewId;
  go: (v: ViewId, companyId?: string) => void;
  focus: string; // empresa seleccionada para Scanner / Sales / Proposal
  setFocus: (id: string) => void;
  dossier: string | null;
  openDossier: (id: string | null) => void;
  stages: Record<string, Stage>;
  moveStage: (id: string, s: Stage) => void;
  history: Record<string, { date: string; text: string }[]>;
  toasts: Toast[];
  toast: (text: string, tone?: Toast['tone']) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<ViewId>('guide');
  const [focus, setFocus] = useState('c01');
  const [dossier, openDossier] = useState<string | null>(null);
  const [stages, setStages] = useState<Record<string, Stage>>(() => Object.fromEntries(COMPANIES.map((c) => [c.id, c.stage])));
  const [history, setHistory] = useState<Record<string, { date: string; text: string }[]>>({});
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);

  const toast = useCallback((text: string, tone: Toast['tone'] = 'cyan') => {
    const id = ++seq.current;
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  const go = useCallback((v: ViewId, companyId?: string) => {
    if (companyId) setFocus(companyId);
    openDossier(null);
    setView(v);
    document.getElementById('main-scroll')?.scrollTo({ top: 0 });
  }, []);

  const moveStage = useCallback((id: string, s: Stage) => {
    setStages((st) => (st[id] === s ? st : { ...st, [id]: s }));
    setHistory((h) => ({ ...h, [id]: [{ date: new Date().toISOString().slice(0, 10), text: `Movida a «${s}» (a mano)` }, ...(h[id] ?? [])] }));
  }, []);

  const value = useMemo(
    () => ({ view, go, focus, setFocus, dossier, openDossier, stages, moveStage, history, toasts, toast }),
    [view, go, focus, dossier, stages, moveStage, history, toasts, toast],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('Falta StoreProvider');
  return s;
}
