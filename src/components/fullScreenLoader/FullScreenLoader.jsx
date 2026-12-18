import React from 'react';
import { useTranslation } from 'react-i18next';
import styles from './FullScreenLoader.module.css';

/** Pantalla de carga a pantalla completa (mientras se verifica la sesión o el perfil). */
export default function FullScreenLoader() {
  const { t } = useTranslation();
  return (
    <div className={styles.loader} role="status">
      <h2>{t('app.loading')}</h2>
    </div>
  );
}
