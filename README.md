# Patrimony

Gestor financiero personal: ingresos, gastos, gastos recurrentes, deudas, activos y objetivos de ahorro, con un dashboard que resume el mes y un plan de acción para cancelar deudas.

🔗 https://patrimony-app.vercel.app/

## Stack

- **React 19** + **Vite 7**
- **React Router 7**
- **Firebase** (Authentication + Firestore)
- **Recharts** para los gráficos
- **SweetAlert2** para alertas y confirmaciones
- **CSS Modules** (cada componente en su carpeta con su `.jsx` y su `.module.css`)

## Cómo correrlo

```bash
npm install
npm run dev      # servidor de desarrollo
npm run build    # build de producción en /dist
npm run lint     # ESLint
```

## Estructura

```
src/
├── components/        # Componentes reutilizables (uno por carpeta)
├── context/           # AuthProvider y FinanceDataProvider
├── hooks/             # useAuth, useFinanceData
├── layouts/           # MainLayout (navbar + header + página)
├── pages/             # Una carpeta por página/ruta
├── services/          # Acceso a Firestore (lecturas y escrituras)
└── utils/             # Formateo, fechas, alertas
```

### Datos

Los datos de cada usuario viven en `users/{uid}/{colección}`:
`incomes`, `expenses`, `debts`, `assets`, `savingsGoals`, `recurringExpenses`.

`FinanceDataProvider` abre **una sola suscripción en tiempo real por colección** al iniciar sesión y la comparte con todas las páginas a través de `useFinanceData()`. Las escrituras pasan por `services/firestoreService.js`.

Las fechas se guardan como texto `YYYY-MM-DD` en hora local (ver `getTodayISO()` en `utils/helpers.js`).

## Deploy

Vercel, con `vercel.json` redirigiendo todas las rutas a `index.html` (SPA).
