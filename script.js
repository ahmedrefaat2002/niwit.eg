const currencies = ["USD", "EUR", "GBP", "SAR", "AED"];
const rateStatus = document.getElementById("rateStatus");
let isRefreshingRates = false;

async function loadExchangeRates() {
    if (isRefreshingRates) {
        return;
    }

    isRefreshingRates = true;
    rateStatus.textContent = "Loading the latest rates…";
    rateStatus.dataset.state = "loading";

    try {
        const response = await fetch("https://open.er-api.com/v6/latest/EGP", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error(`Exchange-rate service returned ${response.status}`);
        }

        const data = await response.json();
        if (data.result !== "success" || data.base_code !== "EGP" || !data.rates) {
            throw new Error("Exchange-rate service returned an invalid response");
        }

        const values = currencies.map((currency) => {
            const rate = data.rates[currency];
            if (typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0) {
                throw new Error(`Missing a valid EGP exchange rate for ${currency}`);
            }
            return [currency, new Intl.NumberFormat("en-EG", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(1 / rate)];
        });

        values.forEach(([currency, value]) => {
            document.getElementById(`rate-${currency}`).textContent = value;
        });

        const updatedAt = new Date(data.time_last_update_utc);
        const formattedTime = Number.isNaN(updatedAt.getTime())
            ? data.time_last_update_utc
            : `${new Intl.DateTimeFormat("en", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "UTC"
            }).format(updatedAt)} UTC`;

        rateStatus.textContent = `Rates last updated: ${formattedTime}. Automatically checked hourly.`;
        rateStatus.dataset.state = "success";
    } catch (error) {
        console.error("Unable to load exchange rates:", error);
        rateStatus.textContent = "Exchange rates could not be loaded. Please check your connection and try again later.";
        rateStatus.dataset.state = "error";
    } finally {
        isRefreshingRates = false;
    }
}

loadExchangeRates();
window.setInterval(loadExchangeRates, 60 * 60 * 1000);

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("active");
        menuToggle.classList.toggle("active", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && navLinks.classList.contains("active")) {
            navLinks.classList.remove("active");
            menuToggle.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open menu");
            menuToggle.focus();
        }
    });

    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("active");
            menuToggle.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const categoryCards = Array.from(document.querySelectorAll(".category-card"));
const noResults = document.getElementById("noResults");
const clearSearch = document.getElementById("clearSearch");

function filterCategories() {
    applyCategoryFilters();
}

function runCategorySearch(query) {
    if (!searchInput) return;
    searchInput.value = query;
    filterCategories();
    document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" });
}

if (searchInput) {
    searchInput.addEventListener("input", filterCategories);
    searchInput.addEventListener("search", filterCategories);
    searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            runCategorySearch(searchInput.value);
        }
    });
}

if (searchButton) {
    searchButton.addEventListener("click", () => runCategorySearch(searchInput?.value || ""));
}

document.querySelectorAll("[data-search]").forEach((button) => {
    button.addEventListener("click", () => runCategorySearch(button.dataset.search));
});

if (clearSearch) {
    clearSearch.addEventListener("click", () => {
        if (searchInput) searchInput.value = "";
        activeCategoryFilter = "all";
        document.querySelectorAll(".category-filter").forEach((filter) => {
            filter.classList.toggle("active", filter.dataset.filter === "all");
        });
        applyCategoryFilters();
        searchInput?.focus();
    });
}

categoryCards.forEach((card) => {
    card.addEventListener("click", () => {
        const label = card.querySelector("h3")?.textContent.trim() || card.dataset.category;
        const query = `${label} in ${selectedCity}, Egypt`;
        window.open(
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
            "_blank",
            "noopener,noreferrer"
        );
    });
});

