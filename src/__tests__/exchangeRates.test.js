import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchExchangeRate, getRateVariants } from '../services/exchangeRates.js';

const mockFetch = (body, ok = true) => vi.fn().mockResolvedValue({ ok, status: ok ? 200 : 500, json: async () => body });

afterEach(() => vi.unstubAllGlobals());

describe('cotizaciones', () => {
  it('USD→ARS ofrece oficial, MEP y blue; el resto, mercado', () => {
    expect(getRateVariants('USD', 'ARS')).toEqual(['oficial', 'bolsa', 'blue']);
    expect(getRateVariants('EUR', 'ARS')).toEqual(['market']);
    expect(getRateVariants('USD', 'UYU')).toEqual(['market']);
  });

  it('misma moneda = 1 sin pedir nada', async () => {
    const fetch = mockFetch({});
    vi.stubGlobal('fetch', fetch);
    expect(await fetchExchangeRate('UYU', 'UYU')).toBe(1);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('dólar blue usa DolarApi (precio de venta)', async () => {
    const fetch = mockFetch({ compra: 1400, venta: 1430 });
    vi.stubGlobal('fetch', fetch);
    expect(await fetchExchangeRate('USD', 'ARS', 'blue')).toBe(1430);
    expect(fetch).toHaveBeenCalledWith('https://dolarapi.com/v1/dolares/blue');
  });

  it('otros pares usan ExchangeRate-API', async () => {
    const fetch = mockFetch({ result: 'success', rates: { UYU: 39.8 } });
    vi.stubGlobal('fetch', fetch);
    expect(await fetchExchangeRate('EUR', 'UYU')).toBe(39.8);
    expect(fetch).toHaveBeenCalledWith('https://open.er-api.com/v6/latest/EUR');
  });

  it('falla con un error claro si la API no responde bien', async () => {
    vi.stubGlobal('fetch', mockFetch({}, false));
    await expect(fetchExchangeRate('GBP', 'MXN')).rejects.toThrow();
  });
});
