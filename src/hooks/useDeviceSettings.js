import { useContext } from 'react';
import { DeviceSettingsContext } from '../context/contexts.js';

export const useDeviceSettings = () => {
  const context = useContext(DeviceSettingsContext);
  if (!context) throw new Error('useDeviceSettings debe usarse dentro de <DeviceSettingsProvider>');
  return context;
};
