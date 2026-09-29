import { useContext } from 'react';
import { FinanceDataContext } from '../context/contexts.js';

/**
 * Datos financieros del usuario en tiempo real:
 * { incomes, expenses, debts, assets, savingsGoals, recurringExpenses, isLoading, loaded, error }
 */
export const useFinanceData = () => {
  const context = useContext(FinanceDataContext);
  if (!context) throw new Error('useFinanceData debe usarse dentro de <FinanceDataProvider>');
  return context;
};