const translations = {
    en: {
        navHome: "Home", navExplore: "Explore", navDestinations: "Destinations", navAbout: "About",
        getStarted: "Get Started", heroLabel: "YOUR WAY THROUGH EGYPT",
        heroTitle: "Discover Egypt. Your way.",
        heroDescription: "Everything you need to explore, live and experience Egypt. Find places, services and hidden gems wherever you go.",
        searchPlaceholder: "What are you looking for?", searchButton: "Search", popular: "Popular:",
        categoryEyebrow: "EXPLORE EGYPT", categoryTitle: "Everything you need.",
        categoryDescription: "Find essential places and services wherever you are.",
        restaurants: "Restaurants", pharmacies: "Pharmacies", banks: "Banks & ATMs",
        exchange: "Currency Exchange", shopping: "Shopping", religion: "Religious Places",
        gyms: "Gyms & Fitness", tourism: "Tourism", supermarkets: "Supermarkets",
        hospitals: "Hospitals", transport: "Transportation", hotels: "Hotels & Stays",
        foodDesc: "Food, cafes and dining", pharmacyDesc: "Medical essentials",
        bankDesc: "Money and banking", exchangeDesc: "Exchange your money",
        shoppingDesc: "Malls and clothing stores", religionDesc: "Places of worship",
        gymDesc: "Fitness and sports", tourismDesc: "History and culture",
        marketDesc: "Everyday shopping", hospitalDesc: "Healthcare services",
        transportDesc: "Move around Egypt", hotelDesc: "Places to stay",
        destinationEyebrow: "DISCOVER THE COUNTRY", destinationTitle: "Explore Egypt.",
        destinationDescription: "From ancient civilizations to beautiful coastlines."
    },
    fr: {
        navHome: "Accueil", navExplore: "Explorer", navDestinations: "Destinations", navAbout: "A propos",
        getStarted: "Commencer", heroLabel: "VOTRE ROUTE A TRAVERS L EGYPTE",
        heroTitle: "Decouvrez l Egypte. A votre rythme.",
        heroDescription: "Tout pour explorer, vivre et profiter de l Egypte. Trouvez des lieux, services et tresors caches partout.",
        searchPlaceholder: "Que recherchez-vous ?", searchButton: "Rechercher", popular: "Populaire:",
        categoryEyebrow: "EXPLORER L EGYPTE", categoryTitle: "Tout ce dont vous avez besoin.",
        categoryDescription: "Trouvez les lieux et services essentiels ou que vous soyez.",
        restaurants: "Restaurants", pharmacies: "Pharmacies", banks: "Banques et DAB",
        exchange: "Change de devises", shopping: "Shopping", religion: "Lieux religieux",
        gyms: "Salles de sport", tourism: "Tourisme", supermarkets: "Supermarches",
        hospitals: "Hopitaux", transport: "Transports", hotels: "Hotels",
        destinationEyebrow: "DECOUVRIR LE PAYS", destinationTitle: "Explorer l Egypte.",
        destinationDescription: "Des civilisations anciennes aux belles cotes."
    },
    es: {
        navHome: "Inicio", navExplore: "Explorar", navDestinations: "Destinos", navAbout: "Nosotros",
        getStarted: "Comenzar", heroLabel: "TU CAMINO POR EGIPTO",
        heroTitle: "Descubre Egipto. A tu manera.",
        heroDescription: "Todo lo que necesitas para explorar, vivir y disfrutar Egipto. Encuentra lugares, servicios y tesoros ocultos.",
        searchPlaceholder: "Que estas buscando?", searchButton: "Buscar", popular: "Popular:",
        categoryEyebrow: "EXPLORA EGIPTO", categoryTitle: "Todo lo que necesitas.",
        categoryDescription: "Encuentra lugares y servicios esenciales dondequiera que estes.",
        restaurants: "Restaurantes", pharmacies: "Farmacias", banks: "Bancos y cajeros",
        exchange: "Cambio de moneda", shopping: "Compras", religion: "Lugares religiosos",
        gyms: "Gimnasios", tourism: "Turismo", supermarkets: "Supermercados",
        hospitals: "Hospitales", transport: "Transporte", hotels: "Hoteles",
        destinationEyebrow: "DESCUBRE EL PAIS", destinationTitle: "Explora Egipto.",
        destinationDescription: "Desde civilizaciones antiguas hasta hermosas costas."
    },
    ru: {
        navHome: "Главная", navExplore: "Исследовать", navDestinations: "Направления", navAbout: "О нас",
        getStarted: "Начать", heroLabel: "ВАШ ПУТЬ ПО ЕГИПТУ",
        heroTitle: "Откройте Египет по-своему.",
        heroDescription: "Все, что нужно для путешествия и жизни в Египте. Найдите места, услуги и скрытые жемчужины.",
        searchPlaceholder: "Что вы ищете?", searchButton: "Поиск", popular: "Популярное:",
        categoryEyebrow: "ИССЛЕДУЙТЕ ЕГИПЕТ", categoryTitle: "Все необходимое.",
        categoryDescription: "Найдите основные места и услуги в любом районе.",
        restaurants: "Рестораны", pharmacies: "Аптеки", banks: "Банки и банкоматы",
        exchange: "Обмен валют", shopping: "Шопинг", religion: "Места поклонения",
        gyms: "Фитнес", tourism: "Туризм", supermarkets: "Супермаркеты",
        hospitals: "Больницы", transport: "Транспорт", hotels: "Отели",
        destinationEyebrow: "ОТКРОЙТЕ СТРАНУ", destinationTitle: "Исследуйте Египет.",
        destinationDescription: "От древних цивилизаций до прекрасных побережий."
    },
    zh: {
        navHome: "首页", navExplore: "探索", navDestinations: "目的地", navAbout: "关于",
        getStarted: "开始探索", heroLabel: "开启你的埃及之旅",
        heroTitle: "发现埃及，发现你的方式。",
        heroDescription: "探索、生活和体验埃及所需的一切。随时找到地点、服务和隐藏景点。",
        searchPlaceholder: "你在寻找什么？", searchButton: "搜索", popular: "热门：",
        categoryEyebrow: "探索埃及", categoryTitle: "满足你的所有需求。",
        categoryDescription: "无论身在何处，都能找到基本地点和服务。",
        restaurants: "餐厅", pharmacies: "药店", banks: "银行与 ATM",
        exchange: "货币兑换", shopping: "购物", religion: "宗教场所",
        gyms: "健身房", tourism: "旅游", supermarkets: "超市",
        hospitals: "医院", transport: "交通", hotels: "酒店",
        destinationEyebrow: "发现这个国家", destinationTitle: "探索埃及。",
        destinationDescription: "从古代文明到美丽海岸线。"
    },
    de: {
        navHome: "Startseite", navExplore: "Entdecken", navDestinations: "Reiseziele", navAbout: "Uber uns",
        getStarted: "Loslegen", heroLabel: "DEIN WEG DURCH AGYPTEN",
        heroTitle: "Entdecke Agypten. Auf deine Weise.",
        heroDescription: "Alles fur Erkundung, Leben und Erlebnisse in Agypten. Finde Orte, Dienste und Geheimtipps.",
        searchPlaceholder: "Wonach suchen Sie?", searchButton: "Suchen", popular: "Beliebt:",
        categoryEyebrow: "AGYPTEN ENTDECKEN", categoryTitle: "Alles, was Sie brauchen.",
        categoryDescription: "Finden Sie wichtige Orte und Dienste, wo auch immer Sie sind.",
        restaurants: "Restaurants", pharmacies: "Apotheken", banks: "Banken und Geldautomaten",
        exchange: "Geldwechsel", shopping: "Einkaufen", religion: "Religiose Orte",
        gyms: "Fitness", tourism: "Tourismus", supermarkets: "Supermarkte",
        hospitals: "Krankenhauser", transport: "Transport", hotels: "Hotels",
        destinationEyebrow: "ENTDECKE DAS LAND", destinationTitle: "Agypten erkunden.",
        destinationDescription: "Von alten Kulturen bis zu schonen Kuisten."
    }
};

