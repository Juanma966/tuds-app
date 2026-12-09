import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { useAuth } from '../AuthContext';
import { api } from '../api';
import LoadingSpinner from '../components/LoadingSpinner';
import { colors } from '../theme';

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
    { label: 'Ventas', count: stats.salesCount, color: colors.primary, icon: '🛒' },
    { label: 'Productos', count: stats.productsCount, color: colors.primarySoft, icon: '📦' },
    { label: 'Clientes', count: stats.customersCount, color: colors.lavender, icon: '👥' },
    { label: 'Usuarios', count: stats.usersCount, color: colors.accent, icon: '👤' },
    { label: 'Categorías', count: stats.categoriesCount, color: colors.accent, icon: '🏷️' },
    { label: 'Tipos User', count: stats.userTypesCount, color: colors.primaryDark, icon: '🔖' },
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
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingTop: 50, backgroundColor: colors.primary },
  greeting: { color: colors.white, fontSize: 18, fontWeight: '700' },
  logoutBtn: { backgroundColor: colors.whiteTranslucent, paddingVertical: 6, paddingHorizontal: 14, borderRadius: 8 },
  logoutText: { color: colors.white, fontWeight: '600' },
  grid: { padding: 12 },
  card: { flex: 1, margin: 6, borderRadius: 12, padding: 16, minHeight: 100, justifyContent: 'center', alignItems: 'center' },
  cardIcon: { fontSize: 28, marginBottom: 4 },
  cardCount: { fontSize: 28, fontWeight: '800', color: colors.white },
  cardLabel: { fontSize: 13, color: colors.textOnPrimaryMuted, marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginHorizontal: 6, marginTop: 16, marginBottom: 8, color: colors.text },
  salesSection: { marginBottom: 8 },
  saleItem: { backgroundColor: colors.white, padding: 12, marginHorizontal: 6, marginVertical: 3, borderRadius: 8, flexDirection: 'row', alignItems: 'center', shadowColor: colors.black, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  saleId: { fontWeight: '700', color: colors.primary, marginRight: 8, fontSize: 13 },
  saleInfo: { color: colors.textMuted, fontSize: 13, flex: 1 },
});
