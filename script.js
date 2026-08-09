const button = document.getElementById('showButton');
const input = document.getElementById('currencyInput');
const card = document.getElementById('card');
const loader = document.getElementById('loader');
const errorDiv = document.getElementById('errorMessage');

const symbolEl = document.getElementById('symbol');
const codeEl = document.getElementById('currencyCode');
const nameEl = document.getElementById('currencyName');
const rateEl = document.getElementById('rate');
const trendEl = document.getElementById('trend');
const changeEl = document.getElementById('changePercent');
const volumeEl = document.getElementById('volume');

const geoEl = document.getElementById('locationBtn');

let isFetching = false;

const countryToCurrency = {
    // европа
    'by': 'BYN', 'ru': 'RUB', 'ua': 'UAH', 'pl': 'PLN',
    'de': 'EUR', 'fr': 'EUR', 'it': 'EUR', 'es': 'EUR',
    'pt': 'EUR', 'nl': 'EUR', 'be': 'EUR', 'at': 'EUR',
    'fi': 'EUR', 'ie': 'EUR', 'gr': 'EUR',
    'gb': 'GBP', 'ch': 'CHF', 'se': 'SEK', 'no': 'NOK',
    'dk': 'DKK', 'hu': 'HUF', 'cz': 'CZK',
    'ge': 'GEL', 'md': 'MDL', 'az': 'AZN', 'am': 'AMD',

    'cn': 'CNY', 'jp': 'JPY', 'in': 'INR', 'kr': 'KRW',
    'sg': 'SGD', 'hk': 'HKD', 'tw': 'TWD', 'th': 'THB',
    'vn': 'VND', 'id': 'IDR', 'my': 'MYR', 'ph': 'PHP',
    'pk': 'PKR', 'bd': 'BDT', 'np': 'NPR', 'lk': 'LKR',
    'il': 'ILS', 'sa': 'SAR', 'ae': 'AED', 'tr': 'TRY',
    'us': 'USD', 'ca': 'CAD', 'mx': 'MXN',
    'br': 'BRL', 'ar': 'ARS', 'cl': 'CLP', 'co': 'COP',
    'pe': 'PEN', 've': 'VES', 'uy': 'UYU', 'py': 'PYG',
    'au': 'AUD', 'nz': 'NZD',
    'za': 'ZAR', 'eg': 'EGP', 'ng': 'NGN', 'ke': 'KES',
    'ma': 'MAD', 'gh': 'GHS', 'tz': 'TZS', 'ug': 'UGX',
    'dz': 'DZD', 'tn': 'TND', 'et': 'ETB',
    'ir': 'IRR', 'iq': 'IQD', 'jo': 'JOD', 'lb': 'LBP',
    'kw': 'KWD', 'qa': 'QAR', 'om': 'OMR',
    'kg': 'KGS', 'tj': 'TJS', 'tm': 'TMT',
};

//через апи ищем по коорд код страны
async function getCurrencyByCoords(lat, lon) {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&email=vkperep@gmail.com`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Ошибка сервера: ${response.status}`);
    }
    const data = await response.json();
    if (!data.address || !data.address.country_code) {
        throw new Error('Не удалось определить страну по координатам')
    }

    const countryCode = data.address.country_code;
    const currencyCode = countryToCurrency[countryCode];

    if (!currencyCode) {
        throw new Error(`Валюта для страны ${countryCode.toUpperCase()} не найдена`);
    }
    return currencyCode;
}


function setLoading(isLoading) {
    if (isLoading) {
        loader.classList.remove('hidden');
        card.classList.add('hidden');
        card.classList.remove('success');
        errorDiv.classList.add('hidden');
        button.disabled = true;
        geoEl.disabled = true;
    } else {
        loader.classList.add('hidden');
        button.disabled = false;
        geoEl.disabled = false;
    }
}

function setError(msg) {
    errorDiv.textContent = msg;
    errorDiv.classList.remove('hidden');
    card.classList.add('hidden');
    card.classList.remove('success');
}

function getSymbol(currencyCode) {
    const symbols = {
        'BYN': 'Br',
        'RUB': '₽',
        'UAH': '₴',
        'PLN': 'zł',
        'EUR': '€',
        'GBP': '£',
        'CHF': 'Fr',
        'USD': '$',
        'CAD': 'C$',
        'MXN': '$',
        'BRL': 'R$',
        'AUD': 'A$',
        'CNY': '¥',
        'JPY': '¥',
        'INR': '₹',
        'KRW': '₩',
        'TRY': '₺'
    };
    return symbols[currencyCode] || '¤';
}

