import { useContext } from 'react';
import { PremiumContext } from '../context/contexts.js';

export const usePremium = () => {
  const context = useContext(PremiumContext);
  if (!context) throw new Error('usePremium debe usarse dentro de <PremiumProvider>');
  return context;
};
