import { BiometricAuth } from '@aparajita/capacitor-biometric-auth';

/** ¿El teléfono tiene huella / Face ID o al menos PIN configurado? */
export const canUseBiometrics = async () => {
  try {
    const result = await BiometricAuth.checkBiometry();
    return result.isAvailable || result.deviceIsSecure;
  } catch {
    return false;
  }
};

/**
 * Pide huella / Face ID (o el PIN del teléfono como alternativa).
 * @returns {Promise<boolean>} true si se autenticó.
 */
export const authenticate = async ({ reason, title, cancelTitle }) => {
  try {
    await BiometricAuth.authenticate({
      reason,
      cancelTitle,
      allowDeviceCredential: true,
      androidTitle: title,
      androidSubtitle: reason,
      androidConfirmationRequired: false,
    });
    return true;
  } catch {
    return false;
  }
};
