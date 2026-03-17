import axios, { type AxiosInstance, AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ApiError } from '@/types/api';

class ApiClient {
  private client: AxiosInstance;
  private baseURL: string;
  private readonly DEFAULT_TIMEOUT = 30000; // 30 seconds for GET requests
  private readonly QUERY_TIMEOUT = 120000; // 2 minutes for POST/queries

  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || '/api';
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: this.DEFAULT_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add API key
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const apiKey = localStorage.getItem('crawllama_api_key');
        // Use longer timeout for POST requests (queries)
        if (config.method?.toLowerCase() === 'post') {
          config.timeout = this.QUERY_TIMEOUT;
        }
        console.log('[ApiClient] Request:', {
          method: config.method,
          url: config.url,
          baseURL: config.baseURL,
          timeout: config.timeout,
          hasApiKey: !!apiKey,
          apiKey: apiKey ? `${apiKey.substring(0, 8)}...` : 'none',
        });
        if (apiKey && config.headers) {
          config.headers['X-API-Key'] = apiKey;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => {
        console.log('[ApiClient] Response:', {
          status: response.status,
          url: response.config.url,
        });
        return response;
      },
      (error: AxiosError) => {
        console.error('[ApiClient] Error:', {
          message: error.message,
          code: error.code,
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          requestURL: error.config?.url,
        });

        if (error.response?.status === 401) {
          // Unauthorized - clear API key but don't redirect
          // Let the AuthContext handle authentication state
          localStorage.removeItem('crawllama_api_key');
        }
        return Promise.reject(this.handleError(error));
      }
    );
  }

  private handleError(error: AxiosError): ApiError {
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      return {
        detail: 'Request timed out. The query is taking longer than expected. This is normal for complex queries. Please wait or try a simpler query.',
        status: 0,
      };
    }
    if (error.response) {
      // Server responded with error
      const data = error.response.data as any;
      return {
        detail: data?.detail || data?.message || 'An error occurred',
        status: error.response.status,
        timestamp: data?.timestamp,
      };
    } else if (error.request) {
      // Request made but no response
      return {
        detail: 'No response from server. Please check your connection.',
        status: 0,
      };
    } else {
      // Request setup error
      return {
        detail: error.message || 'An unexpected error occurred',
        status: 0,
      };
    }
  }

  async get<T>(url: string, params?: any): Promise<T> {
    const response = await this.client.get<T>(url, { params });
    return response.data;
  }

  async post<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.post<T>(url, data);
    return response.data;
  }

  async delete<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.delete<T>(url, { data });
    return response.data;
  }

  async put<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.put<T>(url, data);
    return response.data;
  }
}

// Singleton instance
export const apiClient = new ApiClient();
