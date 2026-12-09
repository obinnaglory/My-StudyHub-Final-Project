const weatherDescriptions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Freezing drizzle",
    57: "Heavy freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
};

function getWeatherIcon(code, isDay) {
    if (code === 0) return isDay ? "☀️" : "🌙";
    if (code === 1 || code === 2) return isDay ? "🌤️" : "☁️";
    if (code === 3 || code === 45 || code === 48) return "☁️";
    if (code >= 95) return "⛈️";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
    if (code >= 51 && code <= 86) return "🌧️";
    return "🌡️";
}

export function initializeOwerriWeather() {
    const weatherElements = {
        description: document.querySelector("#weather-description"),
        feelsLike: document.querySelector("#weather-feels-like"),
        humidity: document.querySelector("#weather-humidity"),
        icon: document.querySelector("#weather-icon"),
        refresh: document.querySelector("#weather-refresh"),
        status: document.querySelector("#weather-status"),
        temperature: document.querySelector("#weather-temperature"),
        wind: document.querySelector("#weather-wind"),
    };

    if (Object.values(weatherElements).some((element) => !element)) {
        throw new Error("Owerri weather widget elements are missing from the page");
    }

    function setWeatherStatus(message, isError) {
        weatherElements.status.textContent = message;
        weatherElements.status.classList.toggle("error", isError);
    }

    async function loadWeather() {
        weatherElements.refresh.disabled = true;
        setWeatherStatus("Fetching live weather data...", false);

        const url = new URL("https://api.open-meteo.com/v1/forecast");
        url.search = new URLSearchParams({
            latitude: "5.4836",
            longitude: "7.0333",
            current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m",
            temperature_unit: "celsius",
            wind_speed_unit: "kmh",
            timezone: "Africa/Lagos",
        }).toString();

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Weather service returned ${response.status}`);
            }

            const data = await response.json();
            const current = data.current;
            if (!current || !Number.isFinite(current.temperature_2m) ||
                !Number.isFinite(current.apparent_temperature) ||
                !Number.isFinite(current.relative_humidity_2m) ||
                !Number.isFinite(current.wind_speed_10m) ||
                !Number.isFinite(current.weather_code)) {
                throw new Error("Weather service returned incomplete current conditions");
            }

            const weatherCode = current.weather_code;
            weatherElements.temperature.textContent = `${Math.round(current.temperature_2m)}°C`;
            weatherElements.description.textContent = weatherDescriptions[weatherCode] ?? "Current conditions";
            weatherElements.icon.textContent = getWeatherIcon(weatherCode, current.is_day === 1);
            weatherElements.feelsLike.textContent = `${Math.round(current.apparent_temperature)}°C`;
            weatherElements.humidity.textContent = `${current.relative_humidity_2m}%`;
            weatherElements.wind.textContent = `${Math.round(current.wind_speed_10m)} km/h`;

            const localTime = typeof current.time === "string" ? current.time.slice(11, 16) : "";
            setWeatherStatus(
                localTime ? `Updated at ${localTime} Owerri time.` : "Weather updated.",
                false,
            );
        } catch (error) {
            console.error("Could not load Owerri weather:", error);
            setWeatherStatus("Could not load current weather. Check your connection and try again.", true);
        } finally {
            weatherElements.refresh.disabled = false;
        }
    }

    weatherElements.refresh.addEventListener("click", loadWeather);
    loadWeather();
}
