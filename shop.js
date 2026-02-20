// Данные товаров магазина (в евро)
const shopItems = [
    {
        id: 'click-power-1',
        name: 'Усиленный клик',
        category: 'click',
        description: 'Увеличивает количество евро за каждый клик',
        basePrice: 20,
        priceMultiplier: 1.5,
        maxLevel: 50,
        effect: (level) => level * 0.01, // +0.01€ за уровень
        icon: '⚡',
        owned: 0
    },
    {
        id: 'auto-clicker-1',
        name: 'Базовый автокликер',
        category: 'auto',
        description: 'Автоматически генерирует евро каждую секунду',
        basePrice: 50,
        priceMultiplier: 2,
        maxLevel: 30,
        effect: (level) => level * 0.1, // +0.1€/сек за уровень
        icon: '🤖',
        owned: 0
    },
    {
        id: 'double-boost',
        name: 'Удвоитель дохода',
        category: 'boost',
        description: 'Временно удваивает получаемые евро',
        basePrice: 100,
        priceMultiplier: 3,
        maxLevel: 10,
        effect: (level) => level * 1,
        icon: '🎯',
        owned: 0
    },
    {
        id: 'critical-chance',
        name: 'Шанс крита',
        category: 'click',
        description: 'Шанс получить бонусные евро за клик',
        basePrice: 75,
        priceMultiplier: 2.5,
        maxLevel: 20,
        effect: (level) => level * 0.5,
        icon: '💥',
        owned: 0
    },
    {
        id: 'time-warp',
        name: 'Искривление времени',
        category: 'special',
        description: 'Увеличивает скорость генерации евро',
        basePrice: 200,
        priceMultiplier: 4,
        maxLevel: 5,
        effect: (level) => level * 0.2,
        icon: '⏰',
        owned: 0
    },
    {
        id: 'golden-click',
        name: 'Золотой клик',
        category: 'special',
        description: 'Случайный шанс получить много евро',
        basePrice: 150,
        priceMultiplier: 3.5,
        maxLevel: 15,
        effect: (level) => level * 2,
        icon: '🌟',
        owned: 0
    }
];

// Загрузка данных магазина
function loadShopData() {
    const savedShopData = localStorage.getItem('clik02ShopData');
    if (savedShopData) {
        const parsedData = JSON.parse(savedShopData);
        parsedData.forEach((savedItem, index) => {
            if (shopItems[index]) {
                shopItems[index].owned = savedItem.owned || 0;
                // Применяем эффекты загруженных предметов
                applyItemEffect(shopItems[index]);
            }
        });
    }
}

// Сохранение данных магазина
function saveShopData() {
    localStorage.setItem('clik02ShopData', JSON.stringify(shopItems));
}

// Обновление баланса в магазине
function updateShopBalance() {
    const shopScoreElement = document.getElementById('shop-score');
    const availableScoreElement = document.getElementById('available-score');
    
    if (shopScoreElement && window.gameAPI) {
        shopScoreElement.textContent = window.gameAPI.formatNumber ? window.gameAPI.formatNumber(window.gameAPI.getState().score) : window.gameAPI.getState().score + ' €';
    }
    
    if (availableScoreElement && window.gameAPI) {
        availableScoreElement.textContent = window.gameAPI.formatNumber ? window.gameAPI.formatNumber(window.gameAPI.getState().score) : window.gameAPI.getState().score + ' €';
    }
}

// Расчет цены товара
function calculateItemPrice(item) {
    return Math.floor(item.basePrice * Math.pow(item.priceMultiplier, item.owned));
}

// Покупка товара
function buyItem(itemId) {
    const item = shopItems.find(i => i.id === itemId);
    if (!item) return false;

    const price = calculateItemPrice(item);
    
    if (window.gameAPI && window.gameAPI.getState().score >= price && item.owned < item.maxLevel) {
        // Вычитаем стоимость
        window.gameAPI.addScore(-price);
        item.owned++;
        
        // Применяем эффект предмета
        applyItemEffect(item);
        
        // Сохраняем данные
        saveShopData();
        if (window.gameAPI && window.gameAPI.saveGame) window.gameAPI.saveGame();
        
        // Обновляем интерфейс
        updateShopBalance();
        renderShopItems();
        updateInventoryPreview();
        
        // Анимация успешной покупки
        const boughtItem = document.querySelector(`[data-item="${itemId}"]`);
        if (boughtItem) {
            boughtItem.classList.add('purchase-animation');
            setTimeout(() => {
                boughtItem.classList.remove('purchase-animation');
            }, 600);
        }
        
        return true;
    }
    return false;
}

