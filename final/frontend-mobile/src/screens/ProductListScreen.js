import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { api } from '../api';
import LoadingSpinner from '../components/LoadingSpinner';
import StockBadge from '../components/StockBadge';

export default function ProductListScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get('/product');
      setItems(result.data || result);
    } catch {} finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const handleDelete = (id, name) => {
    Alert.alert('Confirmar', `¿Eliminar "${name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
        try { await api.delete(`/product/${id}`); load(); }
        catch (err) { Alert.alert('Error', err.message); }
      }},
    ]);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Productos</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('ProductForm')}>
          <Text style={styles.addText}>+ Nuevo</Text>
        </TouchableOpacity>
      </View>
      {items.length === 0 ? (
        <View style={styles.empty}><Text style={styles.emptyText}>No hay productos registrados.</Text></View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={i => i._id}
          contentContainerStyle={{ padding: 12 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item} onPress={() => navigation.navigate('ProductForm', { id: item._id })}>
              <View style={styles.itemInfo}>
                <Text style={styles.sku}>{item.sku}</Text>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.cat}>{item.category?.name || '-'}</Text>
              </View>
              <View style={styles.itemRight}>
                <Text style={styles.price}>${item.price?.toLocaleString()}</Text>
                <StockBadge stock={item.stock} />
              </View>
              <TouchableOpacity onPress={() => handleDelete(item._id, item.name)} style={styles.deleteBtn}>
                <Text>🗑️</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingTop: 50, backgroundColor: '#667eea' },
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },
  addBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingVertical: 6, paddingHorizontal: 14, borderRadius: 8 },
  addText: { color: '#fff', fontWeight: '600' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#999', fontSize: 16 },
  item: { backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 8, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  itemInfo: { flex: 1 },
  sku: { fontSize: 12, color: '#999', fontWeight: '600' },
  name: { fontSize: 15, fontWeight: '600', color: '#333' },
  cat: { fontSize: 12, color: '#667eea', marginTop: 2 },
  itemRight: { alignItems: 'flex-end', marginRight: 8 },
  price: { fontSize: 16, fontWeight: '700', color: '#28a745' },
  deleteBtn: { padding: 4 },
});
