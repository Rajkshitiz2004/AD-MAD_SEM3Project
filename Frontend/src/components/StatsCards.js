import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, ProgressBar, useTheme } from 'react-native-paper';

export function StatCard({ icon, label, value, color }) {
  const theme = useTheme();
  return (
    <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
      <Card.Content style={styles.statContent}>
        <Text style={[styles.statIcon, { color }]}>{icon}</Text>
        <Text variant="headlineSmall" style={[styles.statValue, { color: theme.colors.onSurface }]}>
          {value}
        </Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {label}
        </Text>
      </Card.Content>
    </Card>
  );
}

export function ProgressCard({ title, completed, total, color }) {
  const theme = useTheme();
  const pct = total > 0 ? completed / total : 0;
  return (
    <Card style={[styles.progressCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
      <Card.Content>
        <View style={styles.progressHeader}>
          <Text variant="titleSmall" style={{ color: theme.colors.onSurface }}>{title}</Text>
          <Text variant="labelMedium" style={{ color }}>
            {completed}/{total} ({total > 0 ? Math.round(pct * 100) : 0}%)
          </Text>
        </View>
        <ProgressBar progress={pct} color={color || '#6750A4'} style={styles.progressBar} />
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  statCard:     { flex: 1, margin: 6, borderRadius: 16 },
  statContent:  { alignItems: 'center', paddingVertical: 12 },
  statIcon:     { fontSize: 28, marginBottom: 4 },
  statValue:    { fontWeight: '700', fontSize: 24 },
  progressCard: { marginHorizontal: 16, marginVertical: 6, borderRadius: 16 },
  progressHeader:{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressBar:  { height: 8, borderRadius: 4 },
});
