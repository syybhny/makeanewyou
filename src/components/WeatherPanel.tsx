import { useEffect, useRef, useState } from 'react';
import {
  CloudSun,
  LoaderCircle,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
  Umbrella,
} from 'lucide-react';
import {
  cities,
  demoWeather,
  fetchWeather,
  locateUser,
  searchCities,
} from '../services/weatherService';
import type { CityLocation } from '../services/weatherService';
import type { WeatherSnapshot } from '../types';
export function WeatherPanel({
  weather,
  onChange,
}: {
  weather: WeatherSnapshot;
  onChange: (weather: WeatherSnapshot) => void;
}) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'manual'>('ready');
  const [error, setError] = useState('');
  const [city, setCity] = useState(weather.city);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityLocation[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [manual, setManual] = useState(false);
  const [manualCity, setManualCity] = useState(weather.city);
  const [temperature, setTemperature] = useState(String(weather.temperatureC));
  const [condition, setCondition] = useState('多雲');
  const [rain, setRain] = useState('');
  const controller = useRef<AbortController | null>(null);
  const searchController = useRef<AbortController | null>(null);
  const sequence = useRef(0);
  const activeLocation = useRef<CityLocation | undefined>(
    cities.find((item) => item.name === weather.city),
  );
  const run = async (label: string, action: (signal: AbortSignal) => Promise<WeatherSnapshot>) => {
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    const id = ++sequence.current;
    setStatus('loading');
    setError('');
    try {
      const next = await action(abort.signal);
      if (id !== sequence.current || abort.signal.aborted) return;
      onChange(next);
      setStatus('ready');
      setManualCity(next.city);
    } catch (caught) {
      if (abort.signal.aborted || id !== sequence.current) return;
      onChange({ ...demoWeather, city: label });
      setStatus('error');
      setManual(true);
      setError(
        caught instanceof Error && caught.name !== 'AbortError'
          ? caught.message
          : '天氣連線逾時，請選擇城市或使用手動天氣。',
      );
    }
  };
  const choose = (location: CityLocation) => {
    activeLocation.current = location;
    setCity(location.name);
    setManualCity(location.name);
    setResults([]);
    void run(location.name, (signal) => fetchWeather(location, signal));
  };
  useEffect(() => {
    if (weather.source === 'demo') choose(cities[0]);
    return () => {
      controller.current?.abort();
      searchController.current?.abort();
      sequence.current++;
    };
    // Initial city weather is public; geolocation is requested only on a click.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <section className="panel weather-panel" aria-labelledby="weather-title">
      <div className="panel-heading">
        <div>
          <span className="step-label">DRESS FOR THE DAY</span>
          <h2 id="weather-title">今日天氣</h2>
        </div>
        <button
          type="button"
          className="icon-button"
          aria-label="重新取得城市天氣"
          disabled={status === 'loading'}
          onClick={() => {
            if (activeLocation.current) choose(activeLocation.current);
            else {
              setQuery(weather.city);
              setSearchError('請重新搜尋並點選城市，以確認要更新天氣的地區。');
            }
          }}
        >
          <RefreshCw size={16} />
        </button>
      </div>
      <div className="weather-display">
        <div>
          <span className="weather-city">
            <MapPin size={13} />
            {weather.city}
          </span>
          <strong data-testid="weather-temperature">
            {Math.round(weather.temperatureC)}
            <small>°C</small>
          </strong>
        </div>
        <CloudSun size={47} strokeWidth={1.3} />
        <div className="weather-condition">
          <span>{weather.condition}</span>
          {weather.apparentTemperatureC !== undefined && (
            <small>體感 {Math.round(weather.apparentTemperatureC)}°C</small>
          )}
          {weather.precipitationProbability !== undefined && (
            <small>
              <Umbrella size={11} /> 今日降雨 {weather.precipitationProbability}%
            </small>
          )}
        </div>
      </div>
      <div
        className={`weather-status ${weather.source}`}
        role="status"
        data-testid="weather-status"
      >
        {status === 'loading' ? (
          <>
            <LoaderCircle className="spin" size={12} /> 正在取得天氣，目前仍使用下方標示的資料
          </>
        ) : weather.source === 'open-meteo' ? (
          '城市即時天氣 · Open-Meteo'
        ) : weather.source === 'manual' ? (
          '手動天氣 · 由你設定'
        ) : (
          '暫時使用預設天氣 · 24°C 示範資料'
        )}
      </div>
      {status === 'loading' && (
        <small className="small-note">
          目前資料來源：
          {weather.source === 'demo'
            ? '示範天氣'
            : weather.source === 'manual'
              ? '手動設定'
              : '上次取得的天氣'}
        </small>
      )}
      {error && (
        <p className="inline-error" role="alert">
          {error} 暫時使用預設天氣，尚未取得這個地區的即時資料。
        </p>
      )}
      <div className="weather-controls">
        <select
          aria-label="選擇天氣城市"
          className="form-select form-select-sm"
          value={cities.some((item) => item.name === city) ? city : ''}
          onChange={(event) => {
            const value = cities.find((item) => item.name === event.target.value);
            if (value) choose(value);
          }}
        >
          <option value="" disabled>
            選擇城市
          </option>
          {cities.map((item) => (
            <option key={item.name}>{item.name}</option>
          ))}
        </select>
        <button
          className="btn btn-soft btn-sm"
          type="button"
          onClick={() =>
            void run('目前位置', async (signal) => {
              const location = await locateUser();
              if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
              activeLocation.current = location;
              setCity(location.name);
              return fetchWeather(location, signal);
            })
          }
        >
          <LocateFixed size={14} /> 使用我的位置
        </button>
      </div>
      <form
        className="city-search"
        onSubmit={async (event) => {
          event.preventDefault();
          setSearchError('');
          setSearching(true);
          searchController.current?.abort();
          const abort = new AbortController();
          searchController.current = abort;
          try {
            const found = await searchCities(query, abort.signal);
            if (!abort.signal.aborted) {
              setResults(found);
              if (!found.length) setSearchError('找不到這個城市，試試英文名稱或附近城市。');
            }
          } catch (caught) {
            if (!abort.signal.aborted)
              setSearchError(
                caught instanceof Error ? caught.message : '城市搜尋失敗，請使用手動設定。',
              );
          } finally {
            if (!abort.signal.aborted) setSearching(false);
          }
        }}
      >
        <input
          className="form-control form-control-sm"
          aria-label="搜尋其他城市"
          placeholder="其他城市，例如 Kyoto"
          value={query}
          minLength={2}
          required
          onChange={(event) => setQuery(event.target.value)}
        />
        <button className="icon-button" type="submit" disabled={searching} aria-label="搜尋城市">
          {searching ? <LoaderCircle className="spin" size={15} /> : <Search size={15} />}
        </button>
      </form>
      {searchError && (
        <p className="inline-error" role="alert">
          {searchError}
        </p>
      )}
      {results.length > 0 && (
        <ul className="city-results">
          {results.map((location) => (
            <li key={`${location.latitude},${location.longitude}`}>
              <button type="button" onClick={() => choose(location)}>
                {location.name}
                <small>{location.detail}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        className="text-button manual-toggle"
        type="button"
        aria-expanded={manual}
        onClick={() => setManual(!manual)}
      >
        {manual ? '收起手動設定' : '手動設定天氣'}
      </button>
      {manual && (
        <form
          className="manual-weather"
          onSubmit={(event) => {
            event.preventDefault();
            const value = Number(temperature);
            const probability = rain.trim() ? Number(rain) : undefined;
            if (
              !Number.isFinite(value) ||
              value < -30 ||
              value > 55 ||
              (probability !== undefined &&
                (!Number.isFinite(probability) || probability < 0 || probability > 100))
            )
              return;
            controller.current?.abort();
            sequence.current++;
            if (activeLocation.current?.name !== manualCity.trim())
              activeLocation.current = cities.find((item) => item.name === manualCity.trim());
            setCity(manualCity.trim() || '手動地區');
            onChange({
              city: manualCity.trim() || '手動地區',
              temperatureC: value,
              condition,
              precipitationProbability: probability,
              source: 'manual',
            });
            setStatus('manual');
            setError('');
          }}
        >
          <label>
            地區
            <input
              className="form-control form-control-sm"
              value={manualCity}
              maxLength={40}
              onChange={(event) => setManualCity(event.target.value)}
              aria-label="手動天氣地區"
            />
          </label>
          <div className="row g-2">
            <label className="col-4">
              溫度 °C
              <input
                className="form-control form-control-sm"
                type="number"
                min={-30}
                max={55}
                value={temperature}
                required
                onChange={(event) => setTemperature(event.target.value)}
                aria-label="手動溫度"
              />
            </label>
            <label className="col-4">
              天氣
              <select
                className="form-select form-select-sm"
                value={condition}
                onChange={(event) => setCondition(event.target.value)}
                aria-label="手動天氣狀態"
              >
                <option>晴朗</option>
                <option>多雲</option>
                <option>有雨</option>
                <option>降雪</option>
              </select>
            </label>
            <label className="col-4">
              降雨 %
              <input
                className="form-control form-control-sm"
                type="number"
                min={0}
                max={100}
                placeholder="選填"
                value={rain}
                onChange={(event) => setRain(event.target.value)}
                aria-label="手動降雨機率"
              />
            </label>
          </div>
          <button className="btn btn-soft btn-sm w-100" type="submit">
            套用手動天氣
          </button>
        </form>
      )}
      <a className="weather-credit" href="https://open-meteo.com/" target="_blank" rel="noreferrer">
        Weather data by Open-Meteo
      </a>
    </section>
  );
}
