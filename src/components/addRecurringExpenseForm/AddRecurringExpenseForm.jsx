import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_EXPENSE_CATEGORY, DEFAULT_FREQUENCY, EXPENSE_CATEGORIES, FREQUENCIES } from '../../constants/categories.js';
import { usePremium } from '../../hooks/usePremium.js';
import { getTodayISO } from '../../utils/helpers.js';
import PremiumLock from '../premiumLock/PremiumLock.jsx';
import styles from './AddRecurringExpenseForm.module.css';

const initialState = () => ({
  description: '',
  amount: '',
  category: DEFAULT_EXPENSE_CATEGORY,
  frequency: DEFAULT_FREQUENCY,
  autoLog: false,
  firstDate: getTodayISO(),
});

/** @param {(data) => Promise<boolean>} onAdd devuelve true si se guardó */
export default function AddRecurringExpenseForm({ onAdd }) {
  const { t } = useTranslation();
  const { isPremium } = usePremium();
  const [values, setValues] = useState(initialState);
  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setValues(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (await onAdd(values)) setValues(initialState());
  };

  return (
    <div className={styles.card}>
      <h2 className={styles.title}>{t('recurring.defineTitle')}</h2>
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <div>
          <label className={styles.label} htmlFor="rec-description">{t('common.description')}</label>
          <input id="rec-description" type="text" value={values.description} onChange={set('description')} className={styles.input} placeholder={t('recurring.placeholder')} />
        </div>
        <div>
          <label className={styles.label} htmlFor="rec-amount">{t('common.amount')}</label>
          <input id="rec-amount" type="number" inputMode="decimal" min="0.01" step="0.01" value={values.amount} onChange={set('amount')} className={styles.input} placeholder="15000" />
        </div>
        <div>
          <label className={styles.label} htmlFor="rec-category">{t('common.category')}</label>
          <select id="rec-category" value={values.category} onChange={set('category')} className={styles.select}>
            {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat}>{t(`categories.${cat}`)}</option>)}
          </select>
        </div>
        <div>
          <label className={styles.label} htmlFor="rec-frequency">{t('recurring.frequency')}</label>
          <select id="rec-frequency" value={values.frequency} onChange={set('frequency')} className={styles.select}>
            {FREQUENCIES.map(f => <option key={f} value={f}>{t(`frequencies.${f}`)}</option>)}
          </select>
        </div>

        {isPremium ? (
          <div className={styles.autoBox}>
            <label className={styles.checkboxLabel}>
              <input type="checkbox" checked={values.autoLog} onChange={set('autoLog')} />
              {t('recurring.autoLog')}
            </label>
            <p className={styles.hint}>{t('recurring.autoLogHint')}</p>
            {values.autoLog && (
              <div>
                <label className={styles.label} htmlFor="rec-firstDate">{t('recurring.firstDate')}</label>
                <input id="rec-firstDate" type="date" value={values.firstDate} onChange={set('firstDate')} className={styles.input} />
              </div>
            )}
          </div>
        ) : (
          <PremiumLock variant="inline" feature={t('recurring.autoLog')} />
        )}

        <button type="submit" className={styles.button}>{t('recurring.saveTemplate')}</button>
      </form>
    </div>
  );
}
