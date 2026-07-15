import type { Location } from "../types";
import { useWeather } from "../hooks/useWeather";

export default function WeatherPanel({ location, unit }: { location: Location; unit: "metric" | "imperial" }) {
    const { data: weather, isLoading, error } = useWeather(location);

    if (error) {
        return <p>{error.message}</p>;
    }

    if (isLoading) {
        return <p>Loading...</p>;
    }

    if (!weather) {
        return <p>No weather data available</p>;
    }

    const tempUnitLabel = unit === "imperial" ? "°F" : "°C";
    const speedUnitLabel = unit === "imperial" ? "mph" : "km/h";

    const convertTempUnits = (value: number) => {
        if (unit === "imperial") {
            return (value * 9) / 5 + 32;
        }
        return value;
    };

    const convertSpeedUnits = (value: number) => {
        if (unit === "imperial") {
            return value / 1.61;
        }
        return value;
    };

    const calculateImage = (percent: number) => {
        if (percent > 60) {
            return "overcast";
        } else if (percent > 30) {
            return "mostly-cloudy";
        } else if (percent > 15) {
            return "partly-cloudy";
        }

        return "sun";
    };

    return (
        <>
            <h2>
                Weather in {location.city.toUpperCase()}, {location.country.toUpperCase()}
            </h2>
            <p>
                It's currently {convertTempUnits(weather.temp)}
                {tempUnitLabel} but feels like {convertTempUnits(weather.feels_like)}
                {tempUnitLabel}.
            </p>
            <p className="cloud-pct">
                <img src={`/${calculateImage(weather.cloud_pct)}.svg`} width={20} alt="Weather icon" />
            </p>
            <p>
                The high will be {convertTempUnits(weather.max_temp)}
                {tempUnitLabel} and the low will be {convertTempUnits(weather.min_temp)}
                {tempUnitLabel}.
            </p>
            <p>The humidity is {weather.humidity}%.</p>
            <p>
                The wind speed is {Math.round(convertSpeedUnits(weather.wind_speed))} {speedUnitLabel}.
            </p>
        </>
    );
}
