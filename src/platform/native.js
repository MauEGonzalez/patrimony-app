import { Capacitor } from '@capacitor/core';

/** true dentro de la app de Android / iOS; false en el navegador (web en Vercel). */
export const isNativeApp = () => Capacitor.isNativePlatform();

/** 'android' | 'ios' | 'web' */
export const getPlatform = () => Capacitor.getPlatform();
