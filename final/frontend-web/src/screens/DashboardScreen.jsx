import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function DashboardScreen({ onNavigate }) {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/sale/stats').then(setStats).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const cards = stats ? [
    { label: 'Ventas', count: stats.salesCount, color: 'var(--color-primary)', icon: '🛒', screen: 'sales' },
    { label: 'Productos', count: stats.productsCount, color: 'var(--color-primary-soft)', icon: '📦', screen: 'products' },
    { label: 'Clientes', count: stats.customersCount, color: 'var(--color-lavender)', icon: '👥', screen: 'customers' },
    { label: 'Usuarios', count: stats.usersCount, color: 'var(--color-accent)', icon: '👤', screen: 'users' },
    { label: 'Categorías', count: stats.categoriesCount, color: 'var(--color-accent)', icon: '🏷️', screen: 'categories' },
    { label: 'Tipos User', count: stats.userTypesCount, color: 'var(--color-primary-dark)', icon: '🔖', screen: 'userTypes' },
  ] : [];

  return (
    <div>
      <div className="page-header">
        <h1>Hola, {user?.fullName || user?.username}</h1>
      </div>
      <div className="stat-grid">
        {cards.map(c => (
          <div key={c.label} className="stat-card" style={{ background: c.color, cursor: 'pointer' }} onClick={() => onNavigate(c.screen)}>
            <div className="icon">{c.icon}</div>
            <div className="count">{c.count}</div>
            <div className="label">{c.label}</div>
          </div>
        ))}
      </div>
      {stats?.latestSales?.length > 0 && (
        <>
          <h2 className="section-title">Últimas Ventas</h2>
          {stats.latestSales.map(sale => (
            <div key={sale._id} className="sale-item" onClick={() => onNavigate('saleDetail', sale._id)}>
              <span className="id">#{sale._id.slice(-6)}</span>
              <span className="info">{sale.customer?.name} — {new Date(sale.date).toLocaleDateString()}</span>
              <span className="total">${sale.total?.toLocaleString()}</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
