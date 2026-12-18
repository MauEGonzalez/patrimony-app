import React from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../firebaseConfig';
import { useAuth } from '../../hooks/useAuth.js';
import { showErrorAlert } from '../../utils/alerts';
import AuthForm from '../../components/authForm/AuthForm';
import styles from './RegisterPage.module.css';

// Enlaces que van dentro del texto traducido "Al crear tu cuenta aceptás..."
const LEGAL_LINKS = {
  terms: <Link to="/terminos" />,
  privacy: <Link to="/privacidad" />,
};

export default function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  if (currentUser) return <Navigate to="/" replace />;

  const handleRegister = async (email, password) => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      // Al no tener perfil todavía, la app muestra primero la configuración de país y moneda.
      navigate('/', { replace: true });
    } catch (error) {
      console.error('Register error:', error);
      showErrorAlert(
        t('auth.registerErrorTitle'),
        t(error.code === 'auth/email-already-in-use' ? 'auth.emailInUse' : 'auth.genericError'),
      );
    }
  };

  return (
    <div className={styles.page}>
      <AuthForm formType="register" onSubmit={handleRegister} />
      <p className={styles.legal}>
        <Trans i18nKey="legal.acceptOnRegister" components={LEGAL_LINKS} />
      </p>
    </div>
  );
}
