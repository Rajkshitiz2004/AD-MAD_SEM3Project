import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

export function LoadingState({ message = 'Loading…' }) {
  const theme = useTheme();
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginTop: 12 }}>
        {message}
      </Text>
    </View>
  );
}

export function EmptyState({ icon = '📭', title = 'Nothing here', subtitle }) {
  const theme = useTheme();
  return (
    <View style={styles.center}>
      <Text style={styles.icon}>{icon}</Text>
      <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
        {title}
      </Text>
      {subtitle && (
        <Text variant="bodyMedium" style={[styles.sub, { color: theme.colors.onSurfaceVariant }]}>
          {subtitle}
        </Text>
      )}
    </View>
  );
}

export function ErrorState({ message, onRetry }) {
  const theme = useTheme();
  return (
    <View style={styles.center}>
      <Text style={styles.icon}>⚠️</Text>
      <Text variant="titleSmall" style={{ color: theme.colors.error, marginBottom: 8 }}>
        {message || 'Something went wrong'}
      </Text>
      {onRetry && (
        <Text
          variant="labelLarge"
          style={{ color: theme.colors.primary }}
          onPress={onRetry}
        >
          Tap to retry
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  icon:   { fontSize: 48, marginBottom: 12 },
  title:  { fontWeight: '600', marginBottom: 6, textAlign: 'center' },
  sub:    { textAlign: 'center', lineHeight: 20 },
});
