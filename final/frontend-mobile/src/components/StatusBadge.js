import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const colors = { completada: '#28a745', pendiente: '#ffc107', cancelada: '#dc3545' };
const backgrounds = { completada: '#d4edda', pendiente: '#fff3cd', cancelada: '#f8d7da' };

export default function StatusBadge({ status }) {
  const color = colors[status] || '#6c757d';
  const bg = backgrounds[status] || '#e2e3e5';

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, alignSelf: 'flex-start' },
  text: { fontSize: 13, fontWeight: '700', textTransform: 'capitalize' },
});
