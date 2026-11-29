import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://10.0.2.2:8000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach JWT
apiClient.interceptors.request.use(
  async (config) => {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    const token = await SecureStore.getItemAsync('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor — unified error messages
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    console.error('[API Error]', error.response?.status || error.code || 'NETWORK', error.response?.data?.message || error.message);
    if (error.response?.status === 401) {
      // Token expired — clear stored credentials
      await SecureStore.deleteItemAsync('auth_token');
      await SecureStore.deleteItemAsync('auth_user');
    }
    const message =
      error.code === 'ECONNABORTED'
        ? 'Request timed out. Check that the backend server is running and reachable.'
        : error.response?.data?.message ||
          error.message ||
          'Network error. Please try again.';
    return Promise.reject(new Error(message));
  },
);

export default apiClient;
