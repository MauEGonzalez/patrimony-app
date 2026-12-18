import { initializeApp } from "firebase/app";
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager, memoryLocalCache,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Estos valores son públicos por diseño (identifican el proyecto, no dan acceso).
// La seguridad de los datos la dan las reglas de Firestore.
const firebaseConfig = {
  apiKey: "AIzaSyALxCtf9jMsNFmNJ_-u_hi6mEZ6bP9-N3E",
  authDomain: "patrimony-app.firebaseapp.com",
  projectId: "patrimony-app",
  storageBucket: "patrimony-app.firebasestorage.app",
  messagingSenderId: "29624488452",
  appId: "1:29624488452:web:0fdb3403328da692051b51"
};

const app = initializeApp(firebaseConfig);

/**
 * Caché local persistente (IndexedDB):
 * - Lo que el usuario carga se guarda primero en el dispositivo y se sincroniza con el servidor
 *   apenas hay conexión. Sin esto, si cerraba la pestaña (o se cortaba internet) antes de que
 *   el servidor confirmara, el dato se perdía.
 * - La app abre al instante con los últimos datos conocidos y funciona sin conexión
 *   (clave para la app móvil).
 * - Funciona con varias pestañas abiertas a la vez.
 * Si el navegador no tiene IndexedDB (ej. algunos modos privados), usa caché en memoria.
 */
const createLocalCache = () => {
  try {
    if (typeof indexedDB === 'undefined') return memoryLocalCache();
    return persistentLocalCache({ tabManager: persistentMultipleTabManager() });
  } catch {
    return memoryLocalCache();
  }
};

export const db = initializeFirestore(app, { localCache: createLocalCache() });
export const auth = getAuth(app);
