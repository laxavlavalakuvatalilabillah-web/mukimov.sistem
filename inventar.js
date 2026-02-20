// Данные инвентаря
let inventoryData = {
    totalEarned: 0,
    totalItems: 0,
    totalLevel: 0,
    items: [],
    achievements: []
};

// Достижения
const achievementsList = [
    {
        id: 'first-million',
        title: 'Первый миллион',
        description: 'Заработать 1,000,000€',
        icon: '💰',
        target: 1000000,
        progress: 0,
        completed: false
    },
    {
        id: 'shopaholic',
        title: 'Шопоголик',
        description: 'Купить 10 предметов в магазине',
        icon: '🛍️',
        target: 10,
        progress: 0,
        completed: false
    },
    {
        id: 'click-master',
        title: 'Мастер кликов',
        description: 'Сделать 10,000 кликов',
        icon: '👆',
        target: 10000,
        progress: 0,
        completed: false
    },
    {
        id: 'season-champion',
        title: 'Чемпион сезона',
        description: 'Достичь 50 уровня в сезоне',
        icon: '🏆',
        target: 50,
        progress: 0,
        completed: false
    },
    {
        id: 'booster-expert',
        title: 'Эксперт по бустерам',
        description: 'Активировать 25 бустеров',
        icon: '⚡',
        target: 25,
        progress: 0,
        completed: false
    },
    {
        id: 'time-traveler',
        title: 'Путешественник во времени',
        description: 'Играть 7 дней подряд',
        icon: '⏰',
        target: 7,
        progress: 0,
        completed: false
    }
];

// Загрузка данных инвентаря
function loadInventoryData() {
    // Загружаем данные из localStorage
    const savedData = localStorage.getItem('clik02InventoryData');
    if (savedData) {
        try {
            const parsedData = JSON.parse(savedData);
            inventoryData = { ...inventoryData, ...parsedData };
        } catch (e) {
            console.error('Ошибка загрузки данных инвентаря:', e);
        }
    }

    // Загружаем данные из магазина
    const shopData = localStorage.getItem('clik02ShopData');
    if (shopData) {
        try {
            const parsedShopData = JSON.parse(shopData);
            inventoryData.items = parsedShopData.filter(item => item.owned > 0);
            inventoryData.totalItems = inventoryData.items.reduce((total, item) => total + item.owned, 0);
            inventoryData.totalLevel = inventoryData.items.reduce((total, item) => total + item.owned, 0);
        } catch (e) {
            console.error('Ошибка загрузки данных магазина:', e);
        }
    }

    // Загружаем данные из основной игры
    if (window.gameAPI) {
        const gameState = window.gameAPI.getState();
        inventoryData.totalEarned = gameState.score;
        
        // Обновляем прогресс достижений
        updateAchievementsProgress(gameState);
    }

    updateInventoryUI();
}

// Обновление прогресса достижений
function updateAchievementsProgress(gameState) {
    achievementsList.forEach(achievement => {
        switch(achievement.id) {
            case 'first-million':
                achievement.progress = Math.min(gameState.score, achievement.target);
                break;
            case 'shopaholic':
                achievement.progress = Math.min(inventoryData.totalItems, achievement.target);
                break;
            case 'click-master':
                achievement.progress = Math.min(gameState.totalClicks, achievement.target);
                break;
            case 'season-champion':
                // Заглушка - нужно интегрировать с системой сезонов
                achievement.progress = Math.min(1, achievement.target);
                break;
            case 'booster-expert':
                // Заглушка - нужно подсчитать активации бустеров
                achievement.progress = Math.min(5, achievement.target);
                break;
            case 'time-traveler':
                // Заглушка - нужно интегрировать с системой времени
                achievement.progress = Math.min(3, achievement.target);
                break;
        }
        
        achievement.completed = achievement.progress >= achievement.target;
    });
}

// Обновление интерфейса инвентаря
function updateInventoryUI() {
    // Обновляем общую статистику
    document.getElementById('total-earned').textContent = formatNumber(inventoryData.totalEarned) + ' €';
    document.getElementById('total-items').textContent = inventoryData.totalItems;
    document.getElementById('total-level').textContent = inventoryData.totalLevel;

    // Отображаем предметы
    renderInventoryItems();

    // Отображаем достижения
    renderAchievements();
}

// Отображение предметов в инвентаре
function renderInventoryItems() {
    const container = document.getElementById('inventory-items');
    if (!container) return;

    if (inventoryData.items.length === 0) {
        container.innerHTML = `
            <div class="empty-inventory">
                <div class="empty-icon"><i class="fas fa-box-open"></i></div>
                <p>Ваш инвентарь пуст</p>
                <p>Посетите магазин, чтобы приобрести предметы</p>
            </div>
        `;
        return;
    }

    container.innerHTML = '';
    inventoryData.items.forEach(item => {
        const progressPercent = (item.owned / item.maxLevel) * 100;
        
        const itemElement = document.createElement('div');
        itemElement.className = 'inventory-item-card';
        itemElement.innerHTML = `
            <div class="item-icon-large">${item.icon}</div>
            <h4 class="item-title-large">${item.name}</h4>
            <div class="item-level-badge">Уровень ${item.owned}/${item.maxLevel}</div>
            <div class="item-effect">+${item.effect(item.owned).toFixed(2)}€</div>
            <p class="item-description">${item.description}</p>
            
            <div class="progress-container">
                <div class="progress-label">
                    <span>Прогресс</span>
                    <span>${Math.round(progressPercent)}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progressPercent}%"></div>
                </div>
            </div>
        `;
        
        container.appendChild(itemElement);
    });
}

// Отображение достижений
function renderAchievements() {
    const container = document.getElementById('achievements-list');
    if (!container) return;

    container.innerHTML = '';
    achievementsList.forEach(achievement => {
        const progressPercent = (achievement.progress / achievement.target) * 100;
        
        const achievementElement = document.createElement('div');
        achievementElement.className = `achievement-card ${achievement.completed ? 'achievement-completed' : ''}`;
        achievementElement.innerHTML = `
            <div class="achievement-icon">${achievement.icon}</div>
            <div class="achievement-info">
                <h4 class="achievement-title">${achievement.title}</h4>
                <p class="achievement-description">${achievement.description}</p>
                <div class="achievement-progress">
                    ${achievement.completed ? 
                        '✅ Выполнено' : 
                        `Прогресс: ${achievement.progress}/${achievement.target} (${Math.round(progressPercent)}%)`
                    }
                </div>
            </div>
        `;
        
        container.appendChild(achievementElement);
    });
}

// Форматирование чисел
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toFixed(2);
}

// Сохранение данных инвентаря
function saveInventoryData() {
    localStorage.setItem('clik02InventoryData', JSON.stringify(inventoryData));
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    // Ждем загрузки основной игры
    if (!window.gameAPI) {
        setTimeout(loadInventoryData, 100);
    } else {
        loadInventoryData();
    }
    
    // Обновляем данные каждые 5 секунд
    setInterval(loadInventoryData, 5000);
});

// Глобальные функции для обновления из других скриптов
window.updateInventory = function() {
    loadInventoryData();
};

window.getInventoryData = function() {
    return inventoryData;
};

// Экспорт функций для использования в других модулях
export {
    inventoryData,
    achievementsList,
    loadInventoryData,
    updateInventoryUI,
    formatNumber,
    saveInventoryData
};