/**
 * Formulario genérico para crear y editar registros (clientes, proyectos, tareas…).
 * Cada pantalla describe sus campos y este componente pinta el formulario en una ventana.
 */
import { useEffect, useState, type FormEvent } from 'react';
import { employees } from '../data/employees';
import { departments } from '../data/departments';
import { useStore } from '../store/AppStore';
import { Icon } from './Icon';

type Opt = string | { value: string; label: string };

export interface Field {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'date' | 'select' | 'employee' | 'client' | 'project' | 'departments' | 'email' | 'tel' | 'url';
  options?: Opt[];
  required?: boolean;
  placeholder?: string;
  min?: number;
  max?: number;
  /** Ocupa toda la fila (por defecto, los textos largos). */
  wide?: boolean;
  hint?: string;
}

type Values = Record<string, unknown>;

const optValue = (o: Opt) => (typeof o === 'string' ? o : o.value);
const optLabel = (o: Opt) => (typeof o === 'string' ? o.charAt(0).toUpperCase() + o.slice(1) : o.label);

export function EntityModal({
  title,
  fields,
  initial,
  onSave,
  onDelete,
  onClose,
  saveLabel = 'Guardar',
}: {
  title: string;
  fields: Field[];
  initial: Values;
  onSave: (v: Values) => void;
  onDelete?: () => void;
  onClose: () => void;
  saveLabel?: string;
}) {
  const { data } = useStore();
  const [v, setV] = useState<Values>(initial);
  const [confirmDel, setConfirmDel] = useState(false);
  const set = (k: string, val: unknown) => setV((p) => ({ ...p, [k]: val }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const missing = fields.filter((f) => f.required && (v[f.key] === undefined || v[f.key] === '' || (Array.isArray(v[f.key]) && (v[f.key] as unknown[]).length === 0)));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (missing.length) return;
    const out: Values = { ...v };
    for (const f of fields) {
      if (f.type === 'number') out[f.key] = Number(v[f.key] ?? 0) || 0;
      else if (typeof out[f.key] === 'string') out[f.key] = (out[f.key] as string).trim();
    }
    onSave(out);
  };

  const input = (f: Field) => {
    const val = v[f.key];
    const common = { id: `f-${f.key}`, className: 'input', required: f.required, placeholder: f.placeholder };
    switch (f.type) {
      case 'textarea':
        return <textarea {...common} className="input area" rows={4} value={String(val ?? '')} onChange={(e) => set(f.key, e.target.value)} />;
      case 'number':
        return <input {...common} type="number" inputMode="decimal" min={f.min} max={f.max} step="any" value={val === undefined ? '' : String(val)} onChange={(e) => set(f.key, e.target.value)} />;
      case 'select':
      case 'employee':
      case 'client':
      case 'project': {
        const opts: Opt[] =
          f.type === 'employee'
            ? employees.map((e) => ({ value: e.id, label: `${e.name} · ${e.role}` }))
            : f.type === 'client'
              ? [{ value: '', label: f.placeholder ?? 'Sin cliente (interno)' }, ...data.clients.map((c) => ({ value: c.id, label: c.name }))]
              : f.type === 'project'
                ? [{ value: '', label: f.placeholder ?? 'Sin proyecto' }, ...data.projects.map((p) => ({ value: p.id, label: p.name }))]
                : (f.options ?? []);
        return (
          <select {...common} value={String(val ?? '')} onChange={(e) => set(f.key, e.target.value)}>
            {opts.map((o) => <option key={optValue(o)} value={optValue(o)}>{optLabel(o)}</option>)}
          </select>
        );
      }
      case 'departments': {
        const sel = (val as string[] | undefined) ?? [];
        return (
          <div className="row wrap" style={{ gap: 6 }}>
            {departments.map((d) => {
              const on = sel.includes(d.id);
              return (
                <button
                  type="button"
                  key={d.id}
                  className={`chip-btn ${on ? 'on' : ''}`}
                  style={on ? { borderColor: d.color, color: d.color } : undefined}
                  onClick={() => set(f.key, on ? sel.filter((x) => x !== d.id) : [...sel, d.id])}
                >
                  {d.short}
                </button>
              );
            })}
          </div>
        );
      }
      default:
        return <input {...common} type={f.type} value={String(val ?? '')} onChange={(e) => set(f.key, e.target.value)} />;
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit} role="dialog" aria-modal="true" aria-label={title}>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar"><Icon name="x" /></button>
        </div>
        <div className="form-grid">
          {fields.map((f) => (
            <label key={f.key} className={`field ${f.wide || f.type === 'textarea' || f.type === 'departments' ? 'wide' : ''}`} htmlFor={`f-${f.key}`}>
              <span className="sec-title" style={{ margin: 0 }}>{f.label}{f.required && ' *'}</span>
              {input(f)}
              {f.hint && <span className="faint" style={{ fontSize: 12 }}>{f.hint}</span>}
            </label>
          ))}
        </div>
        <div className="row" style={{ justifyContent: 'space-between', marginTop: 18, gap: 8 }}>
          {onDelete ? (
            confirmDel ? (
              <div className="row" style={{ gap: 6 }}>
                <span className="faint">¿Seguro?</span>
                <button type="button" className="btn bad sm" onClick={onDelete}>Sí, borrar</button>
                <button type="button" className="btn ghost sm" onClick={() => setConfirmDel(false)}>No</button>
              </div>
            ) : (
              <button type="button" className="btn ghost sm" onClick={() => setConfirmDel(true)}><Icon name="trash" /> Borrar</button>
            )
          ) : <span />}
          <div className="row" style={{ gap: 8 }}>
            <button type="button" className="btn ghost" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn primary" disabled={missing.length > 0}><Icon name="check" /> {saveLabel}</button>
          </div>
        </div>
      </form>
    </div>
  );
}

/**
 * Atajo para las pantallas: abre el formulario para crear o editar un registro de una colección
 * y lo guarda en el almacén (y en la base de datos en modo real).
 */
export function useEditor<T extends { id: string }>(opts: {
  col: Parameters<ReturnType<typeof useStore>['put']>[0];
  noun: string;
  fields: Field[];
  blank: () => Omit<T, 'id'>;
  prefix: string;
  onSaved?: (item: T, created: boolean) => void;
}) {
  const { put, remove, toast } = useStore();
  const [editing, setEditing] = useState<{ item: Partial<T>; isNew: boolean } | null>(null);

  const openNew = (preset?: Partial<T>) => setEditing({ item: { ...opts.blank(), ...preset } as Partial<T>, isNew: true });
  const openEdit = (item: T) => setEditing({ item, isNew: false });

  const modal = editing && (
    <EntityModal
      title={editing.isNew ? `Nuevo: ${opts.noun}` : `Editar: ${opts.noun}`}
      fields={opts.fields}
      initial={editing.item as Values}
      onClose={() => setEditing(null)}
      onDelete={
        editing.isNew
          ? undefined
          : () => {
              remove(opts.col, editing.item.id!);
              toast(`Borrado: ${opts.noun}.`);
              setEditing(null);
            }
      }
      onSave={(values) => {
        const id = editing.item.id ?? `${opts.prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        const item = { ...editing.item, ...values, id } as T;
        put(opts.col, item as never);
        toast(editing.isNew ? `Creado: ${opts.noun}.` : 'Cambios guardados.');
        opts.onSaved?.(item, editing.isNew);
        setEditing(null);
      }}
    />
  );
  return { openNew, openEdit, modal };
}
