import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from './useAuth.js';
import { addItem, deleteItem, updateItem } from '../services/firestoreService.js';
import { showConfirmDialog, showErrorAlert, showOperationError, showSuccessAlert } from '../utils/alerts.js';

/**
 * Altas, ediciones y bajas sobre una colección del usuario con sus mensajes
 * (validación, confirmación, éxito y error). Antes cada página repetía este código.
 */
export const useCollectionActions = (collectionName) => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const userId = currentUser?.uid;

  /**
   * Valida un formulario de useTransactionForm y lo guarda (alta o edición).
   * @returns {Promise<boolean>} true si se guardó.
   */
  const submitForm = useCallback(async (form, { successKey, itemId } = {}) => {
    if (!userId) { showErrorAlert(t('alerts.operationErrorTitle'), t('form.refreshPage')); return false; }
    const result = form.buildPayload();
    if (result.error) { showErrorAlert(t('form.missingDataTitle'), t(result.error)); return false; }
    try {
      if (itemId) await updateItem(userId, collectionName, itemId, result.data);
      else await addItem(userId, collectionName, result.data);
      showSuccessAlert(t(successKey ?? 'alerts.updated'));
      return true;
    } catch (error) {
      showOperationError(error);
      return false;
    }
  }, [userId, collectionName, t]);

  /** Pide confirmación y elimina. */
  const confirmDelete = useCallback(async (id, { title, text, successKey = 'alerts.deleted' } = {}) => {
    if (!userId) return false;
    const { isConfirmed } = await showConfirmDialog(title, text);
    if (!isConfirmed) return false;
    try {
      await deleteItem(userId, collectionName, id);
      showSuccessAlert(t(successKey));
      return true;
    } catch (error) {
      showOperationError(error);
      return false;
    }
  }, [userId, collectionName, t]);

  return { userId, submitForm, confirmDelete };
};
