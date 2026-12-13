const elements = {
    status: document.getElementById("statusMessage"),
    cityName: document.getElementById("cityName"),
    localTime: document.getElementById("localTime"),
    currentTemperature: document.getElementById("currentTemperature"),
    currentCondition: document.getElementById("currentCondition"),
    temperatureDetails: document.getElementById("temperatureDetails"),
    currentIcon: document.getElementById("currentIcon"),
    hourlyForecast: document.getElementById("hourlyForecast"),
    dailyForecast: document.getElementById("dailyForecast"),
    humidityRing: document.getElementById("humidityRing"),
    humidityValue: document.getElementById("humidityValue"),
    humidityNote: document.getElementById("humidityNote"),
    windNeedle: document.getElementById("windNeedle"),
    windValue: document.getElementById("windValue"),
    windDirection: document.getElementById("windDirection"),
    uvValue: document.getElementById("uvValue"),
    uvLevel: document.getElementById("uvLevel"),
    uvProgress: document.getElementById("uvProgress"),
    sunriseValue: document.getElementById("sunriseValue"),
    sunsetValue: document.getElementById("sunsetValue"),
    airValue: document.getElementById("airValue"),
    airGrade: document.getElementById("airGrade"),
    airDescription: document.getElementById("airDescription"),
    airIcon: document.getElementById("airIcon"),
    temperatureChart: document.getElementById("temperatureChart"),
    chartArea: document.getElementById("chartArea"),
    chartLine: document.getElementById("chartLine"),
    chartMarker: document.getElementById("chartMarker"),
    chartLabels: document.getElementById("chartLabels"),
    searchForm: document.getElementById("searchForm"),
    citySearch: document.getElementById("citySearch"),
    refreshButton: document.getElementById("refreshButton"),
    locationButton: document.getElementById("locationButton"),
    unitButton: document.getElementById("unitButton")
};

const weatherDescriptions = {
    0: ["Clear sky", "☀️"],
    1: ["Mostly clear", "🌤️"],
    2: ["Partly cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Foggy", "🌫️"],
    48: ["Rime fog", "🌫️"],
    51: ["Light drizzle", "🌦️"],
    53: ["Drizzle", "🌦️"],
    55: ["Heavy drizzle", "🌧️"],
    56: ["Freezing drizzle", "🌧️"],
    57: ["Freezing drizzle", "🌧️"],
    61: ["Light rain", "🌦️"],
    63: ["Rain", "🌧️"],
    65: ["Heavy rain", "🌧️"],
    66: ["Freezing rain", "🌧️"],
    67: ["Freezing rain", "🌧️"],
    71: ["Light snow", "🌨️"],
    73: ["Snow", "🌨️"],
    75: ["Heavy snow", "❄️"],
    77: ["Snow grains", "🌨️"],
    80: ["Rain showers", "🌦️"],
    81: ["Rain showers", "🌧️"],
    82: ["Heavy showers", "⛈️"],
    85: ["Snow showers", "🌨️"],
    86: ["Heavy snow showers", "❄️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm", "⛈️"],
    99: ["Thunderstorm", "⛈️"]
};

let currentLocation = { name: "London", latitude: 51.5072, longitude: -0.1276 };
let weatherData = null;
let airQualityData = null;
let useFahrenheit = false;

