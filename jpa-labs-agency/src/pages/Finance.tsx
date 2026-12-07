import { useState } from 'react';
import { useLookups, useStore } from '../store/AppStore';
import { Card, Empty, Kpi, MiniBars, PageHead, Progress, Tone, eur, fdate, today } from '../components/ui';
import { Icon } from '../components/Icon';
import { useEditor, type Field } from '../components/EntityForm';
import { lastMonths } from './Marketing';
import type { Expense, Invoice } from '../data/types';

const CATEGORIES: Expense['category'][] = ['Herramientas y software', 'Publicidad', 'Producción y material', 'Oficina y servicios', 'Personal', 'Impuestos', 'Otros'];

const invoiceFields: Field[] = [
  { key: 'number', label: 'Número', type: 'text', required: true },
  { key: 'clientId', label: 'Cliente', type: 'client', placeholder: 'Selecciona un cliente' },
  { key: 'concept', label: 'Concepto', type: 'text', wide: true },
  { key: 'amount', label: 'Importe (€)', type: 'number', min: 0, required: true },
  { key: 'status', label: 'Estado', type: 'select', options: ['pendiente', 'pagada', 'vencida'] },
  { key: 'date', label: 'Fecha de emisión', type: 'date' },
  { key: 'dueDate', label: 'Vencimiento', type: 'date' },
];

const expenseFields: Field[] = [
  { key: 'concept', label: 'Concepto', type: 'text', required: true, wide: true },
  { key: 'category', label: 'Categoría', type: 'select', options: CATEGORIES },
  { key: 'amount', label: 'Importe (€)', type: 'number', min: 0, required: true },
  { key: 'date', label: 'Fecha', type: 'date' },
];

const plusDays = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

