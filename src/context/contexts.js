import { createContext } from 'react';

// Los objetos de contexto viven separados de los Providers para que
// Fast Refresh funcione (un archivo .jsx solo debería exportar componentes).
export const AuthContext = createContext(null);
export const ProfileContext = createContext(null);
export const PremiumContext = createContext(null);
export const FinanceDataContext = createContext(null);
export const DeviceSettingsContext = createContext(null);
export const ThemeContext = createContext(null);
