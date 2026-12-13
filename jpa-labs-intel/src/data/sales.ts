// Generadores de texto locales (simulan al agente de IA a partir de los datos demo).
import { topService, type Company } from './demo';

const fmt = (n: number) => `CHF ${Math.round(n).toLocaleString('de-CH')}`;

export function strategy(c: Company) {
  const main = c.pains[0];
  const svc = topService(c);
  const owner = c.people[0];
  return {
    summary: `${c.name} is a ${c.sub.toLowerCase()} business in ${c.city} (~${c.employees} people, ${c.model}). Digital maturity ${c.maturity}/100; strongest gap: ${main.problem.toLowerCase()}.`,
    pains: c.pains.map((p) => `${p.problem} (${p.certainty}, ${p.confidence}%)`),
    service: svc,
    angle: `Lead with lost revenue, not technology: “${main.impact}.”`,
    value: `${main.solution} for ${c.name}: fewer manual hours, faster answers, and a measurable pipeline within 30 days.`,
    opening: `Hi ${owner.name.split(' ')[0]}, I looked at how ${c.name} handles ${main.key === 'manualBooking' ? 'bookings' : main.key === 'staticContent' ? 'its content' : 'new enquiries'} and noticed one thing: ${main.evidence.charAt(0).toLowerCase() + main.evidence.slice(1)}. We help ${c.sub.toLowerCase()} companies fix exactly this with ${main.solution.toLowerCase()}. Would a 15-minute call next week be useful? If not, no follow-up from me.`,
    questions: [
      `How do most of your customers reach you today, and what happens outside office hours?`,
      `How many hours per week does your team spend on ${main.problem.toLowerCase().replace(/^no /, 'missing ')}?`,
      `What would have to change in 90 days for you to call this a success?`,
      `Who else is involved in a decision like this?`,
      `Have you tried to solve it before? What happened?`,
    ],
    objections: [
      { o: '“We don’t have budget right now.”', a: `Start with a fixed-scope pilot (${fmt(Math.round(c.deal * 0.35))}) tied to one metric.` },
      { o: '“We already use a tool for this.”', a: 'Keep it. We integrate with the current stack rather than replace it.' },
      { o: '“AI feels risky with customers.”', a: 'Every AI answer has a human hand-off, and nothing is sent without your approval.' },
    ],
    next: c.priority === 'HIGH' ? 'Send the personalised message today and book a discovery call this week.' : 'Warm up first: follow the company, engage with one post, then send the message in 3–5 days.',
  };
}

export function agentReply(c: Company, cmd: string): string {
  const s = strategy(c);
  const t = cmd.toLowerCase();
  if (/automation|opportunit/.test(t)) {
    const best = [...c.pains].sort((a, b) => b.severity * b.confidence - a.severity * a.confidence)[0];
    return `Biggest automation opportunity at ${c.name}: ${best.problem.toLowerCase()}.\n\nEvidence (${best.certainty}): ${best.evidence}.\nImpact: ${best.impact}.\nFix: ${best.solution} → ${best.service}.\nEstimated value: ${fmt(c.deal)} project + ${fmt(c.mrr)}/month.`;
  }
  if (/strategy|plan/.test(t)) {
    return `Sales strategy for ${c.name}\n\n1. Angle: ${s.angle}\n2. Offer: ${s.value}\n3. Entry point: ${c.people[0].title} (fictional persona ${c.people[0].name}).\n4. Next action: ${s.next}`;
  }
  if (/message|outreach|email|dm/.test(t)) {
    return `Draft outreach (review before sending — nothing is sent automatically):\n\n${s.opening}`;
  }
  if (/objection/.test(t)) {
    return s.objections.map((x) => `${x.o}\n→ ${x.a}`).join('\n\n');
  }
  if (/price|cost|budget|value/.test(t)) {
    return `Suggested investment for ${c.name}: ${fmt(c.deal)} one-off + ${fmt(c.mrr)}/month. First-year value ${fmt(c.deal + c.mrr * 12)}. Offer a pilot at ${fmt(Math.round(c.deal * 0.35))} if budget is the blocker.`;
  }
  if (/analy|summary|who/.test(t)) {
    return `${s.summary}\n\nPain points:\n• ${s.pains.join('\n• ')}\n\nOpportunity score ${c.score}/100 · priority ${c.priority}.`;
  }
  return `I can analyse ${c.name}, find its biggest automation opportunity, prepare a sales strategy, draft an outreach message, handle objections or estimate the deal value. Try one of the commands below.`;
}

export function proposal(c: Company) {
  const svc = topService(c);
  const pilot = Math.round(c.deal * 0.35);
  return {
    title: `${svc} for ${c.name}`,
    summary: `${c.name} loses time and revenue because ${c.pains[0].problem.toLowerCase()}. JPA LABS proposes ${c.pains[0].solution.toLowerCase()}, delivered in 6 weeks, with a clear metric for success.`,
    problems: c.pains.map((p) => `${p.problem} — ${p.impact}`),
    solution: c.pains.map((p) => p.solution),
    scope: ['Discovery workshop and process mapping', `Build and configure: ${c.pains[0].solution.toLowerCase()}`, 'Integration with the current stack (' + c.stack.slice(0, 2).join(', ') + ')', 'Team training and hand-over', '30 days of optimisation and support'],
    roadmap: [
      { w: 'Week 1', t: 'Discovery and success metric' },
      { w: 'Weeks 2–3', t: 'Build and integration' },
      { w: 'Week 4', t: 'Testing with real cases' },
      { w: 'Week 5', t: 'Launch' },
      { w: 'Week 6+', t: 'Measure and optimise' },
    ],
    impact: ['Fewer manual hours every week', 'Faster response to every enquiry', 'Visible pipeline and monthly reporting'],
    investment: [
      { k: 'Implementation (one-off)', v: fmt(c.deal) },
      { k: 'Optional pilot (first phase only)', v: fmt(pilot) },
      { k: 'Operation & optimisation', v: `${fmt(c.mrr)} / month` },
    ],
    next: ['Confirm scope in a 30-minute call', 'Sign the proposal', 'Kick-off within 5 working days'],
  };
}
