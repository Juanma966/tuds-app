import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme';

const statusColors = { completada: colors.success, pendiente: colors.warning, cancelada: colors.danger };
const backgrounds = { completada: colors.successLight, pendiente: colors.warningLight, cancelada: colors.dangerLight };

export default function StatusBadge({ status }) {
  const color = statusColors[status] || colors.neutral;
  const bg = backgrounds[status] || colors.neutralLight;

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
