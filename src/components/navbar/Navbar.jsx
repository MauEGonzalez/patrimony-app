import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePremium } from '../../hooks/usePremium.js';
import { XIcon } from '../icons/Icons';
import Logo from '../logo/Logo.jsx';
import AppIcon from '../appIcon/AppIcon.jsx';
import styles from './Navbar.module.css';

const LINKS = [
  { to: '/', key: 'dashboard', icon: 'home', end: true },
  { to: '/ingresos', key: 'incomes', icon: 'income' },
  { to: '/gastos', key: 'expenses', icon: 'expense' },
  { to: '/gastos-recurrentes', key: 'recurring', icon: 'recurring' },
  { to: '/deudas', key: 'debts', icon: 'debts' },
  { to: '/activos', key: 'assets', icon: 'assets' },
  { to: '/ahorros', key: 'savings', icon: 'savings' },
  { to: '/presupuestos', key: 'budgets', icon: 'budgets', premium: true },
];

/**
 * Menú de secciones. En pantallas grandes es una barra lateral fija;
 * en el celular es un panel que se abre desde "Más" en la barra inferior.
 */
export default function Navbar({ isOpen, onClose }) {
  const { t } = useTranslation();
  const { isPremium } = usePremium();
  const linkClass = ({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link);

  return (
    <aside className={`${styles.navbar} ${isOpen ? styles.open : ''}`} aria-label={t('nav.menu')}>
      <div className={styles.header}>
        <Link to="/" className={styles.brand} onClick={onClose}>
          <Logo size={38} />
          <span className={styles.brandName}>{t('app.name')}</span>
        </Link>
        <button type="button" onClick={onClose} className={styles.closeButton} aria-label={t('nav.closeMenu')}>
          <XIcon />
        </button>
      </div>
      <nav className={styles.nav}>
        {LINKS.map(({ to, key, icon, end, premium }) => (
          <NavLink key={to} to={to} end={end} className={linkClass} onClick={onClose}>
            <AppIcon name={icon} />
            <span>{t(`nav.${key}`)}</span>
            {premium && !isPremium && <span className={styles.badge}>{t('premium.badge')}</span>}
          </NavLink>
        ))}
      </nav>
      <NavLink to="/premium" className={styles.premiumCard} onClick={onClose}>
        <Logo size={44} />
        <span>
          <strong>{t('premium.title')}</strong>
          <small>{t(isPremium ? 'premium.active' : 'premium.seePlans')}</small>
        </span>
      </NavLink>
    </aside>
  );
}
