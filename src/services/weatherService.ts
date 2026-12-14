import type { WeatherSnapshot } from '../types';
export type CityLocation = { name: string; latitude: number; longitude: number; detail?: string };
export const cities: CityLocation[] = [
  { name: '台北市', latitude: 25.033, longitude: 121.5654 },
  { name: '新北市', latitude: 25.012, longitude: 121.465 },
  { name: '桃園市', latitude: 24.9937, longitude: 121.301 },
  { name: '台中市', latitude: 24.1477, longitude: 120.6736 },
  { name: '台南市', latitude: 22.9997, longitude: 120.227 },
  { name: '高雄市', latitude: 22.6273, longitude: 120.3014 },
  { name: '花蓮市', latitude: 23.9872, longitude: 121.6015 },
  { name: '東京', latitude: 35.6762, longitude: 139.6503 },
];
export const demoWeather: WeatherSnapshot = {
  city: '台北市',
  temperatureC: 24,
  condition: '多雲',
  source: 'demo',
};
async function fetchJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort, { once: true });
  if (signal?.aborted) controller.abort();
  const timer = setTimeout(abort, 10000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error('天氣服務暫時無法使用。');
    return await response.json();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}
export function weatherCondition(code: number): string {
  if (code === 0) return '晴朗';
  if (code <= 2) return '多雲';
  if (code === 3) return '陰天';
  if (code === 45 || code === 48) return '有霧';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return '降雪';
  if (code >= 95) return '雷雨';
  if (code >= 51) return '有雨';
  return '天氣資訊';
}
export async function fetchWeather(
  location: CityLocation,
  signal?: AbortSignal,
): Promise<WeatherSnapshot> {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: 'temperature_2m,apparent_temperature,weather_code,precipitation',
    daily: 'precipitation_probability_max',
    timezone: 'auto',
    forecast_days: '1',
  });
  const data = (await fetchJson(`https://api.open-meteo.com/v1/forecast?${params}`, signal)) as {
    current?: Record<string, number | string>;
    daily?: { precipitation_probability_max?: unknown[] };
  };
  if (
    !data.current ||
    typeof data.current.temperature_2m !== 'number' ||
    !Number.isFinite(data.current.temperature_2m) ||
    typeof data.current.weather_code !== 'number'
  )
    throw new Error('天氣回傳資料不完整，請使用手動天氣。');
  const probability = data.daily?.precipitation_probability_max?.[0];
  return {
    city: location.name,
    temperatureC: data.current.temperature_2m,
    condition: weatherCondition(data.current.weather_code),
    apparentTemperatureC:
      typeof data.current.apparent_temperature === 'number'
        ? data.current.apparent_temperature
        : undefined,
    precipitationProbability:
      typeof probability === 'number' && probability >= 0 && probability <= 100
        ? probability
        : undefined,
    precipitationMm:
      typeof data.current.precipitation === 'number' ? data.current.precipitation : undefined,
    source: 'open-meteo',
    observedAt: typeof data.current.time === 'string' ? data.current.time : undefined,
  };
}
export async function searchCities(query: string, signal?: AbortSignal): Promise<CityLocation[]> {
  if (query.trim().length < 2) throw new Error('請輸入至少兩個字的城市名稱。');
  const params = new URLSearchParams({
    name: query.trim(),
    count: '5',
    language: 'zh',
    format: 'json',
  });
  const data = (await fetchJson(
    `https://geocoding-api.open-meteo.com/v1/search?${params}`,
    signal,
  )) as {
    results?: {
      name: string;
      latitude: number;
      longitude: number;
      admin1?: string;
      country?: string;
    }[];
  };
  return (data.results ?? [])
    .filter((item) => Number.isFinite(item.latitude) && Number.isFinite(item.longitude))
    .map((item) => ({
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      detail: [item.admin1, item.country].filter(Boolean).join('，'),
    }));
}
export function locateUser(): Promise<CityLocation> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('此瀏覽器不支援定位，請選擇城市。'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          name: '目前位置',
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }),
      (error) =>
        reject(
          new Error(
            error.code === 1
              ? '定位權限未開啟，請選擇城市或輸入手動天氣。'
              : '無法取得位置，請選擇城市或輸入手動天氣。',
          ),
        ),
      { timeout: 10000, maximumAge: 300000, enableHighAccuracy: false },
    );
  });
}
