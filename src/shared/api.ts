import axios from 'axios';
import log from './log';
import type { User } from '../types/user';

// BASE CONFIGURATION

const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/?$/, '/');
  }
  // Default: use /api/ prefix, proxied to backend via vercel.json rewrites
  return '/api/';
};

const baseURL = getApiBaseUrl();

const api = axios.create({
  baseURL,
  timeout: 30000,
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
  withCredentials: true,
});

// TOKEN MANAGEMENT
let accessToken: string | null = localStorage.getItem('access_token');
let refreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null | undefined) {
  accessToken = token ?? null;
  if (accessToken) {
    localStorage.setItem('access_token', accessToken);
  } else {
    localStorage.removeItem('access_token');
  }
}

export function getAccessToken() {
  return accessToken;
}

export async function refreshSession(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = axios
    .post(`${baseURL}auth/refresh-token`, {}, { withCredentials: true, headers: { 'X-Requested-With': 'XMLHttpRequest' } })
    .then(({ data }) => {
      const newToken = typeof data?.access_token === 'string' ? data.access_token : null;
      // Cookie-only refresh responses (no access_token body) keep the existing token.
      if (newToken) {
        setAccessToken(newToken);
      }
      return newToken;
    })
    .catch((error) => {
      setAccessToken(null);
      throw error;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

// REQUEST INTERCEPTOR
api.interceptors.request.use(
  (config) => {
    if (!(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    } else {
      delete config.headers['Content-Type'];
    }

    if (accessToken) {
      config.headers['Authorization'] = `Bearer ${accessToken}`;
    } else if (config.headers?.Authorization) {
      delete config.headers.Authorization;
    }

    if (import.meta.env.VITE_IS_PRODUCTION === 'false') {
      log('Request:', { method: config.method?.toUpperCase(), url: config.url, data: config.data });
    }
    return config;
  },
  (error) => {
    log('Request Error:', error);
    return Promise.reject(error);
  }
);

// RESPONSE INTERCEPTOR
type FailedQueueItem = {
  resolve: (token: string | null) => void;
  reject: (error: unknown) => void;
};

let isRefreshing = false;
let failedQueue: FailedQueueItem[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => (error ? prom.reject(error) : prom.resolve(token)));
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => {
    if (import.meta.env.VITE_IS_PRODUCTION === 'false') {
      log('Response:', { status: response.status, url: response.config.url, data: response.data });
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (import.meta.env.VITE_IS_PRODUCTION === 'false') {
      log('Response Error:', {
        status: error.response?.status,
        url: error.config?.url,
        message: error.response?.data?.detail || error.response?.data?.message || error.message,
      });
    }

    const skipRetryUrls = ['/auth/refresh-token', '/auth/login', '/auth/signup'];
    const shouldSkipRetry = skipRetryUrls.some(url => originalRequest?.url?.includes(url));

    if (error.response?.status === 401 && !originalRequest?._retry && !shouldSkipRetry) {
      if (isRefreshing) {
        return new Promise<string | null>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers = originalRequest.headers ?? {};
            if (token) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            } else {
              delete originalRequest.headers.Authorization;
            }
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newToken = await refreshSession();
        originalRequest.headers = originalRequest.headers ?? {};
        if (newToken) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        } else {
          delete originalRequest.headers.Authorization;
        }
        processQueue(null, newToken);
        return api(originalRequest);
      } catch (refreshError: any) {
        processQueue(refreshError, null);
        const authPaths = ['/login', '/signup', '/forgot-password', '/complete-profile', '/invite'];
        if (!authPaths.some(p => window.location.pathname.startsWith(p))) {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (!error.response) {
      const networkError: ApiError = {
        status: 0,
        code: 'network_error',
        message: 'Network error. Please check your connection.',
        isNetworkError: true,
      };
      return Promise.reject(networkError);
    }

    const payload = error.response?.data;
    const normalized: ApiError = {
      status: error.response?.status ?? 0,
      code: payload?.code ?? payload?.error ?? `http_${error.response?.status ?? 0}`,
      message: payload?.detail || payload?.message || error.message || 'Something went wrong.',
      errors: payload?.errors,
      data: payload,
    };
    return Promise.reject(normalized);
  }
);

/**
 * Every rejection coming out of this axios instance is normalized to `ApiError`.
 * Use `getErrorMessage(err)` for user-facing toasts so wording stays consistent.
 */
export interface ApiError {
  status: number;
  code: string;
  message: string;
  errors?: unknown;
  data?: unknown;
  isNetworkError?: boolean;
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!error) return fallback;
  const e = error as Partial<ApiError> & { message?: string };
  if (typeof e.message === 'string' && e.message.trim()) return e.message;
  return fallback;
}

export const authAPI = {
  signup: (email: string, password: string) =>
    api.post('/auth/signup', { email, password }).then((r) => r.data),
  verifyOtp: (email: string, otp: string) =>
    api.post('/auth/otp-verify', { email, otp }).then((r) => r.data),
  login: (email: string, password: string, remember_me = false) =>
    api.post('/auth/login', { email, password, remember_me }).then((r) => r.data),
  logout: (allDevices = false) =>
    api.post('/auth/logout', null, { params: { all_devices: allDevices } }).then((r) => r.data),
  me: () => api.get<User>('/auth/me').then((r) => r.data),
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (data: { email: string; otp: string; new_password: string; confirm_password: string }) =>
    api.post('/auth/reset-password', data).then((r) => r.data),
  setPassword: (data: { new_password: string; confirm_password: string }) =>
    api.post('/auth/set-password', data).then((r) => r.data),
  changePassword: (data: { current_password: string; new_password: string; confirm_password: string }) =>
    api.post('/auth/change-password', data).then((r) => r.data),
};

export const oauthAPI = {
  googleLogin: async () => {
    const { data } = await api.get<{ auth_url: string }>('/auth/google');
    window.location.href = data.auth_url;
  },
};
