import apiClient from './apiClient';
import * as SecureStore from 'expo-secure-store';
import { API_ROUTES } from '../constants';

export const authService = {
  async loginWithGoogle(idToken) {
    const res = await apiClient.post(API_ROUTES.AUTH.GOOGLE, { idToken });
    const { token, user } = res.data.data;
    await SecureStore.setItemAsync('auth_token', token);
    await SecureStore.setItemAsync('auth_user', JSON.stringify(user));
    return { token, user };
  },

  async getMe() {
    const res = await apiClient.get(API_ROUTES.AUTH.ME);
    return res.data.data.user;
  },

  async logout() {
    try {
      await apiClient.post(API_ROUTES.AUTH.LOGOUT);
    } finally {
      await SecureStore.deleteItemAsync('auth_token');
      await SecureStore.deleteItemAsync('auth_user');
    }
  },

  async getStoredUser() {
    const user = await SecureStore.getItemAsync('auth_user');
    return user ? JSON.parse(user) : null;
  },

  async getStoredToken() {
    return SecureStore.getItemAsync('auth_token');
  },
};
