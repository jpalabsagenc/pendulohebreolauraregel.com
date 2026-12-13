import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Cpu, Power, Pause, Play, Workflow, ArrowRight } from 'lucide-react';
import { AGENTS, COMPANIES, type Agent, type AgentState } from '../data/demo';
import { useStore } from '../store';
import { Badge, Btn, DemoNote, Panel, STATE_TONE, Sparkline, ViewHeader, cx } from '../components/ui';

const TASKS: Record<string, string[]> = {
  scout: ['Scanning mobility companies in Graubünden', 'Scanning dental clinics in Zurich', 'Scanning hospitality in Ticino'],
  research: ['Building dossier', 'Reviewing digital footprint', 'Mapping tech stack'],
  pain: ['Classifying findings', 'Scoring severity', 'Separating evidence from hypotheses'],
  match: ['Matching services', 'Estimating deal value', 'Ranking opportunities'],
  signal: ['Monitoring hiring activity', 'Monitoring expansion news', 'Monitoring technology changes'],
  lead: ['Mapping buying committee', 'Ranking decision makers'],
  sales: ['Drafting outreach', 'Preparing discovery questions'],
  proposal: ['Drafting proposal', 'Pricing scope'],
  follow: ['Scheduling reminders'],
};

export default function AiAgents() {
  const { toast } = useStore();
  const [agents, setAgents] = useState<Agent[]>(AGENTS);

  useEffect(() => {
    const t = setInterval(() => {
      setAgents((list) =>
        list.map((a, i) => {
          if (a.state === 'OFFLINE') return a;
          const roll = (Date.now() / 1000 + i * 37) % 7;
          const state: AgentState = roll < 3 ? 'PROCESSING' : roll < 5.5 ? 'ONLINE' : 'IDLE';
          const c = COMPANIES[Math.floor(Math.random() * COMPANIES.length)];
          const verbs = TASKS[a.id];
          return {
            ...a,
            state,
            tasks: a.tasks + (state === 'PROCESSING' ? 1 : 0),
            last: state === 'IDLE' ? 'Waiting for work' : `${verbs[Math.floor(Math.random() * verbs.length)]} · ${c.name}`,
            load: [...a.load.slice(1), state === 'PROCESSING' ? 60 + Math.random() * 35 : state === 'ONLINE' ? 30 + Math.random() * 25 : 8 + Math.random() * 10],
          };
        }),
      );
    }, 2600);
    return () => clearInterval(t);
  }, []);

  const toggle = (id: string) =>
    setAgents((l) => l.map((a) => {
      if (a.id !== id) return a;
      const off = a.state !== 'OFFLINE';
      toast(`${a.name} ${off ? 'paused' : 'resumed'} (simulation)`, off ? 'amber' : 'green');
      return { ...a, state: off ? 'OFFLINE' : 'ONLINE', last: off ? 'Paused by user' : 'Resumed by user' };
    }));

  const counts = (['ONLINE', 'PROCESSING', 'IDLE', 'OFFLINE'] as AgentState[]).map((s) => [s, agents.filter((a) => a.state === s).length] as const);

  return (
    <div>
      <ViewHeader code="12" title="AI Agents" subtitle="The autonomous workforce behind the platform. Each agent owns one step of the journey from discovery to follow-up." />
      <div className="mb-5"><DemoNote>Agents are simulated for this demo. In production, any agent that contacts a person or publishes anything works only after human approval.</DemoNote></div>

      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {counts.map(([s, n]) => (
          <div key={s} className="flex items-center justify-between border border-line bg-surface/70 px-4 py-3">
            <Badge tone={STATE_TONE[s]}>{s}</Badge>
            <span className="num text-[22px] text-fg">{n}</span>
          </div>
        ))}
      </div>

      <Panel title="Agent chain" icon={Workflow} className="mb-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {agents.map((a, i) => (
            <div key={a.id} className="flex items-center gap-1.5">
              <div className={cx('flex items-center gap-2 border px-2.5 py-1.5 text-[11.5px]', a.state === 'PROCESSING' ? 'border-cyan/60 text-cyan' : a.state === 'OFFLINE' ? 'border-red/30 text-dim' : 'border-line text-fg')}>
                <span className={cx('h-1.5 w-1.5 rounded-full', a.state === 'PROCESSING' ? 'blink bg-cyan' : a.state === 'ONLINE' ? 'bg-green' : a.state === 'IDLE' ? 'bg-dim' : 'bg-red')} />
                {a.name.replace(' Agent', '')}
              </div>
              {i < agents.length - 1 && <ArrowRight size={12} className="text-dim" />}
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {agents.map((a) => (
          <motion.div key={a.id} layout className={cx('relative border bg-surface/70 p-4', a.state === 'PROCESSING' ? 'border-cyan/40' : 'border-line')}>
            {a.state === 'PROCESSING' && <div className="pointer-events-none absolute inset-0 overflow-hidden"><div className="scanline sweep h-1/2 w-full" /></div>}
            <div className="relative flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={cx('flex h-9 w-9 items-center justify-center border', a.state === 'OFFLINE' ? 'border-line text-dim' : 'border-cyan/40 bg-cyan/[0.07] text-cyan')}><Cpu size={16} strokeWidth={1.5} /></div>
                <div>
                  <div className="text-[14px] font-medium text-fg">{a.name}</div>
                  <div className="text-[11.5px] text-muted">{a.role}</div>
                </div>
              </div>
              <Badge tone={STATE_TONE[a.state]}>{a.state}</Badge>
            </div>
            <div className="relative mt-4 grid grid-cols-3 gap-2 text-[11.5px]">
              <div><div className="label">Tasks</div><div className="num mt-0.5 text-[16px] text-fg">{a.tasks.toLocaleString('de-CH')}</div></div>
              <div><div className="label">Success</div><div className="num mt-0.5 text-[16px] text-green">{a.success}%</div></div>
              <div className="flex items-end justify-end"><Sparkline data={a.load} w={90} h={30} color={a.state === 'OFFLINE' ? '#5B6878' : '#00D9FF'} /></div>
            </div>
            <div className="relative mt-3 border-t border-line-soft pt-2.5">
              <div className="label mb-0.5">Last activity</div>
              <div className="truncate text-[12px] text-muted">{a.last}</div>
            </div>
            <div className="relative mt-3 flex gap-2">
              <Btn variant="outline" icon={a.state === 'OFFLINE' ? Play : Pause} onClick={() => toggle(a.id)}>{a.state === 'OFFLINE' ? 'Resume' : 'Pause'}</Btn>
              <Btn variant="ghost" icon={Power} onClick={() => toast(`${a.name}: health check passed (simulated)`, 'green')}>Health check</Btn>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
