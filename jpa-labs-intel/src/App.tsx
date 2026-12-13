import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  LayoutDashboard, Radar, ScanSearch, Crosshair, Users, Swords, Activity, Bot, FileText, SquareKanban, Calculator, Cpu, Settings,
  Search, Bell, Command, X, CornerDownLeft, Hexagon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { StoreProvider, useStore, type ViewId } from './store';
import { AGENTS, COMPANIES, SIGNALS, byId } from './data/demo';
import { Dot, cx } from './components/ui';
import { Dossier } from './components/Dossier';
import CommandCenter from './views/CommandCenter';
import NicheHunter from './views/NicheHunter';
import CompanyScanner from './views/CompanyScanner';
import OpportunityEngine from './views/OpportunityEngine';
import LeadIntelligence from './views/LeadIntelligence';
import CompetitorIntel from './views/CompetitorIntel';
import BuyingSignals from './views/BuyingSignals';
import SalesAgent from './views/SalesAgent';
import ProposalGenerator from './views/ProposalGenerator';
import CrmPipeline from './views/CrmPipeline';
import RevenueSimulator from './views/RevenueSimulator';
import AiAgents from './views/AiAgents';
import SettingsView from './views/Settings';

export const NAV: { id: ViewId; label: string; icon: LucideIcon; code: string }[] = [
  { id: 'command', label: 'Command Center', icon: LayoutDashboard, code: '01' },
  { id: 'niche', label: 'Niche Hunter', icon: Radar, code: '02' },
  { id: 'scanner', label: 'Company Scanner', icon: ScanSearch, code: '03' },
  { id: 'opportunity', label: 'Opportunity Engine', icon: Crosshair, code: '04' },
  { id: 'leads', label: 'Lead Intelligence', icon: Users, code: '05' },
  { id: 'competitors', label: 'Competitor Intelligence', icon: Swords, code: '06' },
  { id: 'signals', label: 'Buying Signals', icon: Activity, code: '07' },
  { id: 'sales', label: 'AI Sales Agent', icon: Bot, code: '08' },
  { id: 'proposal', label: 'Proposal Generator', icon: FileText, code: '09' },
  { id: 'crm', label: 'CRM Pipeline', icon: SquareKanban, code: '10' },
  { id: 'revenue', label: 'Revenue Simulator', icon: Calculator, code: '11' },
  { id: 'agents', label: 'AI Agents', icon: Cpu, code: '12' },
  { id: 'settings', label: 'Settings', icon: Settings, code: '13' },
];

const VIEWS: Record<ViewId, () => React.JSX.Element> = {
  command: CommandCenter, niche: NicheHunter, scanner: CompanyScanner, opportunity: OpportunityEngine, leads: LeadIntelligence,
  competitors: CompetitorIntel, signals: BuyingSignals, sales: SalesAgent, proposal: ProposalGenerator, crm: CrmPipeline,
  revenue: RevenueSimulator, agents: AiAgents, settings: SettingsView,
};

function Logo({ compact }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex h-8 w-8 items-center justify-center border border-cyan/50 bg-cyan/[0.06]">
        <Hexagon size={16} className="text-cyan" strokeWidth={1.5} />
        <span className="absolute -right-[3px] -top-[3px] h-1.5 w-1.5 bg-green shadow-[0_0_8px_#18D69B]" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="text-[13px] font-semibold tracking-[0.22em] text-fg">JPA LABS</div>
          <div className="font-mono text-[8.5px] tracking-[0.2em] text-muted">BUSINESS INTELLIGENCE OS</div>
        </div>
      )}
    </div>
  );
}

