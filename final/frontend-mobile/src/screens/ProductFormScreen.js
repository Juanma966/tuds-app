import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { api } from '../api';
import { colors } from '../theme';

export default function ProductFormScreen({ navigation, route }) {
  const id = route?.params?.id;
  const isEdit = Boolean(id);
  const [form, setForm] = useState({ name: '', description: '', price: '', stock: '0', sku: '', category: '' });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const cats = await api.get('/category');
        setCategories(cats.data || cats);
        if (isEdit) {
          const p = await api.get(`/product/${id}`);
          setForm({ name: p.name, description: p.description || '', price: String(p.price), stock: String(p.stock), sku: p.sku, category: p.category?._id || '' });
        }
      } catch { navigation.goBack(); }
      finally { setFetching(false); }
    })();
  }, [id]);

  const handleSave = async () => {
    if (!form.name.trim() || !form.sku.trim() || !form.price || !form.category) {
      Alert.alert('Error', 'Complete nombre, SKU, precio y categoría.');
      return;
    }
    setLoading(true);
    try {
      const body = { name: form.name, description: form.description, price: Number(form.price), stock: Number(form.stock) || 0, sku: form.sku, category: form.category };
      if (isEdit) await api.patch(`/product/${id}`, body);
      else await api.post('/product', body);
      navigation.goBack();
    } catch (err) { Alert.alert('Error', err.message); }
    finally { setLoading(false); }
  };

  if (fetching) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.title}>{isEdit ? 'Editar' : 'Nuevo'} Producto</Text></View>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Field label="Nombre" value={form.name} onChange={v => setForm({ ...form, name: v })} />
        <Field label="Descripción" value={form.description} onChange={v => setForm({ ...form, description: v })} multiline />
        <Field label="Código SKU" value={form.sku} onChange={v => setForm({ ...form, sku: v })} />
        <Field label="Precio" value={form.price} onChange={v => setForm({ ...form, price: v })} keyboard="numeric" />
        <Field label="Stock" value={form.stock} onChange={v => setForm({ ...form, stock: v })} keyboard="numeric" />
        <View style={styles.field}>
          <Text style={styles.label}>Categoría *</Text>
          <View style={styles.categoryList}>
            {categories.map(c => (
              <TouchableOpacity key={c._id} style={[styles.categoryBtn, form.category === c._id && styles.categoryActive]} onPress={() => setForm({ ...form, category: c._id })}>
                <Text style={[styles.categoryText, form.category === c._id && styles.categoryTextActive]}>{c.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
          {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.saveText}>{isEdit ? 'Actualizar' : 'Crear'}</Text>}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

function Field({ label, value, onChange, multiline, keyboard }) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <TextInput style={[s.input, multiline && s.textarea]} value={value} onChangeText={onChange} keyboardType={keyboard || 'default'} multiline={multiline} />
    </View>
  );
}

const s = StyleSheet.create({
  field: { marginBottom: 12 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 4 },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 12, fontSize: 15 },
  textarea: { minHeight: 60, textAlignVertical: 'top' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 16, paddingTop: 50, backgroundColor: colors.primary },
  title: { color: colors.white, fontSize: 20, fontWeight: '700' },
  categoryList: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  categoryBtn: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
  categoryActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  categoryText: { color: colors.textMuted, fontSize: 13 },
  categoryTextActive: { color: colors.white, fontWeight: '600' },
  saveBtn: { backgroundColor: colors.primary, paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  saveText: { color: colors.white, fontWeight: '700', fontSize: 16 },
});
