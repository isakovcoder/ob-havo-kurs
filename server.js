
const express = require("express");
const dotenv = require("dotenv");
const TelegramBot = require("node-telegram-bot-api");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// TELEGRAM BOT
const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, {
    polling: true
});

// Foydalanuvchi holati
const userStates = new Map();

// ASOSIY MENYU
const mainMenu = {
    reply_markup: {
        keyboard: [
            ["🌤 Ob-havo", "💱 Valyuta kurslari"]
        ],
        resize_keyboard: true
    }
};

// 12 TA VILOYAT
const provinces = {
    "Andijon": "Andijan,UZ",
    "Buxoro": "Bukhara,UZ",
    "Farg‘ona": "Fergana,UZ",
    "Jizzax": "Jizzakh,UZ",
    "Namangan": "Namangan,UZ",
    "Navoiy": "Navoi,UZ",
    "Qarshi": "Karshi,UZ",
    "Samarqand": "Samarkand,UZ",
    "Guliston": "Gulistan,UZ",
    "Termiz": "Termez,UZ",
    "Nurafshon": "Nurafshon,UZ",
    "Urganch": "Urgench,UZ"
};

// VILOYAT TUGMALARI
const weatherMenu = {
    reply_markup: {
        keyboard: [
            ["Andijon", "Buxoro"],
            ["Farg‘ona", "Jizzax"],
            ["Namangan", "Navoiy"],
            ["Qarshi", "Samarqand"],
            ["Guliston", "Termiz"],
            ["Nurafshon", "Urganch"],
            ["⬅️ Orqaga"]
        ],
        resize_keyboard: true
    }
};

// 5 TA VALYUTA
const currencies = {
    "🇺🇸 AQSH dollari": "USD",
    "🇷🇺 Rossiya rubli": "RUB",
    "🇬🇧 Angliya funti": "GBP",
    "🇰🇿 Qozog‘iston tengesi": "KZT",
    "🇨🇳 Xitoy yuani": "CNY"
};

// VALYUTA TUGMALARI
const currencyMenu = {
    reply_markup: {
        keyboard: [
            ["🇺🇸 AQSH dollari", "🇷🇺 Rossiya rubli"],
            ["🇬🇧 Angliya funti", "🇰🇿 Qozog‘iston tengesi"],
            ["🇨🇳 Xitoy yuani"],
            ["⬅️ Orqaga"]
        ],
        resize_keyboard: true
    }
};

