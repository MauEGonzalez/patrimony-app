import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePremium } from '../../hooks/usePremium.js';
import { useProfile } from '../../hooks/useProfile.js';
import { PREMIUM_PRICES, yearlySavingPercent } from '../../constants/pricing.js';
import { buyPlan, getManageSubscriptionUrl, getPlans, restorePurchases } from '../../services/purchases.js';
import { showErrorAlert, showInfoAlert, showSuccessAlert } from '../../utils/alerts.js';
import Logo from '../../components/logo/Logo.jsx';
import styles from './PremiumPage.module.css';

const FEATURES = [
  'featureCurrency', 'featureAutoRecurring', 'featureBudgets', 'featureExport',
  'featureHistory', 'featureReminders', 'featureBiometric',
];

/** Precios de referencia (USD) para la web, donde todavía no se vende. */
const REFERENCE_PLANS = ['monthly', 'yearly'].map(id => ({ id, price: PREMIUM_PRICES[id], currency: PREMIUM_PRICES.currency }));

export default function PremiumPage() {
  const { t } = useTranslation();
  const { isPremium, storeAvailable, markPremium } = usePremium();
  const { formatMoney } = useProfile();
  const [selected, setSelected] = useState('yearly');
  const [storePlans, setStorePlans] = useState({ status: storeAvailable ? 'loading' : 'unavailable', plans: [] });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!storeAvailable || isPremium) return undefined;
    let cancelled = false;
    getPlans()
      .then(plans => { if (!cancelled) setStorePlans({ status: plans.length ? 'ready' : 'error', plans }); })
      .catch((error) => {
        console.warn('No se pudieron cargar los planes:', error);
        if (!cancelled) setStorePlans({ status: 'error', plans: [] });
      });
    return () => { cancelled = true; };
  }, [storeAvailable, isPremium]);

  const plans = storeAvailable ? storePlans.plans : REFERENCE_PLANS;
  const monthly = plans.find(p => p.id === 'monthly');
  const yearly = plans.find(p => p.id === 'yearly');
  const saving = monthly && yearly ? yearlySavingPercent({ monthly: monthly.price, yearly: yearly.price }) : 0;
  const selectedPlan = plans.find(p => p.id === selected) ?? plans[0];

  const handleSubscribe = async () => {
    if (!storeAvailable) {
      showInfoAlert(t('premium.title'), t('premium.webOnlyApp'));
      return;
    }
    if (!selectedPlan || busy) return;
    setBusy(true);
    try {
      const result = await buyPlan(selectedPlan);
      if (!result.cancelled && result.isPremium) {
        markPremium(true);
        showSuccessAlert(t('premium.welcome'));
      }
    } catch (error) {
      console.error('Compra fallida:', error);
      showErrorAlert(t('premium.purchaseErrorTitle'), t('premium.purchaseError'));
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const restored = await restorePurchases();
      if (restored) {
        markPremium(true);
        showSuccessAlert(t('premium.restored'));
      } else {
        showInfoAlert(t('premium.restoreTitle'), t('premium.nothingToRestore'));
      }
    } catch (error) {
      console.error('Restauración fallida:', error);
      showErrorAlert(t('premium.purchaseErrorTitle'), t('premium.restoreError'));
    } finally {
      setBusy(false);
    }
  };

  const priceLabel = (plan) => plan.priceString ?? formatMoney(plan.price, plan.currency);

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
        <div className={styles.alreadyBox}>
          <p className={styles.already}>{t('premium.alreadyPremium')}</p>
          {storeAvailable && (
            <a href={getManageSubscriptionUrl()} className={styles.secondary}>{t('premium.manage')}</a>
          )}
        </div>
      ) : (
        <>
          {storeAvailable && storePlans.status === 'loading' && (
            <p className={styles.status} role="status">{t('premium.loadingPlans')}</p>
          )}
          {storeAvailable && storePlans.status === 'error' && (
            <p className={styles.status} role="alert">{t('premium.plansError')}</p>
          )}
          {plans.length > 0 && (
            <>
              <div className={styles.plans} role="radiogroup" aria-label={t('premium.choosePlan')}>
                {plans.map(plan => (
                  <button
                    key={plan.id}
                    type="button"
                    role="radio"
                    aria-checked={selectedPlan?.id === plan.id}
                    className={`${styles.plan} ${selectedPlan?.id === plan.id ? styles.selected : ''}`}
                    onClick={() => setSelected(plan.id)}
                  >
                    <span className={styles.planName}>{t(`premium.${plan.id}`)}</span>
                    <span className={styles.planPrice}>
                      {priceLabel(plan)}
                      <small>{t(plan.id === 'monthly' ? 'premium.perMonth' : 'premium.perYear')}</small>
                    </span>
                    {plan.id === 'yearly' && saving > 0 && (
                      <span className={styles.saving}>{t('premium.yearlySaving', { percent: saving })}</span>
                    )}
                  </button>
                ))}
              </div>
              <button type="button" className={styles.cta} onClick={handleSubscribe} disabled={busy}>
                {busy ? t('premium.processing') : t('premium.subscribe')}
              </button>
            </>
          )}
          {storeAvailable && (
            <button type="button" className={styles.linkButton} onClick={handleRestore} disabled={busy}>
              {t('premium.restore')}
            </button>
          )}
        </>
      )}

      <p className={styles.legal}>
        {t('premium.legal')}{' '}
        <Link to="/terminos">{t('legal.termsTitle')}</Link>
        {' · '}
        <Link to="/privacidad">{t('legal.privacyTitle')}</Link>
      </p>
    </div>
  );
}
