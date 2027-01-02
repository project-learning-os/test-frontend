import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router';
import { AuthProvider, ProtectedRoute, PublicOnlyRoute } from './contexts/AuthContext';
import { CompleteProfilePage } from './features/auth/CompleteProfilePage';
import { ForgotPasswordPage } from './features/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './features/auth/ResetPasswordPage';
import { LoginPage } from './features/auth/LoginPage';
import { SignupPage } from './features/auth/SignupPage';
import { VerifyEmailPage } from './features/auth/VerifyEmailPage';
import { AuthLayout } from './components/auth/AuthLayout';
import { ComingSoonPage } from './features/home/ComingSoonPage';
import { HomeLayout } from './features/home/HomeLayout';

const NotebooksPage = lazy(() => import('./features/notebooks/NotebooksPage'));
const NotebookPage = lazy(() => import('./features/notebooks/NotebookPage'));
const DeskPage = lazy(() => import('./features/desk/DeskPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: true,
      retry: 1,
      staleTime: 2 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
    },
  },
});

// Keep in step with the .page exit transition in index.css.
const EXIT_MS = 180;

function AnimatedRoutes() {
  const location = useLocation();
  const [shown, setShown] = useState(location);
  const leaving = location.pathname !== shown.pathname;

  useEffect(() => {
    const timer = setTimeout(() => setShown(location), leaving ? EXIT_MS : 0);
    return () => clearTimeout(timer);
  }, [location, leaving]);

  return (
    <div className="contents" data-leaving={leaving || undefined}>
        <Routes location={leaving ? shown : location}>
          <Route element={<PublicOnlyRoute />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/complete-profile" element={<CompleteProfilePage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
            </Route>
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route element={<HomeLayout />}>
              <Route path="/" element={<DeskPage />} />
              <Route path="/notebooks" element={<NotebooksPage />} />
              <Route path="/notebooks/:id" element={<NotebookPage />} />
              <Route path="/profile" element={<ComingSoonPage title="Profile" />} />
              <Route path="/settings" element={<ComingSoonPage title="Settings" />} />
              {['Progress', 'Calendar', 'Search', 'Discover'].map((title) => (
                <Route key={title} path={`/${title.toLowerCase()}`} element={<ComingSoonPage title={title} />} />
              ))}
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AnimatedRoutes />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
