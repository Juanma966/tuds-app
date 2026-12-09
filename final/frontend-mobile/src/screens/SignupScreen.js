import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useAuth } from '../AuthContext';
import { api } from '../api';
import { colors } from '../theme';

export default function SignupScreen({ navigation }) {
  const [form, setForm] = useState({ username: '', fullName: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSignup = async () => {
    const { username, fullName, email, password, confirmPassword } = form;
    if (!username.trim() || !fullName.trim() || !password) {
      Alert.alert('Error', 'Complete los campos obligatorios.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden.');
      return;
    }
    setLoading(true);
    try {
      const result = await api.post('/signup', { username, fullName, email, password });
      await login(result.user, result.token);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <Text style={styles.icon}>🏪</Text>
          <Text style={styles.title}>Crear Cuenta</Text>
          <TextInput style={styles.input} placeholder="Usuario *" value={form.username} onChangeText={v => update('username', v)} autoCapitalize="none" />
          <TextInput style={styles.input} placeholder="Nombre completo *" value={form.fullName} onChangeText={v => update('fullName', v)} />
          <TextInput style={styles.input} placeholder="Email (opcional)" value={form.email} onChangeText={v => update('email', v)} keyboardType="email-address" autoCapitalize="none" />
          <TextInput style={styles.input} placeholder="Contraseña *" value={form.password} onChangeText={v => update('password', v)} secureTextEntry />
          <TextInput style={styles.input} placeholder="Confirmar contraseña *" value={form.confirmPassword} onChangeText={v => update('confirmPassword', v)} secureTextEntry />

          <TouchableOpacity style={styles.button} onPress={handleSignup} disabled={loading}>
            {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>Crear Cuenta</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.link}>¿Ya tienes cuenta? Inicia sesión</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primary },
  scroll: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { backgroundColor: colors.white, borderRadius: 16, padding: 32, width: '100%', maxWidth: 420, alignItems: 'center', shadowColor: colors.black, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 8 },
  icon: { fontSize: 48, marginBottom: 8 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text, marginBottom: 20 },
  input: { width: '100%', borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 12, fontSize: 15, marginBottom: 12, backgroundColor: colors.inputBackground },
  button: { width: '100%', backgroundColor: colors.primary, paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginTop: 4 },
  buttonText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  link: { color: colors.primary, marginTop: 16, fontSize: 14, fontWeight: '600' },
});