const languageSelect = document.getElementById("languageSelect");

function applyLanguage(language) {
    const dictionary = translations[language] || translations.en;

    document.querySelectorAll("[data-i18n]").forEach((element) => {
        const key = element.dataset.i18n;
        if (dictionary[key]) element.textContent = dictionary[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
        const key = element.dataset.i18nPlaceholder;
        if (dictionary[key]) element.placeholder = dictionary[key];
    });

    document.documentElement.lang = language;
    localStorage.setItem("niwt-language", language);
}

if (languageSelect) {
    const savedLanguage = localStorage.getItem("niwt-language");
    if (savedLanguage && translations[savedLanguage]) {
        languageSelect.value = savedLanguage;
    }
    languageSelect.addEventListener("change", () => applyLanguage(languageSelect.value));
    applyLanguage(languageSelect.value);
}

const cityTabs = document.getElementById("cityTabs");
const cityGuideGrid = document.getElementById("cityGuideGrid");
const cityGuideTitle = document.getElementById("cityGuideTitle");
const cityGuideDescription = document.getElementById("cityGuideDescription");
let selectedCity = "Cairo";

const cityGuideItems = [
    { label: "Egyptian restaurants", icon: "🍲", query: "Egyptian restaurants" },
    { label: "International restaurants", icon: "🍽️", query: "international restaurants" },
    { label: "Halal restaurants", icon: "🥘", query: "halal restaurants" },
    { label: "Vegetarian & vegan", icon: "🥗", query: "vegetarian vegan restaurants" },
    { label: "Fast food & cafes", icon: "☕", query: "fast food cafes coffee shops" },
    { label: "Bakeries", icon: "🥐", query: "bakeries" },
    { label: "Shopping malls", icon: "🛍️", query: "shopping malls" },
    { label: "Clothing & shoe stores", icon: "👟", query: "clothing stores shoe stores" },
    { label: "Electronics", icon: "📱", query: "electronics stores" },
    { label: "Souvenirs & perfumes", icon: "🎁", query: "souvenir shops perfume stores" },
    { label: "Bookshops & markets", icon: "📚", query: "bookshops markets bazaars" },
    { label: "Cinemas & entertainment", icon: "🎬", query: "cinemas entertainment centers" },
    { label: "Religious places", icon: "🕌", query: "mosques churches monasteries synagogues worship places" },
    { label: "Tourist attractions", icon: "🏛️", query: "tourist attractions archaeological sites" },
    { label: "Hospitals & pharmacies", icon: "🏥", query: "hospitals pharmacies" },
    { label: "Banks & transportation", icon: "🏦", query: "banks ATMs transportation" }
];

const cityNames = ["Cairo", "Luxor", "Alexandria", "Aswan", "Hurghada", "Sharm El Sheikh", "Banha"];

function showCityGuide(city) {
    if (!cityGuideGrid) return;

    selectedCity = city;
    cityGuideTitle.textContent = `Explore ${city}.`;
    cityGuideDescription.textContent = `Find restaurants, shopping, services and attractions in ${city} with live Google Maps listings.`;

    cityGuideGrid.innerHTML = cityGuideItems.map((item) => {
        const query = `${item.query} in ${city}, Egypt`;
        const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
        return `
            <a class="city-guide-card visible" href="${url}" target="_blank" rel="noopener noreferrer">
                <span class="city-guide-icon" aria-hidden="true">${item.icon}</span>
                <span>
                    <strong>${item.label}</strong>
                    <small>View live listings, location and contact details</small>
                </span>
                <span class="city-guide-arrow" aria-hidden="true">↗</span>
            </a>
        `;
    }).join("");

    cityTabs?.querySelectorAll("[data-city]").forEach((tab) => {
        const selected = tab.dataset.city === city;
        tab.classList.toggle("active", selected);
        tab.setAttribute("aria-selected", String(selected));
    });
}

if (cityTabs) {
    cityTabs.innerHTML = cityNames.map((city, index) => `
        <button type="button" class="city-tab${index === 0 ? " active" : ""}" role="tab"
            data-city="${city}" aria-selected="${index === 0}">
            ${city}
        </button>
    `).join("");

    cityTabs.querySelectorAll("[data-city]").forEach((tab) => {
        tab.addEventListener("click", () => showCityGuide(tab.dataset.city));
    });
}

showCityGuide("Cairo");

document.querySelectorAll(".destination-card[data-city]").forEach((card) => {
    const openGuide = () => {
        showCityGuide(card.dataset.city);
        document.getElementById("city-guides")?.scrollIntoView({ behavior: "smooth" });
    };
    card.addEventListener("click", openGuide);
    card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openGuide();
        }
    });
});

