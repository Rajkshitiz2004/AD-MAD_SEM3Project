import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { PRIORITY_COLORS, PRIORITY_LABELS } from '../theme';

export function PriorityBadge({ priority, size = 'medium' }) {
  const color = PRIORITY_COLORS[priority] || '#6750A4';
  const small = size === 'small';
  return (
    <View style={[styles.badge, { backgroundColor: color + '22' }, small && styles.small]}>
      <View style={[styles.dot, { backgroundColor: color }, small && styles.dotSmall]} />
      <Text
        variant={small ? 'labelSmall' : 'labelMedium'}
        style={{ color, fontWeight: '600' }}
      >
        {PRIORITY_LABELS[priority] || priority}
      </Text>
    </View>
  );
}

export function CategoryChip({ category, selected, onPress }) {
  const theme = useTheme();
  const color = category.color || theme.colors.primary;
  return (
    <View
      style={[
        styles.chip,
        { borderColor: color, backgroundColor: selected ? color : 'transparent' },
      ]}
      onPress={onPress}
    >
      <Text
        variant="labelMedium"
        style={{ color: selected ? '#fff' : color }}
        onPress={onPress}
      >
        {category.name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge:   { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, gap: 5 },
  small:   { paddingHorizontal: 7, paddingVertical: 2 },
  dot:     { width: 8, height: 8, borderRadius: 4 },
  dotSmall:{ width: 6, height: 6, borderRadius: 3 },
  chip:    { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1.5, marginRight: 8 },
});
