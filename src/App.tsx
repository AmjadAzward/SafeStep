import { FeedbackProvider } from './components/Feedback';
import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { AuthPage } from './pages/AuthPage';
import { ResidentHomePage } from './pages/ResidentHomePage';
import { HouseholdPage } from './pages/HouseholdPage';
import { OfficerDashboardPage } from './pages/OfficerDashboardPage';
import { SmsLogPage } from './pages/SmsLogPage';

function ProtectedRoute({
  children,
  requireRole,
}: {
  children: React.ReactNode;
  requireRole?: 'resident' | 'officer';
}) {
  const { profile, loading } = useApp();

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-brand/25 border-t-brand" aria-label="Loading" />
      </div>
    );
  }

  if (!profile) {
    return <Navigate to="/auth" replace />;
  }

  if (requireRole && profile.role !== requireRole) {
    return <Navigate to={profile.role === 'officer' ? '/officer' : '/'} replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const { profile } = useApp();

  return (
    <Layout>
      <Routes>
        <Route
          path="/auth"
          element={
            profile ? (
              <Navigate to={profile.role === 'officer' ? '/officer' : '/'} replace />
            ) : (
              <AuthPage />
            )
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute requireRole="resident">
              <ResidentHomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/household"
          element={
            <ProtectedRoute requireRole="resident">
              <HouseholdPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/officer"
          element={
            <ProtectedRoute requireRole="officer">
              <OfficerDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sms-log"
          element={
            <ProtectedRoute>
              <SmsLogPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <FeedbackProvider>
          <AppRoutes />
        </FeedbackProvider>
      </AppProvider>
    </BrowserRouter>
  );
}
