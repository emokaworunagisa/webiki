// ============ ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ============
let currentSpecialistId = null;

// ============ ИНИЦИАЛИЗАЦИЯ ============
document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initAuth();
    initPrivacyModal();
    initSOS();
    initChat();
    initSearch();
    initHotkeys();
    loadNewsPreview();
    loadSpecialists();
    loadNewsPage();
    loadContactsPage();
    loadProfile();
    loadMoodJournal();
    updateHelpedCounter();
    
    setInterval(updateHelpedCounter, 7200000);
    
    const urlParams = new URLSearchParams(window.location.search);
    const specialistParam = urlParams.get('specialist');
    if (specialistParam) {
        currentSpecialistId = parseInt(specialistParam);
        setTimeout(() => {
            openChatWithSpecialist(currentSpecialistId);
        }, 500);
    }
});

// ============ ТЕМА ============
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

// ============ АУТЕНТИФИКАЦИЯ ============
function initAuth() {
    const savedUser = localStorage.getItem('userName');
    const authSection = document.getElementById('authSection');
    
    if (savedUser && authSection) {
        authSection.innerHTML = `
            <div class="dropdown">
                <button class="btn btn-link dropdown-toggle" type="button" data-bs-toggle="dropdown">
                    <i class="bi bi-person-circle"></i> ${savedUser}
                </button>
                <ul class="dropdown-menu">
                    <li><a class="dropdown-item" href="profile.html">Личный кабинет</a></li>
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item" href="#" onclick="logout()">Выйти</a></li>
                </ul>
            </div>
        `;
    }
    
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
        loginBtn.addEventListener('click', function() {
            const userName = document.getElementById('userNameInput').value.trim();
            if (userName) {
                localStorage.setItem('userName', userName);
                location.reload();
            }
        });
    }
}

function logout() {
    localStorage.removeItem('userName');
    location.href = 'index.html';
}

// ============ МОДАЛЬНОЕ ОКНО АНОНИМНОСТИ ============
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

// ============ SOS И ЭКСТРЕННЫЙ ВЫХОД ============
function initSOS() {
    const sosButton = document.getElementById('sosButton');
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    
    if (sosButton) {
        sosButton.addEventListener('click', function() {
            const sosModal = new bootstrap.Modal(document.getElementById('sosModal'));
            sosModal.show();
        });
    }
    
    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', function() {
            alert('Чтобы очистить историю:\n\n' +
                  '• Chrome: Ctrl+Shift+Delete\n' +
                  '• Safari: История → Очистить историю\n' +
                  '• Firefox: Ctrl+Shift+Delete\n\n' +
                  'Рекомендуем использовать режим инкогнито (Ctrl+Shift+N)');
        });
    }
}

function emergencyExit() {
    window.open('https://eda.ru', '_blank');
    window.location.replace('https://yandex.ru/pogoda');
}

// ============ ГОРЯЧИЕ КЛАВИШИ ============
function initHotkeys() {
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            e.preventDefault();
            emergencyExit();
        }
        
        if (e.ctrlKey && e.shiftKey && e.key === 'H') {
            e.preventDefault();
            clearAllData();
        }
    });
}

function clearAllData() {
    if (confirm('Вы уверены? Все локальные данные будут удалены.')) {
        localStorage.clear();
        sessionStorage.clear();
        alert('Данные очищены. Страница будет перезагружена.');
        location.reload();
    }
}

// ============ ЧАТ ============
function initChat() {
    const chatButton = document.getElementById('chatWidgetButton');
    const sendBtn = document.getElementById('sendMessageBtn');
    const chatInput = document.getElementById('chatInput');
    
    if (chatButton) {
        chatButton.addEventListener('click', function() {
            currentSpecialistId = null;
            updateChatHeader(null);
            const chatOffcanvas = new bootstrap.Offcanvas(document.getElementById('chatOffcanvas'));
            chatOffcanvas.show();
        });
    }
    
    if (sendBtn && chatInput) {
        sendBtn.addEventListener('click', sendMessage);
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') sendMessage();
        });
        
        document.querySelectorAll('.quick-reply').forEach(btn => {
            btn.addEventListener('click', function() {
                chatInput.value = this.dataset.message;
                sendMessage();
            });
        });
    }
}

