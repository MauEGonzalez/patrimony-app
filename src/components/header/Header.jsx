import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { logout } from '../../services/session.js';
import { MenuIcon, UserCircleIcon } from '../icons/Icons';
import { useTranslation } from 'react-i18next';
import Logo from '../logo/Logo.jsx';
import styles from './Header.module.css';

export default function Header({ onMenuClick }) {
  const { t } = useTranslation();
  const { currentUser, loading } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const firstName = currentUser?.displayName?.trim().split(/\s+/)[0];
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    if (dropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownOpen]);

  const handleLogout = async () => {
    setDropdownOpen(false);
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        <button type="button" onClick={onMenuClick} className={styles.menuButton} aria-label={t('nav.openMenu')}>
          <MenuIcon />
        </button>
      <Link to="/" className={styles.logoLink}>
        <Logo size={34} />
        <span className={styles.logoTitle}>{t('app.name')}</span>
      </Link>
      </div>
      <p className={styles.greeting}>
        {firstName ? t('app.greetingName', { name: firstName }) : t('app.greeting')}
      </p>
      <div className={styles.userMenu} ref={dropdownRef}>
        {/* No renderizamos el menú hasta que la carga de auth haya terminado */}
        {!loading && (
          <>
            <button type="button" onClick={() => setDropdownOpen(!dropdownOpen)} className={styles.userButton} aria-label={t('nav.userMenu')} aria-expanded={dropdownOpen}>
              {currentUser?.photoURL ? (
                <img src={currentUser.photoURL} alt={t('nav.profile')} className={styles.avatar} />
              ) : (
                <UserCircleIcon />
              )}
            </button>
            {dropdownOpen && (
              <div className={styles.dropdown}>
                {currentUser ? (
                  <>
                    <div className={styles.dropdownHeader}>
                      <p>{t('nav.loggedInAs')}</p>
                      <strong>{currentUser.email}</strong>
                    </div>
                    <Link to="/perfil" className={styles.dropdownItem} onClick={() => setDropdownOpen(false)}>
                      {t('nav.profile')}
                    </Link>
                    <button type="button" onClick={handleLogout} className={`${styles.dropdownItem} ${styles.logoutButton}`}>
                      {t('nav.logout')}
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className={styles.dropdownItem} onClick={() => setDropdownOpen(false)}>
                      {t('nav.login')}
                    </Link>
                    <Link to="/register" className={styles.dropdownItem} onClick={() => setDropdownOpen(false)}>
                      {t('nav.register')}
                    </Link>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </header>
  );
}