import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, ActivityIndicator, TouchableOpacity } from 'react-native';
import { api } from '../api';
import StatusBadge from '../components/StatusBadge';
import { colors } from '../theme';

export default function SaleViewScreen({ navigation, route }) {
  const { id } = route.params;
  const [sale, setSale] = useState(null);

  useEffect(() => {
    api.get(`/sale/${id}`).then(setSale).catch(() => navigation.goBack());
  }, [id]);

  if (!sale) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;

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
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 16, paddingTop: 50, backgroundColor: colors.primary },
  title: { color: colors.white, fontSize: 20, fontWeight: '700' },
  infoCard: { backgroundColor: colors.white, borderRadius: 10, padding: 16, marginBottom: 12, shadowColor: colors.black, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  infoDate: { fontSize: 14, color: colors.textLight, marginBottom: 4 },
  infoText: { fontSize: 14, color: colors.text, marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 8, marginTop: 4 },
  item: { backgroundColor: colors.white, borderRadius: 8, padding: 12, marginBottom: 6, borderLeftWidth: 3, borderLeftColor: colors.primary },
  itemName: { fontSize: 14, fontWeight: '600', color: colors.text },
  itemDetail: { fontSize: 12, color: colors.textLight, marginTop: 2 },
  itemPrice: { fontSize: 13, color: colors.success, fontWeight: '600', marginTop: 2 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: colors.primary, borderRadius: 10, marginTop: 8 },
  totalLabel: { color: colors.white, fontSize: 16, fontWeight: '600' },
  totalAmount: { color: colors.white, fontSize: 22, fontWeight: '800' },
  deleteBtn: { backgroundColor: colors.danger, paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginTop: 12 },
  deleteText: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
