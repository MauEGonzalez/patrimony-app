import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import i18next from '../../i18n/index.js';
import { updateProfile, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { auth } from '../../firebaseConfig';
import { useAuth } from '../../hooks/useAuth.js';
import { useProfile } from '../../hooks/useProfile.js';
import { usePremium } from '../../hooks/usePremium.js';
import { useDeviceSettings } from '../../hooks/useDeviceSettings.js';
import { useTheme } from '../../hooks/useTheme.js';
import { Link } from 'react-router-dom';
import { showSuccessAlert, showErrorAlert, showOperationError, showPasswordPrompt } from '../../utils/alerts';
import { deleteAccount } from '../../services/session.js';
import { UserCircleIcon } from '../../components/icons/Icons';
import AvatarSelector from '../../components/avatarSelector/AvatarSelector';
import PreferencesFields from '../../components/preferencesFields/PreferencesFields.jsx';
import MobileSettings from '../../components/mobileSettings/MobileSettings.jsx';
import styles from './ProfilePage.module.css';

export default function ProfilePage() {
  const { t, i18n } = useTranslation();
  const { currentUser, refreshUser } = useAuth();
  const { country, currency, language, saveProfile } = useProfile();
  const { canSimulate, devPremium, setDevPremium, isPremium, storeAvailable } = usePremium();
  const { isNative } = useDeviceSettings();

  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [selectedAvatar, setSelectedAvatar] = useState(currentUser?.photoURL || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const { preference: theme } = useTheme();
  const [preferences, setPreferences] = useState({ country, currency, language, theme });

  // Si el usuario prueba otro idioma pero se va sin guardar, volvemos al idioma guardado.
  const savedLanguage = useRef(language);
  useEffect(() => { savedLanguage.current = language; }, [language]);
  useEffect(() => () => {
    if (i18next.resolvedLanguage !== savedLanguage.current) i18next.changeLanguage(savedLanguage.current);
  }, []);
  const [isSavingPreferences, setIsSavingPreferences] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (displayName === (currentUser?.displayName || '') && selectedAvatar === (currentUser?.photoURL || '')) {
      showErrorAlert(t('profile.noChangesTitle'), t('profile.noChanges'));
      return;
    }
    setIsSavingProfile(true);
    try {
      await updateProfile(auth.currentUser, { displayName, photoURL: selectedAvatar });
      // Actualiza el contexto para que el Header muestre el nuevo avatar sin recargar
      await refreshUser();
      showSuccessAlert(t('profile.updated'));
    } catch (error) {
      console.error('Profile update error:', error);
      showErrorAlert(t('profile.errorTitle'), t('profile.updateError'));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePreferencesChange = (next) => {
    // El idioma se ve al instante; se guarda con el botón.
    if (next.language !== preferences.language) i18n.changeLanguage(next.language);
    setPreferences(next);
  };

  const handlePreferencesSave = async (e) => {
    e.preventDefault();
    setIsSavingPreferences(true);
    try {
      await saveProfile(preferences);
      showSuccessAlert(t('profile.preferencesSaved'));
    } catch (error) {
      showOperationError(error);
    } finally {
      setIsSavingPreferences(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      showErrorAlert(t('profile.passwordEmptyTitle'), t('profile.passwordEmpty'));
      return;
    }
    if (newPassword.length < 6) {
      showErrorAlert(t('profile.passwordWeakTitle'), t('profile.passwordWeak'));
      return;
    }
    setIsChangingPassword(true);
    try {
      const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, newPassword);
      showSuccessAlert(t('profile.passwordChanged'));
      setCurrentPassword('');
      setNewPassword('');
    } catch (error) {
      console.error('Password change error:', error);
      showErrorAlert(t('profile.errorTitle'), t('profile.passwordError'));
    } finally {
      setIsChangingPassword(false);
    }
  };

  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    const text = isPremium && storeAvailable
      ? `${t('profile.deleteWarning')} ${t('profile.deleteSubscriptionNote')}`
      : t('profile.deleteWarning');
    const password = await showPasswordPrompt({
      title: t('profile.deleteConfirmTitle'),
      text,
      confirmButtonText: t('profile.deleteConfirmButton'),
    });
    if (!password) return;
    setIsDeleting(true);
    try {
      await deleteAccount(password);
    } catch (error) {
      console.error('Delete account error:', error);
      const code = error?.code ?? '';
      const key = code === 'auth/invalid-credential' || code === 'auth/wrong-password'
        ? 'profile.deleteWrongPassword'
        : code === 'auth/too-many-requests' ? 'profile.deleteTooMany' : 'profile.deleteError';
      showErrorAlert(t('profile.errorTitle'), t(key));
      setIsDeleting(false);
    }
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{t('profile.title')}</h1>
      <div className={styles.card}>
        <form onSubmit={handleProfileUpdate}>
          <div className={styles.profileHeader}>
            {selectedAvatar
              ? <img src={selectedAvatar} alt={t('profile.currentAvatar')} className={styles.currentAvatar} />
              : <UserCircleIcon />}
          </div>
          <AvatarSelector selectedAvatar={selectedAvatar} onSelectAvatar={setSelectedAvatar} />
          <div className={styles.field}>
            <label htmlFor="profile-name">{t('profile.displayName')}</label>
            <input id="profile-name" type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder={t('profile.displayNamePlaceholder')} />
          </div>
          <div className={styles.field}>
            <label htmlFor="profile-email">{t('profile.email')}</label>
            <input id="profile-email" type="email" value={currentUser?.email || ''} disabled />
            <p className={styles.emailHelpText}>{t('profile.emailHelp')}</p>
          </div>
          <button type="submit" className={styles.button} disabled={isSavingProfile}>
            {isSavingProfile ? t('common.saving') : t('profile.saveProfile')}
          </button>
        </form>

        <hr className={styles.divider} />

        <form onSubmit={handlePreferencesSave} className={styles.section}>
          <h2 className={styles.passwordTitle}>{t('profile.preferencesTitle')}</h2>
          <PreferencesFields values={preferences} onChange={handlePreferencesChange} />
          {preferences.currency !== currency && <p className={styles.emailHelpText}>{t('profile.currencyChangeNote')}</p>}
          <button type="submit" className={styles.button} disabled={isSavingPreferences}>
            {isSavingPreferences ? t('common.saving') : t('profile.savePreferences')}
          </button>
        </form>

        {isNative && (
          <>
            <hr className={styles.divider} />
            <MobileSettings />
          </>
        )}

        {canSimulate && (
          <>
            <hr className={styles.divider} />
            <label className={styles.devToggle}>
              <input type="checkbox" checked={devPremium} onChange={(e) => setDevPremium(e.target.checked)} />
              {t('premium.devToggle')}
            </label>
          </>
        )}

        <hr className={styles.divider} />

        <form onSubmit={handleChangePassword}>
          <h2 className={styles.passwordTitle}>{t('profile.passwordTitle')}</h2>
          <div className={styles.field}>
            <label htmlFor="profile-current-password">{t('profile.currentPassword')}</label>
            <input id="profile-current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          </div>
          <div className={styles.field}>
            <label htmlFor="profile-new-password">{t('profile.newPassword')}</label>
            <input id="profile-new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          <button type="submit" className={styles.button} disabled={isChangingPassword}>
            {isChangingPassword ? t('profile.changingPassword') : t('profile.changePassword')}
          </button>
        </form>

        <hr className={styles.divider} />

        <section className={styles.dangerZone} aria-labelledby="delete-account-title">
          <h2 id="delete-account-title" className={styles.passwordTitle}>{t('profile.deleteTitle')}</h2>
          <p className={styles.dangerText}>{t('profile.deleteDescription')}</p>
          <button type="button" className={styles.dangerButton} onClick={handleDeleteAccount} disabled={isDeleting}>
            {isDeleting ? t('profile.deleting') : t('profile.deleteButton')}
          </button>
        </section>

        <p className={styles.legalLinks}>
          <Link to="/privacidad">{t('legal.privacyTitle')}</Link>
          {' · '}
          <Link to="/terminos">{t('legal.termsTitle')}</Link>
        </p>
      </div>
    </div>
  );
}
