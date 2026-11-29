import React, { useState, useEffect } from 'react';
import {
  View, StyleSheet, Image, Platform, Alert, KeyboardAvoidingView,
} from 'react-native';
import { Button, Text, useTheme, ActivityIndicator } from 'react-native-paper';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../theme';
import { requestNotificationPermissions, getExpoPushToken } from '../../hooks/useNotifications';
import { notificationService } from '../../services';

export default function LoginScreen() {
  const theme = useTheme();
  const { loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
      androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
      offlineAccess: false,
    });
  }, []);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      // Request notification permissions after login
      const granted = await requestNotificationPermissions();
      if (granted) {
        const pushToken = await getExpoPushToken();
        if (pushToken) {
          try { await notificationService.registerDevice(pushToken); } catch {}
        }
      }
    } catch (err) {
      if (err.code === statusCodes.SIGN_IN_CANCELLED) {
        // User cancelled — do nothing
      } else if (err.code === statusCodes.IN_PROGRESS) {
        Alert.alert('Sign-in already in progress');
      } else if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert('Google Play Services not available');
      } else {
        Alert.alert('Sign-in Failed', err.message || 'Please try again');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={[styles.container, { backgroundColor: theme.colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Hero section */}
      <View style={styles.hero}>
        <Text style={styles.emoji}>✅</Text>
        <Text variant="displaySmall" style={[styles.appName, { color: theme.colors.primary }]}>
          ToDo
        </Text>
        <Text variant="bodyLarge" style={[styles.tagline, { color: theme.colors.onSurfaceVariant }]}>
          Organise your day, one task at a time
        </Text>
      </View>

      {/* Features list */}
      <View style={styles.features}>
        {[
          ['📋', 'Create and manage tasks'],
          ['🏷️', 'Organise with categories'],
          ['📅', 'Set deadlines and reminders'],
          ['📊', 'Track your progress'],
        ].map(([icon, label]) => (
          <View key={label} style={styles.featureRow}>
            <Text style={styles.featureIcon}>{icon}</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurface }}>{label}</Text>
          </View>
        ))}
      </View>

      {/* Sign-in button */}
      <View style={styles.buttonArea}>
        {loading ? (
          <ActivityIndicator color={theme.colors.primary} size="large" />
        ) : (
          <Button
            mode="contained"
            icon="google"
            onPress={handleGoogleSignIn}
            style={styles.googleBtn}
            contentStyle={styles.googleBtnContent}
            labelStyle={styles.googleBtnLabel}
          >
            Continue with Google
          </Button>
        )}
        <Text variant="bodySmall" style={[styles.disclaimer, { color: theme.colors.onSurfaceVariant }]}>
          By continuing, you agree to our terms of service
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, padding: 24 },
  hero:           { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emoji:          { fontSize: 80, marginBottom: 16 },
  appName:        { fontWeight: '700', letterSpacing: 2, marginBottom: 8 },
  tagline:        { textAlign: 'center', lineHeight: 24 },
  features:       { paddingHorizontal: 24, paddingBottom: 24 },
  featureRow:     { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  featureIcon:    { fontSize: 20, width: 28 },
  buttonArea:     { paddingBottom: 40, alignItems: 'center' },
  googleBtn:      { width: '100%', borderRadius: 28 },
  googleBtnContent:{ height: 52, paddingHorizontal: 24 },
  googleBtnLabel: { fontSize: 16, fontWeight: '600' },
  disclaimer:     { marginTop: 16, textAlign: 'center' },
});