// OB-HAVO API
async function getWeather(city) {
    const apiKey = process.env.OPENWEATHER_API_KEY;

    const url =
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=uz`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
        throw new Error("Ob-havo ma'lumoti topilmadi");
    }

    return data;
}

// VALYUTA API
async function getCurrencyRate(code) {
    const url =
        "https://cbu.uz/uz/arkhiv-kursov-valyut/json/";

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
        throw new Error("Valyuta API xatosi");
    }

    const currency = data.find(item => item.Ccy === code);

    if (!currency) {
        throw new Error("Valyuta topilmadi");
    }

    return currency;
}

// START
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;

    userStates.delete(chatId);

    bot.sendMessage(
        chatId,
        "👋 Assalomu alaykum!\n\n" +
        "🌍 OB-HAVO VA VALYUTA BOTIGA XUSH KELIBSIZ!\n\n" +
        "Quyidagi xizmatlardan birini tanlang:",
        mainMenu
    );
});

// MENU
bot.onText(/\/menu/, (msg) => {
    userStates.delete(msg.chat.id);

    bot.sendMessage(
        msg.chat.id,
        "📋 Asosiy menyu:",
        mainMenu
    );
});

// XABARLARNI QABUL QILISH
bot.on("message", async (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;

    if (!text || text.startsWith("/")) return;

    // ORQAGA
    if (text === "⬅️ Orqaga") {
        userStates.delete(chatId);

        return bot.sendMessage(
            chatId,
            "📋 Asosiy menyuga qaytdingiz.",
            mainMenu
        );
    }

    // OB-HAVO BO'LIMI
    if (text === "🌤 Ob-havo") {
        userStates.set(chatId, "weather");

        return bot.sendMessage(
            chatId,
            "🌤 OB-HAVO BO'LIMI\n\n" +
            "📍 Ob-havosini bilmoqchi bo'lgan viloyatni tanlang:",
            weatherMenu
        );
    }

    // VALYUTA BO'LIMI
    if (text === "💱 Valyuta kurslari") {
        userStates.set(chatId, "currency");

        return bot.sendMessage(
            chatId,
            "💱 VALYUTA KURSLARI\n\n" +
            "Kerakli davlat valyutasini tanlang:",
            currencyMenu
        );
    }

    // VILOYAT TANLASH
    if (userStates.get(chatId) === "weather") {
        const city = provinces[text];

        if (!city) {
            return bot.sendMessage(
                chatId,
                "Iltimos, ro'yxatdan viloyat tanlang.",
                weatherMenu
            );
        }

        try {
            await bot.sendMessage(
                chatId,
                "⏳ Ob-havo ma'lumotlari olinmoqda..."
            );

            const data = await getWeather(city);

            const result =
                "🌤 OB-HAVO MA'LUMOTI\n\n" +
                "📍 Viloyat: " + text + "\n" +
                "🌍 Shahar: " + data.name + "\n\n" +
                "🌡 Harorat: " +
                Math.round(data.main.temp) + "°C\n" +
                "🤔 His qilinishi: " +
                Math.round(data.main.feels_like) + "°C\n" +
                "💧 Namlik: " +
                data.main.humidity + "%\n" +
                "💨 Shamol: " +
                data.wind.speed + " m/s\n" +
                "☁️ Holat: " +
                data.weather[0].description;

            userStates.delete(chatId);

            return bot.sendMessage(
                chatId,
                result,
                mainMenu
            );

        } catch (error) {
            return bot.sendMessage(
                chatId,
                "❌ Bu viloyat uchun ob-havo topilmadi. Qayta urinib ko'ring.",
                weatherMenu
            );
        }
    }

    // VALYUTA TANLASH
    if (userStates.get(chatId) === "currency") {
        const code = currencies[text];

        if (!code) {
            return bot.sendMessage(
                chatId,
                "Iltimos, ro'yxatdan valyuta tanlang.",
                currencyMenu
            );
        }

        try {
            await bot.sendMessage(
                chatId,
                "⏳ Valyuta kursi olinmoqda..."
            );

            const currency = await getCurrencyRate(code);

            const nominal = Number(currency.Nominal);
            const rate = Number(currency.Rate);

            const oneUnitRate = rate / nominal;

            const result =
                "💱 VALYUTA KURSI\n\n" +
                "🌍 Valyuta: " + currency.CcyNm_UZ + "\n" +
                "🔤 Kod: " + code + "\n\n" +
                "💰 1 " + code + " = " +
                oneUnitRate.toLocaleString("uz-UZ", {
                    maximumFractionDigits: 2
                }) + " so'm\n\n" +
                "📅 Sana: " + currency.Date + "\n\n" +
                "🏦 Manba: O'zbekiston Markaziy banki";

            userStates.delete(chatId);

            return bot.sendMessage(
                chatId,
                result,
                mainMenu
            );

        } catch (error) {
            console.log("Valyuta xatosi:", error.message);

            return bot.sendMessage(
                chatId,
                "❌ Valyuta kursini olishda xatolik yuz berdi.",
                currencyMenu
            );
        }
    }

    // NOTO'G'RI XABAR
    bot.sendMessage(
        chatId,
        "Iltimos, asosiy menyudan xizmatni tanlang.",
        mainMenu
    );
});

// TELEGRAM XATOLIKLARI
bot.on("polling_error", (error) => {
    console.log("Telegram xatosi:", error.message);
});

// SAYT UCHUN API
app.use(express.static(__dirname));

app.get("/api/weather", async (req, res) => {
    try {
        const city = req.query.city;

        if (!city) {
            return res.status(400).json({
                error: "Shahar nomini kiriting"
            });
        }

        const data = await getWeather(city);

        res.json(data);

    } catch (error) {
        res.status(500).json({
            error: "Serverda xatolik yuz berdi"
        });
    }
});

// SERVER
app.listen(PORT, () => {
    console.log("OB-HAVO server ishga tushdi: " + PORT);
    console.log("Telegram bot ishga tushdi!");
});
