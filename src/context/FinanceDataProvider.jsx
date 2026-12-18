import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import { COLLECTIONS, subscribeToCollection } from '../services/firestoreService.js';
import { FinanceDataContext } from './contexts.js';
import { normalizeKey } from '../constants/categories.js';

const COLLECTION_NAMES = Object.values(COLLECTIONS);
// Los datos de la versión anterior guardaban categorías y frecuencias como texto en español;
// acá las pasamos a claves ("Comida" → "food") para que el resto de la app trabaje con un solo formato.
const normalizeItem = (item) => {
  if (!item.category && !item.frequency) return item;
  return {
    ...item,
    ...(item.category && { category: normalizeKey(item.category) }),
    ...(item.frequency && { frequency: normalizeKey(item.frequency) }),
  };
};

const emptyData = () => Object.fromEntries(COLLECTION_NAMES.map(name => [name, []]));

/**
 * Mantiene UNA sola suscripción por colección durante toda la sesión.
 * Antes, cada página abría sus propios listeners al montarse (y el Dashboard 4 más),
 * así que al navegar se volvían a leer los mismos documentos de Firestore y
 * la página aparecía vacía hasta que llegaban los datos.
 */
export default function FinanceDataProvider({ children }) {
  const { currentUser } = useAuth();
  const userId = currentUser?.uid;

  const [data, setData] = useState(emptyData);
  const [loaded, setLoaded] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    setData(emptyData());
    setLoaded({});
    setError(null);
    if (!userId) return;

    const unsubscribers = COLLECTION_NAMES.map(name =>
      subscribeToCollection(
        userId,
        name,
        (items) => {
          setData(prev => ({ ...prev, [name]: items.map(normalizeItem) }));
          setLoaded(prev => (prev[name] ? prev : { ...prev, [name]: true }));
        },
        (err) => {
          console.error(`Error escuchando "${name}":`, err);
          setError(err);
          setLoaded(prev => ({ ...prev, [name]: true }));
        }
      )
    );

    return () => unsubscribers.forEach(unsubscribe => unsubscribe());
  }, [userId]);

  const value = useMemo(() => ({
    ...data,
    isLoading: COLLECTION_NAMES.some(name => !loaded[name]),
    loaded,
    error,
  }), [data, loaded, error]);

  return (
    <FinanceDataContext.Provider value={value}>
      {children}
    </FinanceDataContext.Provider>
  );
}
