import { useEffect, useState } from 'react';
import { Cloud, CloudRain, CloudSun, Sun, Wind, Droplets, Thermometer, RefreshCw } from 'lucide-react';

const weatherCodes = {
    0: ['Clear sky', 'sun'],
    1: ['Mainly clear', 'sun'],
    2: ['Partly cloudy', 'cloud-sun'],
    3: ['Overcast', 'cloud'],
    45: ['Fog', 'cloud'],
    48: ['Rime fog', 'cloud'],
    51: ['Light drizzle', 'rain'],
    53: ['Drizzle', 'rain'],
    55: ['Heavy drizzle', 'rain'],
    61: ['Slight rain', 'rain'],
    63: ['Moderate rain', 'rain'],
    65: ['Heavy rain', 'rain'],
    71: ['Slight snow', 'cloud'],
    73: ['Moderate snow', 'cloud'],
    75: ['Heavy snow', 'cloud'],
    80: ['Rain showers', 'rain'],
    81: ['Moderate showers', 'rain'],
    82: ['Violent showers', 'rain'],
    95: ['Thunderstorm', 'rain'],
    96: ['Thunderstorm with hail', 'rain'],
    99: ['Thunderstorm with heavy hail', 'rain']
};

function WeatherIcon({ code, size = 24 }) {
    const kind = weatherCodes[code]?.[1] || 'cloud';
    if (kind === 'sun') return <Sun size={size} />;
    if (kind === 'cloud-sun') return <CloudSun size={size} />;
    if (kind === 'rain') return <CloudRain size={size} />;
    return <Cloud size={size} />;
}

function WeatherForecast({ location, destination }) {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!location?.latitude || !location?.longitude) {
            setWeather(null);
            return;
        }

        const controller = new AbortController();

        const loadWeather = async () => {
            try {
                setLoading(true);
                setError('');
                const params = new URLSearchParams({
                    latitude: location.latitude,
                    longitude: location.longitude,
                    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
                    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
                    forecast_days: '5',
                    timezone: 'auto'
                });
                const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
                    signal: controller.signal
                });
                if (!response.ok) throw new Error('Weather service is temporarily unavailable.');
                setWeather(await response.json());
            } catch (err) {
                if (err.name !== 'AbortError') setError(err.message || 'Unable to load weather.');
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        loadWeather();
        return () => controller.abort();
    }, [location?.latitude, location?.longitude]);

    if (!location?.latitude || !location?.longitude) {
        return <div className="weather-message">Add a base location with coordinates to see the destination forecast.</div>;
    }

    return (
        <section className="weather-section">
            <div className="weather-heading">
                <div>
                    <span className="section-tag">DESTINATION CONDITIONS</span>
                    <h3>Weather forecast</h3>
                    <p>{destination} · {location.name}</p>
                </div>
                {loading && <RefreshCw className="weather-loading-icon" size={19} />}
            </div>

            {error && <div className="weather-message">{error}</div>}
            {weather?.current && (
                <div className="weather-current">
                    <div className="weather-current-main">
                        <WeatherIcon code={weather.current.weather_code} size={38} />
                        <div>
                            <strong>{Math.round(weather.current.temperature_2m)}°C</strong>
                            <span>{weatherCodes[weather.current.weather_code]?.[0] || 'Conditions unavailable'}</span>
                            <small>Feels like {Math.round(weather.current.apparent_temperature)}°C</small>
                        </div>
                    </div>
                    <div className="weather-current-stats">
                        <span><Droplets size={16} /> Humidity {weather.current.relative_humidity_2m}%</span>
                        <span><Wind size={16} /> Wind {Math.round(weather.current.wind_speed_10m)} km/h</span>
                        <span><Thermometer size={16} /> Rain {weather.current.precipitation} mm</span>
                    </div>
                </div>
            )}

            {weather?.daily && (
                <div className="weather-forecast-grid">
                    {weather.daily.time.map((date, index) => (
                        <article className="weather-day" key={date}>
                            <strong>{new Date(`${date}T12:00:00`).toLocaleDateString('en', { weekday: 'short' })}</strong>
                            <WeatherIcon code={weather.daily.weather_code[index]} size={25} />
                            <span>{weatherCodes[weather.daily.weather_code[index]]?.[0] || 'Unknown'}</span>
                            <b>{Math.round(weather.daily.temperature_2m_max[index])}° / {Math.round(weather.daily.temperature_2m_min[index])}°</b>
                            <small><Droplets size={13} /> {weather.daily.precipitation_probability_max[index] ?? 0}% rain</small>
                        </article>
                    ))}
                </div>
            )}
            <p className="weather-attribution">Weather data provided by Open-Meteo. Forecasts are estimates and may change.</p>
        </section>
    );
}

export default WeatherForecast;
