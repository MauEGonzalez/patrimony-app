import React from 'react';
import { useTranslation } from 'react-i18next';
import { useProfile } from '../../hooks/useProfile.js';
import { getMonthMood } from '../../utils/monthMood.js';
import AppIcon from '../appIcon/AppIcon.jsx';
import styles from './MonthOverview.module.css';

/** Tarjeta principal del inicio: cuánto queda este mes, ingresos, gastos y patrimonio neto. */
export default function MonthOverview({ totals, loading = false }) {
  const { t } = useTranslation();
  const { formatMoney, locale } = useProfile();
  const month = new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date());
  const mood = getMonthMood(totals);

  return (
    <section className={styles.wrapper} aria-label={t('dashboard.summaryTitle')}>
      <p className={styles.heading}>{t('dashboard.monthHeading', { month })}</p>

      <div className={`${styles.hero} ${mood === 'over' ? styles.heroOver : ''}`}>
        <span className={styles.heroLabel}>{t('dashboard.leftThisMonth')}</span>
        <span className={styles.heroAmount} data-amount>{loading ? '…' : formatMoney(totals.balance)}</span>
        {!loading && <span className={styles.chip}>{t(`dashboard.mood.${mood}`)}</span>}
      </div>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={`${styles.statIcon} ${styles.incomeIcon}`} aria-hidden="true"><AppIcon name="income" size={18} /></span>
          <span className={styles.statLabel}>{t('dashboard.monthIncome')}</span>
          <span className={`${styles.statAmount} ${styles.income}`} data-amount>{loading ? '…' : formatMoney(totals.totalIncome)}</span>
        </div>
        <div className={styles.stat}>
          <span className={`${styles.statIcon} ${styles.expenseIcon}`} aria-hidden="true"><AppIcon name="expense" size={18} /></span>
          <span className={styles.statLabel}>{t('dashboard.monthExpenses')}</span>
          <span className={`${styles.statAmount} ${styles.expense}`} data-amount>{loading ? '…' : formatMoney(totals.totalExpenses)}</span>
        </div>
      </div>

      <div className={styles.netWorth}>
        <span className={styles.netWorthLabel}>
          <AppIcon name="wallet" size={18} />
          {t('dashboard.netWorth')}
        </span>
        <span className={styles.netWorthAmount} data-amount>{formatMoney(totals.netWorth)}</span>
      </div>
    </section>
  );
}
