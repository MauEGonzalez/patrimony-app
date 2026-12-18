import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CURRENCIES } from '../../constants/countries.js';
import { fetchExchangeRate, getRateVariants } from '../../services/exchangeRates.js';
import { useProfile } from '../../hooks/useProfile.js';
import { buildAmountFields, parseAmount } from '../../utils/helpers.js';
import styles from './CurrencyFields.module.css';

/**
 * (Premium) Moneda del movimiento + cotización.
 * La cotización se busca sola al cambiar de moneda o de tipo de dólar, y el usuario la puede corregir.
 */
export default function CurrencyFields({ form }) {
  const { t } = useTranslation();
  const { formatMoney } = useProfile();
  const { values, setField, baseCurrency } = form;
  const [status, setStatus] = useState('idle'); // idle | loading | error

  const isForeign = values.currency !== baseCurrency;
  const variants = getRateVariants(values.currency, baseCurrency);

  const loadRate = async (currency, variant) => {
    if (currency === baseCurrency) return;
    setStatus('loading');
    try {
      const rate = await fetchExchangeRate(currency, baseCurrency, variant);
      setField('rate', String(rate));
      setStatus('idle');
    } catch (error) {
      console.error(error);
      setField('rate', '');
      setStatus('error');
    }
  };

  const handleCurrencyChange = (currency) => {
    const variant = getRateVariants(currency, baseCurrency)[0];
    setField('currency', currency);
    setField('rateVariant', variant);
    setStatus('idle');
    loadRate(currency, variant);
  };

  const handleVariantChange = (variant) => {
    setField('rateVariant', variant);
    loadRate(values.currency, variant);
  };

  const amount = parseAmount(values.amount);
  const preview = isForeign && amount ? buildAmountFields({ ...values, amount }, baseCurrency) : null;

  return (
    <div className={styles.wrapper}>
      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="tx-currency">{t('form.currency')}</label>
          <select id="tx-currency" value={values.currency} onChange={(e) => handleCurrencyChange(e.target.value)} className={styles.select}>
            {[baseCurrency, ...CURRENCIES.filter(c => c !== baseCurrency)].map(code => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
        </div>
        {isForeign && variants.length > 1 && (
          <div className={styles.field}>
            <label className={styles.label} htmlFor="tx-variant">{t('form.rateVariant')}</label>
            <select id="tx-variant" value={values.rateVariant || variants[0]} onChange={(e) => handleVariantChange(e.target.value)} className={styles.select}>
              {variants.map(v => <option key={v} value={v}>{t(`rateVariants.${v}`)}</option>)}
            </select>
          </div>
        )}
      </div>

      {isForeign && (
        <div className={styles.field}>
          <label className={styles.label} htmlFor="tx-rate">
            {t('form.exchangeRate', { from: values.currency, to: baseCurrency })}
          </label>
          <input
            id="tx-rate"
            type="number"
            min="0"
            step="any"
            value={values.rate}
            onChange={(e) => setField('rate', e.target.value)}
            className={styles.input}
            disabled={status === 'loading'}
          />
          {status === 'loading' && <p className={styles.hint}>{t('form.fetchingRate')}</p>}
          {status === 'error' && <p className={styles.error}>{t('form.rateError')}</p>}
          {preview && <p className={styles.hint}>{t('form.converted', { amount: formatMoney(preview.amount) })}</p>}
        </div>
      )}
    </div>
  );
}
