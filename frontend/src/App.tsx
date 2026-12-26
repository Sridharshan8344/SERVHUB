import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import SplashLoader from './components/SplashLoader';
import LoginPage from './pages/LoginPage';
import OnboardingCustomer from './pages/OnboardingCustomer';
import OnboardingProvider from './pages/OnboardingProvider';
import CustomerDashboard from './pages/CustomerDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import BookingTracker from './pages/BookingTracker';
import AdminPortal from './pages/AdminPortal';
import InvoicePage from './pages/InvoicePage';

// Route guards
const RequireAuth: React.FC<{ children: React.ReactNode; roles?: string[] }> = ({ children, roles }) => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const RequireOnboarded: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  if (!user.onboarded) {
    return <Navigate to={user.role === 'provider' ? '/onboarding/provider' : '/onboarding/customer'} replace />;
  }
  return <>{children}</>;
};

const App: React.FC = () => {
  const [splashDone, setSplashDone] = useState(false);

  if (!splashDone) return <SplashLoader onDone={() => setSplashDone(true)} />;

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />

        {/* Onboarding (auth required, not yet onboarded) */}
        <Route path="/onboarding/customer" element={
          <RequireAuth><OnboardingCustomer /></RequireAuth>
        } />
        <Route path="/onboarding/provider" element={
          <RequireAuth><OnboardingProvider /></RequireAuth>
        } />

        {/* Customer */}
        <Route path="/dashboard" element={
          <RequireAuth roles={['customer']}><RequireOnboarded><CustomerDashboard /></RequireOnboarded></RequireAuth>
        } />

        {/* Provider */}
        <Route path="/provider" element={
          <RequireAuth roles={['provider']}><RequireOnboarded><ProviderDashboard /></RequireOnboarded></RequireAuth>
        } />

        {/* Booking Tracker (customer + provider) */}
        <Route path="/booking/:id" element={
          <RequireAuth roles={['customer', 'provider']}><BookingTracker /></RequireAuth>
        } />

        {/* Invoice */}
        <Route path="/invoice/:id" element={
          <RequireAuth><InvoicePage /></RequireAuth>
        } />

        {/* Admin */}
        <Route path="/admin" element={
          <RequireAuth roles={['admin']}><AdminPortal /></RequireAuth>
        } />

        {/* Catch-all */}
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  );
};

const RootRedirect: React.FC = () => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  if (!user.onboarded) return <Navigate to={user.role === 'provider' ? '/onboarding/provider' : '/onboarding/customer'} replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'provider') return <Navigate to="/provider" replace />;
  return <Navigate to="/dashboard" replace />;
};

export default App;
