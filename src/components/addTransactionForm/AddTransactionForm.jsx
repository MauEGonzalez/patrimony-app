import React from 'react';
import { useTranslation } from 'react-i18next';
import { PlusCircleIcon } from '../icons/Icons.jsx';
import { ASSET_CATEGORIES, EXPENSE_CATEGORIES } from '../../constants/categories.js';
import { usePremium } from '../../hooks/usePremium.js';
import CurrencyFields from '../currencyFields/CurrencyFields.jsx';
import PremiumLock from '../premiumLock/PremiumLock.jsx';
import styles from './AddTransactionForm.module.css';

/**
 * Formulario para ingresos, gastos, deudas y activos.
 * @param {ReturnType<import('../../hooks/useTransactionForm.js').useTransactionForm>} form
 */
export default function AddTransactionForm({ form, onSubmit, isEditing = false, compact = false }) {
  const { t } = useTranslation();
  const { isPremium } = usePremium();
  const { type, values, setField } = form;
  const isAsset = type === 'asset';

  const title = isAsset
    ? t(isEditing ? 'form.editAsset' : 'form.addAsset')
    : t(isEditing ? 'form.editMovement' : 'form.addMovement');

  return (
    <div className={compact ? styles.compact : styles.card}>
      {!compact && <h2 className={styles.title}>{title}</h2>}
      <form onSubmit={onSubmit} className={styles.form} noValidate>
        <div>
          <label className={styles.label} htmlFor={`${type}-description`}>{t('common.description')}</label>
          <input
            id={`${type}-description`}
            type="text"
            value={values.description}
            onChange={(e) => setField('description', e.target.value)}
            placeholder={t(isAsset ? 'form.assetDescriptionPlaceholder' : 'form.descriptionPlaceholder')}
            className={styles.input}
          />
        </div>
        <div>
          <label className={styles.label} htmlFor={`${type}-amount`}>{t(isAsset ? 'form.estimatedValue' : 'common.amount')}</label>
          <input
            id={`${type}-amount`}
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            value={values.amount}
            onChange={(e) => setField('amount', e.target.value)}
            placeholder="10000"
            className={styles.input}
          />
        </div>

        {isPremium ? <CurrencyFields form={form} /> : <PremiumLock variant="inline" feature={t('form.otherCurrencyPremium')} />}

        {(type === 'expense' || isAsset) && (
          <div>
            <label className={styles.label} htmlFor={`${type}-category`}>{t(isAsset ? 'form.assetCategory' : 'common.category')}</label>
            <select id={`${type}-category`} value={values.category} onChange={(e) => setField('category', e.target.value)} className={styles.select}>
              {(isAsset ? ASSET_CATEGORIES : EXPENSE_CATEGORIES).map(cat => (
                <option key={cat} value={cat}>{t(`categories.${cat}`)}</option>
              ))}
            </select>
          </div>
        )}

        {type === 'debt' && (
          <div>
            <label className={styles.label} htmlFor="debt-dueDate">{t('form.dueDate')}</label>
            <input id="debt-dueDate" type="date" value={values.dueDate} onChange={(e) => setField('dueDate', e.target.value)} className={styles.input} />
          </div>
        )}

        {(type === 'income' || type === 'expense') && (
          <div>
            <label className={styles.label} htmlFor={`${type}-date`}>{t('common.date')}</label>
            <input id={`${type}-date`} type="date" value={values.date} onChange={(e) => setField('date', e.target.value)} className={styles.input} />
          </div>
        )}

        <button type="submit" className={styles.button}>
          {!isEditing && <PlusCircleIcon />}
          {isEditing ? t('common.save') : t('common.add')}
        </button>
      </form>
    </div>
  );
}