function Sidebar() {
  const { view, go } = useStore();
  return (
    <aside className="hidden w-[232px] shrink-0 flex-col border-r border-line bg-[#0A0E14] md:flex">
      <div className="flex h-14 items-center border-b border-line px-4">
        <Logo />
      </div>
      <nav className="flex-1 overflow-y-auto py-3">
        {NAV.map((n, i) => {
          const active = n.id === view;
          return (
            <div key={n.id}>
              {(i === 1 || i === 7 || i === 11) && <div className="mx-4 my-2 h-px bg-line-soft" />}
              <button
                onClick={() => go(n.id)}
                className={cx(
                  'group relative flex w-full items-center gap-3 px-4 py-[7px] text-left text-[12.5px] transition-colors',
                  active ? 'bg-blue/[0.08] text-fg' : 'text-muted hover:bg-white/[0.025] hover:text-fg',
                )}
              >
                {active && <motion.span layoutId="nav-active" className="absolute inset-y-0 left-0 w-[2px] bg-cyan shadow-[0_0_10px_#00D9FF]" />}
                <n.icon size={15} strokeWidth={1.6} className={active ? 'text-cyan' : 'text-dim group-hover:text-muted'} />
                <span className="flex-1">{n.label}</span>
                <span className="font-mono text-[9.5px] text-dim">{n.code}</span>
              </button>
            </div>
          );
        })}
      </nav>
      <div className="border-t border-line p-4">
        <div className="label mb-2">System</div>
        <div className="space-y-1.5 font-mono text-[10.5px] text-muted">
          <div className="flex justify-between"><span>Mode</span><span className="text-amber">DEMO DATA</span></div>
          <div className="flex justify-between"><span>Region</span><span className="text-fg">CH · EU</span></div>
          <div className="flex justify-between"><span>Build</span><span className="text-fg">0.1.0</span></div>
        </div>
      </div>
    </aside>
  );
}

function MobileNav() {
  const { view, go } = useStore();
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-line px-3 py-2 md:hidden">
      {NAV.map((n) => (
        <button key={n.id} onClick={() => go(n.id)} className={cx('flex shrink-0 items-center gap-1.5 border px-2 py-1 text-[11.5px]', n.id === view ? 'border-cyan/50 text-cyan' : 'border-line text-muted')}>
          <n.icon size={12} /> {n.label}
        </button>
      ))}
    </div>
  );
}

