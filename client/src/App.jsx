import { Toaster } from 'react-hot-toast';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx';
import { ThemeProvider, useTheme } from './contexts/ThemeContext.jsx';
import MainLayout from './components/Layout/MainLayout.jsx';
import Login from './pages/Login.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Books from './pages/Books.jsx';
import Members from './pages/Members.jsx';
import Loans from './pages/Loans.jsx';
import Report from './pages/Report.jsx';
import Settings from './pages/Settings.jsx';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen text-primary">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen text-primary text-xl">Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Onboarding />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/dashboard" element={<ProtectedRoute><MainLayout><Dashboard /></MainLayout></ProtectedRoute>} />
      <Route path="/books" element={<ProtectedRoute><MainLayout><Books /></MainLayout></ProtectedRoute>} />
      <Route path="/members" element={<ProtectedRoute><MainLayout><Members /></MainLayout></ProtectedRoute>} />
      <Route path="/loans" element={<ProtectedRoute><MainLayout><Loans /></MainLayout></ProtectedRoute>} />
      <Route path="/report" element={<ProtectedRoute><MainLayout><Report /></MainLayout></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><MainLayout><Settings /></MainLayout></ProtectedRoute>} />
    </Routes>
  );
}

function ThemedToaster() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: {
          background: isDark ? '#242424' : '#ffffff',
          color: isDark ? '#fafafa' : '#1a1a1a',
          fontSize: '14px',
          fontFamily: 'JetBrains Mono',
          border: isDark ? '2px solid #333333' : '2px solid #d1d5db',
        },
        success: {
          style: {
            background: isDark ? '#065f46' : '#d1fae5',
            borderColor: isDark ? '#10b981' : '#059669',
            color: isDark ? '#fafafa' : '#065f46',
          },
        },
        error: {
          style: {
            background: isDark ? '#7f1d1d' : '#fee2e2',
            borderColor: isDark ? '#ef4444' : '#dc2626',
            color: isDark ? '#fafafa' : '#991b1b',
          },
        },
      }}
    />
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
        <ThemedToaster />
      </AuthProvider>
    </ThemeProvider>
  );
}
