import React, { useState, useEffect } from 'react';
import { api } from '../api';
import LoadingSpinner from '../components/LoadingSpinner';
import StockBadge from '../components/StockBadge';

export default function ProductFormScreen({ id, onNavigate }) {
  const [form, setForm] = useState({ name: '', description: '', price: '', stock: '', sku: '', category: '' });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/category?limit=100').then(r => setCategories(r.data || r)).catch(() => {});
    if (id) {
      api.get(`/product/${id}`).then(data => setForm({
        name: data.name, description: data.description || '',
        price: String(data.price), stock: String(data.stock),
        sku: data.sku, category: data.category?._id || data.category || '',
      })).catch(() => {}).finally(() => setLoading(false));
    }
  }, [id]);

  const update = (key, value) => setForm({ ...form, [key]: value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const body = { ...form, price: Number(form.price), stock: Number(form.stock) };
      if (id) await api.patch(`/product/${id}`, body);
      else await api.post('/product', body);
      onNavigate(null);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <h1>{id ? 'Editar' : 'Crear'} Producto</h1>
        <button className="btn btn-outline" onClick={() => onNavigate(null)}>← Volver</button>
      </div>
      <div style={{ padding: 16, maxWidth: 500 }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label>Nombre</label><input value={form.name} onChange={e => update('name', e.target.value)} required /></div>
          <div className="form-group"><label>SKU</label><input value={form.sku} onChange={e => update('sku', e.target.value)} required /></div>
          <div className="form-group"><label>Categoría</label>
            <select value={form.category} onChange={e => update('category', e.target.value)} required>
              <option value="">Seleccionar...</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Precio</label><input type="number" value={form.price} onChange={e => update('price', e.target.value)} required min="0" /></div>
          <div className="form-group"><label>Stock</label><input type="number" value={form.stock} onChange={e => update('stock', e.target.value)} min="0" /></div>
          <div className="form-group"><label>Descripción</label><textarea value={form.description} onChange={e => update('description', e.target.value)} rows={3} /></div>
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-success" type="submit" disabled={saving} style={{ marginTop: 8 }}>
            {saving ? 'Guardando...' : (id ? 'Actualizar' : 'Crear')}
          </button>
        </form>
      </div>
    </div>
  );
}
