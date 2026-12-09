import React, { useState, useEffect } from 'react';
import { api } from '../api';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import StockBadge from '../components/StockBadge';

export default function SaleCreateScreen({ onNavigate }) {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/product?limit=100'),
      api.get('/customer?limit=100'),
    ]).then(([p, c]) => {
      setProducts(p.data || p);
      setCustomers(c.data || c);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const addItem = () => {
    if (!selectedProduct) return;
    const product = products.find(p => p._id === selectedProduct);
    if (!product) return;
    const existing = items.find(i => i.product === selectedProduct);
    if (existing) {
      setItems(items.map(i => i.product === selectedProduct ? { ...i, quantity: i.quantity + parseInt(quantity || 1) } : i));
    } else {
      setItems([...items, { product: product._id, name: product.name, price: product.price, quantity: parseInt(quantity || 1), stock: product.stock }]);
    }
    setSelectedProduct('');
    setQuantity('1');
  };

  const removeItem = (productId) => setItems(items.filter(i => i.product !== productId));

  const updateQuantity = (productId, qty) => {
    const q = parseInt(qty) || 1;
    setItems(items.map(i => i.product === productId ? { ...i, quantity: q } : i));
  };

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handleCreate = async () => {
    if (!selectedCustomer || items.length === 0) { setError('Seleccioná cliente y al menos un producto.'); return; }
    setError('');
    setSaving(true);
    try {
      await api.post('/sale', { customer: selectedCustomer, items: items.map(i => ({ product: i.product, quantity: i.quantity })) });
      onNavigate(null);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="page-header">
        <h1>Nueva Venta</h1>
        <button className="btn btn-outline" onClick={() => onNavigate(null)}>← Volver</button>
      </div>
      <div style={{ padding: 16, maxWidth: 700 }}>
        <div className="form-group">
          <label>Cliente</label>
          <select value={selectedCustomer} onChange={e => setSelectedCustomer(e.target.value)}>
            <option value="">Seleccionar cliente...</option>
            {customers.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)} style={{ flex: 2 }}>
            <option value="">Seleccionar producto...</option>
            {products.map(p => <option key={p._id} value={p._id}>{p.name} (${p.price?.toLocaleString()}) - Stock: {p.stock}</option>)}
          </select>
          <input type="number" value={quantity} onChange={e => setQuantity(e.target.value)} min="1" style={{ flex: 0.5 }} />
          <button className="btn btn-primary" onClick={addItem}>Agregar</button>
        </div>

        {items.length > 0 && (
          <table className="table">
            <thead><tr><th>Producto</th><th>Precio</th><th>Cant.</th><th>Subtotal</th><th></th></tr></thead>
            <tbody>
              {items.map(i => (
                <tr key={i.product}>
                  <td>{i.name}</td>
                  <td>${i.price?.toLocaleString()}</td>
                  <td><input type="number" value={i.quantity} onChange={e => updateQuantity(i.product, e.target.value)} min="1" style={{ width: 60 }} /></td>
                  <td>${(i.price * i.quantity).toLocaleString()}</td>
                  <td><button className="btn btn-sm btn-danger" onClick={() => removeItem(i.product)}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div style={{ textAlign: 'right', fontSize: 20, fontWeight: 700, margin: '16px 0' }}>
          Total: ${total.toLocaleString()}
        </div>

        {error && <p className="form-error">{error}</p>}
        <button className="btn btn-success" onClick={handleCreate} disabled={saving} style={{ width: '100%', padding: '10px 0' }}>
          {saving ? 'Creando...' : 'Confirmar Venta'}
        </button>
      </div>
    </div>
  );
}