function updateChatHeader(specialistId) {
    const chatTitle = document.querySelector('#chatOffcanvas .offcanvas-title');
    if (!chatTitle) return;
    
    if (specialistId) {
        const specialist = specialistsData.find(s => s.id === specialistId);
        if (specialist) {
            chatTitle.innerHTML = `
                <i class="bi bi-shield-check"></i> 
                Чат с ${specialist.name} 
                <span class="badge ${specialist.online ? 'bg-success' : 'bg-secondary'} ms-2">${specialist.online ? 'Онлайн' : 'Офлайн'}</span>
            `;
        }
    } else {
        chatTitle.innerHTML = `<i class="bi bi-shield-check"></i> Анонимный чат`;
    }
}

function openChat() {
    currentSpecialistId = null;
    updateChatHeader(null);
    const chatOffcanvas = new bootstrap.Offcanvas(document.getElementById('chatOffcanvas'));
    chatOffcanvas.show();
}

function openChatWithSpecialist(specialistId) {
    currentSpecialistId = specialistId;
    updateChatHeader(specialistId);
    
    const messages = document.getElementById('chatMessages');
    const specialist = specialistsData.find(s => s.id === specialistId);
    
    if (messages && specialist) {
        const responses = specialistResponses[specialistId] || operatorResponses;
        const greeting = responses[0];
        
        messages.innerHTML = `
            <div class="message operator">
                <div class="message-content">
                    <i class="bi bi-person-circle me-2"></i> ${greeting}
                </div>
                <small>${specialist.name} · ${specialist.specializationName}</small>
            </div>
        `;
    }
    
    const chatOffcanvas = new bootstrap.Offcanvas(document.getElementById('chatOffcanvas'));
    chatOffcanvas.show();
}

function sendMessage() {
    const input = document.getElementById('chatInput');
    const messages = document.getElementById('chatMessages');
    const message = input.value.trim();
    
    if (!message) return;
    
    messages.innerHTML += `
        <div class="message user">
            <div class="message-content">${escapeHtml(message)}</div>
            <small>Вы</small>
        </div>
    `;
    
    input.value = '';
    messages.scrollTop = messages.scrollHeight;
    
    setTimeout(() => {
        let responseText;
        let senderName = 'Оператор';
        let senderTitle = '';
        
        if (currentSpecialistId) {
            const specialist = specialistsData.find(s => s.id === currentSpecialistId);
            if (specialist) {
                const responses = specialistResponses[currentSpecialistId] || operatorResponses;
                responseText = responses[Math.floor(Math.random() * responses.length)];
                senderName = specialist.name;
                senderTitle = specialist.specializationName;
            } else {
                responseText = operatorResponses[Math.floor(Math.random() * operatorResponses.length)];
            }
        } else {
            responseText = operatorResponses[Math.floor(Math.random() * operatorResponses.length)];
        }
        
        messages.innerHTML += `
            <div class="message operator">
                <div class="message-content">
                    <i class="bi bi-person-circle me-2"></i> ${responseText}
                </div>
                <small>${senderName}${senderTitle ? ' · ' + senderTitle : ''}</small>
            </div>
        `;
        messages.scrollTop = messages.scrollHeight;
    }, 1000 + Math.random() * 1500);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============ ПОИСК ============
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const query = this.value.trim();
                if (query) {
                    window.location.href = `news.html?search=${encodeURIComponent(query)}`;
                }
            }
        });
    }
}

