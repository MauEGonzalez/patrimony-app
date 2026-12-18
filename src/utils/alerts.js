import Swal from 'sweetalert2';
import i18n from '../i18n/index.js';

// Las alertas toman los colores del tema activo (claro u oscuro) desde las variables CSS.
// Los botones se estilan en index.css (.swal2-confirm / .swal2-cancel).
const swalTheme = {
  background: 'var(--surface)',
  color: 'var(--text)',
  buttonsStyling: false,
  customClass: { popup: 'mny-popup', confirmButton: 'mny-confirm', cancelButton: 'mny-cancel', actions: 'mny-actions' },
};

/** Alerta de éxito breve que se cierra sola. */
export const showSuccessAlert = (title, text) => {
  Swal.fire({ ...swalTheme, title, text, icon: 'success', timer: 1500, showConfirmButton: false });
};

/** Alerta de error. */
export const showErrorAlert = (title, text) => {
  Swal.fire({ ...swalTheme, title, text, icon: 'error' });
};

/** Aviso informativo. */
export const showInfoAlert = (title, text) => {
  Swal.fire({ ...swalTheme, title, text, icon: 'info' });
};

/**
 * Diálogo de confirmación. Por defecto pregunta antes de eliminar.
 * @returns {Promise<import('sweetalert2').SweetAlertResult>}
 */
export const showConfirmDialog = (
  title = i18n.t('alerts.confirmTitle'),
  text = i18n.t('alerts.confirmText'),
  confirmButtonText = i18n.t('alerts.confirmButton'),
) => Swal.fire({
  ...swalTheme,
  title,
  text,
  icon: 'warning',
  showCancelButton: true,
  confirmButtonText,
  cancelButtonText: i18n.t('alerts.cancelButton'),
  reverseButtons: true,
});

/**
 * Error genérico cuando falla una operación con Firestore (sin conexión, permisos, etc.).
 * Lo deja registrado en la consola.
 */
export const showOperationError = (error, text = i18n.t('alerts.operationErrorText')) => {
  console.error(error);
  showErrorAlert(i18n.t('alerts.operationErrorTitle'), text);
};

/**
 * Pide la contraseña para confirmar una acción delicada.
 * @returns {Promise<string|null>} la contraseña, o null si canceló.
 */
export const showPasswordPrompt = async ({ title, text, confirmButtonText }) => {
  const result = await Swal.fire({
    ...swalTheme,
    customClass: { ...swalTheme.customClass, confirmButton: 'mny-danger' },
    title,
    text,
    icon: 'warning',
    input: 'password',
    inputLabel: i18n.t('profile.currentPassword'),
    inputAttributes: { autocomplete: 'current-password', 'aria-label': i18n.t('profile.currentPassword') },
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText: i18n.t('alerts.cancelButton'),
    reverseButtons: true,
    inputValidator: (value) => (value ? undefined : i18n.t('profile.passwordEmpty')),
  });
  return result.isConfirmed ? result.value : null;
};
