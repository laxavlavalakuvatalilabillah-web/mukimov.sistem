// Основные переменные игры
let score = 0;
let pointsPerClick = 0.01; // 1 клик = 0.01€
let pointsPerSecond = 0;
let totalClicks = 0;
let playTime = 0;
let highScore = localStorage.getItem('clik02HighScore') || 0;

// Бустеры
let boosters = {
    autoclicker: {
        active: false,
        level: 0,
        cost: 15,
        pps: 0.5 // points per second в евро
    },
    doubler: {
        active: false,
        level: 0,
        cost: 50,
        multiplier: 2,
        duration: 30, // seconds
        timeLeft: 0
    }
};

// Элементы DOM
const scoreElement = document.getElementById('score');
const ppsElement = document.getElementById('points-per-second');
const totalClicksElement = document.getElementById('total-clicks');
const highScoreElement = document.getElementById('high-score');
const playTimeElement = document.getElementById('play-time');
const clickButton = document.getElementById('main-click-btn');
const boosterButtons = document.querySelectorAll('.activate-btn');

// Форматирование чисел с евро
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M €';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K €';
    }
    return num.toFixed(2) + ' €';
}

// Форматирование без валюты (для вычислений)
function formatNumberRaw(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toFixed(2);
}

// Инициализация игры
function initGame() {
    updateUI();
    loadGame();
    
    // Запускаем игровые интервалы
    setInterval(gameLoop, 1000);
    setInterval(saveGame, 30000); // Автосохранение каждые 30 секунд
    
    // Обновляем время игры каждую секунду
    setInterval(updateTime, 1000);
    
    // Назначение обработчиков событий
    setupEventListeners();
}

// Настройка обработчиков событий
function setupEventListeners() {
    if (clickButton) {
        clickButton.addEventListener('click', handleClick);
    }
    
    if (boosterButtons.length > 0) {
        boosterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                activateBooster(btn.dataset.booster);
            });
        });
    }
    
    // Добавляем возможность сброса игры по сочетанию клавиш
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'r') {
            e.preventDefault();
            resetGame();
        }
    });
}

// Основной игровой цикл
function gameLoop() {
    // Добавляем очки за авто-клики
    if (boosters.autoclicker.active) {
        addScore(boosters.autoclicker.pps * boosters.autoclicker.level);
    }
    
    // Обновляем таймер удвоителя
    if (boosters.doubler.active) {
        boosters.doubler.timeLeft--;
        
        if (boosters.doubler.timeLeft <= 0) {
            boosters.doubler.active = false;
            updateBoosterUI();
        }
    }
    
    updateUI();
}

// Обновление времени игры
function updateTime() {
    playTime++;
    updatePlayTime();
}

// Обработка клика
function handleClick() {
    totalClicks++;
    let pointsEarned = pointsPerClick;
    
    // Применяем множитель если активен удвоитель
    if (boosters.doubler.active) {
        pointsEarned *= boosters.doubler.multiplier;
    }
    
    addScore(pointsEarned);
    
    // Анимация кнопки
    if (clickButton) {
        clickButton.classList.add('pulse');
        setTimeout(() => {
            if (clickButton) clickButton.classList.remove('pulse');
        }, 500);
    }
    
    // Обновляем UI
    updateUI();
}

// Добавление очков
function addScore(amount) {
    score += amount;
    
    // Проверяем рекорд
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('clik02HighScore', highScore);
    }
    
    updateUI();
}

// Активация бустеров
function activateBooster(boosterType) {
    const booster = boosters[boosterType];
    
    if (!booster) return;
    
    if (score >= booster.cost) {
        score -= booster.cost;
        
        if (boosterType === 'autoclicker') {
            booster.level++;
            booster.active = true;
            booster.cost = Math.floor(booster.cost * 1.5);
            pointsPerSecond = booster.pps * booster.level;
        } 
        else if (boosterType === 'doubler') {
            booster.level++;
            booster.active = true;
            booster.timeLeft = booster.duration;
            booster.cost = Math.floor(booster.cost * 2);
        }
        
        updateUI();
        updateBoosterUI();
    } else {
        // Эффект недостаточно очков
        const boosterBtn = document.querySelector(`[data-booster="${boosterType}"]`);
        if (boosterBtn) {
            boosterBtn.classList.add('insufficient');
            setTimeout(() => {
                if (boosterBtn) boosterBtn.classList.remove('insufficient');
            }, 1000);
        }
    }
}

// Обновление интерфейса
function updateUI() {
    if (scoreElement) scoreElement.textContent = formatNumber(score);
    if (ppsElement) ppsElement.textContent = formatNumber(pointsPerSecond);
    if (totalClicksElement) totalClicksElement.textContent = formatNumberRaw(totalClicks);
    if (highScoreElement) highScoreElement.textContent = formatNumber(highScore);
}

// Обновление времени игры
function updatePlayTime() {
    const hours = Math.floor(playTime / 3600);
    const minutes = Math.floor((playTime % 3600) / 60);
    const seconds = playTime % 60;
    
    if (playTimeElement) {
        playTimeElement.textContent = 
            `${padZero(hours)}:${padZero(minutes)}:${padZero(seconds)}`;
    }
}

