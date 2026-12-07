import { useRef, useState } from 'react';
import { employeeById } from '../data/employees';
import { useStore } from '../store/AppStore';
import { Card, Empty, PageHead, fdate, today } from '../components/ui';
import { Icon } from '../components/Icon';
import { blobUrl, deleteBlob, MAX_UPLOAD, uploadBlob } from '../services/data';
import type { FileItem } from '../data/types';

const typeIcon: Record<string, string> = { doc: 'doc', img: 'eye', video: 'video', sheet: 'finance', pdf: 'doc', code: 'web', zip: 'files', audio: 'mic' };
const typeColor: Record<string, string> = { doc: '#60a5fa', img: '#f472b6', video: '#fb923c', sheet: '#34d399', pdf: '#f87171', code: '#a78bfa', zip: '#a9a6a0', audio: '#22d3ee' };

function kindOf(f: File): FileItem['type'] {
  const n = f.name.toLowerCase();
  if (f.type.startsWith('image/')) return 'img';
  if (f.type.startsWith('video/')) return 'video';
  if (f.type.startsWith('audio/')) return 'audio';
  if (f.type === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
  if (/\.(xlsx?|csv|numbers|ods)$/.test(n)) return 'sheet';
  if (/\.(zip|rar|7z)$/.test(n)) return 'zip';
  if (/\.(html?|css|js|ts|json)$/.test(n)) return 'code';
  return 'doc';
}

export const prettySize = (b: number) => (b < 1024 ? `${b} B` : b < 1048576 ? `${Math.round(b / 1024)} KB` : `${(b / 1048576).toFixed(1).replace('.', ',')} MB`);

export function Files() {
  const { data, isDemo, put, remove, toast } = useStore();
  const files = data.files;
  const folders = ['Todas', ...new Set(files.map((f) => f.folder).filter(Boolean))];
  const [folder, setFolder] = useState('Todas');
  const [busy, setBusy] = useState(false);
  const [newFolder, setNewFolder] = useState('');
  const pick = useRef<HTMLInputElement>(null);
  const list = files.filter((f) => folder === 'Todas' || f.folder === folder);

  const upload = async (list: FileList | null) => {
    if (!list?.length) return;
    if (isDemo) {
      toast('En la demo no hay almacenamiento: los archivos se guardarán cuando conectes la base de datos.');
      return;
    }
    setBusy(true);
    const target = newFolder.trim() || (folder === 'Todas' ? 'General' : folder);
    for (const f of Array.from(list)) {
      if (f.size > MAX_UPLOAD) {
        toast(`«${f.name}» ocupa ${prettySize(f.size)}: el máximo es ${prettySize(MAX_UPLOAD)}. Para vídeos grandes, guarda un enlace en las notas del proyecto.`);
        continue;
      }
      try {
        const blobId = await uploadBlob(f);
        put('files', { id: `f${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name: f.name, type: kindOf(f), size: prettySize(f.size), ownerId: 'you', folder: target, updated: today(), blobId, mime: f.type });
        toast(`Subido: ${f.name}`);
      } catch {
        toast(`No se pudo subir «${f.name}». Inténtalo de nuevo.`);
      }
    }
    setBusy(false);
    setNewFolder('');
    if (pick.current) pick.current.value = '';
  };

  const del = (f: FileItem) => {
    if (!window.confirm(`¿Borrar «${f.name}»? No se puede deshacer.`)) return;
    remove('files', f.id);
    if (f.blobId) void deleteBlob(f.blobId).catch(() => undefined);
  };

  return (
    <div className="page">
      <PageHead
        title="Archivos"
        desc={`Documentos, imágenes y audios de la agencia, guardados de forma privada. Máximo ${prettySize(MAX_UPLOAD)} por archivo.`}
        actions={
          <>
            <input ref={pick} type="file" multiple hidden onChange={(e) => void upload(e.target.files)} />
            <button className="btn primary" disabled={busy} onClick={() => (isDemo ? void upload({ length: 1 } as FileList) : pick.current?.click())}><Icon name="upload" /> {busy ? 'Subiendo…' : 'Subir archivo'}</button>
          </>
        }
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
          <div className="sec-title mt">Subir a carpeta nueva</div>
          <input className="input" value={newFolder} onChange={(e) => setNewFolder(e.target.value)} placeholder="Nombre de la carpeta" />
        </Card>
        <Card title={folder} sub={`${list.length} archivos`}>
          {list.length === 0 ? (
            <Empty text="No hay archivos aquí." action={<button className="btn" onClick={() => pick.current?.click()} disabled={isDemo}><Icon name="upload" /> Subir el primero</button>} />
          ) : (
            <div className="table-wrap">
              <table className="tbl">
                <thead><tr><th>Nombre</th><th>Carpeta</th><th>Propietario</th><th>Tamaño</th><th>Modificado</th><th /></tr></thead>
                <tbody>
                  {list.map((f) => (
                    <tr key={f.id}>
                      <td>
                        <span className="row">
                          <span style={{ color: typeColor[f.type] }}><Icon name={typeIcon[f.type] as never} size={18} /></span>
                          {f.blobId ? <a href={blobUrl(f.blobId)} target="_blank" rel="noreferrer"><b style={{ fontWeight: 550 }}>{f.name}</b></a> : <b style={{ fontWeight: 550 }}>{f.name}</b>}
                        </span>
                      </td>
                      <td className="muted">{f.folder}</td>
                      <td className="muted">{employeeById[f.ownerId]?.name ?? 'Tú'}</td>
                      <td className="faint">{f.size}</td>
                      <td className="faint">{fdate(f.updated)}</td>
                      <td style={{ textAlign: 'right' }}>{!isDemo && <button className="btn sm ghost" onClick={() => del(f)} aria-label={`Borrar ${f.name}`}><Icon name="trash" /></button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
