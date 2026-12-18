import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { App } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import Swal from 'sweetalert2';
import { isNativeApp } from '../../platform/native.js';

/**
 * Comportamientos propios de la app móvil (no dibuja nada):
 * - Oculta la pantalla de inicio (splash) cuando la app ya cargó.
 * - Botón "atrás" de Android: vuelve a la pantalla anterior, o sale de la app desde el inicio.
 */
export default function NativeShell() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isNativeApp()) return;
    SplashScreen.hide({ fadeOutDuration: 200 }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isNativeApp()) return undefined;
    const listener = App.addListener('backButton', () => {
      // Si hay una alerta abierta, el botón atrás la cierra SIN confirmar nada
      // (Swal.close() equivale a cancelar: un "¿Eliminar?" queda sin efecto).
      if (Swal.isVisible()) { Swal.close(); return; }
      const dialog = document.querySelector('[role=dialog]');
      if (dialog) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); return; }

      const atRoot = ['/', '/login', '/register'].includes(location.pathname);
      if (atRoot) App.exitApp();
      else navigate(-1);
    });
    return () => { listener.then(l => l.remove()); };
  }, [location.pathname, navigate]);

  return null;
}
