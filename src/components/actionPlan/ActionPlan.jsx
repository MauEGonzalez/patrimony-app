import React from 'react';
import { useTranslation } from 'react-i18next';
import { useProfile } from '../../hooks/useProfile.js';
import styles from './ActionPlan.module.css';

export default function ActionPlan({ plan, loading = false }) {
  const { t } = useTranslation();
  const { formatMoney } = useProfile();
  const { debts, totalDailyTarget } = plan;

  const getDaysText = (days) => {
    if (days < 0) return <span className={styles.overdue}>{t('dashboard.overdue')}</span>;
    if (days === 0) return <span className={styles.dueToday}>{t('dashboard.dueToday')}</span>;
    return t('dashboard.dueInDays', { count: days });
  };

  return (
    <div className={styles.card}>
      <h2 className={styles.title}>{t('dashboard.actionPlanTitle')}</h2>
      {loading && debts.length === 0 ? (
        <p className={styles.noDebts} role="status">{t('app.pageLoading')}</p>
      ) : debts && debts.length > 0 ? (
        <>
          <ul className={styles.debtList}>
            {debts.map(debt => (
              <li key={debt.id} className={styles.debtItem}>
                <div className={styles.debtInfo}>
                  <div>
                    <p className={styles.debtDescription}>{debt.description}</p>
                    <p className={styles.debtDays}>{getDaysText(debt.daysUntilDue)}</p>
                  </div>
                  <p className={styles.debtTarget}>{t('common.perDay', { amount: formatMoney(debt.dailyTarget) })}</p>
                </div>
              </li>
            ))}
          </ul>
          <hr className={styles.divider} />
          <div className={styles.totalSection}>
            <p className={styles.totalLabel}>{t('dashboard.dailyTarget')}</p>
            <p className={styles.totalAmount}>{t('common.perDay', { amount: formatMoney(totalDailyTarget) })}</p>
          </div>
        </>
      ) : (
        <p className={styles.noDebts}>{t('dashboard.noDebts')}</p>
      )}
    </div>
  );
}