let activeCategoryFilter = "all";

function applyCategoryFilters() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

    categoryCards.forEach((card) => {
        const matchesText = !query || card.textContent.toLowerCase().includes(query);
        const matchesGroup = activeCategoryFilter === "all" ||
            card.dataset.group === activeCategoryFilter;
        card.hidden = !(matchesText && matchesGroup);
    });

    const visibleCount = categoryCards.filter((card) => !card.hidden).length;
    if (noResults) noResults.hidden = visibleCount !== 0;
    if (clearSearch) clearSearch.hidden = query.length === 0 && activeCategoryFilter === "all";
}

document.querySelectorAll(".category-filter").forEach((button) => {
    button.addEventListener("click", () => {
        activeCategoryFilter = button.dataset.filter;
        document.querySelectorAll(".category-filter").forEach((filter) => {
            filter.classList.toggle("active", filter === button);
        });
        applyCategoryFilters();
    });
});

if (searchInput) {
    searchInput.removeEventListener("input", filterCategories);
    searchInput.addEventListener("input", applyCategoryFilters);
    searchInput.removeEventListener("search", filterCategories);
    searchInput.addEventListener("search", applyCategoryFilters);
}

const backToTop = document.getElementById("backToTop");
const navbar = document.querySelector(".navbar");

function updateScrollUI() {
    const scrolled = window.scrollY > 320;
    backToTop?.classList.toggle("visible", scrolled);
    navbar?.classList.toggle("scrolled", window.scrollY > 20);

    const sections = ["home", "categories", "destinations", "banha", "exchange-rates", "about"];
    let activeId = "";

    sections.forEach((id) => {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= 160) {
            activeId = id;
        }
    });

    document.querySelectorAll(".nav-links a").forEach((link) => {
        const target = link.getAttribute("href");
        link.classList.toggle("active", Boolean(activeId) && target === `#${activeId}`);
    });
}

