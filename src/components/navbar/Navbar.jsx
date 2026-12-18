import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePremium } from '../../hooks/usePremium.js';
import { XIcon } from '../icons/Icons';
import styles from './Navbar.module.css';

const LINKS = [
  { to: '/', key: 'dashboard', end: true },
  { to: '/ingresos', key: 'incomes' },
  { to: '/gastos', key: 'expenses' },
  { to: '/gastos-recurrentes', key: 'recurring' },
  { to: '/deudas', key: 'debts' },
  { to: '/activos', key: 'assets' },
  { to: '/ahorros', key: 'savings' },
  { to: '/presupuestos', key: 'budgets', premium: true },
];

export default function Navbar({ isOpen, onClose }) {
  const { t } = useTranslation();
  const { isPremium } = usePremium();
  const linkClass = ({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link);

  return (
    <aside className={`${styles.navbar} ${isOpen ? styles.open : ''}`}>
      <div className={styles.header}>
        <Link to="/" className={styles.titleLink} onClick={onClose}>
          <h1 className={styles.title}>{t('app.name')}</h1>
        </Link>
        <button type="button" onClick={onClose} className={styles.closeButton} aria-label={t('nav.closeMenu')}>
          <XIcon />
        </button>
      </div>
      <nav className={styles.nav}>
        {LINKS.map(({ to, key, end, premium }) => (
          <NavLink key={to} to={to} end={end} className={linkClass} onClick={onClose}>
            {t(`nav.${key}`)}
            {premium && !isPremium && <span className={styles.badge}>{t('premium.badge')}</span>}
          </NavLink>
        ))}
        {!isPremium && (
          <NavLink to="/premium" className={({ isActive }) => `${linkClass({ isActive })} ${styles.premiumLink}`} onClick={onClose}>
            ★ {t('nav.premium')}
          </NavLink>
        )}
      </nav>
    </aside>
  );
}