// ============ НОВОСТИ И ЗАКЛАДКИ ============
function loadNewsPreview() {
    const container = document.getElementById('newsPreview');
    if (!container) return;
    
    const latestNews = newsData.slice(0, 3);
    const savedNews = JSON.parse(localStorage.getItem('savedNews')) || [];
    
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

function loadNewsPage() {
    const container = document.getElementById('newsGrid');
    if (!container) return;
    
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search')?.toLowerCase() || '';
    
    const newsSearchInput = document.getElementById('newsSearchInput');
    if (newsSearchInput) {
        newsSearchInput.value = searchQuery;
        newsSearchInput.addEventListener('input', function() {
            filterNews(this.value);
        });
    }
    
    function renderNews(filteredNews) {
        const savedNews = JSON.parse(localStorage.getItem('savedNews')) || [];
        
        container.innerHTML = filteredNews.map(news => {
            const isSaved = savedNews.includes(news.id);
            const iconClass = isSaved ? 'bi-bookmark-fill saved' : 'bi-bookmark';
            return `
                <div class="col-md-6">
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
    
    function filterNews(query) {
        const filtered = newsData.filter(news => 
            news.title.toLowerCase().includes(query.toLowerCase()) ||
            news.preview.toLowerCase().includes(query.toLowerCase())
        );
        renderNews(filtered);
    }
    
    filterNews(searchQuery);
}

function openNewsModal(newsId) {
    const news = newsData.find(n => n.id === newsId);
    if (!news) return;
    
    let modal = document.getElementById('newsModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.id = 'newsModal';
        modal.tabIndex = -1;
        modal.innerHTML = `
            <div class="modal-dialog modal-lg modal-dialog-scrollable">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title" id="newsModalTitle"></h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body" id="newsModalBody"></div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Закрыть</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    document.getElementById('newsModalTitle').textContent = news.title;
    document.getElementById('newsModalBody').innerHTML = `
        <div class="news-full-content">
            ${news.content}
        </div>
        <hr>
        <div class="d-flex justify-content-between align-items-center">
            <small class="text-muted">Опубликовано: ${news.date}</small>
            <i class="bi bi-bookmark btn-bookmark" 
               data-news-id="${news.id}" 
               onclick="toggleBookmark(event, this)"></i>
        </div>
    `;
    
    const savedNews = JSON.parse(localStorage.getItem('savedNews')) || [];
    const bookmarkIcon = modal.querySelector('.btn-bookmark');
    if (savedNews.includes(news.id)) {
        bookmarkIcon.classList.add('saved', 'bi-bookmark-fill');
        bookmarkIcon.classList.remove('bi-bookmark');
    } else {
        bookmarkIcon.classList.remove('saved', 'bi-bookmark-fill');
        bookmarkIcon.classList.add('bi-bookmark');
    }
    
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
}

function toggleBookmark(event, element) {
    event.stopPropagation();
    
    const newsId = parseInt(element.getAttribute('data-news-id'));
    let savedNews = JSON.parse(localStorage.getItem('savedNews')) || [];
    
    if (savedNews.includes(newsId)) {
        savedNews = savedNews.filter(id => id !== newsId);
    } else {
        savedNews.push(newsId);
    }
    
    localStorage.setItem('savedNews', JSON.stringify(savedNews));
    
    document.querySelectorAll(`[data-news-id="${newsId}"]`).forEach(icon => {
        if (savedNews.includes(newsId)) {
            icon.classList.add('saved', 'bi-bookmark-fill');
            icon.classList.remove('bi-bookmark');
        } else {
            icon.classList.remove('saved', 'bi-bookmark-fill');
            icon.classList.add('bi-bookmark');
        }
    });
}

// ============ СПЕЦИАЛИСТЫ ============
function loadSpecialists() {
    const container = document.getElementById('specialistsGrid');
    if (!container) return;
    
    const urlParams = new URLSearchParams(window.location.search);
    const filterParam = urlParams.get('filter');
    
    function renderSpecialists(filter) {
        let filtered = specialistsData;
        
        if (filter === 'online') {
            filtered = specialistsData.filter(s => s.online);
        } else if (filter && filter !== 'all') {
            filtered = specialistsData.filter(s => s.specialization === filter);
        }
        
        container.innerHTML = filtered.map(specialist => `
            <div class="col-md-6 col-lg-4">
                <div class="specialist-card" onclick="showSpecialistModal(${specialist.id})">
                    <div class="specialist-avatar">
                        <i class="bi bi-person-circle"></i>
                    </div>
                    <h5>${specialist.name}</h5>
                    <p class="text-muted mb-2">${specialist.specializationName}</p>
                    <p class="mb-2">
                        ${specialist.online ? '<span class="online-badge"></span>Онлайн' : '<span class="offline-badge"></span>Офлайн'}
                    </p>
                    <p><i class="bi bi-briefcase"></i> Опыт: ${specialist.experience}</p>
                </div>
            </div>
        `).join('');
    }
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            renderSpecialists(this.dataset.filter);
        });
    });
    
    if (filterParam) {
        const filterBtn = document.querySelector(`.filter-btn[data-filter="${filterParam}"]`);
        if (filterBtn) {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            filterBtn.classList.add('active');
            renderSpecialists(filterParam);
        } else {
            const allBtn = document.querySelector('.filter-btn[data-filter="all"]');
            if (allBtn) allBtn.classList.add('active');
            renderSpecialists('all');
        }
    } else {
        const allBtn = document.querySelector('.filter-btn[data-filter="all"]');
        if (allBtn) allBtn.classList.add('active');
        renderSpecialists('all');
    }
}

