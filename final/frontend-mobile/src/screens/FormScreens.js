import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { api } from '../api';
import { colors } from '../theme';

export function createFormScreen({ endpoint, title, fields, idKey = '_id', afterSave }) {
  return function FormScreen({ navigation, route }) {
    const id = route?.params?.id;
    const isEdit = Boolean(id);
    const [form, setForm] = useState({});
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(isEdit);

    useEffect(() => {
      if (isEdit) {
        (async () => {
          try {
            const data = await api.get(`${endpoint}/${id}`);
            const init = {};
            fields.forEach(f => { init[f.key] = String(data[f.key] ?? ''); });
            setForm(init);
          } catch { navigation.goBack(); }
          finally { setFetching(false); }
        })();
      } else {
        const init = {};
        fields.forEach(f => { init[f.key] = f.default ?? ''; });
        setForm(init);
      }
    }, [id]);

    const handleSave = async () => {
      const body = {};
      for (const f of fields) {
        if (f.required && !form[f.key]?.trim()) {
          Alert.alert('Error', `El campo ${f.label} es obligatorio.`);
          return;
        }
        body[f.key] = f.type === 'number' ? Number(form[f.key]) : form[f.key];
      }
      setLoading(true);
      try {
        if (isEdit) await api.patch(`${endpoint}/${id}`, body);
        else await api.post(endpoint, body);
        navigation.goBack();
      } catch (err) { Alert.alert('Error', err.message); }
      finally { setLoading(false); }
    };

    if (fetching) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;

    return (
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Text style={styles.title}>{isEdit ? 'Editar' : 'Nuevo'} {title}</Text>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {fields.map(f => (
            <View key={f.key} style={styles.field}>
              <Text style={styles.label}>{f.label}{f.required ? ' *' : ''}</Text>
              {f.type === 'textarea' ? (
                <TextInput style={[styles.input, styles.textarea]} value={form[f.key] || ''} onChangeText={v => setForm({ ...form, [f.key]: v })} multiline numberOfLines={3} />
              ) : (
                <TextInput style={styles.input} value={form[f.key] || ''} onChangeText={v => setForm({ ...form, [f.key]: v })} keyboardType={f.type === 'number' ? 'numeric' : 'default'} />
              )}
            </View>
          ))}
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
            {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.saveText}>{isEdit ? 'Actualizar' : 'Crear'}</Text>}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  };
}

export const UserTypeFormScreen = createFormScreen({
  endpoint: '/user-type', title: 'Tipo de Usuario',
  fields: [
    { key: 'name', label: 'Nombre', required: true },
    { key: 'description', label: 'Descripción', type: 'textarea' },
  ],
});

export const CategoryFormScreen = createFormScreen({
  endpoint: '/category', title: 'Categoría',
  fields: [
    { key: 'name', label: 'Nombre', required: true },
    { key: 'description', label: 'Descripción', type: 'textarea' },
  ],
});

export const CustomerFormScreen = createFormScreen({
  endpoint: '/customer', title: 'Cliente',
  fields: [
    { key: 'name', label: 'Nombre', required: true },
    { key: 'phone', label: 'Teléfono' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Dirección' },
    { key: 'city', label: 'Ciudad' },
    { key: 'document', label: 'Documento' },
  ],
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 16, paddingTop: 50, backgroundColor: colors.primary },
  title: { color: colors.white, fontSize: 20, fontWeight: '700' },
  field: { marginBottom: 12 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 4 },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 12, fontSize: 15 },
  textarea: { minHeight: 80, textAlignVertical: 'top' },
  saveBtn: { backgroundColor: colors.primary, paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  saveText: { color: colors.white, fontWeight: '700', fontSize: 16 },
});
