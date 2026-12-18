import React from 'react';
import { useTranslation } from 'react-i18next';
import Logo from '../logo/Logo.jsx';
import styles from './FullScreenLoader.module.css';

/** Pantalla de carga a pantalla completa (mientras se verifica la sesión o el perfil). */
export default function FullScreenLoader() {
  const { t } = useTranslation();
  return (
    <div className={styles.loader} role="status">
      <div className={styles.coin}><Logo size={84} /></div>
      <p className={styles.text}>{t('app.loading')}</p>
    </div>
  );
}
