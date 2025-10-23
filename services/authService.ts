import { apiClient } from './api';
import { tokenStorage } from './tokenStorage';
import { AuthResponse, LoginCredentials, SignupCredentials, User } from '../types/api';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      console.log('[authService] Login attempt:', credentials.email);
      const response = await apiClient.post<AuthResponse>('/users/login', credentials);
      console.log('[authService] Login response:', response.data);

      const { token } = response.data;
      await tokenStorage.setAccessToken(token);
      await tokenStorage.setRefreshToken(token);

      return response.data;
    } catch (error: any) {
      console.error('[authService] Login error:', error.response?.data || error.message);
      throw error;
    }
  },

  async signup(credentials: SignupCredentials): Promise<AuthResponse> {
    try {
      console.log('[authService] Signup attempt:', credentials.email);
      const response = await apiClient.post<AuthResponse>('/users', credentials);
      console.log('[authService] Signup response:', response.data);

      const { token } = response.data;
      await tokenStorage.setAccessToken(token);
      await tokenStorage.setRefreshToken(token);

      return response.data;
    } catch (error: any) {
      console.error('[authService] Signup error:', error.response?.data || error.message);
      throw error;
    }
  },

  async logout(): Promise<void> {
    await tokenStorage.clearTokens();
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const token = await tokenStorage.getAccessToken();
      if (!token) {
        return null;
      }

      const response = await apiClient.get<{ user: User }>('/users/me');
      return response.data.user || null;
    } catch (error) {
      await tokenStorage.clearTokens();
      return null;
    }
  },

  async isAuthenticated(): Promise<boolean> {
    const token = await tokenStorage.getAccessToken();
    return !!token;
  },
};
