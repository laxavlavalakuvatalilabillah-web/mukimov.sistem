// Данные сезона
const seasonData = {
    currentSeason: 1,
    seasonName: "Начало пути",
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-03-31'),
    maxLevel: 50,
    rewards: []
};

// Данные игрока
let playerSeasonData = {
    level: 1,
    xp: 0,
    completedChallenges: 0,
    totalRewards: 0,
    currentStreak: 0,
    daysParticipated: 0,
    lastPlayedDate: null,
    claimedRewards: {},
    completedDailyChallenges: {}
};

// Ежедневные задания
const dailyChallenges = [
    {
        id: 'daily-clicks-100',
        title: '100 кликов',
        description: 'Сделайте 100 кликов за сегодня',
        type: 'clicks',
        target: 100,
        reward: { xp: 25, coins: 5 },
        icon: '👆'
    },
    {
        id: 'daily-income-10',
        title: 'Заработайте 10€',
        description: 'Заработайте 10€ за сегодня',
        type: 'income',
        target: 10,
        reward: { xp: 30, coins: 7 },
        icon: '💰'
    },
    {
        id: 'daily-boosters-2',
        title: 'Активируйте 2 бустера',
        description: 'Активируйте 2 бустера за сегодня',
        type: 'boosters',
        target: 2,
        reward: { xp: 20, coins: 4 },
        icon: '⚡'
    }
];

// Инициализация наград сезона
function initSeasonRewards() {
    seasonData.rewards = [];
    for (let level = 1; level <= seasonData.maxLevel; level++) {
        const rewardAmount = Math.floor(level * 2 + Math.pow(level, 1.5));
        seasonData.rewards.push({
            level: level,
            reward: { coins: rewardAmount, xp: level * 10 },
            type: 'coins'
        });
    }
    
    // Особые награды на определенных уровнях
    seasonData.rewards[4].special = { item: 'autoclicker-boost', description: 'Улучшение автокликера' };
    seasonData.rewards[9].special = { item: 'double-boost', description: 'Улучшение удвоителя' };
    seasonData.rewards[19].special = { item: 'golden-click', description: 'Золотой клик' };
    seasonData.rewards[29].special = { item: 'time-warp', description: 'Искривление времени' };
    seasonData.rewards[39].special = { item: 'critical-master', description: 'Мастер критов' };
    seasonData.rewards[49].special = { item: 'season-winner', description: 'Победитель сезона' };
}

// Загрузка данных сезона
function loadSeasonData() {
    const savedData = localStorage.getItem('clik02SeasonData');
    if (savedData) {
        try {
            const parsedData = JSON.parse(savedData);
            Object.assign(playerSeasonData, parsedData);
            
            // Проверяем, не сменился ли день
            checkDayChange();
        } catch (e) {
            console.error('Ошибка загрузки данных сезона:', e);
        }
    }
    
    initSeasonRewards();
    updateSeasonUI();
}

// Сохранение данных сезона
function saveSeasonData() {
    localStorage.setItem('clik02SeasonData', JSON.stringify(playerSeasonData));
}

// Проверка смены дня
function checkDayChange() {
    const today = new Date().toDateString();
    const lastPlayed = playerSeasonData.lastPlayedDate ? new Date(playerSeasonData.lastPlayedDate).toDateString() : null;
    
    if (lastPlayed !== today) {
        // Проверяем, был ли вчерашний день участия
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastPlayed === yesterday.toDateString()) {
            playerSeasonData.currentStreak++;
        } else if (lastPlayed && lastPlayed !== today) {
            playerSeasonData.currentStreak = 1;
        }
        
        playerSeasonData.daysParticipated++;
        playerSeasonData.lastPlayedDate = new Date().toISOString();
        
        // Сбрасываем прогресс ежедневных заданий
        resetDailyChallengesProgress();
        
        saveSeasonData();
    }
}

// Сброс прогресса ежедневных заданий
function resetDailyChallengesProgress() {
    // Здесь будет логика сброса прогресса заданий
    // Пока просто обновляем интерфейс
    updateDailyChallengesUI();
}

// Добавление опыта
function addXP(amount) {
    playerSeasonData.xp += amount;
    
    // Проверяем уровень
    const xpForNextLevel = getXPForLevel(playerSeasonData.level + 1);
    if (playerSeasonData.xp >= xpForNextLevel && playerSeasonData.level < seasonData.maxLevel) {
        playerSeasonData.level++;
        showLevelUpReward();
    }
    
    updateSeasonUI();
    saveSeasonData();
}

// Получение необходимого опыта для уровня
function getXPForLevel(level) {
    return level * 100; // Базовая формула: 100 XP на уровень
}

