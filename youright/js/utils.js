// ========================================
// УТИЛИТЫ «ТыПрава»
// ========================================

function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            const currentTheme = document.body.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            document.body.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }
}

function updateThemeIcon(theme) {
    const icon = document.querySelector('#themeToggle i');
    if (icon) {
        icon.className = theme === 'light' ? 'bi bi-moon-stars' : 'bi bi-sun';
    }
}

function initPrivacyModal() {
    const hasAccepted = sessionStorage.getItem('privacyAccepted');
    const privacyModal = document.getElementById('privacyModal');
    
    if (!hasAccepted && privacyModal) {
        const modal = new bootstrap.Modal(privacyModal);
        modal.show();
        document.body.style.overflow = 'hidden';
        
        document.getElementById('acceptPrivacy').addEventListener('click', function() {
            sessionStorage.setItem('privacyAccepted', 'true');
            modal.hide();
            document.body.style.overflow = '';
        });
    }
}

function initSOS() {
    const sosButton = document.getElementById('sosButton');
    
    if (sosButton) {
        sosButton.addEventListener('click', function() {
            const sosModal = new bootstrap.Modal(document.getElementById('sosModal'));
            sosModal.show();
        });
    }
}

function emergencyExit() {
    window.open('https://eda.ru', '_blank');
    window.location.replace('https://yandex.ru/pogoda');
}

function initHotkeys() {
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            e.preventDefault();
            emergencyExit();
        }
    });
}

function initSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const query = this.value.trim();
                if (query) {
                    location.hash = `news?search=${encodeURIComponent(query)}`;
                }
            }
        });
    }
}

function updateHelpedCounter() {
    const counterSpan = document.querySelector('#helpedCounter span');
    if (counterSpan) {
        const baseNumber = 150;
        const randomAdd = Math.floor(Math.random() * 40);
        counterSpan.textContent = baseNumber + randomAdd;
    }
}

function loadHelpCards() {
    const container = document.getElementById('helpCardsContainer');
    if (!container) return;
    
    container.innerHTML = `
        <div class="col-md-4">
            <div class="help-card" onclick="openChat()" style="cursor: pointer;">
                <i class="bi bi-chat-heart-fill"></i>
                <h4>Анонимный чат</h4>
                <p>Общайтесь с психологом без раскрытия личности.</p>
                <span class="help-card-link">Открыть чат <i class="bi bi-arrow-right"></i></span>
            </div>
        </div>
        <div class="col-md-4">
            <div class="help-card" onclick="location.hash='specialists?filter=lawyer'" style="cursor: pointer;">
                <i class="bi bi-file-text-fill"></i>
                <h4>Юридическая помощь</h4>
                <p>Консультации юристов, шаблоны заявлений.</p>
                <span class="help-card-link">Найти юриста <i class="bi bi-arrow-right"></i></span>
            </div>
        </div>
        <div class="col-md-4">
            <div class="help-card" onclick="location.hash='checklist'" style="cursor: pointer;">
                <i class="bi bi-suitcase-lg-fill"></i>
                <h4>Тревожный чемоданчик</h4>
                <p>Список вещей и документов для экстренного ухода.</p>
                <span class="help-card-link">Собрать вещи <i class="bi bi-arrow-right"></i></span>
            </div>
        </div>
    `;
}

function loadNewsPreview() {
    const container = document.getElementById('newsPreview');
    if (!container) return;
    
    const latestNews = getNewsList().slice(0, 3);
    const savedNews = currentUser ? (currentUser.savedNews || []) : [];
    
    container.innerHTML = latestNews.map(news => {
        const isSaved = savedNews.includes(news.id);
        const iconClass = isSaved ? 'bi-bookmark-fill saved' : 'bi-bookmark';
        return `
            <div class="col-md-4">
                <div class="news-card" onclick="openNewsModal(${news.id})" style="cursor: pointer;">
                    <div class="card-body">
                        <h5 class="card-title">${news.title}</h5>
                        <p class="card-text">${news.preview}</p>
                        <div class="d-flex justify-content-between align-items-center">
                            <small class="text-muted">${news.date}</small>
                            <i class="bi ${iconClass} btn-bookmark" 
                               data-news-id="${news.id}" 
                               onclick="toggleBookmark(event, this)"></i>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function toggleBookmark(event, element) {
    event.stopPropagation();
    
    if (!currentUser) {
        alert('Для сохранения закладок войдите в профиль');
        return;
    }
    
    const newsId = parseInt(element.getAttribute('data-news-id'));
    
    if (!currentUser.savedNews) currentUser.savedNews = [];
    
    if (currentUser.savedNews.includes(newsId)) {
        currentUser.savedNews = currentUser.savedNews.filter(id => id !== newsId);
    } else {
        currentUser.savedNews.push(newsId);
    }
    
    if (usersDB[currentUser.email]) {
        usersDB[currentUser.email].savedNews = currentUser.savedNews;
        saveAllData();
    }
    
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    document.querySelectorAll(`[data-news-id="${newsId}"]`).forEach(icon => {
        if (currentUser.savedNews.includes(newsId)) {
            icon.classList.add('saved', 'bi-bookmark-fill');
            icon.classList.remove('bi-bookmark');
        } else {
            icon.classList.remove('saved', 'bi-bookmark-fill');
            icon.classList.add('bi-bookmark');
        }
    });
}

window.initTheme = initTheme;
window.initPrivacyModal = initPrivacyModal;
window.initSOS = initSOS;
window.initHotkeys = initHotkeys;
window.initSearch = initSearch;
window.emergencyExit = emergencyExit;
window.updateHelpedCounter = updateHelpedCounter;
window.loadHelpCards = loadHelpCards;
window.loadNewsPreview = loadNewsPreview;
window.toggleBookmark = toggleBookmark;