import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Platform } from 'react-native';
import { api } from '../api';
import EmptyState from '../components/EmptyState';
import { colors } from '../theme';

const confirmAsync = (title, message) => {
  if (Platform.OS === 'web') {
    return Promise.resolve(window.confirm(`${title}\n${message}`));
  }
  return new Promise(resolve => {
    Alert.alert(title, message, [
      { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Eliminar', style: 'destructive', onPress: () => resolve(true) },
    ]);
  });
};

export function useListScreen({ title, endpoint, fields, navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try { const r = await api.get(endpoint); setItems(r.data || r); } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id, name, service) => {
    const ok = await confirmAsync('Confirmar', `¿Eliminar "${name}"?`);
    if (!ok) return;
    try { await api.delete(`${service}/${id}`); load(); }
    catch (err) { Alert.alert('Error', err.message); }
  };

  const ListScreen = ({ renderItem, extra }) => (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate(`${title.replace(/ /g,'')}Form`)}>
          <Text style={styles.addText}>+ Nuevo</Text>
        </TouchableOpacity>
      </View>
      {loading ? <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      : items.length === 0 ? <EmptyState message={`No hay ${title.toLowerCase()} registrados.`} actionLabel="Crear primero" onAction={() => navigation.navigate(`${title.replace(/ /g,'')}Form`)} />
      : <FlatList data={items} keyExtractor={i => i._id || i.uuid} renderItem={renderItem} contentContainerStyle={{ padding: 12 }} />}
    </View>
  );

  return { items, load, handleDelete, ListScreen };
}

export default function useListScreenExport() {}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingTop: 50, backgroundColor: colors.primary },
  title: { color: colors.white, fontSize: 20, fontWeight: '700' },
  addBtn: { backgroundColor: colors.whiteTranslucent, paddingVertical: 6, paddingHorizontal: 14, borderRadius: 8 },
  addText: { color: colors.white, fontWeight: '600' },
});