// Обновление интерфейса сезона
function updateSeasonUI() {
    // Обновляем уровень и прогресс
    document.getElementById('current-level').textContent = playerSeasonData.level;
    
    const currentXP = playerSeasonData.xp;
    const nextLevelXP = getXPForLevel(playerSeasonData.level + 1);
    const progressPercent = playerSeasonData.level < seasonData.maxLevel ? 
        (currentXP / nextLevelXP) * 100 : 100;
    
    document.getElementById('current-xp').textContent = currentXP;
    document.getElementById('next-level-xp').textContent = `/ ${nextLevelXP} XP`;
    document.getElementById('progress-fill').style.width = `${progressPercent}%`;
    
    // Обновляем следующую награду
    if (playerSeasonData.level < seasonData.maxLevel) {
        const nextReward = seasonData.rewards[playerSeasonData.level];
        document.getElementById('next-reward').textContent = `Следующая награда: ${nextReward.reward.coins}€`;
    } else {
        document.getElementById('next-reward').textContent = 'Максимальный уровень достигнут!';
    }
    
    // Обновляем статистику
    document.getElementById('completed-challenges').textContent = playerSeasonData.completedChallenges;
    document.getElementById('total-rewards').textContent = `${playerSeasonData.totalRewards}€`;
    document.getElementById('current-streak').textContent = playerSeasonData.currentStreak;
    document.getElementById('days-participated').textContent = playerSeasonData.daysParticipated;
    
    // Обновляем таймер сезона
    updateSeasonTimer();
    
    // Обновляем ежедневные задания
    updateDailyChallengesUI();
    
    // Обновляем трек наград
    updateRewardsTrack();
}

