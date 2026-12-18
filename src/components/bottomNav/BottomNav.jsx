import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AppIcon from '../appIcon/AppIcon.jsx';
import styles from './BottomNav.module.css';

/** Barra inferior del celular: Inicio, Gastos, + (carga rápida), Metas y Más (abre el menú completo). */
export default function BottomNav({ onQuickAdd, onMore }) {
  const { t } = useTranslation();
  const tabClass = ({ isActive }) => (isActive ? `${styles.tab} ${styles.active}` : styles.tab);

  return (
    <nav className={styles.bar} aria-label={t('nav.bottomNav')}>
      <NavLink to="/" end className={tabClass}><AppIcon name="home" /><span>{t('nav.home')}</span></NavLink>
      <NavLink to="/gastos" className={tabClass}><AppIcon name="expense" /><span>{t('nav.expenses')}</span></NavLink>
      <button type="button" className={styles.add} onClick={onQuickAdd} aria-label={t('nav.quickAdd')}>
        <AppIcon name="plus" size={28} strokeWidth={3} />
      </button>
      <NavLink to="/ahorros" className={tabClass}><AppIcon name="savings" /><span>{t('nav.goals')}</span></NavLink>
      <button type="button" className={styles.tab} onClick={onMore}><AppIcon name="more" /><span>{t('nav.more')}</span></button>
    </nav>
  );
}
