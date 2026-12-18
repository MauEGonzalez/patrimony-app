import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import AuthProvider from './context/AuthContext.jsx';
import ProtectedRoute from './components/protectedRoute/ProtectedRoute.jsx';
import ProfileProvider from './context/ProfileProvider.jsx';
import PremiumProvider from './context/PremiumProvider.jsx';
import ThemeProvider from './context/ThemeProvider.jsx';
import DeviceSettingsProvider from './context/DeviceSettingsProvider.jsx';
import NativeShell from './components/nativeShell/NativeShell.jsx';
import MainLayout from './layouts/MainLayout.jsx';

// Carga diferida: cada página (y librerías pesadas como Recharts) se descarga
// recién cuando el usuario la visita, en vez de ir todo en un único bundle.
const DashboardPage = lazy(() => import('./pages/dashboardPage/DashboardPage.jsx'));
const IngresosPage = lazy(() => import('./pages/ingresosPage/IngresosPage.jsx'));
const GastosPage = lazy(() => import('./pages/gastosPage/GastosPage.jsx'));
const DeudasPage = lazy(() => import('./pages/deudasPage/DeudasPage.jsx'));
const ActivosPage = lazy(() => import('./pages/activosPage/ActivosPage.jsx'));
const AhorrosPage = lazy(() => import('./pages/ahorrosPage/AhorrosPage.jsx'));
const GastosRecurrentesPage = lazy(() => import('./pages/gastosRecurrentesPage/GastosRecurrentesPage.jsx'));
const LoginPage = lazy(() => import('./pages/loginPage/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/registerPage/RegisterPage.jsx'));
const ProfilePage = lazy(() => import('./pages/profilePage/ProfilePage.jsx'));
const BudgetsPage = lazy(() => import('./pages/budgetsPage/BudgetsPage.jsx'));
const PremiumPage = lazy(() => import('./pages/premiumPage/PremiumPage.jsx'));
const LegalPage = lazy(() => import('./pages/legalPage/LegalPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/notFoundPage/NotFoundPage.jsx'));

const fullScreenFallback = (
  <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg)' }} />
);

export default function App() {
  return (
    <AuthProvider>
      <ProfileProvider>
      <ThemeProvider>
      <PremiumProvider>
      <DeviceSettingsProvider>
      <NativeShell />
      <Suspense fallback={fullScreenFallback}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/privacidad" element={<LegalPage kind="privacy" />} />
          <Route path="/privacy" element={<LegalPage kind="privacy" />} />
          <Route path="/terminos" element={<LegalPage kind="terms" />} />
          <Route path="/terms" element={<LegalPage kind="terms" />} />
          <Route path="/eliminar-cuenta" element={<LegalPage kind="deletion" />} />
          <Route path="/delete-account" element={<LegalPage kind="deletion" />} />
          <Route
            path="/"
            element={<ProtectedRoute><MainLayout /></ProtectedRoute>}
          >
            <Route index element={<DashboardPage />} />
            <Route path="ingresos" element={<IngresosPage />} />
            <Route path="gastos" element={<GastosPage />} />
            <Route path="gastos-recurrentes" element={<GastosRecurrentesPage />} />
            <Route path="deudas" element={<DeudasPage />} />
            <Route path="activos" element={<ActivosPage />} />
            <Route path="ahorros" element={<AhorrosPage />} />
            <Route path="presupuestos" element={<BudgetsPage />} />
            <Route path="premium" element={<PremiumPage />} />
            <Route path="perfil" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
      </DeviceSettingsProvider>
      </PremiumProvider>
      </ThemeProvider>
      </ProfileProvider>
    </AuthProvider>
  );
}
