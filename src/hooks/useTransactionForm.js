import { useCallback, useMemo, useState } from 'react';
import { DEFAULT_ASSET_CATEGORY, DEFAULT_EXPENSE_CATEGORY } from '../constants/categories.js';
import { buildAmountFields, getTodayISO, parseAmount } from '../utils/helpers.js';

const defaultCategory = (type) => (type === 'asset' ? DEFAULT_ASSET_CATEGORY : DEFAULT_EXPENSE_CATEGORY);

const initialValues = (type, baseCurrency, item) => ({
  description: item?.description ?? '',
  // Si se cargó en otra moneda, se edita el monto ORIGINAL (ej. los USD), no el convertido.
  amount: String(item?.originalAmount ?? item?.amount ?? ''),
  date: item?.date ?? getTodayISO(),
  dueDate: item?.dueDate ?? '',
  category: item?.category ?? defaultCategory(type),
  currency: item?.originalCurrency ?? baseCurrency,
  rate: item?.exchangeRate ? String(item.exchangeRate) : '',
  rateVariant: item?.rateVariant ?? '',
});

/**
 * Estado y validación del formulario de ingresos, gastos, deudas y activos.
 * Reemplaza los 5-6 useState que repetía cada página.
 * @param {'income'|'expense'|'debt'|'asset'} type
 * @param {string} baseCurrency moneda principal del usuario
 * @param {object} [item] movimiento a editar
 */
export const useTransactionForm = (type, baseCurrency, item) => {
  const [values, setValues] = useState(() => initialValues(type, baseCurrency, item));

  const setField = useCallback((field, value) => {
    setValues(prev => ({ ...prev, [field]: value }));
  }, []);

  /** Vuelve a los valores iniciales, pero mantiene fecha, moneda y cotización para cargar varios seguidos. */
  const reset = useCallback(() => {
    setValues(prev => ({
      ...initialValues(type, baseCurrency),
      date: prev.date,
      currency: prev.currency,
      rate: prev.rate,
      rateVariant: prev.rateVariant,
    }));
  }, [type, baseCurrency]);

  /**
   * Valida y arma el objeto a guardar en Firestore.
   * @returns {{ data: object } | { error: string }} error es una clave de traducción.
   */
  const buildPayload = useCallback(() => {
    const description = values.description.trim();
    const amount = parseAmount(values.amount);
    if (!description || !amount) return { error: 'form.missingDescriptionAmount' };
    if (type === 'debt' && !values.dueDate) return { error: 'form.missingDueDate' };

    const amountFields = buildAmountFields({ ...values, amount }, baseCurrency);
    if (!amountFields) return { error: 'form.missingRate' };

    const data = { description, ...amountFields };
    if (type === 'income' || type === 'expense') data.date = values.date || getTodayISO();
    if (type === 'expense' || type === 'asset') data.category = values.category;
    if (type === 'debt') data.dueDate = values.dueDate;
    return { data };
  }, [values, type, baseCurrency]);

  return useMemo(
    () => ({ type, values, setField, reset, buildPayload, baseCurrency }),
    [type, values, setField, reset, buildPayload, baseCurrency]
  );
};
