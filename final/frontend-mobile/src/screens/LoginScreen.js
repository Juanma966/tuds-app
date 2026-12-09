import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuth } from '../AuthContext';
import { api } from '../api';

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
        <Text style={styles.icon}>🚲</Text>
        <Text style={styles.title}>Bicicletería</Text>
        <Text style={styles.subtitle}>Sistema de Gestión</Text>

        <TextInput style={styles.input} placeholder="Usuario" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} />
        <TextInput style={styles.input} placeholder="Contraseña" value={password} onChangeText={setPassword} secureTextEntry />

        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Ingresar</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
          <Text style={styles.link}>¿No tienes cuenta? Regístrate</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#242424' },
  card: { backgroundColor: '#2a2a2a', borderRadius: 16, padding: 32, width: '90%', maxWidth: 400, alignItems: 'center', borderWidth: 1, borderColor: '#576f86', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  icon: { fontSize: 48, marginBottom: 8 },
  title: { fontSize: 24, fontWeight: '700', color: 'rgba(255,255,255,0.87)' },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 24 },
  input: { width: '100%', borderWidth: 1, borderColor: '#555', borderRadius: 8, padding: 12, fontSize: 15, marginBottom: 12, backgroundColor: '#333', color: '#fff' },
  button: { width: '100%', backgroundColor: '#576f86', paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  link: { color: '#82a79f', marginTop: 16, fontSize: 14, fontWeight: '600' },
});
