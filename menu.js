// Функции для страницы меню
function initMenuPage() {
    loadMenuSettings();
    updateMenuStats();
    setupMenuEventListeners();
    
    // Обновляем статистику каждые 5 секунд
    setInterval(updateMenuStats, 5000);
}

function loadMenuSettings() {
    const settings = JSON.parse(localStorage.getItem('clik02Settings') || '{}');
    
    // Применяем настройки
    if (settings.soundEnabled !== undefined) {
        document.getElementById('sound-enabled').checked = settings.soundEnabled;
    }
    if (settings.volume !== undefined) {
        document.getElementById('volume').value = settings.volume;
    }
    if (settings.particlesEnabled !== undefined) {
        document.getElementById('particles-enabled').checked = settings.particlesEnabled;
    }
    if (settings.animationsEnabled !== undefined) {
        document.getElementById('animations-enabled').checked = settings.animationsEnabled;
    }
    if (settings.notificationsEnabled !== undefined) {
        document.getElementById('notifications-enabled').checked = settings.notificationsEnabled;
    }
}

function saveSettings() {
    const settings = {
        soundEnabled: document.getElementById('sound-enabled').checked,
        volume: parseInt(document.getElementById('volume').value),
        particlesEnabled: document.getElementById('particles-enabled').checked,
        animationsEnabled: document.getElementById('animations-enabled').checked,
        notificationsEnabled: document.getElementById('notifications-enabled').checked
    };
    
    localStorage.setItem('clik02Settings', JSON.stringify(settings));
    showNotification('Настройки сохранены!');
    closeSettings();
}

function openSettings() {
    document.getElementById('settings-modal').style.display = 'block';
}

function closeSettings() {
    document.getElementById('settings-modal').style.display = 'none';
}

function resetGame() {
    if (confirm('Вы уверены, что хотите сбросить весь прогресс? Это действие нельзя отменить.')) {
        // Очищаем все данные игры
        localStorage.removeItem('clik02Save');
        localStorage.removeItem('clik02HighScore');
        localStorage.removeItem('clik02ShopData');
        localStorage.removeItem('clik02SeasonData');
        localStorage.removeItem('clik02InventoryData');
        
        showNotification('Прогресс сброшен!');
        updateMenuStats();
        closeSettings();
    }
}

function updateMenuStats() {
    try {
        // Загружаем данные игры
        const gameData = JSON.parse(localStorage.getItem('clik02Save') || '{}');
        const seasonData = JSON.parse(localStorage.getItem('clik02SeasonData') || '{}');
        
        // Обновляем баланс
        const balance = gameData.score || 0;
        document.getElementById('menu-balance').textContent = formatCurrency(balance);
        
        // Обновляем уровень
        const level = seasonData.level || 1;
        document.getElementById('menu-level').textContent = level;
        
        // Обновляем время игры
        const playTime = gameData.playTime || 0;
        document.getElementById('menu-time').textContent = formatTime(playTime);
        
    } catch (error) {
        console.error('Ошибка загрузки статистики:', error);
    }
}

function formatCurrency(amount) {
    if (amount >= 1000000) {
        return (amount / 1000000).toFixed(1) + 'M €';
    } else if (amount >= 1000) {
        return (amount / 1000).toFixed(1) + 'K €';
    }
    return amount.toFixed(2) + ' €';
}

function formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    return `${padZero(hours)}:${padZero(minutes)}:${padZero(secs)}`;
}

function padZero(num) {
    return num.toString().padStart(2, '0');
}

function showNotification(message) {
    // Создаем уведомление
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(45deg, #00b894, #00cec9);
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        z-index: 10000;
        font-weight: 500;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
        animation: slideInRight 0.3s ease;
    `;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Удаляем уведомление через 3 секунды
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function setupMenuEventListeners() {
    // Обработка кликов по карточкам меню
    const menuCards = document.querySelectorAll('.menu-card');
    menuCards.forEach(card => {
        card.addEventListener('click', function(e) {
            if (this.getAttribute('href')) {
                // Добавляем анимацию перехода
                this.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    this.style.transform = '';
                }, 200);
            }
        });
    });
    
    // Закрытие модального окна по клику вне его
    window.addEventListener('click', function(e) {
        const modal = document.getElementById('settings-modal');
        if (e.target === modal) {
            closeSettings();
        }
    });
    
    // Обработка клавиши Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeSettings();
        }
    });
}

// Стили для анимаций уведомлений
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Глобальные функции
window.openSettings = openSettings;
window.closeSettings = closeSettings;
window.saveSettings = saveSettings;
window.resetGame = resetGame;

// Экспорт для использования в других модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initMenuPage,
        loadMenuSettings,
        saveSettings,
        updateMenuStats
    };
}