import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { api } from '../api';
import { colors } from '../theme';

const ROLE_OPTIONS = ['admin', 'vendedor', 'empleado'];

export default function UserFormScreen({ navigation, route }) {
  const uuid = route?.params?.id;
  const isEdit = Boolean(uuid);
  const [form, setForm] = useState({ username: '', fullName: '', email: '', password: '', userType: '', roles: [] });
  const [userTypes, setUserTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [types, userData] = await Promise.all([
          api.get('/user-type'),
          isEdit ? api.get(`/user/${uuid}`) : Promise.resolve(null),
        ]);
        setUserTypes(types.data || types);
        if (userData) {
          const userTypeVal = typeof userData.userType === 'object' && userData.userType ? userData.userType._id : (userData.userType || '');
          setForm({
            username: userData.username,
            fullName: userData.fullName,
            email: userData.email || '',
            password: '',
            userType: userTypeVal,
            roles: userData.roles || [],
          });
        }
      } catch { if (isEdit) navigation.goBack(); }
      finally { setFetching(false); }
    })();
  }, [uuid]);

  const toggleRole = role => {
    setForm(prev => ({
      ...prev,
      roles: prev.roles.includes(role)
        ? prev.roles.filter(r => r !== role)
        : [...prev.roles, role],
    }));
  };

  const handleSave = async () => {
    if (!form.username.trim() || !form.fullName.trim()) { Alert.alert('Error', 'Usuario y nombre son obligatorios.'); return; }
    if (!isEdit && !form.password) { Alert.alert('Error', 'La contraseña es obligatoria.'); return; }
    setLoading(true);
    try {
      const body = { username: form.username, fullName: form.fullName, email: form.email, roles: form.roles };
      if (form.userType) body.userType = form.userType;
      if (form.password) body.password = form.password;
      if (isEdit) await api.patch(`/user/${uuid}`, body);
      else await api.post('/user', body);
      navigation.goBack();
    } catch (err) { Alert.alert('Error', err.message); }
    finally { setLoading(false); }
  };

  if (fetching) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.title}>{isEdit ? 'Editar' : 'Nuevo'} Usuario</Text></View>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Field label="Usuario" value={form.username} onChange={v => setForm({ ...form, username: v })} />
        <Field label="Nombre completo" value={form.fullName} onChange={v => setForm({ ...form, fullName: v })} />
        <Field label="Email" value={form.email} onChange={v => setForm({ ...form, email: v })} />
        <Field label={isEdit ? 'Nueva contraseña (dejar vacío para no cambiar)' : 'Contraseña'} value={form.password} onChange={v => setForm({ ...form, password: v })} secure />

        {!isEdit && (
          <>
            <Text style={styles.label}>Tipo de usuario</Text>
            <View style={styles.chipRow}>
              {userTypes.map(t => (
                <TouchableOpacity
                  key={t._id}
                  style={[styles.chip, form.userType === t._id && styles.chipActive]}
                  onPress={() => setForm({ ...form, userType: form.userType === t._id ? '' : t._id })}
                >
                  <Text style={[styles.chipText, form.userType === t._id && styles.chipTextActive]}>{t.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        <Text style={styles.label}>Roles</Text>
        <View style={styles.chipRow}>
          {ROLE_OPTIONS.map(role => (
            <TouchableOpacity
              key={role}
              style={[styles.chip, form.roles.includes(role) && styles.chipActive]}
              onPress={() => toggleRole(role)}
            >
              <Text style={[styles.chipText, form.roles.includes(role) && styles.chipTextActive]}>{role}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
          {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.saveText}>{isEdit ? 'Actualizar' : 'Crear'}</Text>}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

function Field({ label, value, onChange, secure }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} value={value} onChangeText={onChange} secureTextEntry={secure} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 16, paddingTop: 50, backgroundColor: colors.primary },
  title: { color: colors.white, fontSize: 20, fontWeight: '700' },
  field: { marginBottom: 12 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 4 },
  input: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 12, fontSize: 15 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: { borderWidth: 1, borderColor: colors.primary, borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14 },
  chipActive: { backgroundColor: colors.primary },
  chipText: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: colors.white },
  saveBtn: { backgroundColor: colors.primary, paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  saveText: { color: colors.white, fontWeight: '700', fontSize: 16 },
});
