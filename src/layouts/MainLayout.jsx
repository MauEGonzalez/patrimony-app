import React, { useCallback, useState, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/navbar/Navbar.jsx';
import Header from '../components/header/Header.jsx';
import BottomNav from '../components/bottomNav/BottomNav.jsx';
import QuickAdd from '../components/quickAdd/QuickAdd.jsx';
import FinanceDataProvider from '../context/FinanceDataProvider.jsx';
import { useAutoRecurring } from '../hooks/useAutoRecurring.js';
import { useDebtReminders } from '../hooks/useDebtReminders.js';
import BiometricGate from '../components/biometricGate/BiometricGate.jsx';
import { showSuccessAlert } from '../utils/alerts.js';
import styles from './MainLayout.module.css';

/** Tareas en segundo plano que necesitan los datos del usuario (dentro de FinanceDataProvider). */
function BackgroundTasks() {
  const { t } = useTranslation();
  const onLogged = useCallback((count) => showSuccessAlert(t('recurring.autoLogged', { count })), [t]);
  useAutoRecurring(onLogged);
  useDebtReminders();
  return null;
}

export default function MainLayout() {
  const { t } = useTranslation();
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const closeQuickAdd = useCallback(() => setIsQuickAddOpen(false), []);

  return (
    <FinanceDataProvider>
      <BackgroundTasks />
      <BiometricGate>
      <div className={styles.layout}>
        {/* Overlay para cerrar el menú al hacer clic afuera */}
        {isNavOpen && <div className={styles.overlay} onClick={() => setIsNavOpen(false)} />}

        <Navbar isOpen={isNavOpen} onClose={() => setIsNavOpen(false)} />

        <div className={styles.mainContent}>
          <Header onMenuClick={() => setIsNavOpen(true)} />
          <main className={styles.pageContent}>
            {/* Cada página se descarga recién cuando se visita (ver App.jsx) */}
            <Suspense fallback={<p className={styles.pageLoading}>{t('app.pageLoading')}</p>}>
              <Outlet />
            </Suspense>
          </main>
        </div>
        <BottomNav onQuickAdd={() => setIsQuickAddOpen(true)} onMore={() => setIsNavOpen(true)} />
        <QuickAdd isOpen={isQuickAddOpen} onClose={closeQuickAdd} />
      </div>
      </BiometricGate>
    </FinanceDataProvider>
  );
}
