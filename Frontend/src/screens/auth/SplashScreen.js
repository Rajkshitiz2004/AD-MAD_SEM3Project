import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import { COLORS } from '../../theme';

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>✅</Text>
      <Text style={styles.appName}>ToDo</Text>
      <ActivityIndicator color={COLORS.primary} style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  logo:      { fontSize: 72, marginBottom: 16 },
  appName:   { fontSize: 36, fontWeight: '700', color: '#fff', letterSpacing: 2 },
  spinner:   { marginTop: 32 },
});
