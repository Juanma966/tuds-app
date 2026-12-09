import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function ListScreen({ endpoint, title, fields, idKey = '_id', formEndpoint, onNavigate }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });

  const load = useCallback(async (p = page) => {
    setLoading(true);
    try {
      const result = await api.get(`${endpoint}?page=${p}&limit=15`);
      setItems(result.data || result);
      setPagination({ total: result.total || 0, pages: result.pages || 1 });
    } catch {} finally { setLoading(false); }
  }, [endpoint, page]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`¿Eliminar "${name}"?`)) return;
    try { await api.delete(`${endpoint}/${id}`); load(); } catch (err) { alert(err.message); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <h1>{title} <span style={{ fontSize: 13, fontWeight: 400, opacity: 0.7 }}>({pagination.total})</span></h1>
        <button className="btn btn-outline" onClick={() => onNavigate(formEndpoint)}>+ Nuevo</button>
      </div>
      {items.length === 0 ? (
        <EmptyState message={`No hay ${title.toLowerCase()} registrados.`} actionLabel="Crear primero" onAction={() => onNavigate(formEndpoint)} />
      ) : (
        <div style={{ padding: 16 }}>
          <table className="table">
            <thead>
              <tr>
                {fields.map(f => <th key={f.key}>{f.label}</th>)}
                <th style={{ width: 100 }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item[idKey] || item._id}>
                  {fields.map(f => <td key={f.key}>{f.render ? f.render(item[f.key], item) : item[f.key] || '-'}</td>)}
                  <td>
                    <div className="actions">
                      <button className="btn btn-sm btn-primary" onClick={() => onNavigate(formEndpoint, item[idKey] || item._id)}>✏️</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(item[idKey] || item._id, item[fields[0].key])}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
              <button className="btn btn-sm btn-primary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Anterior</button>
              <span style={{ padding: '4px 12px', fontSize: 13, color: 'var(--color-text-muted)' }}>Página {page} de {pagination.pages}</span>
              <button className="btn btn-sm btn-primary" disabled={page >= pagination.pages} onClick={() => setPage(p => p + 1)}>Siguiente →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