function getVolume(code) {
    const volumes = {
        'USD': '35.2 млрд $', 'EUR': '28.7 млрд €', 'GBP': '12.4 млрд £',
        'JPY': '18.3 млрд ¥', 'RUB': '4.8 млрд ₽', 'CNY': '8.1 млрд ¥'
    };

    const value = volumes[code];
    return value ? `${value} (демо)` : 'нет данных';
}

function showCard(data) {
    const code = data.Cur_Abbreviation;
    const scale = data.Cur_Scale;
    const rate = data.Cur_OfficialRate;
    const priceOne = (rate / scale).toFixed(4);

    codeEl.textContent = code;
    nameEl.textContent = data.Cur_Name;
    symbolEl.textContent = getSymbol(code);
    rateEl.textContent = `1 ${code} = ${priceOne} BYN`;

    // примерные данные динамика нет в апи
    const change = {
        'BYN': 0.00, 'RUB': -0.85, 'UAH': -0.45, 'PLN': 0.15,
        'EUR': -0.12, 'GBP': 0.42, 'CHF': 0.28, 'USD': 0.35,
        'CAD': -0.33, 'MXN': -0.22, 'BRL': 0.48, 'AUD': 0.55,
        'CNY': -0.05, 'JPY': 0.18, 'INR': -0.08, 'KRW': 0.12,
        'TRY': -0.72
    };

    if(change[code] == undefined){
        changeEl.textContent = 'нет данных';
    }else{
        changeEl.textContent = `${change[code]}%(демо)`;
    }

    if (change > 0.1) {
        trendEl.textContent = '📈 растёт(демо)';
        trendEl.className = 'info-value trend-up';
    } else if (change < -0.1) {
        trendEl.textContent = '📉 падает(демо)';
        trendEl.className = 'info-value trend-down';
    } else if(change == undefined){
        trendEl.textContent = 'нет данных';
    } else {
        trendEl.textContent = '➖ стабилен(демо)';
        trendEl.className = 'info-value trend-stable';
    }

    volumeEl.textContent = getVolume(code);

    card.classList.remove('hidden');
    card.classList.add('success');
}

async function fetchRate(currencyCode) {
    if (isFetching) return;

    errorDiv.classList.add('hidden');
    card.classList.remove('success');
    if (currencyCode === 'BYN') {
        const mockData = {
            Cur_Abbreviation: 'BYN',
            Cur_Name: 'Белорусский рубль',
            Cur_Scale: 1,
            Cur_OfficialRate: 1
        };
        showCard(mockData);
        localStorage.setItem('lastCurrency', 'BYN');
        setLoading(false);
        return;
    }

    setLoading(true);
    isFetching = true;

    try {
        if (!navigator.onLine) {
            throw new Error('Нет интернета');
        }

        // api НБРБ
        const url = `https://api.nbrb.by/exrates/rates/${currencyCode}?parammode=2`;
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Валюта ${currencyCode} не найдена`);
        }

        const data = await response.json();

        localStorage.setItem('lastCurrency', currencyCode);
        showCard(data);

    } catch (err) {
        setError(err.message);
    } finally {
        isFetching = false;
        setLoading(false);
    }
}

geoEl.addEventListener('click', () => {
    if (isFetching) return;

    if (!navigator.geolocation) {
        setError('Ваш браузер не поддерживает геолокацию');
        return;
    }
    setLoading(true);

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lon = position.coords.longitude;
            const lat = position.coords.latitude;

            try {
                const currencyCode = await getCurrencyByCoords(lat, lon);
                input.value = currencyCode;
                await fetchRate(currencyCode);

            } catch (err) {
                setError(err.message);
                setLoading(false);
            }
        },

        function (error) {
            setLoading(false);

            let message = '';
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    message = 'Разрешите доступ к геолокации в настройках браузера';
                    break;
                case error.POSITION_UNAVAILABLE:
                    message = 'Не удалось определить местоположение. Попробуйте позже';
                    break;
                case error.TIMEOUT:
                    message = 'Превышено время ожидания. Проверьте соединение';
                    break;
                default:
                    message = 'Ошибка геолокации: ' + error.message;
            }

            setError(message);
        }
    );
});

button.addEventListener('click', () => {
    const code = input.value.trim().toUpperCase();

    errorDiv.classList.add('hidden');

    if (code === '') {
        setError('Введите код валюты (USD, EUR, RUB)');
        return;
    }

    if (!/^[A-Z]{3}$/.test(code)) {
        setError('Код валюты должен состоять из 3 латинских букв (например, USD, EUR, RUB)');
        return;
    }

    fetchRate(code);
});

//enter
input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') button.click();
});

const last = localStorage.getItem('lastCurrency');
if (last) {
    input.value = last;
    fetchRate(last);
}


