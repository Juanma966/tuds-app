import React, { useState } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import LoadingSpinner from './components/LoadingSpinner';
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import DashboardScreen from './screens/DashboardScreen';
import ListScreen from './screens/ListScreen';
import FormScreen from './screens/FormScreen';
import ProductFormScreen from './screens/ProductFormScreen';
import SaleCreateScreen from './screens/SaleCreateScreen';
import SaleDetailScreen from './screens/SaleDetailScreen';
import StatusBadge from './components/StatusBadge';

const menu = [
  { label: '📊 Dashboard', screen: 'dashboard', roles: ['admin', 'vendedor', 'empleado'] },
  { label: '🔖 Tipos Usuario', screen: 'userTypes', roles: ['admin'] },
  { label: '👤 Usuarios', screen: 'users', roles: ['admin'] },
  { label: '🏷️ Categorías', screen: 'categories', roles: ['admin', 'vendedor'] },
  { label: '📦 Productos', screen: 'products', roles: ['admin', 'vendedor'] },
  { label: '👥 Clientes', screen: 'customers', roles: ['admin', 'vendedor'] },
  { label: '🛒 Ventas', screen: 'sales', roles: ['admin', 'vendedor'] },
  { label: '➕ Nueva Venta', screen: 'saleCreate', roles: ['admin', 'vendedor'] },
];

const listConfigs = {
  userTypes: { endpoint: '/user-type', title: 'Tipos de Usuario', idKey: '_id', formEndpoint: 'userTypeForm', fields: [{ key: 'name', label: 'Nombre' }, { key: 'description', label: 'Descripción' }] },
  users: { endpoint: '/user', title: 'Usuarios', idKey: 'uuid', formEndpoint: 'userForm', fields: [{ key: 'username', label: 'Usuario' }, { key: 'fullName', label: 'Nombre' }, { key: 'email', label: 'Email' }, { key: 'roles', label: 'Roles', render: (v) => v?.join(', ') || '-' }, { key: 'status', label: 'Estado', render: (v) => <StatusBadge status={v} /> }] },
  categories: { endpoint: '/category', title: 'Categorías', idKey: '_id', formEndpoint: 'categoryForm', fields: [{ key: 'name', label: 'Nombre' }, { key: 'description', label: 'Descripción' }] },
  customers: { endpoint: '/customer', title: 'Clientes', idKey: '_id', formEndpoint: 'customerForm', fields: [{ key: 'name', label: 'Nombre' }, { key: 'phone', label: 'Teléfono' }, { key: 'email', label: 'Email' }] },
  products: { endpoint: '/product', title: 'Productos', idKey: '_id', formEndpoint: 'productForm', fields: [{ key: 'sku', label: 'SKU' }, { key: 'name', label: 'Nombre' }, { key: 'category', label: 'Categoría', render: (v) => v?.name || '-' }, { key: 'price', label: 'Precio', render: (v) => `$${v?.toLocaleString()}` }, { key: 'stock', label: 'Stock', render: (v) => { if (v <= 0) return <span className="badge badge-red">0</span>; if (v <= 10) return <span className="badge badge-yellow">{v}</span>; return <span className="badge badge-green">{v}</span>; } }] },
  sales: { endpoint: '/sale', title: 'Ventas', idKey: '_id', formEndpoint: 'saleDetail', fields: [{ key: '_id', label: 'ID', render: (v) => <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>#{v?.slice(-6)}</span> }, { key: 'date', label: 'Fecha', render: (v) => new Date(v).toLocaleDateString() }, { key: 'customer', label: 'Cliente', render: (v) => v?.name || '-' }, { key: 'total', label: 'Total', render: (v) => `$${v?.toLocaleString()}` }, { key: 'status', label: 'Estado', render: (v) => <StatusBadge status={v} /> }] },
};

const formConfigs = {
  userTypeForm: { endpoint: '/user-type', title: 'Tipo de Usuario', fields: [{ key: 'name', label: 'Nombre', required: true }, { key: 'description', label: 'Descripción' }] },
  userForm: { endpoint: '/user', title: 'Usuario', fields: [{ key: 'username', label: 'Usuario', required: true }, { key: 'fullName', label: 'Nombre completo', required: true }, { key: 'email', label: 'Email', type: 'email' }, { key: 'password', label: 'Contraseña', type: 'password' }] },
  categoryForm: { endpoint: '/category', title: 'Categoría', fields: [{ key: 'name', label: 'Nombre', required: true }, { key: 'description', label: 'Descripción' }] },
  customerForm: { endpoint: '/customer', title: 'Cliente', fields: [{ key: 'name', label: 'Nombre', required: true }, { key: 'phone', label: 'Teléfono' }, { key: 'email', label: 'Email', type: 'email' }, { key: 'address', label: 'Dirección' }, { key: 'city', label: 'Ciudad' }, { key: 'document', label: 'Documento' }] },
};

function AppContent() {
  const { user, loading, logout } = useAuth();
  const [authScreen, setAuthScreen] = useState('login');
  const [screen, setScreen] = useState('dashboard');
  const [detailId, setDetailId] = useState(null);
  const userRoles = user?.roles || [];

  if (loading) return <LoadingSpinner />;

  if (!user) {
    return authScreen === 'login'
      ? <LoginScreen onSwitch={() => setAuthScreen('signup')} />
      : <SignupScreen onSwitch={() => setAuthScreen('login')} />;
  }

  const navigate = (s, id = null) => {
    setScreen(s || 'dashboard');
    setDetailId(id);
  };

  const renderScreen = () => {
    if (listConfigs[screen]) {
      const cfg = listConfigs[screen];
      return <ListScreen key={screen} endpoint={cfg.endpoint} title={cfg.title} fields={cfg.fields} idKey={cfg.idKey} formEndpoint={cfg.formEndpoint} onNavigate={navigate} />;
    }
    if (formConfigs[screen]) {
      const cfg = formConfigs[screen];
      return <FormScreen key={screen + detailId} endpoint={cfg.endpoint} title={cfg.title} fields={cfg.fields} id={detailId} onNavigate={navigate} />;
    }
    switch (screen) {
      case 'dashboard': return <DashboardScreen onNavigate={navigate} />;
      case 'productForm': return <ProductFormScreen key={detailId} id={detailId} onNavigate={navigate} />;
      case 'saleCreate': return <SaleCreateScreen onNavigate={navigate} />;
      case 'saleDetail': return <SaleDetailScreen id={detailId} onNavigate={navigate} />;
      default: return <DashboardScreen onNavigate={navigate} />;
    }
  };

  return (
    <div className="layout">
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="logo">🏪</div>
          <h2>Mercería</h2>
          <p>{user?.fullName || user?.username}</p>
        </div>
        <nav>
          {menu.filter(m => m.roles.some(r => userRoles.includes(r))).map(m => (
            <a key={m.screen} href="#" className={screen === m.screen ? 'active' : ''} onClick={e => { e.preventDefault(); navigate(m.screen); }}>{m.label}</a>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button onClick={logout}>🔓 Cerrar sesión</button>
        </div>
      </div>
      <div className="main-content">
        <ErrorBoundary key={screen + detailId}>
          {renderScreen()}
        </ErrorBoundary>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}