// Обновление таймера сезона
function updateSeasonTimer() {
    const now = new Date();
    const timeLeft = seasonData.endDate - now;
    
    if (timeLeft <= 0) {
        document.getElementById('season-timer').textContent = 'Сезон завершен';
        return;
    }
    
    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
    
    document.getElementById('season-timer').textContent = 
        `Осталось: ${days} дней ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Обновление ежедневных заданий
function updateDailyChallengesUI() {
    const container = document.getElementById('daily-challenges');
    if (!container) return;
    
    container.innerHTML = '';
    
    dailyChallenges.forEach(challenge => {
        const progress = getChallengeProgress(challenge);
        const isCompleted = progress >= challenge.target;
        const isClaimed = playerSeasonData.completedDailyChallenges[challenge.id] === true;
        
        const challengeElement = document.createElement('div');
        challengeElement.className = 'challenge-card';
        challengeElement.innerHTML = `
            <div class="challenge-icon">${challenge.icon}</div>
            <div class="challenge-info">
                <h4 class="challenge-title">${challenge.title}</h4>
                <p class="challenge-description">${challenge.description}</p>
                <div class="challenge-progress">
                    <span class="progress-text">${progress}/${challenge.target}</span>
                    <div class="challenge-reward">
                        <i class="fas fa-star"></i>
                        +${challenge.reward.xp} XP
                        <i class="fas fa-coins"></i>
                        +${challenge.reward.coins}€
                    </div>
                </div>
            </div>
            <button class="claim-btn ${isClaimed ? 'claimed' : ''}" 
                    onclick="claimChallengeReward('${challenge.id}')" 
                    ${!isCompleted || isClaimed ? 'disabled' : ''}>
                ${isClaimed ? 'Получено' : isCompleted ? 'Забрать' : 'Выполнить'}
            </button>
        `;
        
        container.appendChild(challengeElement);
    });
    
    updateDailyResetTimer();
}

// Получение прогресса задания
function getChallengeProgress(challenge) {
    // Здесь будет логика получения прогресса в зависимости от типа задания
    // Временная заглушка
    return 0;
}

// Обновление таймера сброса заданий
function updateDailyResetTimer() {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const timeLeft = tomorrow - now;
    const hours = Math.floor(timeLeft / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
    
    document.getElementById('daily-reset-timer').textContent = 
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Обновление трека наград
function updateRewardsTrack() {
    const container = document.getElementById('rewards-track');
    if (!container) return;
    
    container.innerHTML = '';
    
    seasonData.rewards.forEach(reward => {
        const isUnlocked = playerSeasonData.level >= reward.level;
        const isCurrent = playerSeasonData.level === reward.level;
        const isClaimed = playerSeasonData.claimedRewards[reward.level] === true;
        
        const rewardElement = document.createElement('div');
        rewardElement.className = `reward-item ${isUnlocked ? (isCurrent ? 'current' : 'unlocked') : 'locked'}`;
        
        let rewardContent = `
            <div class="reward-level">${reward.level}</div>
            <div class="reward-icon">
                <i class="fas ${reward.type === 'coins' ? 'fa-coins' : 'fa-gift'}"></i>
            </div>
            <div class="reward-amount">${reward.reward.coins}€</div>
            <div class="reward-type">+${reward.reward.xp} XP</div>
        `;
        
        if (reward.special) {
            rewardContent += `<div class="reward-special">${reward.special.description}</div>`;
        }
        
        if (isUnlocked && !isClaimed) {
            rewardContent += `
                <button class="claim-reward-btn" onclick="claimSeasonReward(${reward.level})">
                    Забрать
                </button>
            `;
        } else if (isClaimed) {
            rewardContent += `
                <button class="claim-reward-btn" disabled>
                    Получено
                </button>
            `;
        }
        
        rewardElement.innerHTML = rewardContent;
        container.appendChild(rewardElement);
    });
}

// Забрать награду за задание
function claimChallengeReward(challengeId) {
    const challenge = dailyChallenges.find(c => c.id === challengeId);
    if (!challenge) return;
    
    // Добавляем награды
    addXP(challenge.reward.xp);
    addCoins(challenge.reward.coins);
    
    // Отмечаем задание как выполненное
    playerSeasonData.completedDailyChallenges[challengeId] = true;
    playerSeasonData.completedChallenges++;
    
    // Показываем уведомление
    showRewardNotification(challenge.reward, `Задание выполнено: ${challenge.title}`);
    
    updateDailyChallengesUI();
    saveSeasonData();
}

// Забрать награду сезона
function claimSeasonReward(level) {
    const reward = seasonData.rewards.find(r => r.level === level);
    if (!reward) return;
    
    // Добавляем награды
    addXP(reward.reward.xp);
    addCoins(reward.reward.coins);
    
    // Отмечаем награду как полученную
    playerSeasonData.claimedRewards[level] = true;
    playerSeasonData.totalRewards += reward.reward.coins;
    
    // Показываем уведомление
    showRewardNotification(reward.reward, `Награда за уровень ${level}`);
    
    updateRewardsTrack();
    saveSeasonData();
}

// Добавление монет (интеграция с основной игрой)
function addCoins(amount) {
    // Интеграция с основной игровой экономикой
    if (typeof window.addCoins === 'function') {
        window.addCoins(amount);
    } else {
        console.log(`Добавлено монет: ${amount}`);
    }
}

// Показ уведомления о награде
function showRewardNotification(reward, title) {
    const modal = document.getElementById('reward-modal');
    const rewardDetails = document.getElementById('reward-details');
    
    rewardDetails.innerHTML = `
        <div style="font-size: 1.5rem; margin-bottom: 10px;">${title}</div>
        <div style="display: flex; justify-content: center; gap: 20px; margin: 15px 0;">
            <div style="text-align: center;">
                <i class="fas fa-star" style="color: #ffa86b; font-size: 2rem;"></i>
                <div style="font-size: 1.2rem; margin-top: 5px;">+${reward.xp} XP</div>
            </div>
            <div style="text-align: center;">
                <i class="fas fa-coins" style="color: #ffd700; font-size: 2rem;"></i>
                <div style="font-size: 1.2rem; margin-top: 5px;">+${reward.coins}€</div>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
    
    document.getElementById('claim-reward').onclick = function() {
        modal.style.display = 'none';
    };
    
    document.querySelector('.close-modal').onclick = function() {
        modal.style.display = 'none';
    };
    
    window.onclick = function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };
}

// Показ награды за уровень
function showLevelUpReward() {
    const reward = seasonData.rewards.find(r => r.level === playerSeasonData.level);
    if (reward) {
        showRewardNotification(reward.reward, `Поздравляем! Уровень ${playerSeasonData.level}`);
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    loadSeasonData();
    
    // Запускаем таймеры
    setInterval(updateSeasonTimer, 1000);
    setInterval(updateDailyResetTimer, 1000);
    
    // Интеграция с игровыми событиями
    setupGameIntegration();
});

// Интеграция с игровыми событиями
function setupGameIntegration() {
    // Здесь будет логика подписки на игровые события
    // (клики, заработок, активация бустеров и т.д.)
    
    // Временная заглушка для демонстрации
    document.addEventListener('click', function() {
        // Обновляем прогресс задания на клики
        updateChallengeProgress('clicks', 1);
    });
}

// Обновление прогресса задания
function updateChallengeProgress(type, amount) {
    // Находим соответствующие задания
    const relevantChallenges = dailyChallenges.filter(c => c.type === type);
    
    relevantChallenges.forEach(challenge => {
        // Здесь будет логика обновления прогресса
        // Пока просто обновляем интерфейс
        updateDailyChallengesUI();
    });
}

// Глобальные функции для интеграции
window.claimChallengeReward = claimChallengeReward;
window.claimSeasonReward = claimSeasonReward;