function Header({ onPalette }: { onPalette: () => void }) {
  const { openDossier, go } = useStore();
  const [q, setQ] = useState('');
  const [openNotif, setOpenNotif] = useState(false);
  const [seen, setSeen] = useState(false);
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return COMPANIES.filter((c) => `${c.name} ${c.industry} ${c.sub} ${c.city} ${c.domain}`.toLowerCase().includes(s)).slice(0, 6);
  }, [q]);
  const online = AGENTS.filter((a) => a.state === 'ONLINE' || a.state === 'PROCESSING').length;
  const notifs = SIGNALS.slice(0, 5);

  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center gap-3 border-b border-line bg-ink/80 px-4 backdrop-blur">
      <div className="md:hidden"><Logo compact /></div>
      <div className="relative w-full max-w-md">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dim" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search companies, industries, cities…"
          className="h-8 w-full border border-line bg-surface/60 pl-9 pr-16 text-[12.5px] text-fg outline-none placeholder:text-dim focus:border-cyan/50"
        />
        <span className="absolute right-2 top-1/2 -translate-y-1/2 border border-line px-1.5 font-mono text-[9.5px] text-dim">⌘K</span>
        <AnimatePresence>
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute left-0 right-0 top-10 border border-line bg-surface shadow-2xl">
              {results.map((c) => (
                <button key={c.id} onClick={() => { openDossier(c.id); setQ(''); }} className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-blue/10">
                  <span>
                    <span className="block text-[12.5px] text-fg">{c.name}</span>
                    <span className="block text-[11px] text-muted">{c.sub} · {c.city}</span>
                  </span>
                  <span className="num text-[12px] text-cyan">{c.score}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <button onClick={onPalette} className="hidden items-center gap-2 border border-line px-2.5 py-1.5 text-[11.5px] text-muted hover:border-cyan/50 hover:text-cyan lg:flex">
        <Command size={13} /> Quick search
      </button>
      <div className="ml-auto flex items-center gap-3">
        <button onClick={() => go('agents')} className="hidden items-center gap-2 border border-line px-2.5 py-1.5 sm:flex hover:border-green/50">
          <Dot tone="green" pulse />
          <span className="font-mono text-[10.5px] tracking-[0.12em] text-muted">AGENTS <span className="text-green">{online}/{AGENTS.length}</span> ACTIVE</span>
        </button>
        <div className="relative">
          <button onClick={() => { setOpenNotif((o) => !o); setSeen(true); }} className="relative flex h-8 w-8 items-center justify-center border border-line text-muted hover:text-fg">
            <Bell size={14} />
            {!seen && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center bg-blue px-1 font-mono text-[9px] text-white">{notifs.length}</span>}
          </button>
          <AnimatePresence>
            {openNotif && (
              <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute right-0 top-10 w-[340px] border border-line bg-surface shadow-2xl">
                <div className="flex items-center justify-between border-b border-line px-3 py-2">
                  <span className="label">Buying signals</span>
                  <button onClick={() => { setOpenNotif(false); go('signals'); }} className="text-[11px] text-cyan hover:underline">View all</button>
                </div>
                {notifs.map((s) => (
                  <button key={s.id} onClick={() => { setOpenNotif(false); openDossier(s.company); }} className="block w-full border-b border-line-soft px-3 py-2 text-left hover:bg-blue/10">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] text-fg">{byId(s.company).name}</span>
                      <span className="num text-[10.5px] text-dim">{s.date.slice(5)}</span>
                    </div>
                    <div className="text-[11px] text-muted">{s.type} · {s.need}</div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="flex items-center gap-2 border-l border-line pl-3">
          <div className="flex h-8 w-8 items-center justify-center bg-gradient-to-br from-blue to-cyan font-mono text-[11px] font-semibold text-ink">JP</div>
          <div className="hidden leading-tight xl:block">
            <div className="text-[12px] text-fg">JPA Labs</div>
            <div className="font-mono text-[9.5px] text-muted">FOUNDER · ADMIN</div>
          </div>
        </div>
      </div>
    </header>
  );
}

function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { go, openDossier } = useStore();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) { setQ(''); setSel(0); setTimeout(() => inputRef.current?.focus(), 10); }
  }, [open]);
  const items = useMemo(() => {
    const s = q.toLowerCase();
    const views = NAV.filter((n) => n.label.toLowerCase().includes(s)).map((n) => ({ key: n.id, label: n.label, sub: `Module ${n.code}`, run: () => go(n.id) }));
    const comps = COMPANIES.filter((c) => `${c.name} ${c.sub} ${c.city}`.toLowerCase().includes(s)).slice(0, 6).map((c) => ({ key: c.id, label: c.name, sub: `${c.sub} · ${c.city} · score ${c.score}`, run: () => openDossier(c.id) }));
    return [...views, ...comps].slice(0, 10);
  }, [q, go, openDossier]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 pt-[14vh] backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -6, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="w-[min(620px,92vw)] border border-line bg-surface shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]">
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search size={15} className="text-cyan" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => { setQ(e.target.value); setSel(0); }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, items.length - 1)); }
                  if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                  if (e.key === 'Enter' && items[sel]) { items[sel].run(); onClose(); }
                  if (e.key === 'Escape') onClose();
                }}
                placeholder="Jump to a module or company…"
                className="h-12 flex-1 bg-transparent text-[14px] text-fg outline-none placeholder:text-dim"
              />
              <button onClick={onClose} className="text-dim hover:text-fg"><X size={15} /></button>
            </div>
            <div className="max-h-[52vh] overflow-y-auto py-1">
              {items.map((it, i) => (
                <button key={it.key} onMouseEnter={() => setSel(i)} onClick={() => { it.run(); onClose(); }} className={cx('flex w-full items-center justify-between px-4 py-2 text-left', i === sel && 'bg-blue/10')}>
                  <span>
                    <span className="block text-[13px] text-fg">{it.label}</span>
                    <span className="block text-[11px] text-muted">{it.sub}</span>
                  </span>
                  {i === sel && <CornerDownLeft size={13} className="text-cyan" />}
                </button>
              ))}
              {items.length === 0 && <div className="px-4 py-6 text-center text-[12px] text-muted">No results</div>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[340px] flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} className={cx('border bg-surface/95 px-3 py-2.5 text-[12px] text-fg shadow-xl backdrop-blur', t.tone === 'green' ? 'border-green/40' : t.tone === 'amber' ? 'border-amber/40' : 'border-cyan/40')}>
            <div className="flex items-start gap-2">
              <Dot tone={t.tone} />
              <span>{t.text}</span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function Boot({ onDone }: { onDone: () => void }) {
  const lines = ['Initialising intelligence core', 'Loading demo dataset · 24 companies', 'Connecting simulated agents · 9', 'Calibrating opportunity engine'];
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step < lines.length) { const t = setTimeout(() => setStep((s) => s + 1), 380); return () => clearTimeout(t); }
    const t = setTimeout(onDone, 900);
    return () => clearTimeout(t);
  }, [step, lines.length, onDone]);
  return (
    <motion.div className="grid-bg fixed inset-0 z-[80] flex items-center justify-center bg-ink" exit={{ opacity: 0 }} transition={{ duration: 0.5 }} onClick={onDone}>
      <div className="w-[min(560px,90vw)]">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Logo />
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="text-[38px] font-semibold leading-[1.05] tracking-[-0.03em] text-fg">
          JPA LABS<br /><span className="text-cyan">INTELLIGENCE SYSTEM</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="mt-4 text-[15px] text-muted">
          “Your next client is already out there. Find them.”
        </motion.p>
        <div className="mt-8 space-y-1.5 font-mono text-[11px]">
          {lines.map((l, i) => (
            <div key={l} className={cx('flex items-center gap-2 transition-opacity', i < step ? 'opacity-100' : 'opacity-0')}>
              <span className="text-green">✓</span><span className="text-muted">{l}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 h-px w-full bg-line">
          <motion.div className="h-px bg-cyan shadow-[0_0_10px_#00D9FF]" initial={{ width: 0 }} animate={{ width: `${(step / lines.length) * 100}%` }} />
        </div>
        <div className="mt-3 font-mono text-[10px] tracking-[0.16em] text-dim">DEMO ENVIRONMENT · FICTIONAL DATA · CLICK TO SKIP</div>
      </div>
    </motion.div>
  );
}

function Shell() {
  const { view, dossier } = useStore();
  const [palette, setPalette] = useState(false);
  const [booting, setBooting] = useState(true);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((p) => !p); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  const View = VIEWS[view];
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-7 shrink-0 items-center justify-center gap-2 border-b border-amber/20 bg-amber/[0.06] font-mono text-[10px] tracking-[0.14em] text-amber/90">
        DEMO · ALL COMPANIES, PEOPLE AND FIGURES ARE FICTIONAL · NO REAL INTEGRATIONS OR OUTREACH
      </div>
      <div className="flex min-h-0 flex-1">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header onPalette={() => setPalette(true)} />
          <MobileNav />
          <main id="main-scroll" className="grid-bg relative min-h-0 flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div key={view} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} className="mx-auto max-w-[1480px] px-5 py-6 lg:px-8">
                <View />
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
      <AnimatePresence>{dossier && <Dossier id={dossier} />}</AnimatePresence>
      <Palette open={palette} onClose={() => setPalette(false)} />
      <Toasts />
      <AnimatePresence>{booting && <Boot onDone={() => setBooting(false)} />}</AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
