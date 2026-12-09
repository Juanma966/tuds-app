import React, { useState, useEffect } from 'react';
import { api } from '../api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function FormScreen({ endpoint, title, fields, id, onNavigate, onSuccess }) {
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get(`${endpoint}/${id}`).then(data => setForm(data)).catch(() => {}).finally(() => setLoading(false));
  }, [endpoint, id]);

  const update = (key, value) => setForm({ ...form, [key]: value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (id) {
        await api.patch(`${endpoint}/${id}`, form);
      } else {
        await api.post(endpoint, form);
      }
      if (onSuccess) onSuccess(); else onNavigate(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <h1>{id ? 'Editar' : 'Crear'} {title}</h1>
        <button className="btn btn-outline" onClick={() => onNavigate(null)}>← Volver</button>
      </div>
      <div style={{ padding: 16, maxWidth: 500 }}>
        <form onSubmit={handleSubmit}>
          {fields.map(f => (
            <div className="form-group" key={f.key}>
              <label>{f.label}</label>
              {f.type === 'select' ? (
                <select value={form[f.key] || ''} onChange={e => update(f.key, e.target.value)} required={f.required}>
                  <option value="">Seleccionar...</option>
                  {f.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea value={form[f.key] || ''} onChange={e => update(f.key, e.target.value)} rows={3} />
              ) : (
                <input type={f.type || 'text'} value={form[f.key] || ''} onChange={e => update(f.key, e.target.value)} required={f.required} />
              )}
            </div>
          ))}
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-success" type="submit" disabled={saving} style={{ marginTop: 8 }}>
            {saving ? 'Guardando...' : (id ? 'Actualizar' : 'Crear')}
          </button>
        </form>
      </div>
    </div>
  );
}
