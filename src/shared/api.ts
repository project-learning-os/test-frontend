import axios from 'axios';
import log from './log';
import type { User } from '../types/user';

// BASE CONFIGURATION

// Always same-origin: Vite proxies /api in development, vercel.json rewrites it in production.
// Calling Render directly would make the auth cookies cross-site.
const baseURL = '/api/';

const api = axios.create({
  baseURL,
  timeout: 30000,
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
  withCredentials: true,
});

let refreshPromise: Promise<void> | null = null;

function toApiError(error: any): ApiError {
  if (!error.response) {
    const networkError: ApiError = {
      status: 0,
      code: 'network_error',
      message: 'Network error. Please check your connection.',
      isNetworkError: true,
    };
    return networkError;
  }
  const payload = error.response?.data;
  const normalized: ApiError = {
    status: error.response?.status ?? 0,
    code: payload?.code ?? payload?.error ?? `http_${error.response?.status ?? 0}`,
    message: payload?.detail || payload?.message || error.message || 'Something went wrong.',
    errors: payload?.errors,
    data: payload,
  };
  return normalized;
}

export async function refreshSession(): Promise<void> {
  if (refreshPromise) return refreshPromise;

  const request = (): Promise<void> =>
    axios
      .post(`${baseURL}auth/refresh-token`, {}, { withCredentials: true, headers: { 'X-Requested-With': 'XMLHttpRequest' }, timeout: 30000 })
      .then(() => {})
      .catch((error) => {
        if (error.response?.status === 409) return; // another tab already refreshed
        throw toApiError(error);
      });

  // The Web Lock lets only one tab refresh at a time.
  const run: Promise<void> = navigator.locks ? navigator.locks.request('auth-refresh', request) : request();
  refreshPromise = run.finally(() => {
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
  resolve: () => void;
  reject: (error: unknown) => void;
};

let isRefreshing = false;
let failedQueue: FailedQueueItem[] = [];

const processQueue = (error?: unknown) => {
  failedQueue.forEach((prom) => (error ? prom.reject(error) : prom.resolve()));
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

    const skipRetryUrls = ['/auth/refresh-token', '/auth/login', '/auth/signup', '/auth/otp-verify', '/auth/resend-otp', '/auth/create-profile'];
    const shouldSkipRetry = skipRetryUrls.some(url => originalRequest?.url?.includes(url));

    if (error.response?.status === 401 && !originalRequest?._retry && !shouldSkipRetry) {
      if (isRefreshing) {
        return new Promise<void>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(() => api(originalRequest));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await refreshSession();
        processQueue();
        return api(originalRequest);
      } catch (refreshError: any) {
        processQueue(refreshError);
        const authPaths = ['/login', '/signup', '/verify-email', '/forgot-password', '/reset-password', '/complete-profile', '/invite'];
        if (refreshError.status === 401 && !authPaths.some(p => window.location.pathname.startsWith(p))) {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(toApiError(error));
  }
);

/**
 * Every rejection coming out of this axios instance is normalized to `ApiError`.
 */
export interface ApiError {
  status: number;
  code: string;
  message: string;
  errors?: unknown;
  data?: unknown;
  isNetworkError?: boolean;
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
  resendOtp: (email: string) =>
    api.post('/auth/resend-otp', { email }).then((r) => r.data),
  createProfile: (data: {
    account_type: 'learner' | 'educator';
    username: string;
    nickname: string;
    dob: string | null;
    gender: string | null;
    mobile_phone_number: string | null;
    country_code: string | null;
  }) =>
    api.post('/auth/create-profile', data).then((r) => r.data),
};

export const oauthAPI = {
  googleLogin: async () => {
    const { data } = await api.get<{ auth_url: string }>('/auth/google');
    window.location.href = data.auth_url;
  },
};