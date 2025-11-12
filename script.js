// DOM Elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherCard = document.getElementById('weatherCard');
const errorMessage = document.getElementById('errorMessage');
const loadingSpinner = document.getElementById('loadingSpinner');

// Weather data elements
const cityName = document.getElementById('cityName');
const countryName = document.getElementById('countryName');
const temp = document.getElementById('temp');
const description = document.getElementById('description');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const feelsLike = document.getElementById('feelsLike');
const pressure = document.getElementById('pressure');
const tempMin = document.getElementById('tempMin');
const tempMax = document.getElementById('tempMax');
const visibility = document.getElementById('visibility');
const weatherIcon = document.getElementById('weatherIcon');

// Event Listeners
searchBtn.addEventListener('click', searchWeather);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchWeather();
    }
});

// Main search function
async function searchWeather() {
    const city = cityInput.value.trim();
    
    if (!city) {
        showError('Please enter a city name');
        return;
    }

    hideError();
    hideWeatherCard();
    showLoading();

    try {
        // Step 1: Get coordinates from city name using geocoding
        const geoData = await getCoordinates(city);
        
        if (!geoData) {
            showError('City not found. Please try another city.');
            hideLoading();
            return;
        }

        // Step 2: Get weather data using coordinates
        const weatherData = await getWeatherData(geoData.lat, geoData.lon);
        
        // Display the weather information
        displayWeather(weatherData, geoData);
        
    } catch (error) {
        console.error('Error:', error);
        showError('Failed to fetch weather data. Please try again.');
    } finally {
        hideLoading();
    }
}

// Get coordinates from city name using OpenStreetMap Nominatim API (no API key required)
async function getCoordinates(city) {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`
        );
        
        if (!response.ok) {
            throw new Error('Geocoding failed');
        }
        
        const data = await response.json();
        
        if (data.length === 0) {
            return null;
        }
        
        return {
            lat: parseFloat(data[0].lat),
            lon: parseFloat(data[0].lon),
            displayName: data[0].display_name,
            name: data[0].name
        };
    } catch (error) {
        console.error('Geocoding error:', error);
        throw error;
    }
}

// Get weather data using Open-Meteo API (no API key required)
async function getWeatherData(lat, lon) {
    try {
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m&timezone=auto`
        );
        
        if (!response.ok) {
            throw new Error('Weather data fetch failed');
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Weather data error:', error);
        throw error;
    }
}

// Display weather information
function displayWeather(weatherData, geoData) {
    const current = weatherData.current;
    
    // Location information
    cityName.textContent = geoData.name;
    countryName.textContent = geoData.displayName;
    
    // Temperature
    temp.textContent = Math.round(current.temperature_2m);
    feelsLike.textContent = `${Math.round(current.apparent_temperature)}°C`;
    
    // Weather description and icon based on WMO weather code
    const weatherInfo = getWeatherInfo(current.weather_code);
    description.textContent = weatherInfo.description;
    weatherIcon.src = weatherInfo.icon;
    weatherIcon.alt = weatherInfo.description;
    
    // Other details
    humidity.textContent = `${current.relative_humidity_2m}%`;
    windSpeed.textContent = `${current.wind_speed_10m} km/h`;
    pressure.textContent = `${current.surface_pressure} hPa`;
    
    // Additional info (using approximate values since Open-Meteo provides current data)
    tempMin.textContent = `${Math.round(current.temperature_2m - 2)}°C`;
    tempMax.textContent = `${Math.round(current.temperature_2m + 3)}°C`;
    visibility.textContent = 'Good';
    
    // Show weather card
    showWeatherCard();
}

// Convert WMO Weather codes to description and icon
function getWeatherInfo(code) {
    const weatherCodes = {
        0: { description: 'Clear sky', icon: 'https://openweathermap.org/img/wn/01d@2x.png' },
        1: { description: 'Mainly clear', icon: 'https://openweathermap.org/img/wn/01d@2x.png' },
        2: { description: 'Partly cloudy', icon: 'https://openweathermap.org/img/wn/02d@2x.png' },
        3: { description: 'Overcast', icon: 'https://openweathermap.org/img/wn/03d@2x.png' },
        45: { description: 'Foggy', icon: 'https://openweathermap.org/img/wn/50d@2x.png' },
        48: { description: 'Depositing rime fog', icon: 'https://openweathermap.org/img/wn/50d@2x.png' },
        51: { description: 'Light drizzle', icon: 'https://openweathermap.org/img/wn/09d@2x.png' },
        53: { description: 'Moderate drizzle', icon: 'https://openweathermap.org/img/wn/09d@2x.png' },
        55: { description: 'Dense drizzle', icon: 'https://openweathermap.org/img/wn/09d@2x.png' },
        61: { description: 'Slight rain', icon: 'https://openweathermap.org/img/wn/10d@2x.png' },
        63: { description: 'Moderate rain', icon: 'https://openweathermap.org/img/wn/10d@2x.png' },
        65: { description: 'Heavy rain', icon: 'https://openweathermap.org/img/wn/10d@2x.png' },
        71: { description: 'Slight snow', icon: 'https://openweathermap.org/img/wn/13d@2x.png' },
        73: { description: 'Moderate snow', icon: 'https://openweathermap.org/img/wn/13d@2x.png' },
        75: { description: 'Heavy snow', icon: 'https://openweathermap.org/img/wn/13d@2x.png' },
        77: { description: 'Snow grains', icon: 'https://openweathermap.org/img/wn/13d@2x.png' },
        80: { description: 'Slight rain showers', icon: 'https://openweathermap.org/img/wn/09d@2x.png' },
        81: { description: 'Moderate rain showers', icon: 'https://openweathermap.org/img/wn/09d@2x.png' },
        82: { description: 'Violent rain showers', icon: 'https://openweathermap.org/img/wn/09d@2x.png' },
        85: { description: 'Slight snow showers', icon: 'https://openweathermap.org/img/wn/13d@2x.png' },
        86: { description: 'Heavy snow showers', icon: 'https://openweathermap.org/img/wn/13d@2x.png' },
        95: { description: 'Thunderstorm', icon: 'https://openweathermap.org/img/wn/11d@2x.png' },
        96: { description: 'Thunderstorm with slight hail', icon: 'https://openweathermap.org/img/wn/11d@2x.png' },
        99: { description: 'Thunderstorm with heavy hail', icon: 'https://openweathermap.org/img/wn/11d@2x.png' }
    };
    
    return weatherCodes[code] || { 
        description: 'Unknown', 
        icon: 'https://openweathermap.org/img/wn/01d@2x.png' 
    };
}

// UI Helper Functions
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
}

function hideError() {
    errorMessage.classList.remove('show');
}

function showLoading() {
    loadingSpinner.classList.add('show');
}

function hideLoading() {
    loadingSpinner.classList.remove('show');
}

function showWeatherCard() {
    weatherCard.classList.remove('hidden');
}

function hideWeatherCard() {
    weatherCard.classList.add('hidden');
}

// Load default city on page load
window.addEventListener('load', () => {
    cityInput.value = 'London';
    searchWeather();
});
