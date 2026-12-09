import React, { useState, useEffect } from 'react';
import { api } from '../api';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

export default function SaleDetailScreen({ id, onNavigate }) {
  const [sale, setSale] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/sale/${id}`).then(setSale).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!sale) return <div style={{ padding: 16 }}><p>Venta no encontrada.</p><button className="btn btn-primary" onClick={() => onNavigate(null)}>← Volver</button></div>;

  return (
    <div>
      <div className="page-header">
        <h1>Venta #{sale._id.slice(-6)}</h1>
        <button className="btn btn-outline" onClick={() => onNavigate(null)}>← Volver</button>
      </div>
      <div style={{ padding: 16, maxWidth: 600 }}>
        <div style={{ background: 'var(--color-white)', borderRadius: 10, padding: 16, marginBottom: 16 }}>
          <p><strong>Fecha:</strong> {new Date(sale.date).toLocaleString()}</p>
          <p><strong>Cliente:</strong> {sale.customer?.name || '-'}</p>
          <p><strong>Vendedor:</strong> {sale.user?.fullName || '-'}</p>
          <p><strong>Estado:</strong> <StatusBadge status={sale.status} /></p>
          {sale.notes && <p><strong>Notas:</strong> {sale.notes}</p>}
        </div>
        <table className="table">
          <thead><tr><th>Producto</th><th>SKU</th><th>Precio</th><th>Cant.</th><th>Subtotal</th></tr></thead>
          <tbody>
            {sale.items?.map((item, idx) => (
              <tr key={idx}>
                <td>{item.product?.name || '-'}</td>
                <td>{item.product?.sku || '-'}</td>
                <td>${item.price?.toLocaleString()}</td>
                <td>{item.quantity}</td>
                <td>${item.subtotal?.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ textAlign: 'right', fontSize: 20, fontWeight: 700, marginTop: 16 }}>
          Total: ${sale.total?.toLocaleString()}
        </div>
      </div>
    </div>
  );
}
