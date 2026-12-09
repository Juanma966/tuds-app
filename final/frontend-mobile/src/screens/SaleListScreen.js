import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { api } from '../api';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { colors } from '../theme';

export default function SaleListScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get('/sale');
      setItems(result.data || result);
    } catch {} finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const handleDelete = (id) => {
    Alert.alert('Anular', '¿Anular esta venta? Se restaurará el stock.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Anular', style: 'destructive', onPress: async () => {
        try { await api.delete(`/sale/${id}`); load(); }
        catch (err) { Alert.alert('Error', err.message); }
      }},
    ]);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Ventas</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('SaleCreate')}>
          <Text style={styles.addText}>+ Nueva</Text>
        </TouchableOpacity>
      </View>
      {items.length === 0 ? (
        <View style={styles.empty}><Text style={styles.emptyText}>No hay ventas registradas.</Text></View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={i => i._id}
          contentContainerStyle={{ padding: 12 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item} onPress={() => navigation.navigate('SaleView', { id: item._id })}>
              <View style={styles.itemLeft}>
                <Text style={styles.id}>#{item._id.slice(-6)}</Text>
                <Text style={styles.date}>{new Date(item.date).toLocaleDateString()}</Text>
                <Text style={styles.customer}>{item.customer?.name || '-'}</Text>
              </View>
              <View style={styles.itemRight}>
                <Text style={styles.total}>${item.total?.toLocaleString()}</Text>
                <StatusBadge status={item.status} />
              </View>
              {item.status !== 'cancelada' && (
                <TouchableOpacity onPress={() => handleDelete(item._id)} style={styles.deleteBtn}>
                  <Text>🗑️</Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingTop: 50, backgroundColor: colors.primary },
  title: { color: colors.white, fontSize: 20, fontWeight: '700' },
  addBtn: { backgroundColor: colors.whiteTranslucent, paddingVertical: 6, paddingHorizontal: 14, borderRadius: 8 },
  addText: { color: colors.white, fontWeight: '600' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: colors.textLight, fontSize: 16 },
  item: { backgroundColor: colors.white, padding: 14, borderRadius: 10, marginBottom: 8, flexDirection: 'row', alignItems: 'center', shadowColor: colors.black, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  itemLeft: { flex: 1 },
  id: { fontSize: 13, fontWeight: '700', color: colors.primary },
  date: { fontSize: 12, color: colors.textLight },
  customer: { fontSize: 14, color: colors.text, fontWeight: '600', marginTop: 2 },
  itemRight: { alignItems: 'flex-end', marginRight: 8 },
  total: { fontSize: 16, fontWeight: '700', color: colors.text },
  deleteBtn: { padding: 4 },
});
