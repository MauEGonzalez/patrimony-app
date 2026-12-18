import React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../firebaseConfig';
import { useAuth } from '../../hooks/useAuth.js';
import { showErrorAlert } from '../../utils/alerts';
import AuthForm from '../../components/authForm/AuthForm';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  // Si ya hay sesión iniciada, no tiene sentido mostrar el login
  if (currentUser) return <Navigate to="/" replace />;

  const handleLogin = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/', { replace: true });
    } catch (error) {
      console.error('Login error:', error);
      showErrorAlert(t('auth.loginErrorTitle'), t('auth.loginErrorText'));
    }
  };

  return (
    <div className={styles.page}>
      <AuthForm formType="login" onSubmit={handleLogin} />
    </div>
  );
}
