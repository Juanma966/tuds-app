import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../theme';

export default function StockBadge({ stock }) {
  const color = stock > 15 ? colors.success : stock >= 5 ? colors.warning : colors.danger;
  const bg = stock > 15 ? colors.successLight : stock >= 5 ? colors.warningLight : colors.dangerLight;

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color }]}>{stock}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12, alignSelf: 'flex-start' },
  text: { fontSize: 13, fontWeight: '700' },
});
