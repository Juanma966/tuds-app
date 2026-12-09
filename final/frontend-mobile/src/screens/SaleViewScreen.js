import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, ActivityIndicator, TouchableOpacity } from 'react-native';
import { api } from '../api';
import StatusBadge from '../components/StatusBadge';

export default function SaleViewScreen({ navigation, route }) {
  const { id } = route.params;
  const [sale, setSale] = useState(null);

  useEffect(() => {
    api.get(`/sale/${id}`).then(setSale).catch(() => navigation.goBack());
  }, [id]);

  if (!sale) return <View style={styles.center}><ActivityIndicator size="large" color="#667eea" /></View>;

  const handleDelete = () => {
    Alert.alert('Anular', '¿Anular esta venta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Anular', style: 'destructive', onPress: async () => {
        try { await api.delete(`/sale/${id}`); navigation.goBack(); }
        catch (err) { Alert.alert('Error', err.message); }
      }},
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Venta #{sale._id.slice(-6)}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={styles.infoCard}>
          <Text style={styles.infoDate}>{new Date(sale.date).toLocaleString()}</Text>
          <StatusBadge status={sale.status} />
          <Text style={styles.infoText}>Vendedor: {sale.user?.fullName || '-'}</Text>
          <Text style={styles.infoText}>Cliente: {sale.customer?.name || '-'}</Text>
          {sale.notes && <Text style={styles.infoText}>Notas: {sale.notes}</Text>}
        </View>

        <Text style={styles.sectionTitle}>Productos</Text>
        {sale.items?.map((item, i) => (
          <View key={i} style={styles.item}>
            <Text style={styles.itemName}>{item.product?.name || '-'}</Text>
            <Text style={styles.itemDetail}>SKU: {item.product?.sku || '-'} x{item.quantity}</Text>
            <Text style={styles.itemPrice}>${item.price?.toLocaleString()} → ${item.subtotal?.toLocaleString()}</Text>
          </View>
        ))}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalAmount}>${sale.total?.toLocaleString()}</Text>
        </View>

        {sale.status !== 'cancelada' && (
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Text style={styles.deleteText}>Anular Venta</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 16, paddingTop: 50, backgroundColor: '#667eea' },
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },
  infoCard: { backgroundColor: '#fff', borderRadius: 10, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  infoDate: { fontSize: 14, color: '#999', marginBottom: 4 },
  infoText: { fontSize: 14, color: '#333', marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 8, marginTop: 4 },
  item: { backgroundColor: '#fff', borderRadius: 8, padding: 12, marginBottom: 6, borderLeftWidth: 3, borderLeftColor: '#667eea' },
  itemName: { fontSize: 14, fontWeight: '600', color: '#333' },
  itemDetail: { fontSize: 12, color: '#999', marginTop: 2 },
  itemPrice: { fontSize: 13, color: '#28a745', fontWeight: '600', marginTop: 2 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#667eea', borderRadius: 10, marginTop: 8 },
  totalLabel: { color: '#fff', fontSize: 16, fontWeight: '600' },
  totalAmount: { color: '#fff', fontSize: 22, fontWeight: '800' },
  deleteBtn: { backgroundColor: '#dc3545', paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginTop: 12 },
  deleteText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
