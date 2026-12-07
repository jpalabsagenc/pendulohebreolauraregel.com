import { useStore } from '../store/AppStore';
import { Card, Empty, PageHead, Person, Badge } from '../components/ui';
import { Icon } from '../components/Icon';
import { AiStatus } from '../components/AiStatus';
import { useEditor, type Field } from '../components/EntityForm';
import type { Automation } from '../data/types';

const stateColor: Record<string, string> = { Idea: '#a9a6a0', 'Diseño': '#60a5fa', Prototipo: '#f59e0b', 'En pruebas': '#c084fc', Activa: '#34d399', Pausada: '#75726d' };

const fields: Field[] = [
  { key: 'name', label: 'Automatización', type: 'text', required: true, wide: true },
  { key: 'ownerId', label: 'Responsable', type: 'employee' },
  { key: 'state', label: 'Estado', type: 'select', options: Object.keys(stateColor) },
  { key: 'description', label: 'Qué hace y qué necesita', type: 'textarea' },
];

export function AI() {
  const { data } = useStore();
  const ed = useEditor<Automation>({ col: 'automations', noun: 'automatización', fields, blank: () => ({ name: '', ownerId: 'emma', state: 'Idea', description: '' }), prefix: 'ai' });
  return (
    <div className="page">
      <PageHead
        title="Inteligencia artificial"
        desc="Laboratorio de Emma y Jack: ideas y diseño de asistentes y automatizaciones para la agencia y sus clientes."
        actions={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Nueva automatización</button>}
        sim={false}
      />
      <div className="card" style={{ borderColor: 'rgba(245,158,11,.35)', background: 'rgba(245,158,11,.05)', marginBottom: 16 }}>
        <div className="row wrap" style={{ gap: 12, alignItems: 'flex-start' }}>
          <Icon name="bolt" size={20} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <b>Qué hace la IA hoy</b>
            <div className="muted">
              Los 13 miembros del equipo son agentes de IA (Claude) que responden por escrito en «Conversaciones» y «Dar órdenes», cada uno con su puesto. Todavía no envían correos, no publican ni acceden a herramientas externas: eso se añadirá por etapas y siempre con tu aprobación.
            </div>
          </div>
          <AiStatus />
        </div>
      </div>
      {data.automations.length === 0 && <Card><Empty text="Aquí apuntaréis las automatizaciones que queréis construir." action={<button className="btn primary" onClick={() => ed.openNew()}><Icon name="plus" /> Añadir idea</button>} /></Card>}
      <div className="grid g-auto">
        {data.automations.map((f) => (
          <Card key={f.id} onClick={() => ed.openEdit(f)}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <Badge color={stateColor[f.state]}>{f.state}</Badge>
              {f.state !== 'Activa' && <span className="badge"><Icon name="lock" size={12} /> No ejecuta acciones</span>}
            </div>
            <div style={{ fontWeight: 700, fontSize: 16, margin: '12px 0 4px' }}>{f.name}</div>
            <p className="muted" style={{ marginTop: 0, whiteSpace: 'pre-wrap' }}>{f.description}</p>
            <Person id={f.ownerId} />
          </Card>
        ))}
      </div>
      <Card title="Principios de trabajo" className="mt">
        <ul className="clean">
          <li>Toda acción externa (publicar, enviar, pagar, desplegar) pasa por una aprobación humana.</li>
          <li>Cada agente tiene permisos limitados a su departamento.</li>
          <li>Registro de actividad completo y revisable por la dirección.</li>
          <li>Credenciales guardadas fuera del código y nunca visibles en la interfaz.</li>
        </ul>
      </Card>
      {ed.modal}
    </div>
  );
}
