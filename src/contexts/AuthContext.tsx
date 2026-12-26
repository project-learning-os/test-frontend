import { createContext, useCallback, useContext, useMemo } from 'react';
import type { PropsWithChildren } from 'react';
import { Navigate, Outlet } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { authAPI } from '../shared/api';
import type { ApiError } from '../shared/api';
import type { User } from '../types/user';

const SESSION_FLAG = 'logged_in';
const ME_KEY = ['me'] as const;
const isDev = import.meta.env.VITE_IS_PRODUCTION === 'false';

const DEV_USER: User = {
  id: 1,
  email: 'example@example.com',
  username: 'example',
  nickname: 'Example User',
  profile_picture_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Developer',
  is_email_verified: true,
  has_password: true,
  has_google: false,
  account_type: 'learner',
  created_at: new Date().toISOString(),
};

function hasSessionFlag(): boolean {
  return document.cookie.split('; ').some((c) => c.startsWith(`${SESSION_FLAG}=`));
}

async function fetchMe(): Promise<User | null> {
  if (isDev) return DEV_USER;
  if (!hasSessionFlag()) return null;
  try {
    return await authAPI.me();
  } catch (err) {
    if ((err as ApiError).status === 401) return null;
    throw err;
  }
}

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isNetworkError: boolean;
  isServerError: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  logout: (allDevices?: boolean) => Promise<void>;
  refreshUser: () => Promise<User | null>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ME_KEY,
    queryFn: fetchMe,
    staleTime: Infinity,
    retry: false,
  });

  const refreshUser = useCallback(
    () => queryClient.fetchQuery({ queryKey: ME_KEY, queryFn: fetchMe, staleTime: 0 }),
    [queryClient]
  );

  const login = useCallback(
    async (email: string, password: string, rememberMe = false) => {
      await authAPI.login(email, password, rememberMe);
      const next = await refreshUser();
      if (!next) throw new Error('Could not start your session. Please try again.');
    },
    [refreshUser]
  );

  const logout = useCallback(
    async (allDevices = false) => {
      try {
        if (!isDev) await authAPI.logout(allDevices);
      } finally {
        queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== ME_KEY[0] });
        queryClient.setQueryData(ME_KEY, null);
      }
    },
    [queryClient]
  );

  const setUser = useCallback(
    (next: User | null) => {
      queryClient.setQueryData(ME_KEY, next);
    },
    [queryClient]
  );

  const user = data ?? null;
  const isNetworkError = (error as ApiError | null)?.isNetworkError === true;
const isServerError = error !== null && !isNetworkError && data === undefined;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      isNetworkError,
      isServerError,
      login,
      logout,
      refreshUser,
      setUser,
    }),
    [user, isLoading, isNetworkError, isServerError, login, logout, refreshUser, setUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function ProtectedRoute() {
  const { isAuthenticated, isLoading, isNetworkError, isServerError, refreshUser } = useAuth();

  if (isLoading) return <div>Loading...</div>;

  if (isNetworkError) {
    return (
      <div>
        <p>Network error. Please check your connection.</p>
        <button onClick={() => refreshUser().catch(() => undefined)}>Retry</button>
      </div>
    );
  }

  if (isServerError) {
    return (
      <div>
        <p>Something went wrong. Please try again.</p>
        <button onClick={() => refreshUser().catch(() => undefined)}>Retry</button>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <div>Loading...</div>;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <Outlet />;
}