function showSpecialistModal(id) {
    const specialist = specialistsData.find(s => s.id === id);
    if (!specialist) return;
    
    document.getElementById('specialistName').textContent = specialist.name;
    document.getElementById('specialistDetails').innerHTML = `
        <div class="text-center mb-3">
            <i class="bi bi-person-circle" style="font-size: 64px; color: var(--accent);"></i>
        </div>
        <p><strong>Специализация:</strong> ${specialist.specializationName}</p>
        <p><strong>Опыт:</strong> ${specialist.experience}</p>
        <p><strong>Образование:</strong> ${specialist.education}</p>
        <p><strong>Методы работы:</strong> ${specialist.methods}</p>
        <p><strong>График:</strong> ${specialist.schedule}</p>
        <p>${specialist.description}</p>
        <p class="mt-3">${specialist.online ? '<span class="badge bg-success">Сейчас онлайн</span>' : '<span class="badge bg-secondary">Офлайн (ответит позже)</span>'}</p>
    `;
    
    document.getElementById('contactSpecialistBtn').onclick = function() {
        const modal = bootstrap.Modal.getInstance(document.getElementById('specialistModal'));
        modal.hide();
        openChatWithSpecialist(id);
    };
    
    const modal = new bootstrap.Modal(document.getElementById('specialistModal'));
    modal.show();
}

