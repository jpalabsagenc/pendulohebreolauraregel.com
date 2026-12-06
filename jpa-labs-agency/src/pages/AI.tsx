import { aiFlows } from '../data/mock';
import { Card, PageHead, Person, Badge } from '../components/ui';
import { Icon } from '../components/Icon';

const stateColor: Record<string, string> = { Idea: '#a9a6a0', 'Diseño': '#60a5fa', Planificación: '#c084fc', Prototipo: '#f59e0b' };

export function AI() {
  return (
    <div className="page">
      <PageHead title="Inteligencia artificial" desc="Laboratorio de Emma y Jack. Aquí se diseñan asistentes y automatizaciones; en esta demo ninguno está en funcionamiento." />
      <div className="card" style={{ borderColor: 'rgba(245,158,11,.35)', background: 'rgba(245,158,11,.05)', marginBottom: 16 }}>
        <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
          <Icon name="bolt" size={20} />
          <div>
            <b>Transparencia</b>
            <div className="muted">Los 13 empleados de esta demo son personajes simulados. No hay modelos de IA, agentes ni automatizaciones conectados todavía; esta pantalla muestra cómo se gestionarían cuando se desarrollen.</div>
          </div>
        </div>
      </div>
      <div className="grid g-auto">
        {aiFlows.map((f) => (
          <Card key={f.id}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <Badge color={stateColor[f.state]}>{f.state}</Badge>
              <span className="badge"><Icon name="lock" size={12} /> Inactivo</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: 16, margin: '12px 0 4px' }}>{f.name}</div>
            <p className="muted" style={{ marginTop: 0 }}>{f.description}</p>
            <Person id={f.ownerId} />
          </Card>
        ))}
      </div>
      <Card title="Principios de trabajo previstos" className="mt">
        <ul className="clean">
          <li>Toda acción externa (publicar, enviar, pagar, desplegar) pasará por una aprobación humana.</li>
          <li>Cada agente tendrá permisos limitados a su departamento.</li>
          <li>Registro de actividad completo y revisable por la dirección.</li>
          <li>Credenciales guardadas fuera del código y nunca visibles en la interfaz.</li>
        </ul>
      </Card>
    </div>
  );
}