// Обновление интерфейса бустеров
function updateBoosterUI() {
    boosterButtons.forEach(btn => {
        const boosterType = btn.dataset.booster;
        const booster = boosters[boosterType];
        
        if (!booster) return;
        
        if (boosterType === 'autoclicker') {
            btn.textContent = `Улучшить (${formatNumber(booster.cost)})`;
            const spanElement = btn.parentElement.querySelector('span');
            if (spanElement) {
                spanElement.textContent = `Автокликер (Ур. ${booster.level})`;
            }
        } 
        else if (boosterType === 'doubler') {
            if (booster.active) {
                btn.textContent = `Активен (${booster.timeLeft}с)`;
                btn.disabled = true;
            } else {
                btn.textContent = `Активировать (${formatNumber(booster.cost)})`;
                btn.disabled = false;
            }
        }
    });
}

// Добавление ведущего нуля
function padZero(num) {
    return num.toString().padStart(2, '0');
}

// Сохранение игры
function saveGame() {
    const gameData = {
        score,
        pointsPerClick,
        pointsPerSecond,
        totalClicks,
        playTime,
        highScore,
        boosters
    };
    
    try {
        localStorage.setItem('clik02Save', JSON.stringify(gameData));
        console.log('Игра сохранена!');
    } catch (e) {
        console.error('Ошибка сохранения игры:', e);
    }
}

// Загрузка игры
function loadGame() {
    try {
        const savedGame = localStorage.getItem('clik02Save');
        
        if (savedGame) {
            const gameData = JSON.parse(savedGame);
            
            score = gameData.score || 0;
            pointsPerClick = gameData.pointsPerClick || 0.01;
            pointsPerSecond = gameData.pointsPerSecond || 0;
            totalClicks = gameData.totalClicks || 0;
            playTime = gameData.playTime || 0;
            highScore = gameData.highScore || 0;
            
            // Аккуратно обновляем бустеры, сохраняя структуру
            if (gameData.boosters) {
                for (const key in gameData.boosters) {
                    if (boosters[key]) {
                        Object.assign(boosters[key], gameData.boosters[key]);
                    }
                }
            }
            
            console.log('Игра загружена!');
        }
    } catch (e) {
        console.error('Ошибка загрузки игры:', e);
    }
    
    updateUI();
    updateBoosterUI();
    updatePlayTime();
}

// Сброс игры
function resetGame() {
    if (confirm('Вы уверены, что хотите сбросить весь прогресс?')) {
        localStorage.removeItem('clik02Save');
        localStorage.removeItem('clik02HighScore');
        
        score = 0;
        pointsPerClick = 0.01;
        pointsPerSecond = 0;
        totalClicks = 0;
        playTime = 0;
        highScore = 0;
        
        boosters = {
            autoclicker: {
                active: false,
                level: 0,
                cost: 15,
                pps: 0.5
            },
            doubler: {
                active: false,
                level: 0,
                cost: 50,
                multiplier: 2,
                duration: 30,
                timeLeft: 0
            }
        };
        
        updateUI();
        updateBoosterUI();
        updatePlayTime();
        
        console.log('Игра сброшена!');
    }
}

// Запускаем игру при загрузке страницы
document.addEventListener('DOMContentLoaded', initGame);

// Экспорт функций для отладки (если нужно)
window.gameAPI = {
    resetGame,
    saveGame,
    loadGame,
    addScore: (amount) => addScore(amount),
    getState: () => ({ score, pointsPerSecond, totalClicks, playTime, highScore, boosters }),
    formatNumber,
    formatNumberRaw
};
// Мобильное меню
const mobileMenu = {
    create: function() {
        // Создаем мобильное меню
        const menu = document.createElement('div');
        menu.className = 'mobile-menu';
        menu.innerHTML = `
            <button class="close-menu">&times;</button>
            <ul>
                <li><a href="index.html" class="${location.pathname.includes('index.html') ? 'active' : ''}">Главная</a></li>
                <li><a href="shop.html" class="${location.pathname.includes('shop.html') ? 'active' : ''}">Магазин</a></li>
                <li><a href="season.html" class="${location.pathname.includes('season.html') ? 'active' : ''}">Сезон</a></li>
                <li><a href="inventory.html" class="${location.pathname.includes('inventory.html') ? 'active' : ''}">Инвентарь</a></li>
                <li><a href="about.html" class="${location.pathname.includes('about.html') ? 'active' : ''}">О программе</a></li>
                <li><a href="menu.html">Настройки</a></li>
            </ul>
        `;
        
        document.body.appendChild(menu);
        
        // Обработчики событий
        document.querySelector('.menu-btn').addEventListener('click', function(e) {
            e.preventDefault();
            menu.classList.add('active');
        });
        
        document.querySelector('.close-menu').addEventListener('click', function() {
            menu.classList.remove('active');
        });
        
        // Закрытие меню при клике на ссылку
        const menuLinks = menu.querySelectorAll('a');
        menuLinks.forEach(link => {
            link.addEventListener('click', function() {
                menu.classList.remove('active');
            });
        });
    }
};

// Добавляем в глобальную область видимости
window.mobileMenu = mobileMenu;
// Дебаунсинг для производительности
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Оптимизированное обновление UI
const updateUI = debounce(function() {
    if (scoreElement) scoreElement.textContent = formatNumber(score);
    if (ppsElement) ppsElement.textContent = formatNumber(pointsPerSecond);
    // ... остальные обновления
}, 100);