// core.js - основной файл для управления ресурсами
const pageScripts = {
    'index': ['main.js'],
    'shop': ['shop.js', 'inventar.js'],
    'season': ['season.js'],
    'inventory': ['inventar.js'],
    'about': ['about.js']
};

window.gameAPI = {
    // ... существующие функции ...
};

export function loadPageScripts() {
    const pageName = document.body.dataset.page || 'index';
    const scriptsToLoad = pageScripts[pageName] || [];
    
    scriptsToLoad.forEach(script => {
        const scriptEl = document.createElement('script');
        scriptEl.src = script;
        document.body.appendChild(scriptEl);
    });
}