window.addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();

backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

const revealTargets = document.querySelectorAll(
    ".section-heading, .category-card, .destination-card, .place-card, .rate-card, .city-guide-card, .about-content"
);

if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px" });

    revealTargets.forEach((target, index) => {
        target.classList.add("reveal");
        target.style.transitionDelay = `${Math.min((index % 4) * 55, 165)}ms`;
        revealObserver.observe(target);
    });
} else {
    revealTargets.forEach((target) => target.classList.add("visible"));
}

const themeToggle = document.getElementById("themeToggle");
const themeToggleIcon = document.getElementById("themeToggleIcon");
const themeToggleLabel = document.getElementById("themeToggleLabel");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

function setTheme(theme, savePreference) {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";

    if (themeToggle) {
        themeToggle.setAttribute("aria-pressed", String(isDark));
        themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    }
    if (themeToggleIcon) themeToggleIcon.textContent = isDark ? "☀" : "☾";
    if (themeToggleLabel) themeToggleLabel.textContent = isDark ? "Light mode" : "Dark mode";
    if (themeColorMeta) themeColorMeta.content = isDark ? "#090807" : "#171513";

    if (savePreference) localStorage.setItem("niwt-theme", isDark ? "dark" : "light");
}

const savedTheme = localStorage.getItem("niwt-theme");
const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
setTheme(savedTheme || (prefersDark ? "dark" : "light"), false);

themeToggle?.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(nextTheme, true);
});
