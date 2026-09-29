import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import { AuthContext } from './contexts.js';

export default function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // Firebase modifica el objeto User "por dentro" al llamar a updateProfile(),
  // así que React no se entera del cambio. Este contador fuerza el re-render.
  const [userVersion, setUserVersion] = useState(0);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, user => {
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  /** Volver a leer los datos del usuario (nombre, avatar) tras editarlos. */
  const refreshUser = useCallback(async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    setCurrentUser(auth.currentUser);
    setUserVersion(v => v + 1);
  }, []);

  const value = useMemo(
    () => ({ currentUser, loading, refreshUser, userVersion }),
    [currentUser, loading, refreshUser, userVersion]
  );

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#111827', color: 'white' }}>
        <h2>Cargando Patrimony...</h2>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
