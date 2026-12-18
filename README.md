# Moneyito

Gestor financiero personal: ingresos, gastos, gastos recurrentes, deudas, activos, objetivos de ahorro y presupuestos, con un dashboard que resume el mes y un plan de acción para cancelar deudas. En español e inglés, con la moneda de cada país.

🔗 https://patrimony-app.vercel.app/

## Stack

- **React 19** + **Vite 7**
- **React Router 7**
- **Firebase 13** (Authentication + Firestore con caché local persistente)
- **i18next** (español / inglés)
- **Recharts** (gráficos), **SweetAlert2** (alertas)
- **write-excel-file** y **jsPDF** (exportación, se cargan solo al exportar)
- **CSS Modules** (cada componente en su carpeta con su `.jsx` y su `.module.css`)
- **Capacitor 9** (apps Android / iOS)
- **Vitest** (tests)

## Cómo correrlo

```bash
npm install
npm run dev      # servidor de desarrollo (permite "Simular Premium" desde el perfil)
npm test         # tests automáticos
npm run lint     # ESLint
npm run build    # build de producción en /dist
```

## Free y Premium

| Free | Premium (USD 2,99/mes o 24,99/año) |
|---|---|
| Ingresos, gastos, deudas, activos | Cargar movimientos en otra moneda con cotización automática (dólar oficial/MEP/blue en Argentina) |
| Objetivos de ahorro | Gastos recurrentes que se registran solos |
| Gastos recurrentes (registro manual) | Presupuestos por categoría con alertas |
| Dashboard y gráficos (últimos 6 meses) | Exportar a Excel y PDF |
| Moneda e idioma según el país | Historial completo en los gráficos |
| | Avisos de vencimiento y bloqueo con huella (app móvil) |

El estado Premium **no** se guarda en Firestore (cada usuario puede editar sus propios documentos). La fuente de verdad es **RevenueCat**, que valida las compras con Google Play. En desarrollo (`npm run dev`) y en builds de prueba (`npm run cap:sync:test`) se puede simular desde el perfil. Ver `src/context/PremiumProvider.jsx` y `src/services/purchases.js`.

### Cobros con RevenueCat

- Entitlement: `premium`. Offering actual con dos paquetes: mensual (`$rc_monthly`) y anual (`$rc_annual`).
- Producto en Google Play: suscripción `moneyito_premium` con los planes base `monthly` (1 mes) y `yearly` (1 año).
- La clave **pública** de la app de Android en RevenueCat (`goog_...`) va en `.env` como `VITE_REVENUECAT_ANDROID_KEY` (ver `.env.example`). Sin clave, la app funciona igual y Premium muestra los precios de referencia.
- Las compras se asocian al `uid` de Firebase, así la suscripción sigue al usuario si cambia de teléfono ("Restaurar compra" en la página Premium).
- En la web todavía no se vende: el botón explica que se compra desde la app de Android.

## Privacidad, términos y borrado de cuenta

Páginas públicas (sin iniciar sesión), en español e inglés: `/privacidad` (`/privacy`), `/terminos` (`/terms`) y `/eliminar-cuenta` (`/delete-account`). Los textos están en `src/legal/legalContent.js`; si cambia lo que la app hace con los datos, hay que actualizarlos junto con la fecha.

**Mi Perfil → Eliminar mi cuenta** pide la contraseña y borra todas las colecciones del usuario, su perfil y su usuario de Firebase Authentication, y limpia los datos del dispositivo (`deleteAccount` en `src/services/session.js`).

## Estructura

```
src/
├── components/        # Componentes reutilizables (uno por carpeta)
├── constants/         # Categorías, países/monedas, precios, rangos de gráficos
├── context/           # Providers: Auth, Profile, Premium, FinanceData
├── hooks/             # useAuth, useProfile, usePremium, useFinanceData, useTransactionForm, ...
├── i18n/              # Configuración y textos (locales/es.json, locales/en.json)
├── layouts/           # MainLayout (navbar + header + página)
├── pages/             # Una carpeta por página/ruta
├── services/          # Firestore, cotizaciones, exportación, sesión
├── utils/             # Formateo, fechas, recurrencias, presupuestos, gráficos, alertas
└── __tests__/         # Tests (Vitest)
```

### Datos

- `users/{uid}`: perfil (país, moneda principal, idioma).
- `users/{uid}/{colección}`: `incomes`, `expenses`, `debts`, `assets`, `savingsGoals`, `recurringExpenses`, `budgets`.
- Las **categorías y frecuencias** se guardan como claves (`food`, `monthly`) y se traducen al mostrarlas. Los valores viejos en español se convierten al leerlos.
- Los **montos** se guardan siempre en la moneda principal del usuario. Si se cargó en otra moneda, además se guardan `originalAmount`, `originalCurrency`, `exchangeRate` y `rateVariant`.
- Las **fechas** son texto `YYYY-MM-DD` en hora local (ver `getTodayISO()`).
- `FinanceDataProvider` abre una sola suscripción por colección durante la sesión.
- Firestore usa **caché local persistente**: la app funciona sin conexión y lo cargado se sincroniza solo. Al cerrar sesión se suben los cambios pendientes y se borra la copia local.

### Traducciones

Todo texto visible va en `src/i18n/locales/es.json` y `en.json` y se usa con `t('clave')`. Los tests verifican que ambos idiomas tengan las mismas claves, que toda clave usada exista y que no queden textos escritos a mano en los componentes.

## App móvil (Android / iOS) con Capacitor

La misma app web se empaqueta como app nativa con **Capacitor 9** (requiere **Node 24+** y **Android Studio 2026.1.4+**).

- ID de la app: `com.maurogonzalez.moneyito` (no se puede cambiar después de publicar en Google Play).
- `android/`: proyecto de Android Studio (se versiona). `ios/` se agrega más adelante (se compila en una Mac en la nube).
- `assets/`: ícono y splash de origen.

```bash
npm run cap:sync   # build de la web + copiarla a la app nativa
npm run android    # lo mismo y abre Android Studio
```

En Android Studio: conectar el celular por USB (con "Depuración USB" activada) y tocar ▶ Run.

Funciones solo de la app móvil (Premium): avisos de vencimiento de deudas (notificaciones locales, sin servidor) y bloqueo con huella / Face ID / PIN. Se activan desde **Mi Perfil → App móvil**. Al exportar, en el teléfono se abre el menú de compartir (Drive, WhatsApp, etc.) en vez de descargar.

## Deploy

Vercel, con `vercel.json` redirigiendo todas las rutas a `index.html` (SPA). Las reglas de Firestore están versionadas en `firestore.rules`.
