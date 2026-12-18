import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Logo from '../logo/Logo.jsx';
import styles from './AuthForm.module.css';

export default function AuthForm({ formType, onSubmit }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isLogin = formType === 'login';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit(email.trim(), password);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.brand}>
        <Logo size={72} />
        <span className={styles.brandName}>{t('app.name')}</span>
        <span className={styles.tagline}>{t('app.tagline')}</span>
      </div>
      <h1 className={styles.title}>{t(isLogin ? 'auth.loginTitle' : 'auth.registerTitle')}</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.inputGroup}>
          <label className={styles.label} htmlFor="auth-email">{t('auth.email')}</label>
          <input id="auth-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={styles.input} required />
        </div>
        <div className={styles.inputGroup}>
          <label className={styles.label} htmlFor="auth-password">{t('auth.password')}</label>
          <input
            id="auth-password"
            type="password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={styles.input}
            required
            minLength="6"
          />
        </div>
        <button type="submit" className={styles.button} disabled={submitting}>
          {t(isLogin ? 'auth.loginButton' : 'auth.registerButton')}
        </button>
      </form>
      <p className={styles.linkText}>
        {t(isLogin ? 'auth.noAccount' : 'auth.haveAccount')}{' '}
        <Link to={isLogin ? '/register' : '/login'} className={styles.link}>
          {t(isLogin ? 'auth.goRegister' : 'auth.goLogin')}
        </Link>
      </p>
    </div>
  );
}
