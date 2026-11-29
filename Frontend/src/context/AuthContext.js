import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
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
    await GoogleSignin.hasPlayServices();
    const signInResult = await GoogleSignin.signIn();
    // expo-modules compatible path: idToken lives in data.idToken (SDK v13+)
    const idToken =
      signInResult.data?.idToken ||
      signInResult.idToken;
    if (!idToken) throw new Error('No idToken returned from Google Sign-In');

    const result = await authService.loginWithGoogle(idToken);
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
