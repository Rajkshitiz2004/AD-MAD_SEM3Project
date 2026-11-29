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
    const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
    console.log('[LoginScreen] Configuring GoogleSignin. webClientId configured:', Boolean(webClientId && !webClientId.includes('your-web-client-id')));
    GoogleSignin.configure({
      webClientId,
      offlineAccess: false,
    });
  }, []);

  const handleGoogleSignIn = async () => {
    const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
    if (!webClientId || webClientId.includes('your-web-client-id')) {
      Alert.alert(
        'Configuration Required',
        'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is not configured in Frontend/.env.'
      );
      return;
    }

    setLoading(true);
    try {
      console.log('[LoginScreen] Initiating Google Sign-In...');
      await loginWithGoogle();
      console.log('[LoginScreen] Login complete, requesting notification permissions...');
      // Request notification permissions after login
      const granted = await requestNotificationPermissions();
      if (granted) {
        const pushToken = await getExpoPushToken();
        if (pushToken) {
          try { await notificationService.registerDevice(pushToken); } catch {}
        }
      }
    } catch (err) {
      console.error('[LoginScreen] Google Sign-In error:', err?.code || 'NO_CODE', err?.message);
      if (err.code === statusCodes.SIGN_IN_CANCELLED) {
        // User cancelled — do nothing
      } else if (err.code === statusCodes.IN_PROGRESS) {
        Alert.alert('Sign-in In Progress', 'A sign-in operation is already in progress.');
      } else if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert('Play Services Unavailable', 'Google Play Services is not available or outdated on this device.');
      } else {
        Alert.alert('Sign-in Failed', err.message || 'Please check your network and Google configuration.');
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
