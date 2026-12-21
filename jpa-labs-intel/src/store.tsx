import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { COMPANIES, byId, type Stage } from './data/demo';
import { emailDraft } from './data/sales';

export type ViewId =
  | 'guide'
  | 'report'
  | 'inbox'
  | 'automations'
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

export interface Draft {
  id: string;
  companyId: string;
  to: string;
  subject: string;
  body: string;
  status: 'pendiente' | 'aprobado' | 'descartado';
  created: string;
}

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
  assistant: boolean;
  setAssistant: (v: boolean) => void;
  nicheReq: { q: string; n: number } | null;
  runNiche: (q: string) => void;
  drafts: Draft[];
  addDraft: (companyId: string) => Draft;
  updateDraft: (id: string, patch: Partial<Draft>) => void;
  call: string | null; // agente que te llama (demo)
  setCall: (id: string | null) => void;
  meeting: boolean; // reunión de equipo abierta (demo)
  setMeeting: (v: boolean) => void;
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
  const [assistant, setAssistant] = useState(false);
  const [drafts, setDrafts] = useState<Draft[]>(() =>
    (COMPANIES.length ? ['c02', 'c01', 'c11'] : []).map((id, i) => ({ id: 'd' + i, companyId: id, ...emailDraft(byId(id)), status: 'pendiente' as const, created: '07:4' + i })),
  );
  const dseq = useRef(10);
  const addDraft = useCallback((companyId: string) => {
    const d: Draft = { id: 'd' + ++dseq.current, companyId, ...emailDraft(byId(companyId)), status: 'pendiente', created: new Date().toTimeString().slice(0, 5) };
    setDrafts((l) => [d, ...l]);
    return d;
  }, []);
  const updateDraft = useCallback((id: string, patch: Partial<Draft>) => setDrafts((l) => l.map((d) => (d.id === id ? { ...d, ...patch } : d))), []);
  const [call, setCall] = useState<string | null>(null);
  const [meeting, setMeeting] = useState(false);
  const [nicheReq, setNicheReq] = useState<{ q: string; n: number } | null>(null);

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

  const runNiche = useCallback((q: string) => {
    setNicheReq((r) => ({ q, n: (r?.n ?? 0) + 1 }));
    openDossier(null);
    setView('niche');
  }, []);

  const value = useMemo(
    () => ({ view, go, focus, setFocus, dossier, openDossier, stages, moveStage, history, toasts, toast, assistant, setAssistant, nicheReq, runNiche, drafts, addDraft, updateDraft, call, setCall, meeting, setMeeting }),
    [view, go, focus, dossier, stages, moveStage, history, toasts, toast, assistant, nicheReq, runNiche, drafts, addDraft, updateDraft, call, meeting],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('Falta StoreProvider');
  return s;
}
