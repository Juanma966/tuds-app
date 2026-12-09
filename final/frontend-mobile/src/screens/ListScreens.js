import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Platform } from 'react-native';
import { api } from '../api';

import LoadingSpinner from '../components/LoadingSpinner';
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

const screenConfig = {
  UserType: { endpoint: '/user-type', title: 'Tipos de Usuario', form: 'UserTypeForm', fields: ['name', 'description'], idKey: '_id' },
  Category: { endpoint: '/category', title: 'Categorías', form: 'CategoryForm', fields: ['name', 'description'], idKey: '_id' },
  User: { endpoint: '/user', title: 'Usuarios', form: 'UserForm', fields: ['username', 'fullName', 'email'], idKey: 'uuid' },
  Customer: { endpoint: '/customer', title: 'Clientes', form: 'CustomerForm', fields: ['name', 'phone', 'email'], idKey: '_id' },
};

export function createListScreen(config) {
  const getId = item => item[config.idKey] || item._id || item.uuid;
  return function ListScreen({ navigation }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const load = useCallback(async () => {
      setLoading(true);
      try {
        const result = await api.get(config.endpoint);
        setItems(result.data || result);
      } catch {} finally { setLoading(false); }
    }, []);
    useEffect(() => { load(); }, [load]);

    const handleDelete = async (id, name) => {
      const ok = await confirmAsync('Confirmar', `¿Eliminar "${name}"?`);
      if (!ok) return;
      try { await api.delete(`${config.endpoint}/${id}`); load(); }
      catch (err) { Alert.alert('Error', err.message); }
    };

    if (loading) return <LoadingSpinner />;

    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{config.title}</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate(config.form)}>
            <Text style={styles.addText}>+ Nuevo</Text>
          </TouchableOpacity>
        </View>
        {items.length === 0 ? (
          <EmptyState message={`No hay ${config.title.toLowerCase()} registrados.`} actionLabel="Crear primero" onAction={() => navigation.navigate(config.form)} />
        ) : (
          <FlatList
            data={items}
            keyExtractor={i => getId(i)}
            contentContainerStyle={{ padding: 12 }}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.item} onPress={() => navigation.navigate(config.form, { id: getId(item) })}>
                {config.fields.map((f, i) => (
                  <React.Fragment key={f}>
                    {i === 0 && <Text style={styles.itemLabel}>{item[f] || '-'}</Text>}
                    {i === 1 && <Text style={styles.itemSub}>{item[f] || '-'}</Text>}
                  </React.Fragment>
                ))}
                <View style={styles.actions}>
                  <TouchableOpacity onPress={() => navigation.navigate(config.form, { id: getId(item) })}>
                    <Text style={styles.editText}>✏️</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(getId(item), item[config.fields[0]])}>
                    <Text style={styles.deleteText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    );
  };
}

export const UserTypeListScreen = createListScreen(screenConfig.UserType);
export const CategoryListScreen = createListScreen(screenConfig.Category);
export const UserListScreen = createListScreen(screenConfig.User);
export const CustomerListScreen = createListScreen(screenConfig.Customer);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingTop: 50, backgroundColor: colors.primary },
  title: { color: colors.white, fontSize: 20, fontWeight: '700' },
  addBtn: { backgroundColor: colors.whiteTranslucent, paddingVertical: 6, paddingHorizontal: 14, borderRadius: 8 },
  addText: { color: colors.white, fontWeight: '600' },
  item: { backgroundColor: colors.white, padding: 14, borderRadius: 10, marginBottom: 8, flexDirection: 'row', alignItems: 'center', shadowColor: colors.black, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  itemLabel: { fontSize: 15, fontWeight: '600', color: colors.text, flex: 1 },
  itemSub: { fontSize: 13, color: colors.textLight, flex: 1 },
  actions: { flexDirection: 'row', gap: 8 },
  editText: { fontSize: 18, marginHorizontal: 4 },
  deleteText: { fontSize: 18, marginHorizontal: 4 },
});
