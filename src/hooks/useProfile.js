import { useContext } from 'react';
import { ProfileContext } from '../context/contexts.js';

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) throw new Error('useProfile debe usarse dentro de <ProfileProvider>');
  return context;
};
