import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import styles from './PremiumLock.module.css';

/**
 * Aviso de función Premium. `variant="inline"` es un link chico para usar dentro de formularios;
 * `variant="card"` (por defecto) es una tarjeta que ocupa el lugar de la función bloqueada.
 */
export default function PremiumLock({ feature, variant = 'card' }) {
  const { t } = useTranslation();

  if (variant === 'inline') {
    return (
      <Link to="/premium" className={styles.inline}>
        <span aria-hidden="true">🔒</span> {feature} <span className={styles.badge}>{t('premium.badge')}</span>
      </Link>
    );
  }

  return (
    <div className={styles.card}>
      <p className={styles.title}><span aria-hidden="true">🔒</span> {t('premium.lockedTitle')}</p>
      <p className={styles.text}>{t('premium.lockedText', { feature })}</p>
      <Link to="/premium" className={styles.button}>{t('premium.seePlans')}</Link>
    </div>
  );
}
