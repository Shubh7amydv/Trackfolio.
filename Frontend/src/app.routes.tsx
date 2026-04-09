import { createBrowserRouter } from 'react-router';
import { ProtectedRoute } from './features/auth/components/ProtectedRoute';
import LoginPage from './features/auth/pages/login';
import RegisterPage from './features/auth/pages/register';
import DashboardPage from './features/board/pages/dashboard';
import LandingPage from './features/landing/pages/landing';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/app',
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
]);
