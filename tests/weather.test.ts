import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cities,
  fetchWeather,
  searchCities,
  weatherCondition,
} from '../src/services/weatherService';
afterEach(() => vi.unstubAllGlobals());
describe('Open-Meteo adapter', () => {
  it('maps real current data and omits missing optional fields', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            current: { temperature_2m: 18, weather_code: 3, time: '2026-12-13T12:00' },
          }),
        ),
      ),
    );
    const weather = await fetchWeather(cities[0]);
    expect(weather.source).toBe('open-meteo');
    expect(weather.condition).toBe('陰天');
    expect(weather.apparentTemperatureC).toBeUndefined();
    expect(weather.precipitationProbability).toBeUndefined();
  });
  it('rejects a failed or malformed response instead of reporting a fake success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 503 })));
    await expect(fetchWeather(cities[0])).rejects.toThrow();
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ current: { temperature_2m: null, weather_code: 0 } })),
        ),
    );
    await expect(fetchWeather(cities[0])).rejects.toThrow('資料不完整');
  });
  it('returns city alternatives rather than silently selecting an ambiguous location', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            results: [
              { name: 'Paris', latitude: 48.8, longitude: 2.3, country: 'France' },
              { name: 'Paris', latitude: 33.6, longitude: -95.5, country: 'United States' },
            ],
          }),
        ),
      ),
    );
    expect(await searchCities('Paris')).toHaveLength(2);
    expect(weatherCondition(95)).toBe('雷雨');
    expect(weatherCondition(73)).toBe('降雪');
  });
});
