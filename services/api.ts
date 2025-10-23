import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import Constants from 'expo-constants';
import { tokenStorage } from './tokenStorage';
import { RefreshTokenResponse } from '../types/api';

const API_URL = Constants.expoConfig?.extra?.payloadApiUrl || process.env.EXPO_PUBLIC_PAYLOAD_API_URL || 'http://localhost:3000/api';

console.log('[ApiClient] API_URL:', API_URL);

class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value?: any) => void;
    reject: (error?: any) => void;
  }> = [];

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        const token = await tokenStorage.getAccessToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then(() => {
                return this.client(originalRequest);
              })
              .catch((err) => {
                return Promise.reject(err);
              });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const currentToken = await tokenStorage.getAccessToken();
            if (!currentToken) {
              throw new Error('No token available');
            }

            const response = await axios.post<RefreshTokenResponse>(
              `${API_URL}/users/refresh-token`,
              {},
              {
                headers: {
                  Authorization: `Bearer ${currentToken}`,
                },
              }
            );

            const { token: newAccessToken } = response.data;

            await tokenStorage.setAccessToken(newAccessToken);
            await tokenStorage.setRefreshToken(newAccessToken);

            this.failedQueue.forEach((promise) => promise.resolve());
            this.failedQueue = [];

            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            }

            return this.client(originalRequest);
          } catch (refreshError) {
            this.failedQueue.forEach((promise) => promise.reject(refreshError));
            this.failedQueue = [];

            await tokenStorage.clearTokens();
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  getClient(): AxiosInstance {
    return this.client;
  }
}

export const apiClient = new ApiClient().getClient();
