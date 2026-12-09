import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { api } from '../api';

export default function SaleCreateScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ product: '', quantity: 1 }]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [prods, custs] = await Promise.all([api.get('/product'), api.get('/customer')]);
        const productList = prods.data || prods;
        const customerList = custs.data || custs;
        setProducts(productList.filter(p => p.stock > 0));
        setCustomers(customerList);
      } catch {} finally { setFetching(false); }
    })();
  }, []);

  const getProduct = (id) => products.find(p => p._id === id);
  const getTotal = () => items.reduce((s, i) => {
    const p = getProduct(i.product);
    return s + (p ? p.price * (Number(i.quantity) || 0) : 0);
  }, 0);

  const addItem = () => setItems([...items, { product: '', quantity: 1 }]);
  const removeItem = (idx) => { if (items.length > 1) setItems(items.filter((_, i) => i !== idx)); };
  const updateItem = (idx, key, val) => {
    const newItems = [...items];
    newItems[idx][key] = val;
    setItems(newItems);
  };

  const handleSave = async () => {
    if (!customerId) { Alert.alert('Error', 'Seleccione un cliente.'); return; }
    if (items.some(i => !i.product)) { Alert.alert('Error', 'Complete todos los productos.'); return; }
    for (const item of items) {
      const p = getProduct(item.product);
      if (p && item.quantity > p.stock) { Alert.alert('Error', `Stock insuficiente para ${p.name}`); return; }
    }
    setLoading(true);
    try {
      await api.post('/sale', {
        customer: customerId,
        items: items.map(i => ({ product: i.product, quantity: Number(i.quantity) })),
      });
      navigation.goBack();
    } catch (err) { Alert.alert('Error', err.message); }
    finally { setLoading(false); }
  };

  if (fetching) return <View style={styles.center}><ActivityIndicator size="large" color="#667eea" /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.title}>Nueva Venta</Text></View>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={styles.label}>Cliente</Text>
        <View style={styles.chips}>
          {customers.map(c => (
            <TouchableOpacity key={c._id} style={[styles.chip, customerId === c._id && styles.chipActive]} onPress={() => setCustomerId(c._id)}>
              <Text style={[styles.chipText, customerId === c._id && styles.chipTextActive]}>{c.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.itemsHeader}>
          <Text style={styles.label}>Productos</Text>
          <TouchableOpacity onPress={addItem} style={styles.addItemBtn}><Text style={styles.addItemText}>+ Agregar</Text></TouchableOpacity>
        </View>

        {items.map((item, idx) => {
          const p = getProduct(item.product);
          return (
            <View key={idx} style={styles.itemCard}>
              <View style={styles.productRow}>
                {products.map(prod => (
                  <TouchableOpacity key={prod._id} style={[styles.prodChip, item.product === prod._id && styles.chipActive]}
                    onPress={() => updateItem(idx, 'product', prod._id)}>
                    <Text style={[styles.chipText, item.product === prod._id && styles.chipTextActive]}>{prod.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.qtyRow}>
                <Text style={styles.qtyLabel}>Cant:</Text>
                <TouchableOpacity onPress={() => updateItem(idx, 'quantity', Math.max(1, (Number(item.quantity) || 1) - 1))}><Text style={styles.qtyBtn}>-</Text></TouchableOpacity>
                <Text style={styles.qtyVal}>{item.quantity}</Text>
                <TouchableOpacity onPress={() => updateItem(idx, 'quantity', (Number(item.quantity) || 1) + 1)}><Text style={styles.qtyBtn}>+</Text></TouchableOpacity>
                {p && <Text style={styles.itemSubtotal}>${(p.price * item.quantity).toLocaleString()}</Text>}
                {items.length > 1 && <TouchableOpacity onPress={() => removeItem(idx)}><Text style={styles.removeBtn}>✕</Text></TouchableOpacity>}
              </View>
            </View>
          );
        })}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalAmount}>${getTotal().toLocaleString()}</Text>
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Registrar Venta</Text>}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 16, paddingTop: 50, backgroundColor: '#667eea' },
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },
  label: { fontSize: 15, fontWeight: '700', color: '#333', marginBottom: 8, marginTop: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: '#ddd', backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#667eea', borderColor: '#667eea' },
  chipText: { color: '#666', fontSize: 13 },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  itemsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  addItemBtn: { paddingVertical: 4, paddingHorizontal: 12, borderRadius: 6, backgroundColor: '#e8ecff' },
  addItemText: { color: '#667eea', fontWeight: '600', fontSize: 13 },
  itemCard: { backgroundColor: '#fff', borderRadius: 10, padding: 12, marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  productRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 8 },
  prodChip: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: 16, borderWidth: 1, borderColor: '#e0e0e0', backgroundColor: '#fafafa' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyLabel: { fontSize: 13, color: '#666' },
  qtyBtn: { fontSize: 18, fontWeight: '700', color: '#667eea', paddingHorizontal: 8 },
  qtyVal: { fontSize: 16, fontWeight: '700', minWidth: 24, textAlign: 'center' },
  itemSubtotal: { fontSize: 14, fontWeight: '600', color: '#28a745', marginLeft: 'auto' },
  removeBtn: { fontSize: 16, color: '#dc3545', marginLeft: 8 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderTopWidth: 1, borderTopColor: '#e0e0e0', marginTop: 8 },
  totalLabel: { fontSize: 18, fontWeight: '700', color: '#333' },
  totalAmount: { fontSize: 24, fontWeight: '800', color: '#667eea' },
  saveBtn: { backgroundColor: '#667eea', paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginTop: 4 },
  saveText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