export function Finance() {
  const { data } = useStore();
  const { clientById } = useLookups();
  const [tab, setTab] = useState<'facturas' | 'gastos'>('facturas');
  const nextNumber = () => `F-${new Date().getFullYear()}-${String(data.invoices.length + 1).padStart(3, '0')}`;
  const inv = useEditor<Invoice>({
    col: 'invoices',
    noun: 'factura',
    fields: invoiceFields,
    blank: () => ({ number: nextNumber(), clientId: data.clients[0]?.id ?? '', concept: '', amount: 0, status: 'pendiente', date: today(), dueDate: plusDays(15) }),
    prefix: 'i',
  });
  const exp = useEditor<Expense>({
    col: 'expenses',
    noun: 'gasto',
    fields: expenseFields,
    blank: () => ({ concept: '', category: 'Herramientas y software', amount: 0, date: today() }),
    prefix: 'e',
  });

  const months = lastMonths();
  const thisMonth = months[months.length - 1].key;
  const revenue = months.map((m) => data.invoices.filter((i) => i.date?.startsWith(m.key)).reduce((s, i) => s + (i.amount || 0), 0));
  const spend = months.map((m) => data.expenses.filter((e) => e.date?.startsWith(m.key)).reduce((s, e) => s + (e.amount || 0), 0));
  const rev = revenue[revenue.length - 1];
  const exps = spend[spend.length - 1];
  const margin = rev ? Math.round(((rev - exps) / rev) * 100) : null;
  const unpaid = data.invoices.filter((i) => i.status !== 'pagada');
  const overdue = data.invoices.filter((i) => i.status === 'vencida' || (i.status === 'pendiente' && i.dueDate && i.dueDate < today()));
  const monthExp = data.expenses.filter((e) => e.date?.startsWith(thisMonth));
  const byCat = CATEGORIES.map((c) => ({ label: c, value: monthExp.filter((e) => e.category === c).reduce((s, e) => s + (e.amount || 0), 0) })).filter((x) => x.value > 0);
  const totalCat = byCat.reduce((s, x) => s + x.value, 0);

  return (
    <div className="page">
      <PageHead
        title="Finanzas"
        desc="Facturación y gastos supervisados por Daniel. Registro interno: no hay conexión bancaria ni contable, y la app no emite facturas oficiales."
        actions={
          <>
            <button className="btn" onClick={() => exp.openNew()}><Icon name="plus" /> Gasto</button>
            <button className="btn primary" onClick={() => inv.openNew()}><Icon name="plus" /> Factura</button>
          </>
        }
      />
      <div className="grid g-4">
        <Kpi label="Facturado este mes" value={eur(rev)} />
        <Kpi label="Gastos este mes" value={eur(exps)} />
        <Kpi label="Margen" value={margin === null ? '—' : `${margin} %`} hint="Este mes" />
        <Kpi label="Pendiente de cobro" value={eur(unpaid.reduce((s, i) => s + (i.amount || 0), 0))} hint={overdue.length ? `${overdue.length} vencida${overdue.length > 1 ? 's' : ''}` : 'Sin facturas vencidas'} />
      </div>
      <div className="grid g-3 mt">
        <Card title="Ingresos y gastos" sub="Últimos 6 meses" className="span-2">
          <MiniBars labels={months.map((m) => m.label)} series={[
            { name: 'Facturado', color: '#d4d4d6', values: revenue },
            { name: 'Gastos', color: '#a7744f', values: spend },
          ]} />
        </Card>
        <Card title="Gastos por categoría" sub="Este mes">
          <div className="col">
            {byCat.map((e) => (
              <div key={e.label}>
                <div className="row" style={{ justifyContent: 'space-between' }}><span className="muted">{e.label}</span><b>{eur(e.value)}</b></div>
                <div style={{ marginTop: 5 }}><Progress value={(e.value / totalCat) * 100} /></div>
              </div>
            ))}
            {byCat.length === 0 && <div className="empty">Sin gastos este mes.</div>}
          </div>
        </Card>
      </div>
      <Card className="mt">
        <div className="tabs" style={{ marginBottom: 12 }}>
          <button className={tab === 'facturas' ? 'on' : ''} onClick={() => setTab('facturas')}>Facturas ({data.invoices.length})</button>
          <button className={tab === 'gastos' ? 'on' : ''} onClick={() => setTab('gastos')}>Gastos ({data.expenses.length})</button>
        </div>
        {tab === 'facturas' ? (
          data.invoices.length === 0 ? (
            <Empty text="Sin facturas registradas." action={<button className="btn primary" onClick={() => inv.openNew()}><Icon name="plus" /> Registrar factura</button>} />
          ) : (
            <div className="table-wrap">
              <table className="tbl">
                <thead><tr><th>Número</th><th>Cliente</th><th>Concepto</th><th>Fecha</th><th>Importe</th><th>Estado</th></tr></thead>
                <tbody>
                  {[...data.invoices].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).map((i) => (
                    <tr key={i.id} className="click" onClick={() => inv.openEdit(i)}>
                      <td><b>{i.number}</b></td>
                      <td>{clientById[i.clientId]?.name ?? '—'}</td>
                      <td className="muted">{i.concept}</td>
                      <td className="faint">{fdate(i.date)}</td>
                      <td>{eur(i.amount || 0)}</td>
                      <td><Tone v={i.status === 'pendiente' && i.dueDate && i.dueDate < today() ? 'vencida' : i.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : data.expenses.length === 0 ? (
          <Empty text="Sin gastos registrados." action={<button className="btn primary" onClick={() => exp.openNew()}><Icon name="plus" /> Registrar gasto</button>} />
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Concepto</th><th>Categoría</th><th>Fecha</th><th>Importe</th></tr></thead>
              <tbody>
                {[...data.expenses].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')).map((e) => (
                  <tr key={e.id} className="click" onClick={() => exp.openEdit(e)}>
                    <td><b>{e.concept}</b></td>
                    <td className="muted">{e.category}</td>
                    <td className="faint">{fdate(e.date)}</td>
                    <td>{eur(e.amount || 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {inv.modal}
      {exp.modal}
    </div>
  );
}
