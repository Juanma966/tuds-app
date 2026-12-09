import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuth } from '../AuthContext';
import { api } from '../api';
import { colors } from '../theme';

export default function LoginScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      Alert.alert('Error', 'Complete todos los campos.');
      return;
    }
    setLoading(true);
    try {
      const result = await api.post('/login', { username, password });
      await login(result.user, result.token);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.card}>
        <Text style={styles.icon}>🏪</Text>
        <Text style={styles.title}>Mercería</Text>
        <Text style={styles.subtitle}>Sistema de Gestión</Text>

        <TextInput style={styles.input} placeholder="Usuario" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} />
        <TextInput style={styles.input} placeholder="Contraseña" value={password} onChangeText={setPassword} secureTextEntry />

        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>Ingresar</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
          <Text style={styles.link}>¿No tienes cuenta? Regístrate</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.darkBackground },
  card: { backgroundColor: colors.darkSurface, borderRadius: 16, padding: 32, width: '90%', maxWidth: 400, alignItems: 'center', borderWidth: 1, borderColor: colors.primarySoft, shadowColor: colors.black, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  icon: { fontSize: 48, marginBottom: 8 },
  title: { fontSize: 24, fontWeight: '700', color: colors.textOnDark },
  subtitle: { fontSize: 14, color: colors.textOnDarkMuted, marginBottom: 24 },
  input: { width: '100%', borderWidth: 1, borderColor: colors.darkBorder, borderRadius: 8, padding: 12, fontSize: 15, marginBottom: 12, backgroundColor: colors.darkInput, color: colors.white },
  button: { width: '100%', backgroundColor: colors.primarySoft, paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginTop: 4 },
  buttonText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  link: { color: colors.lavender, marginTop: 16, fontSize: 14, fontWeight: '600' },
});