function setStatus(message, isError) {
    elements.status.textContent = message;
    elements.status.classList.toggle("is-error", Boolean(isError));
}

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Weather service returned ${response.status}`);
    }
    return response.json();
}

function getWeatherDescription(code) {
    return weatherDescriptions[code] || ["Conditions unavailable", "🌡️"];
}

function convertTemperature(value) {
    return useFahrenheit ? (value * 9 / 5) + 32 : value;
}

function formatTemperature(value) {
    return `${Math.round(convertTemperature(value))}°`;
}

function formatTime(value, timezone, options) {
    if (!value) return "--:--";
    const date = new Date(`${value}${value.endsWith("Z") ? "" : "Z"}`);
    return new Intl.DateTimeFormat("en", { timeZone: timezone, ...options }).format(date);
}

function getCompassDirection(degrees) {
    const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return directions[Math.round(degrees / 45) % directions.length];
}

function getAirQualityLabel(value) {
    if (value <= 50) return ["Good", "Air quality is satisfactory"];
    if (value <= 100) return ["Moderate", "Acceptable air quality"];
    if (value <= 150) return ["Unhealthy for some", "Sensitive groups may be affected"];
    if (value <= 200) return ["Unhealthy", "Limit prolonged outdoor activity"];
    if (value <= 300) return ["Very unhealthy", "Reduce time outdoors"];
    return ["Hazardous", "Avoid prolonged outdoor activity"];
}

function getUvLabel(value) {
    if (value <= 2) return "Low";
    if (value <= 5) return "Moderate";
    if (value <= 7) return "High";
    if (value <= 10) return "Very high";
    return "Extreme";
}

function getDayLabel(dateString, index) {
    if (index === 0) return "Today";
    if (index === 1) return "Tomorrow";
    const date = new Date(`${dateString}T12:00:00Z`);
    return new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" }).format(date);
}

function renderCurrent(weather) {
    const current = weather.current;
    const today = weather.daily;
    const [description, icon] = getWeatherDescription(current.weather_code);
    const timestamp = formatTime(current.time, weather.timezone, {
        weekday: "long",
        hour: "2-digit",
        minute: "2-digit"
    });

    elements.cityName.textContent = `${currentLocation.name}${currentLocation.country ? `, ${currentLocation.country}` : ""}`;
    elements.localTime.textContent = timestamp;
    elements.currentTemperature.textContent = formatTemperature(current.temperature_2m);
    elements.currentCondition.textContent = description;
    elements.temperatureDetails.innerHTML = `H ${formatTemperature(today.temperature_2m_max[0])} <span>·</span> L ${formatTemperature(today.temperature_2m_min[0])} <span>·</span> Feels like ${formatTemperature(current.apparent_temperature)}`;
    elements.currentIcon.textContent = icon;

    const humidity = Math.round(current.relative_humidity_2m);
    elements.humidityValue.textContent = `${humidity}%`;
    elements.humidityRing.style.background = `conic-gradient(#e9f5ff 0deg, #b9ddfa ${humidity * 3.6}deg, rgba(217, 237, 255, .15) ${humidity * 3.6}deg 360deg)`;
    elements.humidityNote.textContent = current.dew_point_2m === undefined
        ? "Relative humidity"
        : `Dew point ${formatTemperature(current.dew_point_2m)}`;

    const windSpeed = Math.round(current.wind_speed_10m);
    const windDirection = getCompassDirection(current.wind_direction_10m);
    elements.windValue.textContent = `${windSpeed} km/h`;
    elements.windDirection.textContent = windDirection;
    elements.windNeedle.style.transform = `rotate(${current.wind_direction_10m}deg)`;

    const uvIndex = today.uv_index_max[0];
    elements.uvValue.textContent = Number(uvIndex).toFixed(0);
    elements.uvLevel.textContent = getUvLabel(uvIndex);
    elements.uvProgress.style.width = `${Math.min(100, (uvIndex / 11) * 100)}%`;

    elements.sunriseValue.textContent = formatTime(today.sunrise[0], weather.timezone, {
        hour: "2-digit",
        minute: "2-digit"
    });
    elements.sunsetValue.textContent = `Sunset ${formatTime(today.sunset[0], weather.timezone, {
        hour: "2-digit",
        minute: "2-digit"
    })}`;
}

function renderHourly(weather) {
    const hourly = weather.hourly;
    const startIndex = Math.max(0, hourly.time.findIndex(time => time >= weather.current.time));
    const hourIndexes = Array.from({ length: 5 }, (_, index) => Math.min(startIndex + index * 3, hourly.time.length - 1));

    elements.hourlyForecast.innerHTML = hourIndexes.map((hourIndex, index) => {
        const [description, icon] = getWeatherDescription(hourly.weather_code[hourIndex]);
        const label = index === 0 ? "Now" : formatTime(hourly.time[hourIndex], weather.timezone, { hour: "2-digit" });
        return `<div class="hourly-item" title="${description}">
            <span>${label}</span>
            <span class="weather-icon" aria-hidden="true">${icon}</span>
            <span class="hourly-temp">${formatTemperature(hourly.temperature_2m[hourIndex])}</span>
        </div>`;
    }).join("");
}

function renderDaily(weather) {
    const daily = weather.daily;
    const lows = daily.temperature_2m_min;
    const highs = daily.temperature_2m_max;
    const min = Math.min(...lows);
    const max = Math.max(...highs);
    const range = Math.max(1, max - min);

    elements.dailyForecast.innerHTML = daily.time.map((date, index) => {
        const [description, icon] = getWeatherDescription(daily.weather_code[index]);
        const width = Math.max(14, ((highs[index] - lows[index]) / range) * 78 + 22);
        const offset = ((lows[index] - min) / range) * 22;
        return `<div class="forecast-row" title="${description}">
            <span>${getDayLabel(date, index)}</span>
            <span class="weather-icon" aria-hidden="true">${icon}</span>
            <span class="forecast-low">${formatTemperature(lows[index])}</span>
            <span class="forecast-track"><span style="width:${width}%;margin-left:${offset}%"></span></span>
            <span>${formatTemperature(highs[index])}</span>
        </div>`;
    }).join("");
}

