import axios, { AxiosInstance, AxiosError } from 'axios';
import Constants from 'expo-constants';
import { supabase } from './supabase';

// Use Supabase Edge Functions instead of local backend
const SUPABASE_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_SUPABASE_URL || '';
const API_BASE_URL = `${SUPABASE_URL}/functions/v1`;

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token (optional for guest mode)
    this.client.interceptors.request.use(
      async (config) => {
        try {
          const { data: { session } } = await supabase.auth.getSession();

          if (session?.access_token) {
            config.headers.Authorization = `Bearer ${session.access_token}`;
          }
          // If no session, continue without auth token (guest mode)
        } catch (error) {
          console.log('No auth session available, continuing in guest mode');
        }

        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Handle unauthorized error (e.g., redirect to login)
          console.log('Unauthorized, redirecting to login...');
        }

        return Promise.reject(error);
      }
    );
  }

  // Helper methods
  async get<T = any>(url: string, params?: any) {
    const response = await this.client.get<T>(url, { params });
    return response.data;
  }

  async post<T = any>(url: string, data?: any) {
    const response = await this.client.post<T>(url, data);
    return response.data;
  }

  async put<T = any>(url: string, data?: any) {
    const response = await this.client.put<T>(url, data);
    return response.data;
  }

  async delete<T = any>(url: string) {
    const response = await this.client.delete<T>(url);
    return response.data;
  }

  async patch<T = any>(url: string, data?: any) {
    const response = await this.client.patch<T>(url, data);
    return response.data;
  }

  // Edge Function-specific methods
  async getTodaysPrompt<T = any>() {
    return this.get<T>('/get-todays-prompt');
  }

  async getPromptById<T = any>(id: string) {
    return this.get<T>(`/get-prompt-by-id?id=${id}`);
  }
}

export const apiService = new ApiService();
export default apiService;
