
const input = document.querySelector(".input");
const button = document.querySelector(".button");
const icon = document.querySelector(".icon");
const temp = document.querySelector(".temp");
const city = document.querySelector(".city");
const humidityValue = document.querySelector(".humidity-value");
const error = document.querySelector(".error");

async function getWeather(cityName) {
    const url = `/api/weather?city=${encodeURIComponent(cityName)}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || data.error || "Ob-havo topilmadi");
    }

    return data;
}

async function searchWeather() {
    const cityName = input.value.trim();

    if (cityName === "") {
        error.textContent = "Shahar nomini kiriting!";
        return;
    }

    try {
        button.disabled = true;
        error.textContent = "";

        const data = await getWeather(cityName);

        temp.textContent = `${Math.round(data.main.temp)}°C`;
        city.textContent = data.name;
        humidityValue.textContent = `${data.main.humidity}%`;

        icon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    } catch (err) {
        console.log("Xatolik:", err);
        error.textContent = `Xatolik: ${err.message}`;
    } finally {
        button.disabled = false;
    }
}

button.addEventListener("click", searchWeather);

input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchWeather();
    }
});
