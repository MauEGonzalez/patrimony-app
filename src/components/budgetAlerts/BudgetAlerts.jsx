import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import styles from './BudgetAlerts.module.css';

/** (Premium) Categorías que están cerca o pasadas de su presupuesto este mes. */
export default function BudgetAlerts({ statuses }) {
  const { t } = useTranslation();
  const alerts = statuses.filter(s => s.status !== 'ok');
  if (alerts.length === 0) return null;

  return (
    <div className={styles.card}>
      <Link to="/presupuestos" className={styles.titleLink}>
        <h2 className={styles.title}>{t('dashboard.budgetAlertsTitle')} →</h2>
      </Link>
      <ul className={styles.list}>
        {alerts.map(a => (
          <li key={a.id} className={a.status === 'over' ? styles.over : styles.warning}>
            {t(a.status === 'over' ? 'dashboard.budgetOver' : 'dashboard.budgetNear', {
              category: t(`categories.${a.category}`, { defaultValue: a.category }),
              percent: a.percent,
            })}
          </li>
        ))}
      </ul>
    </div>
  );
}
