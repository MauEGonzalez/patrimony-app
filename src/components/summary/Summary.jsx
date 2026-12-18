import React from 'react';
import { useTranslation } from 'react-i18next';
import { useProfile } from '../../hooks/useProfile.js';
import styles from './Summary.module.css';

export default function Summary({ totals }) {
  const { t } = useTranslation();
  const { formatMoney } = useProfile();

  return (
    <div className={styles.card}>
      <h2 className={styles.title}>{t('dashboard.summaryTitle')}</h2>
      <div className={styles.row}>
        <span className={styles.incomeText}>{t('dashboard.monthIncome')}</span>
        <span className={`${styles.incomeText} ${styles.amount}`}>{formatMoney(totals.totalIncome)}</span>
      </div>
      <div className={styles.row}>
        <span className={styles.expenseText}>{t('dashboard.monthExpenses')}</span>
        <span className={`${styles.expenseText} ${styles.amount}`}>{formatMoney(totals.totalExpenses)}</span>
      </div>
      <div className={styles.row}>
        <span className={styles.balanceText}>{t('dashboard.monthBalance')}</span>
        <span className={`${styles.balanceAmount} ${styles.amount} ${totals.balance >= 0 ? styles.balanceText : styles.negativeBalanceText}`}>
          {formatMoney(totals.balance)}
        </span>
      </div>
      <hr className={styles.divider} />
      <div className={styles.row}>
        <span className={styles.netWorthText}>{t('dashboard.netWorth')}</span>
        <span className={`${styles.balanceAmount} ${styles.netWorthText}`}>{formatMoney(totals.netWorth)}</span>
      </div>
    </div>
  );
}
