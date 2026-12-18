import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePremium } from '../../hooks/usePremium.js';
import { useProfile } from '../../hooks/useProfile.js';
import { PREMIUM_PRICES, yearlySavingPercent } from '../../constants/pricing.js';
import { showInfoAlert } from '../../utils/alerts.js';
import Logo from '../../components/logo/Logo.jsx';
import styles from './PremiumPage.module.css';

const FEATURES = [
  'featureCurrency', 'featureAutoRecurring', 'featureBudgets', 'featureExport',
  'featureHistory', 'featureReminders', 'featureBiometric',
];

export default function PremiumPage() {
  const { t } = useTranslation();
  const { isPremium } = usePremium();
  const { formatMoney } = useProfile();
  const [plan, setPlan] = useState('yearly');

  const handleSubscribe = () => {
    // Fase 3: acá se abre la compra de RevenueCat (App Store / Google Play / Stripe en la web).
    showInfoAlert(t('premium.title'), t('premium.comingSoon'));
  };

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.coin}><Logo size={88} /></div>
        <span className={styles.badge}>{t('premium.badge')}</span>
        <h1 className={styles.title}>{t('premium.title')}</h1>
        <p className={styles.subtitle}>{t('premium.subtitle')}</p>
      </div>

      <ul className={styles.features}>
        {FEATURES.map(key => (
          <li key={key} className={styles.feature}>
            <span className={styles.check} aria-hidden="true">✓</span>
            {t(`premium.${key}`)}
          </li>
        ))}
      </ul>

      {isPremium ? (
        <p className={styles.already}>{t('premium.alreadyPremium')}</p>
      ) : (
        <>
          <div className={styles.plans} role="radiogroup">
            {['monthly', 'yearly'].map(id => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={plan === id}
                className={`${styles.plan} ${plan === id ? styles.selected : ''}`}
                onClick={() => setPlan(id)}
              >
                <span className={styles.planName}>{t(`premium.${id}`)}</span>
                <span className={styles.planPrice}>
                  {formatMoney(PREMIUM_PRICES[id], PREMIUM_PRICES.currency)}
                  <small>{t(id === 'monthly' ? 'premium.perMonth' : 'premium.perYear')}</small>
                </span>
                {id === 'yearly' && (
                  <span className={styles.saving}>{t('premium.yearlySaving', { percent: yearlySavingPercent() })}</span>
                )}
              </button>
            ))}
          </div>
          <button type="button" className={styles.cta} onClick={handleSubscribe}>{t('premium.subscribe')}</button>
        </>
      )}
    </div>
  );
}