function renderTemperatureChart(weather) {
    const hourly = weather.hourly;
    const startIndex = Math.max(0, hourly.time.findIndex(time => time >= weather.current.time));
    const indexes = Array.from({ length: 8 }, (_, index) => Math.min(startIndex + index * 3, hourly.time.length - 1));
    const values = indexes.map(index => hourly.temperature_2m[index]);
    const low = Math.min(...values) - 2;
    const high = Math.max(...values) + 2;
    const range = Math.max(1, high - low);
    const points = values.map((value, index) => ({
        x: 10 + index * (500 / (values.length - 1)),
        y: 101 - ((value - low) / range) * 72
    }));
    const line = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
    const firstPoint = points[0];
    const lastPoint = points[points.length - 1];

    elements.chartLine.setAttribute("d", line);
    elements.chartArea.setAttribute("d", `${line} L ${lastPoint.x} 112 L ${firstPoint.x} 112 Z`);
    elements.chartMarker.setAttribute("cx", String(firstPoint.x));
    elements.chartMarker.setAttribute("cy", String(firstPoint.y));
    elements.temperatureChart.setAttribute(
        "aria-label",
        `Temperature forecast from ${formatTemperature(values[0])} to ${formatTemperature(values[values.length - 1])}`
    );
    elements.chartLabels.innerHTML = indexes.filter((_, index) => index % 2 === 0).map(index => {
        return `<span>${formatTime(hourly.time[index], weather.timezone, { hour: "2-digit" })}</span>`;
    }).join("");
}

function renderAirQuality(result) {
    if (result.status !== "fulfilled" || !Number.isFinite(result.value.current.us_aqi)) {
        elements.airValue.textContent = "--";
        elements.airGrade.textContent = "Unavailable";
        elements.airDescription.textContent = "Air-quality data is unavailable for this location.";
        elements.airIcon.textContent = "!";
        return;
    }

    const aqi = Math.round(result.value.current.us_aqi);
    const [label, description] = getAirQualityLabel(aqi);
    elements.airValue.textContent = String(aqi);
    elements.airGrade.textContent = label;
    elements.airDescription.textContent = description;
    elements.airIcon.textContent = aqi <= 50 ? "✦" : "!";
}

function renderWeather(weather, airQuality) {
    renderCurrent(weather);
    renderHourly(weather);
    renderDaily(weather);
    renderTemperatureChart(weather);
    renderAirQuality(airQuality);
}

async function loadWeather(location) {
    if (location) currentLocation = location;
    setStatus(`Loading live weather for ${currentLocation.name}…`, false);

    const parameters = new URLSearchParams({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,dew_point_2m,is_day,weather_code,wind_speed_10m,wind_direction_10m",
        hourly: "temperature_2m,weather_code",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max",
        temperature_unit: "celsius",
        wind_speed_unit: "kmh",
        timezone: "auto",
        forecast_days: "7"
    });
    const airParameters = new URLSearchParams({
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        current: "us_aqi",
        timezone: "auto"
    });
    const forecastUrl = `https://api.open-meteo.com/v1/forecast?${parameters}`;
    const airUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?${airParameters}`;

    try {
        const [weather, airQuality] = await Promise.all([
            fetchJson(forecastUrl),
            fetchJson(airUrl).then(value => ({ status: "fulfilled", value }), reason => ({ status: "rejected", reason }))
        ]);
        if (!weather.current || !weather.daily || !weather.hourly) {
            throw new Error("Weather service returned incomplete forecast data");
        }
        weatherData = weather;
        airQualityData = airQuality;
        renderWeather(weather, airQuality);
        setStatus(`Live weather · Updated ${formatTime(weather.current.time, weather.timezone, { hour: "2-digit", minute: "2-digit" })}`, false);
    } catch (error) {
        setStatus(`Could not load weather: ${error.message}. Check your connection and try again.`, true);
    }
}

async function searchCity(name) {
    setStatus(`Searching for ${name}…`, false);
    const query = new URLSearchParams({ name, count: "1", language: "en", format: "json" });
    try {
        const result = await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?${query}`);
        const place = result.results && result.results[0];
        if (!place) {
            throw new Error(`No city found for “${name}”`);
        }
        elements.citySearch.value = "";
        await loadWeather({
            name: place.name,
            country: place.country,
            latitude: place.latitude,
            longitude: place.longitude
        });
    } catch (error) {
        setStatus(error.message, true);
    }
}

elements.searchForm.addEventListener("submit", event => {
    event.preventDefault();
    const city = elements.citySearch.value.trim();
    if (city) searchCity(city);
});

elements.refreshButton.addEventListener("click", () => loadWeather());

elements.unitButton.addEventListener("click", () => {
    useFahrenheit = !useFahrenheit;
    elements.unitButton.setAttribute("aria-label", `Switch to ${useFahrenheit ? "Celsius" : "Fahrenheit"}`);
    if (weatherData) renderWeather(weatherData, airQualityData);
});

elements.locationButton.addEventListener("click", () => {
    if (!navigator.geolocation) {
        setStatus("Location access is not available in this browser.", true);
        return;
    }

    setStatus("Finding your location…", false);
    navigator.geolocation.getCurrentPosition(
        position => loadWeather({
            name: "Your location",
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
        }),
        error => {
            const message = error.code === error.PERMISSION_DENIED
                ? "Location permission was denied. Allow location access or search for a city."
                : "Could not determine your location. Search for a city instead.";
            setStatus(message, true);
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
});

loadWeather();
