import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { useAuth } from '../AuthContext';
import { api } from '../api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function DashboardScreen({ navigation }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user, logout } = useAuth();

  const load = useCallback(async () => {
    try {
      const data = await api.get('/sale/stats');
      setStats(data);
    } catch {} finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const statCards = stats ? [
    { label: 'Ventas', count: stats.salesCount, color: '#667eea', icon: '🛒' },
    { label: 'Productos', count: stats.productsCount, color: '#43e97b', icon: '📦' },
    { label: 'Clientes', count: stats.customersCount, color: '#4facfe', icon: '👥' },
    { label: 'Usuarios', count: stats.usersCount, color: '#fa709a', icon: '👤' },
    { label: 'Categorías', count: stats.categoriesCount, color: '#ffa502', icon: '🏷️' },
    { label: 'Tipos User', count: stats.userTypesCount, color: '#764ba2', icon: '🔖' },
  ] : [];

  if (loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hola, {user?.fullName || user?.username}</Text>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Salir</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={statCards}
        keyExtractor={item => item.label}
        numColumns={2}
        contentContainerStyle={styles.grid}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.card, { backgroundColor: item.color }]}>
            <Text style={styles.cardIcon}>{item.icon}</Text>
            <Text style={styles.cardCount}>{item.count}</Text>
            <Text style={styles.cardLabel}>{item.label}</Text>
          </TouchableOpacity>
        )}
        ListHeaderComponent={() => (
          <>
            <Text style={styles.sectionTitle}>Resumen</Text>
            {stats?.latestSales?.length > 0 && (
              <View style={styles.salesSection}>
                <Text style={styles.sectionTitle}>Últimas Ventas</Text>
                {stats.latestSales.map(sale => (
                  <TouchableOpacity key={sale._id} style={styles.saleItem} onPress={() => navigation.navigate('SaleView', { id: sale._id })}>
                    <Text style={styles.saleId}>#{sale._id.slice(-6)}</Text>
                    <Text style={styles.saleInfo}>{sale.customer?.name} — ${sale.total?.toLocaleString()}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingTop: 50, backgroundColor: '#667eea' },
  greeting: { color: '#fff', fontSize: 18, fontWeight: '700' },
  logoutBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingVertical: 6, paddingHorizontal: 14, borderRadius: 8 },
  logoutText: { color: '#fff', fontWeight: '600' },
  grid: { padding: 12 },
  card: { flex: 1, margin: 6, borderRadius: 12, padding: 16, minHeight: 100, justifyContent: 'center', alignItems: 'center' },
  cardIcon: { fontSize: 28, marginBottom: 4 },
  cardCount: { fontSize: 28, fontWeight: '800', color: '#fff' },
  cardLabel: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginHorizontal: 6, marginTop: 16, marginBottom: 8, color: '#333' },
  salesSection: { marginBottom: 8 },
  saleItem: { backgroundColor: '#fff', padding: 12, marginHorizontal: 6, marginVertical: 3, borderRadius: 8, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  saleId: { fontWeight: '700', color: '#667eea', marginRight: 8, fontSize: 13 },
  saleInfo: { color: '#666', fontSize: 13, flex: 1 },
});
