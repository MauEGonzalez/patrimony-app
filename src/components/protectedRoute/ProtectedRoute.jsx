import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useProfile } from '../../hooks/useProfile.js';
import FullScreenLoader from '../fullScreenLoader/FullScreenLoader.jsx';
import OnboardingPage from '../../pages/onboardingPage/OnboardingPage.jsx';

/**
 * Deja pasar solo a usuarios logueados y con el perfil configurado.
 * Si falta el perfil (cuenta nueva o de la versión anterior), muestra la configuración inicial.
 */
export default function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();
  const { profileLoading, needsOnboarding } = useProfile();

  if (!currentUser) return <Navigate to="/login" replace />;
  if (profileLoading) return <FullScreenLoader />;
  if (needsOnboarding) return <OnboardingPage />;
  return children;
}
