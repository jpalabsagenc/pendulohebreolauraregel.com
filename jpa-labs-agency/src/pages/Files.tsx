import { useState } from 'react';
import { files } from '../data/mock';
import { employeeById } from '../data/employees';
import { useStore } from '../store/AppStore';
import { Card, PageHead, fdate } from '../components/ui';
import { Icon } from '../components/Icon';

const typeIcon: Record<string, string> = { doc: 'doc', img: 'eye', video: 'video', sheet: 'finance', pdf: 'doc', code: 'web', zip: 'files' };
const typeColor: Record<string, string> = { doc: '#60a5fa', img: '#f472b6', video: '#fb923c', sheet: '#34d399', pdf: '#f87171', code: '#a78bfa', zip: '#a9a6a0' };

export function Files() {
  const { dispatch } = useStore();
  const folders = ['Todas', ...new Set(files.map((f) => f.folder))];
  const [folder, setFolder] = useState('Todas');
  const list = files.filter((f) => folder === 'Todas' || f.folder === folder);
  return (
    <div className="page">
      <PageHead
        title="Archivos"
        desc="Repositorio de documentos y recursos de los proyectos. Los archivos son nombres de ejemplo; no hay almacenamiento real conectado."
        actions={<button className="btn primary" onClick={() => dispatch({ type: 'toast', text: 'La subida de archivos llegará con el almacenamiento real (fase 2).' })}><Icon name="upload" /> Subir archivo</button>}
      />
      <div className="grid g-3" style={{ gridTemplateColumns: 'minmax(180px, 240px) 1fr' }}>
        <Card title="Carpetas">
          <div className="col" style={{ gap: 2 }}>
            {folders.map((f) => (
              <button key={f} className="btn ghost" style={{ justifyContent: 'flex-start', border: 0, background: f === folder ? 'var(--surface-3)' : 'transparent' }} onClick={() => setFolder(f)}>
                <Icon name="files" /> {f}
              </button>
            ))}
          </div>
        </Card>
        <Card title={folder} sub={`${list.length} archivos`}>
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Nombre</th><th>Carpeta</th><th>Propietario</th><th>Tamaño</th><th>Modificado</th></tr></thead>
              <tbody>
                {list.map((f) => (
                  <tr key={f.id}>
                    <td><span className="row"><span style={{ color: typeColor[f.type] }}><Icon name={typeIcon[f.type]} size={18} /></span><b style={{ fontWeight: 550 }}>{f.name}</b></span></td>
                    <td className="muted">{f.folder}</td>
                    <td className="muted">{employeeById[f.ownerId].name}</td>
                    <td className="faint">{f.size}</td>
                    <td className="faint">{fdate(f.updated)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