// ============ КОНТАКТЫ ============
function loadContactsPage() {
    const container = document.querySelector('.row.g-4.mb-5');
    if (!container) return;
    
    if (typeof crisisCentersData === 'undefined') return;
    
    container.innerHTML = crisisCentersData.map(center => `
        <div class="col-md-6">
            <div class="contact-card">
                <div class="d-flex align-items-center mb-3">
                    <i class="bi bi-building fs-3 me-3" style="color: var(--accent);"></i>
                    <h4 class="mb-0">${center.name}</h4>
                </div>
                <p><i class="bi bi-telephone-fill"></i> <strong>${center.phone}</strong></p>
                <p><i class="bi bi-globe"></i> <a href="${center.website}" target="_blank" rel="noopener noreferrer">${center.website.replace('https://', '')}</a></p>
                <p><i class="bi bi-clock"></i> ${center.hours}</p>
                <p class="mt-2">${center.description}</p>
                <div class="mt-3">
                    <a href="${center.website}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-primary btn-sm">
                        <i class="bi bi-box-arrow-up-right"></i> Перейти на сайт
                    </a>
                    <span class="ms-2">${center.online ? '<span class="badge bg-success">Работает сейчас</span>' : '<span class="badge bg-secondary">Скоро откроется</span>'}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// ============ ПРОФИЛЬ ============
function loadProfile() {
    const profileName = document.getElementById('profileName');
    const savedArticles = document.getElementById('savedArticles');
    const noSavedArticles = document.getElementById('noSavedArticles');
    
    if (!profileName) return;
    
    const userName = localStorage.getItem('userName') || 'Гость';
    profileName.textContent = userName;
    
    const savedNewsIds = JSON.parse(localStorage.getItem('savedNews')) || [];
    const savedNewsList = newsData.filter(news => savedNewsIds.includes(news.id));
    
    if (savedNewsList.length > 0) {
        savedArticles.innerHTML = savedNewsList.map(news => `
            <div class="news-card mb-3" onclick="openNewsModal(${news.id})" style="cursor: pointer;">
                <div class="card-body">
                    <h5 class="card-title">${news.title}</h5>
                    <p class="card-text">${news.preview}</p>
                    <small class="text-muted">${news.date}</small>
                </div>
            </div>
        `).join('');
        noSavedArticles.style.display = 'none';
    } else {
        savedArticles.innerHTML = '';
        noSavedArticles.style.display = 'block';
    }
    
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
}

// ============ ЖУРНАЛ НАСТРОЕНИЯ ============
const moodJournal = {
    getEntries: function() {
        const saved = localStorage.getItem('moodJournal');
        return saved ? JSON.parse(saved) : [];
    },
    
    addEntry: function(text, mood) {
        const entries = this.getEntries();
        const entry = {
            id: Date.now(),
            date: new Date().toLocaleString('ru-RU'),
            text: text,
            mood: mood
        };
        entries.push(entry);
        localStorage.setItem('moodJournal', JSON.stringify(entries));
        return entry;
    },
    
    deleteEntry: function(id) {
        const entries = this.getEntries();
        const filtered = entries.filter(e => e.id !== id);
        localStorage.setItem('moodJournal', JSON.stringify(filtered));
    },
    
    exportToText: function() {
        const entries = this.getEntries();
        let text = 'ЖУРНАЛ НАСТРОЕНИЯ (ТыПрава)\n';
        text += '='.repeat(40) + '\n\n';
        
        entries.reverse().forEach(entry => {
            text += `[${entry.date}] ${entry.mood}\n`;
            text += `${entry.text}\n`;
            text += '-'.repeat(30) + '\n';
        });
        
        return text;
    }
};

function loadMoodJournal() {
    const container = document.getElementById('moodJournalEntries');
    if (!container) return;
    
    const entries = moodJournal.getEntries();
    
    if (entries.length === 0) {
        container.innerHTML = '<p class="text-muted text-center py-3">Записей пока нет. Добавьте первую запись.</p>';
        return;
    }
    
    const sortedEntries = [...entries].reverse();
    
    container.innerHTML = sortedEntries.map(entry => `
        <div class="journal-entry mb-3 p-3 border rounded">
            <div class="d-flex justify-content-between align-items-start">
                <div>
                    <strong>${entry.date}</strong>
                    <span class="mood-badge ms-2">${entry.mood}</span>
                </div>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteJournalEntry(${entry.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
            <p class="mt-2 mb-0">${entry.text}</p>
        </div>
    `).join('');
}

function addJournalEntry() {
    const text = document.getElementById('journalText')?.value.trim();
    const mood = document.getElementById('journalMood')?.value;
    
    if (!text) {
        alert('Введите текст записи');
        return;
    }
    
    moodJournal.addEntry(text, mood || '😐');
    
    const textarea = document.getElementById('journalText');
    if (textarea) textarea.value = '';
    
    loadMoodJournal();
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('journalModal'));
    if (modal) modal.hide();
}

function deleteJournalEntry(id) {
    if (confirm('Удалить эту запись?')) {
        moodJournal.deleteEntry(id);
        loadMoodJournal();
    }
}

function exportJournal() {
    const text = moodJournal.exportToText();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mood_journal_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

// ============ СЧЁТЧИК ПОМОЩИ ============
function updateHelpedCounter() {
    const counterSpan = document.querySelector('#helpedCounter span');
    if (counterSpan) {
        const baseNumber = 150;
        const randomAdd = Math.floor(Math.random() * 40);
        counterSpan.textContent = baseNumber + randomAdd;
    }
}

// ============ ЭКСПОРТ В ГЛОБАЛЬНУЮ ОБЛАСТЬ ============
window.toggleBookmark = toggleBookmark;
window.openNewsModal = openNewsModal;
window.showSpecialistModal = showSpecialistModal;
window.openChat = openChat;
window.openChatWithSpecialist = openChatWithSpecialist;
window.logout = logout;
window.emergencyExit = emergencyExit;
window.clearAllData = clearAllData;
window.addJournalEntry = addJournalEntry;
window.deleteJournalEntry = deleteJournalEntry;
window.exportJournal = exportJournal;