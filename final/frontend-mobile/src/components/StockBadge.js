import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function StockBadge({ stock }) {
  const color = stock > 15 ? '#28a745' : stock >= 5 ? '#ffc107' : '#dc3545';
  const bg = stock > 15 ? '#d4edda' : stock >= 5 ? '#fff3cd' : '#f8d7da';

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