// Применение эффекта предмета
function applyItemEffect(item) {
    if (!window.gameAPI) return;
    
    const state = window.gameAPI.getState();
    
    switch(item.id) {
        case 'click-power-1':
            window.pointsPerClick = 0.01 + item.effect(item.owned);
            break;
        case 'auto-clicker-1':
            if (window.boosters && window.boosters.autoclicker) {
                window.boosters.autoclicker.pps = 0.5 + item.effect(item.owned);
                window.pointsPerSecond = window.boosters.autoclicker.pps * window.boosters.autoclicker.level;
            }
            break;
        case 'double-boost':
            // Эффект применяется при активации бустера
            break;
        case 'critical-chance':
            // Логика критов будет в основном игровом цикле
            break;
        case 'time-warp':
            // Ускорение времени будет обрабатываться отдельно
            break;
        case 'golden-click':
            // Логика золотых кликов будет в основном цикле
            break;
    }
    
    // Обновляем UI если есть доступ к функции
    if (window.updateUI) window.updateUI();
}

// Отображение товаров магазина
function renderShopItems(category = 'all') {
    const container = document.getElementById('shop-items-container');
    if (!container) return;

    container.innerHTML = '';
    
    const filteredItems = category === 'all' 
        ? shopItems 
        : shopItems.filter(item => item.category === category);
    
    filteredItems.forEach(item => {
        const price = calculateItemPrice(item);
        const canAfford = window.gameAPI && window.gameAPI.getState().score >= price;
        const maxLevelReached = item.owned >= item.maxLevel;
        
        const itemElement = document.createElement('div');
        itemElement.className = 'shop-item';
        itemElement.setAttribute('data-item', item.id);
        itemElement.innerHTML = `
            ${item.owned > 0 ? `<span class="item-level">Ур. ${item.owned}</span>` : ''}
            <div class="shop-item-header">
                <div class="item-icon">${item.icon}</div>
                <h3 class="item-title">${item.name}</h3>
            </div>
            <p class="item-description">${item.description}</p>
            <div class="item-stats">
                <div class="stat">
                    <div class="stat-value">${item.owned}/${item.maxLevel}</div>
                    <div class="stat-label">Уровень</div>
                </div>
                <div class="stat">
                    <div class="stat-value">+${item.effect(item.owned + 1).toFixed(2)}€</div>
                    <div class="stat-label">Эффект</div>
                </div>
            </div>
            <div class="item-price">
                <div class="price">${window.gameAPI && window.gameAPI.formatNumber ? window.gameAPI.formatNumber(price) : price + ' €'}</div>
            </div>
            <button class="buy-btn" 
                    onclick="buyItem('${item.id}')" 
                    ${!canAfford || maxLevelReached ? 'disabled' : ''}>
                ${maxLevelReached ? 'Макс. уровень' : canAfford ? 'Купить' : 'Недостаточно €'}
            </button>
        `;
        
        container.appendChild(itemElement);
    });
}

// Обновление превью инвентаря
function updateInventoryPreview() {
    const container = document.getElementById('inventory-preview');
    if (!container) return;

    const ownedItems = shopItems.filter(item => item.owned > 0);
    
    if (ownedItems.length === 0) {
        container.innerHTML = '<p class="no-items">У вас пока нет покупок</p>';
        return;
    }

    container.innerHTML = '';
    ownedItems.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'inventory-item';
        itemElement.innerHTML = `
            <div class="inventory-item-icon">${item.icon}</div>
            <h4 class="inventory-item-title">${item.name}</h4>
            <div class="inventory-item-level">Уровень: ${item.owned}</div>
            <div class="inventory-item-effect">+${item.effect(item.owned).toFixed(2)}€</div>
        `;
        container.appendChild(itemElement);
    });
}

// Инициализация магазина
function initShop() {
    // Ждем загрузки основной игры
    if (!window.gameAPI) {
        setTimeout(initShop, 100);
        return;
    }
    
    loadShopData();
    updateShopBalance();
    renderShopItems();
    updateInventoryPreview();
    
    // Обработчики для категорий
    const categoryButtons = document.querySelectorAll('.category-btn');
    categoryButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderShopItems(btn.dataset.category);
        });
    });
    
    // Обновляем баланс каждую секунду
    setInterval(updateShopBalance, 1000);
}

// Запускаем магазин при загрузке страницы
document.addEventListener('DOMContentLoaded', initShop);

// Глобальные функции для использования в HTML
window.buyItem = buyItem;

// Экспорт функций для отладки
window.shopAPI = {
    buyItem,
    getItems: () => shopItems,
    resetShop: () => {
        shopItems.forEach(item => item.owned = 0);
        saveShopData();
        renderShopItems();
        updateInventoryPreview();
    }
};