// Las categorías se guardan en Firestore como CLAVES neutras ("food", "housing")
// y se traducen al mostrarlas. Así un mismo dato se ve bien en cualquier idioma.

export const EXPENSE_CATEGORIES = [
  'food', 'services', 'transport', 'housing', 'health', 'leisure', 'education', 'clothing', 'misc',
];

// Categoría que asigna la app al pagar una deuda (no se elige a mano).
export const DEBT_PAYMENT_CATEGORY = 'debtPayment';

export const ASSET_CATEGORIES = ['vehicle', 'property', 'tools', 'investments', 'other'];

export const DEFAULT_EXPENSE_CATEGORY = 'misc';
export const DEFAULT_ASSET_CATEGORY = 'vehicle';

export const FREQUENCIES = ['daily', 'weekly', 'biweekly', 'monthly'];
export const DEFAULT_FREQUENCY = 'monthly';

// Valores que guardaba la versión anterior (texto en español) → clave nueva.
const LEGACY_VALUES = {
  Comida: 'food', Servicios: 'services', Transporte: 'transport', Vivienda: 'housing',
  Salud: 'health', Ocio: 'leisure', Educación: 'education', Ropa: 'clothing', Varios: 'misc',
  'Pago de Deudas': 'debtPayment',
  Vehículo: 'vehicle', Propiedad: 'property', Herramientas: 'tools', Inversiones: 'investments', Otro: 'other',
  Diario: 'daily', Semanal: 'weekly', Quincenal: 'biweekly', Mensual: 'monthly',
};

/** Convierte un valor guardado (nuevo o viejo) a su clave. Devuelve el valor tal cual si no lo reconoce. */
export const normalizeKey = (value) => LEGACY_VALUES[value] ?? value;
