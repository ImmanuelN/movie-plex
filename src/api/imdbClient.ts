import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { APIError } from './types';

const BASE_URL = 'https://api.imdbapi.dev';
const TIMEOUT = 30000;
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

class IMDBClient {
  private client: AxiosInstance;
  private requestCache: Map<string, { data: any; timestamp: number }>;
  private cacheTimeout = 5 * 60 * 1000; // 5 minutes
  private storageKey = 'imdbClient_cache_v1';

  constructor() {
    this.client = axios.create({
      baseURL: BASE_URL,
      timeout: TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    this.requestCache = new Map();
    // Try to hydrate cache from AsyncStorage
    this.loadCacheFromStorage().catch((e) => console.debug('loadCacheFromStorage error', e));

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Add any auth tokens or custom headers here if needed
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        return this.handleError(error);
      }
    );
  }

  private async handleError(error: AxiosError): Promise<never> {
    const apiError: APIError = {
      code: error.response?.status || 500,
      message: error.message || 'An unexpected error occurred',
      details: error.response?.data,
    };

    // Handle specific error cases
    if (error.code === 'ECONNABORTED') {
      apiError.message = 'Request timeout - please try again';
    } else if (!error.response) {
      apiError.message = 'Network error - please check your connection';
    } else if (error.response.status === 429) {
      apiError.message = 'Too many requests - please wait a moment';
    } else if (error.response.status >= 500) {
      apiError.message = 'Server error - please try again later';
    }

    throw apiError;
  }

  private getCacheKey(url: string, params?: any): string {
    return `${url}${params ? JSON.stringify(params) : ''}`;
  }

  private getFromCache(key: string): any | null {
    const cached = this.requestCache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }
    this.requestCache.delete(key);
    return null;
  }

  private setCache(key: string, data: any): void {
    this.requestCache.set(key, {
      data,
      timestamp: Date.now(),
    });
    this.persistCacheToStorage();
  }

  public clearCache(): void {
    this.requestCache.clear();
    AsyncStorage.removeItem(this.storageKey).catch(() => {});
  }

  private async persistCacheToStorage() {
    try {
      const obj: Record<string, any> = {};
      this.requestCache.forEach((v, k) => {
        obj[k] = v;
      });
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(obj));
    } catch (e) {
      console.debug('persistCacheToStorage error', e);
    }
  }

  private async loadCacheFromStorage() {
    try {
      const str = await AsyncStorage.getItem(this.storageKey);
      if (!str) return;
      const obj = JSON.parse(str);
      Object.keys(obj).forEach((k) => this.requestCache.set(k, obj[k]));
    } catch (e) {
      console.debug('loadCacheFromStorage parse error', e);
    }
  }

  async get<T>(
    url: string,
    params?: any,
    config?: AxiosRequestConfig,
    useCache = true
  ): Promise<T> {
    const cacheKey = this.getCacheKey(url, params);

    // Check cache
    if (useCache) {
      const cachedData = this.getFromCache(cacheKey);
      if (cachedData) {
        return cachedData;
      }
    }

    // Make request with retry logic
    let lastError: any;
    for (let i = 0; i < MAX_RETRIES; i++) {
      try {
        // Debugging logs removed
        const response = await this.client.get<T>(url, {
          ...config,
          params,
        });

        // Cache successful response
        if (useCache) {
          this.setCache(cacheKey, response.data);
        }

        return response.data;
      } catch (error) {
        lastError = error;
        
        // Don't retry on client errors (4xx)
        if (error instanceof Error && 'response' in error) {
          const axiosError = error as AxiosError;
          if (axiosError.response && axiosError.response.status < 500) {
            throw error;
          }
        }

        // If this is the last retry and we have a cache, return it as offline fallback
        if (i === MAX_RETRIES - 1) {
          const cached = this.getFromCache(cacheKey);
          if (cached) return cached;
        }

        // Wait before retrying
        if (i < MAX_RETRIES - 1) {
          await new Promise((resolve) =>
            setTimeout(resolve, RETRY_DELAY * (i + 1))
          );
        }
      }
    }

    throw lastError;
  }

  // Support raw axios with cancellation via AbortSignal
  async getWithSignal<T>(url: string, signal?: AbortSignal, params?: any, useCache = true): Promise<T> {
    const c = axios.CancelToken.source();
    if (signal) {
      signal.addEventListener('abort', () => {
        try {
          c.cancel('abort');
        } catch (e) {
          console.debug('cancel token error', e);
        }
      });
    }
    return this.get<T>(url, params, { cancelToken: c.token }, useCache);
  }

  async post<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }
}

export const imdbClient = new IMDBClient();
