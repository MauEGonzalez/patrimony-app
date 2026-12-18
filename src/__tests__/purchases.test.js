import { describe, expect, it } from 'vitest';
import { ENTITLEMENT_ID, hasPremium, isStoreAvailable } from '../services/purchases.js';

describe('purchases', () => {
  it('detecta el entitlement activo', () => {
    expect(hasPremium({ entitlements: { active: { [ENTITLEMENT_ID]: { isActive: true } } } })).toBe(true);
  });
  it('sin entitlement o sin datos es Free', () => {
    expect(hasPremium({ entitlements: { active: {} } })).toBe(false);
    expect(hasPremium({ entitlements: { active: { otro: {} } } })).toBe(false);
    expect(hasPremium(null)).toBe(false);
  });
  it('en la web no hay tienda', () => {
    expect(isStoreAvailable()).toBe(false);
  });
});
