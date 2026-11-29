import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on app start
  useEffect(() => {
    (async () => {
      try {
        const storedToken = await SecureStore.getItemAsync('auth_token');
        const storedUser  = await SecureStore.getItemAsync('auth_user');
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          // Verify token is still valid
          try {
            const freshUser = await authService.getMe();
            setUser(freshUser);
            await SecureStore.setItemAsync('auth_user', JSON.stringify(freshUser));
          } catch {
            // Token invalid — clear
            await SecureStore.deleteItemAsync('auth_token');
            await SecureStore.deleteItemAsync('auth_user');
            setUser(null);
            setToken(null);
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const loginWithGoogle = useCallback(async () => {
    console.log('[AuthContext] Checking Google Play Services...');
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

    console.log('[AuthContext] Starting GoogleSignin.signIn()...');
    const signInResult = await GoogleSignin.signIn();

    if (signInResult?.type === 'cancelled') {
      console.log('[AuthContext] Google Sign-In cancelled by user');
      const cancelErr = new Error('Sign-in cancelled');
      cancelErr.code = statusCodes.SIGN_IN_CANCELLED;
      throw cancelErr;
    }

    // @react-native-google-signin/google-signin v13+ returns { type: 'success', data: { idToken, user } }
    const idToken = signInResult?.data?.idToken || signInResult?.idToken;
    if (!idToken) {
      console.error('[AuthContext] Google Sign-In succeeded but no idToken was returned. Check webClientId configuration.');
      throw new Error('No idToken returned from Google Sign-In. Verify EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID.');
    }

    console.log('[AuthContext] Google idToken received, authenticating with backend...');
    const result = await authService.loginWithGoogle(idToken);
    console.log('[AuthContext] Backend authentication succeeded for user:', result.user?.email);
    setUser(result.user);
    setToken(result.token);
    return result;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    try { await GoogleSignin.signOut(); } catch {}
    setUser(null);
    setToken(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
