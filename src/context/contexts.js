import { createContext } from 'react';

// Los objetos de contexto viven separados de los Providers para que
// Fast Refresh funcione (un archivo .jsx solo debería exportar componentes).
export const AuthContext = createContext(null);
export const FinanceDataContext = createContext(null);
