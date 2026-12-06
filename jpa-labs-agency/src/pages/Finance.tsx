import { finance, clientById } from '../data/mock';
import { Card, Kpi, MiniBars, PageHead, Progress, Tone, eur, fdate } from '../components/ui';

export function Finance() {
  const totalExp = finance.expenseBreakdown.reduce((s, x) => s + x.value, 0);
  const pending = finance.invoices.filter((i) => i.status !== 'pagada').reduce((s, i) => s + i.amount, 0);
  return (
    <div className="page">
      <PageHead title="Finanzas" desc="Facturación, gastos y tesorería supervisados por Daniel. Cifras inventadas para la demo; no hay conexión bancaria ni contable." />
      <div className="grid g-4">
        <Kpi label="Ingresos noviembre" value={eur(finance.revenue[4])} trend={10} />
        <Kpi label="Gastos noviembre" value={eur(finance.expenses[4])} trend={7} />
        <Kpi label="Margen bruto" value="58 %" trend={2} />
        <Kpi label="Pendiente de cobro" value={eur(pending)} hint="Incluye 1 factura vencida" />
      </div>
      <div className="grid g-3 mt">
        <Card title="Ingresos y gastos" sub="*diciembre en curso" className="span-2">
          <MiniBars labels={finance.months} series={[
            { name: 'Ingresos', color: '#d4d4d6', values: finance.revenue },
            { name: 'Gastos', color: '#a7744f', values: finance.expenses },
          ]} />
        </Card>
        <Card title="Distribución de gastos" sub="Noviembre">
          <div className="col">
            {finance.expenseBreakdown.map((e) => (
              <div key={e.label}>
                <div className="row" style={{ justifyContent: 'space-between' }}><span className="muted">{e.label}</span><b>{eur(e.value)}</b></div>
                <div style={{ marginTop: 5 }}><Progress value={(e.value / totalExp) * 100} /></div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <Card title="Facturas" className="mt">
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Número</th><th>Cliente</th><th>Fecha</th><th>Importe</th><th>Estado</th></tr></thead>
            <tbody>
              {finance.invoices.map((i) => (
                <tr key={i.id}>
                  <td><b>{i.id}</b></td>
                  <td>{clientById[i.clientId].name}</td>
                  <td className="faint">{fdate(i.date)}</td>
                  <td>{eur(i.amount)}</td>
                  <td><Tone v={i.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
