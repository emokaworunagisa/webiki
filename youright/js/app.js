// ========================================
// РОУТЕР ПРИЛОЖЕНИЯ «ТыПрава» (ПОЛНЫЙ)
// ========================================

let currentUser = null;
let currentPage = 'home';

// ========================================
// ИНИЦИАЛИЗАЦИЯ
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    const savedUser = sessionStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateAuthUI();
    }
    
    loadAllData();
    initRouter();
    initTheme();
    initPrivacyModal();
    initSOS();
    initChat();
    initAuth();
    initSearch();
    initHotkeys();
    
    const hash = location.hash.slice(1) || 'home';
    navigateTo(hash);
    
    updateHelpedCounter();
    setInterval(updateHelpedCounter, 7200000);
    
    trackPageView(hash);
});

// ========================================
// РОУТЕР
// ========================================
function initRouter() {
    window.addEventListener('hashchange', function() {
        const hash = location.hash.slice(1) || 'home';
        navigateTo(hash);
        trackPageView(hash);
    });
}

function navigateTo(page) {
    const main = document.getElementById('appMain');
    if (!main) return;
    
    // Убираем параметры из page для проверки доступа
    const basePage = page.split('?')[0];
    
    if (!checkAccess(basePage)) {
        page = 'home';
        location.hash = 'home';
    }
    
    currentPage = page;
    
    switch(basePage) {
        case 'home':
            main.innerHTML = renderHomePage();
            loadHelpCards();
            loadNewsPreview();
            updateHelpedCounter();
            break;
        case 'specialists':
            main.innerHTML = renderSpecialistsPage();
            loadSpecialistsPage();
            break;
        case 'news':
            main.innerHTML = renderNewsPage();
            loadNewsPageContent();
            break;
        case 'events':
            main.innerHTML = renderEventsPage();
            loadEvents();
            break;
        case 'contacts':
            main.innerHTML = renderContactsPage();
            loadContactsPageContent();
            break;
        case 'checklist':
            main.innerHTML = renderChecklistPage();
            loadChecklistPage();
            break;
        case 'profile':
            if (currentUser) {
                main.innerHTML = renderProfilePage();
                loadProfilePage();
                loadMoodJournal();
            } else {
                location.hash = 'home';
            }
            break;
        case 'specialist-dashboard':
            if (currentUser && currentUser.role === 'specialist') {
                main.innerHTML = renderSpecialistDashboard();
                loadSpecialistDashboardContent();
            } else {
                location.hash = 'home';
            }
            break;
        case 'admin':
            if (currentUser && currentUser.role === 'admin') {
                main.innerHTML = renderAdminDashboard();
                loadAdminDashboardContent();
            } else {
                location.hash = 'home';
            }
            break;
        default:
            main.innerHTML = renderHomePage();
            loadHelpCards();
            loadNewsPreview();
    }
    
    updateActiveNav(basePage);
    window.scrollTo(0, 0);
}

function checkAccess(page) {
    const publicPages = ['home', 'specialists', 'news', 'events', 'contacts', 'checklist'];
    if (publicPages.includes(page)) return true;
    if (page === 'profile') return currentUser !== null;
    if (page === 'specialist-dashboard') return currentUser && currentUser.role === 'specialist';
    if (page === 'admin') return currentUser && currentUser.role === 'admin';
    return false;
}

function updateActiveNav(page) {
    document.querySelectorAll('#navMenu .nav-link').forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');
        if (href && href.slice(1).split('?')[0] === page) {
            link.classList.add('active');
        }
    });
}

function updateAuthUI() {
    const authSection = document.getElementById('authSection');
    if (!authSection) return;
    
    if (currentUser) {
        authSection.innerHTML = `
            <div class="dropdown">
                <button class="btn btn-link dropdown-toggle d-flex align-items-center" type="button" data-bs-toggle="dropdown">
                    <i class="bi bi-person-circle"></i>
                    <span class="ms-2">${currentUser.name}</span>
                </button>
                <ul class="dropdown-menu dropdown-menu-end">
                    <li><a class="dropdown-item" href="#profile"><i class="bi bi-person"></i> Профиль</a></li>
                    ${currentUser.role === 'specialist' ? `
                        <li><a class="dropdown-item" href="#specialist-dashboard"><i class="bi bi-speedometer2"></i> Кабинет специалиста</a></li>
                    ` : ''}
                    ${currentUser.role === 'admin' ? `
                        <li><a class="dropdown-item" href="#admin"><i class="bi bi-graph-up"></i> Админ-панель</a></li>
                    ` : ''}
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item" href="#" onclick="logout()"><i class="bi bi-box-arrow-right"></i> Выйти</a></li>
                </ul>
            </div>
        `;
    } else {
        authSection.innerHTML = `
            <button class="btn btn-outline-primary btn-sm" id="loginButton">
                <i class="bi bi-person"></i> Войти
            </button>
        `;
        
        const loginBtn = document.getElementById('loginButton');
        if (loginBtn) {
            loginBtn.addEventListener('click', function() {
                new bootstrap.Modal(document.getElementById('loginModal')).show();
            });
        }
    }
}

function trackPageView(page) {
    if (!page) return;
    const basePage = page.split('?')[0];
    if (adminMetrics.pageViews[basePage] !== undefined) {
        adminMetrics.pageViews[basePage]++;
    }
    const today = new Date().toLocaleDateString('ru-RU');
    if (!adminMetrics.dailyVisitors[today]) {
        adminMetrics.dailyVisitors[today] = 1;
    } else {
        adminMetrics.dailyVisitors[today]++;
    }
    localStorage.setItem('adminMetrics', JSON.stringify(adminMetrics));
}

// ========================================
// РЕНДЕРИНГ СТРАНИЦ
// ========================================
function renderHomePage() {
    return `
        <section class="hero-section">
            <div class="container">
                <div class="row align-items-center">
                    <div class="col-lg-6">
                        <h1 class="display-4 fw-bold mb-4">Ты не одна.<br>Мы рядом.</h1>
                        <p class="lead mb-4">Анонимная психологическая и юридическая помощь для женщин, столкнувшихся с домашним насилием</p>
                        <div class="d-flex gap-3 flex-wrap">
                            <button class="btn btn-primary btn-lg" onclick="openChat()">
                                <i class="bi bi-chat-dots"></i> Написать в чат
                            </button>
                            <a href="#specialists" class="btn btn-outline-primary btn-lg">
                                <i class="bi bi-people"></i> Найти специалиста
                            </a>
                        </div>
                        <p class="mt-3 text-muted">
                            <i class="bi bi-keyboard"></i> 
                            <kbd>ESC</kbd> — быстрый выход
                        </p>
                    </div>
                    <div class="col-lg-6">
                        <div class="stats-cards">
                            <div class="row g-3">
                                <div class="col-6">
                                    <div class="stat-card">
                                        <i class="bi bi-clock-fill"></i>
                                        <h3>24/7</h3>
                                        <p>Круглосуточная помощь</p>
                                    </div>
                                </div>
                                <div class="col-6">
                                    <div class="stat-card">
                                        <i class="bi bi-shield-fill-check"></i>
                                        <h3>100%</h3>
                                        <p>Анонимность</p>
                                    </div>
                                </div>
                                <div class="col-12">
                                    <div class="stat-card">
                                        <i class="bi bi-heart-fill"></i>
                                        <p id="helpedCounter">Сегодня помогли: <span>156</span> женщинам</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
        <section class="help-section">
            <div class="container">
                <h2 class="section-title text-center mb-5">Как мы помогаем</h2>
                <div class="row g-4" id="helpCardsContainer"></div>
            </div>
        </section>
        <section class="news-section">
            <div class="container">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h2 class="section-title mb-0">Последние новости</h2>
                    <a href="#news" class="btn btn-link">Все новости <i class="bi bi-arrow-right"></i></a>
                </div>
                <div class="row g-4" id="newsPreview"></div>
            </div>
        </section>
    `;
}

function renderSpecialistsPage() {
    return `
        <div class="container py-5">
            <h1 class="mb-4">Наши специалисты</h1>
            <p class="lead mb-4">Квалифицированные психологи и юристы готовы помочь вам анонимно и бесплатно</p>
            <div class="filters mb-4" id="specialistsFilters"></div>
            <div class="row g-4" id="specialistsGrid"></div>
        </div>
    `;
}

function renderNewsPage() {
    return `
        <div class="container py-5">
            <h1 class="mb-4">Новости и полезные статьи</h1>
            <div class="row mb-4">
                <div class="col-md-6">
                    <div class="search-box w-100">
                        <input type="text" class="form-control" id="newsSearchInput" placeholder="Поиск по новостям...">
                        <i class="bi bi-search"></i>
                    </div>
                </div>
            </div>
            <div class="row g-4" id="newsGrid"></div>
        </div>
    `;
}

function renderEventsPage() {
    return `
        <div class="container py-5">
            <h1 class="mb-4">События и тренинги</h1>
            <p class="lead mb-4">Присоединяйтесь к группам поддержки и обучающим мероприятиям</p>
            <div class="filters mb-4" id="eventsFilters"></div>
            <div class="row g-4" id="eventsGrid"></div>
        </div>
    `;
}

function renderContactsPage() {
    return `
        <div class="container py-5">
            <h1 class="mb-3">Кризисные центры и службы помощи</h1>
            <p class="lead mb-4">Актуальная база центров помощи на 2026 год</p>
            <div class="row g-4 mb-5" id="contactsContainer"></div>
            <div class="emergency-box mb-5">
                <div class="alert alert-danger d-flex align-items-center p-4" style="border-radius: 12px;">
                    <i class="bi bi-exclamation-triangle-fill fs-1 me-4"></i>
                    <div>
                        <h4 class="alert-heading mb-2">Экстренные номера</h4>
                        <p class="mb-0">
                            <strong>112</strong> — Единый номер спасения<br>
                            <strong>102</strong> — Полиция | <strong>103</strong> — Скорая помощь
                        </p>
                    </div>
                </div>
            </div>
            <div class="map-placeholder">
                <h4 class="mb-4"><i class="bi bi-geo-alt-fill" style="color: var(--accent);"></i> Кризисные центры на карте</h4>
                <div class="ratio ratio-16x9" style="border-radius: 12px; overflow: hidden;">
                    <iframe src="https://yandex.ru/map-widget/v1/?um=constructor%3Adb3e6d4ad9832a6d6a31f6e339a849120508b77dd0316dcf8a0e31fd2975090a&amp;source=constructor" width="100%" height="100%" frameborder="0"></iframe>
                </div>
            </div>
        </div>
    `;
}

function renderChecklistPage() {
    return `
        <div class="container py-5">
            <div class="row">
                <div class="col-lg-8 mx-auto">
                    <div class="checklist-header text-center mb-4">
                        <i class="bi bi-suitcase-lg-fill" style="font-size: 60px; color: var(--accent);"></i>
                        <h1 class="mt-3">🚨 Тревожный чемоданчик</h1>
                        <p class="lead">Список необходимых вещей и документов для экстренного ухода из дома</p>
                        <div class="alert alert-warning">
                            <i class="bi bi-shield-check"></i> 
                            <strong>Совет:</strong> Держите эти вещи в одном месте, чтобы в критический момент не тратить время на сборы.
                        </div>
                    </div>
                    <div class="progress mb-4" style="height: 30px;">
                        <div class="progress-bar bg-success" id="checklistProgress" role="progressbar" style="width: 0%;">
                            <span id="progressText">0% собрано</span>
                        </div>
                    </div>
                    <div class="checklist-card">
                        <h4 class="mb-4"><i class="bi bi-file-text"></i> Документы</h4>
                        <div class="checklist-items" id="documentsList"></div>
                        <h4 class="mb-4 mt-5"><i class="bi bi-cash"></i> Деньги и ценности</h4>
                        <div class="checklist-items" id="moneyList"></div>
                        <h4 class="mb-4 mt-5"><i class="bi bi-bag"></i> Вещи первой необходимости</h4>
                        <div class="checklist-items" id="itemsList"></div>
                        <h4 class="mb-4 mt-5"><i class="bi bi-heart"></i> Для детей</h4>
                        <div class="checklist-items" id="childrenList"></div>
                    </div>
                    <div class="checklist-actions mt-4 d-flex gap-2 flex-wrap">
                        <button class="btn btn-success" onclick="markAllCollected()">
                            <i class="bi bi-check-all"></i> Отметить всё
                        </button>
                        <button class="btn btn-outline-secondary" onclick="resetChecklist()">
                            <i class="bi bi-arrow-counterclockwise"></i> Сбросить
                        </button>
                        <button class="btn btn-outline-primary" onclick="printChecklist()">
                            <i class="bi bi-printer"></i> Распечатать
                        </button>
                    </div>
                    <div class="checklist-tips mt-5">
                        <h5><i class="bi bi-lightbulb"></i> Важные советы</h5>
                        <ul>
                            <li>Храните документы в водонепроницаемом пакете.</li>
                            <li>Имейте при себе запасную сим-карту и powerbank.</li>
                            <li>Запомните номера близких на случай, если телефон разрядится.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderProfilePage() {
    if (!currentUser) return '';
    
    return `
        <div class="container py-5">
            <h1 class="mb-4">Личный кабинет</h1>
            <div class="row">
                <div class="col-md-4">
                    <div class="profile-card">
                        <div class="text-center">
                            <div class="profile-avatar">
                                <i class="bi bi-person-circle"></i>
                            </div>
                            <h3>${currentUser.name}</h3>
                            <p class="text-muted">${currentUser.email}</p>
                            <button class="btn btn-outline-danger btn-sm" onclick="logout()">
                                <i class="bi bi-box-arrow-right"></i> Выйти
                            </button>
                        </div>
                    </div>
                </div>
                <div class="col-md-8">
                    <div class="profile-section mb-4">
                        <h4><i class="bi bi-bookmark-fill"></i> Сохранённые статьи</h4>
                        <div id="savedArticles"></div>
                        <div id="noSavedArticles" class="text-muted text-center py-4" style="display: none;">
                            <i class="bi bi-bookmark" style="font-size: 48px;"></i>
                            <p>У вас пока нет сохранённых статей</p>
                            <a href="#news" class="btn btn-primary">Перейти к новостям</a>
                        </div>
                    </div>
                    <div class="profile-section">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h4 class="mb-0"><i class="bi bi-journal-text"></i> Журнал настроения</h4>
                            <div>
                                <button class="btn btn-outline-primary btn-sm" data-bs-toggle="modal" data-bs-target="#journalModal">
                                    <i class="bi bi-plus"></i> Добавить
                                </button>
                                <button class="btn btn-outline-secondary btn-sm" onclick="exportJournal()">
                                    <i class="bi bi-download"></i> Экспорт
                                </button>
                            </div>
                        </div>
                        <div id="moodJournalEntries"></div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderSpecialistDashboard() {
    if (!currentUser || currentUser.role !== 'specialist') return '';
    
    return `
        <div class="container py-5">
            <h1 class="mb-4">Кабинет специалиста</h1>
            <p class="lead">Добро пожаловать, ${currentUser.name}!</p>
            <div class="row">
                <div class="col-md-6">
                    <div class="profile-section mb-4">
                        <h4><i class="bi bi-chat-dots"></i> Активные чаты</h4>
                        <div id="specialistChats"></div>
                    </div>
                    <div class="profile-section mb-4">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h4 class="mb-0"><i class="bi bi-journal-text"></i> Заметки</h4>
                            <button class="btn btn-sm btn-outline-primary" onclick="addSpecialistNote()">
                                <i class="bi bi-plus"></i>
                            </button>
                        </div>
                        <div id="specialistNotes"></div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="profile-section mb-4">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h4 class="mb-0"><i class="bi bi-calendar-check"></i> Сессии</h4>
                            <button class="btn btn-sm btn-outline-primary" onclick="addSpecialistSession()">
                                <i class="bi bi-plus"></i>
                            </button>
                        </div>
                        <div id="specialistSessions"></div>
                    </div>
                    <div class="profile-section mb-4">
                        <h4><i class="bi bi-calendar-event"></i> Мои события</h4>
                        <div id="specialistEvents"></div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderAdminDashboard() {
    if (!currentUser || currentUser.role !== 'admin') return '';
    
    return `
        <div class="container py-5">
            <h1 class="mb-4">Админ-панель</h1>
            <div class="row mb-4" id="adminStats"></div>
            <div class="row">
                <div class="col-md-6">
                    <div class="profile-section mb-4">
                        <h4><i class="bi bi-newspaper"></i> Популярные статьи</h4>
                        <div id="adminPopularArticles"></div>
                    </div>
                    <div class="profile-section mb-4">
                        <h4><i class="bi bi-eye"></i> Просмотры страниц</h4>
                        <div id="adminPageViews"></div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="profile-section mb-4">
                        <h4><i class="bi bi-person-badge"></i> Популярные специалисты</h4>
                        <div id="adminPopularSpecialists"></div>
                    </div>
                    <div class="profile-section mb-4">
                        <h4><i class="bi bi-calendar-event"></i> Популярные события</h4>
                        <div id="adminPopularEvents"></div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ========================================
// ЗАГРУЗКА КОНТЕНТА
// ========================================
function loadSpecialistsPage() {
    const urlParams = new URLSearchParams(location.hash.split('?')[1] || '');
    const filterParam = urlParams.get('filter') || 'all';
    
    const container = document.getElementById('specialistsFilters');
    if (container) {
        container.innerHTML = `
            <button class="btn btn-outline-primary filter-btn ${filterParam === 'all' ? 'active' : ''}" data-filter="all">Все</button>
            <button class="btn btn-outline-primary filter-btn ${filterParam === 'psychologist' ? 'active' : ''}" data-filter="psychologist">
                <i class="bi bi-heart"></i> Психологи
            </button>
            <button class="btn btn-outline-primary filter-btn ${filterParam === 'lawyer' ? 'active' : ''}" data-filter="lawyer">
                <i class="bi bi-briefcase"></i> Юристы
            </button>
            <button class="btn btn-outline-success filter-btn ${filterParam === 'online' ? 'active' : ''}" data-filter="online">
                <i class="bi bi-circle-fill online-indicator"></i> Онлайн
            </button>
        `;
        
        container.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const filter = this.dataset.filter;
                container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                renderSpecialistsGrid(filter);
            });
        });
    }
    
    renderSpecialistsGrid(filterParam);
}

function renderSpecialistsGrid(filter) {
    const container = document.getElementById('specialistsGrid');
    if (!container) return;
    
    let filtered = getSpecialistsList();
    
    if (filter === 'online') {
        filtered = filtered.filter(s => s.online);
    } else if (filter && filter !== 'all') {
        filtered = filtered.filter(s => s.specialization === filter);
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

function showSpecialistModal(id) {
    const specialist = getSpecialistById(id);
    if (!specialist) return;
    
    let modal = document.getElementById('specialistModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.id = 'specialistModal';
        modal.tabIndex = -1;
        modal.innerHTML = `
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title" id="specialistModalName"></h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body" id="specialistModalBody"></div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-primary" id="contactSpecialistBtn">
                            <i class="bi bi-chat-dots"></i> Связаться анонимно
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    document.getElementById('specialistModalName').textContent = specialist.name;
    document.getElementById('specialistModalBody').innerHTML = `
        <div class="text-center mb-3">
            <i class="bi bi-person-circle" style="font-size: 64px; color: var(--accent);"></i>
        </div>
        <p><strong>Специализация:</strong> ${specialist.specializationName}</p>
        <p><strong>Опыт:</strong> ${specialist.experience}</p>
        <p><strong>Образование:</strong> ${specialist.education}</p>
        <p><strong>Методы работы:</strong> ${specialist.methods}</p>
        <p><strong>График:</strong> ${specialist.schedule}</p>
        <p>${specialist.description}</p>
        <p class="mt-3">${specialist.online ? '<span class="badge bg-success">Сейчас онлайн</span>' : '<span class="badge bg-secondary">Офлайн</span>'}</p>
    `;
    
    document.getElementById('contactSpecialistBtn').onclick = function() {
        const bsModal = bootstrap.Modal.getInstance(modal);
        bsModal.hide();
        openChatWithSpecialist(id);
    };
    
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
}

function loadNewsPageContent() {
    const urlParams = new URLSearchParams(location.hash.split('?')[1] || '');
    const searchQuery = urlParams.get('search') || '';
    
    const searchInput = document.getElementById('newsSearchInput');
    if (searchInput) {
        searchInput.value = searchQuery;
        searchInput.addEventListener('input', function() {
            filterNewsGrid(this.value);
        });
    }
    
    filterNewsGrid(searchQuery);
}

function filterNewsGrid(query) {
    const container = document.getElementById('newsGrid');
    if (!container) return;
    
    let news = getNewsList();
    
    if (query) {
        news = news.filter(n => 
            n.title.toLowerCase().includes(query.toLowerCase()) ||
            n.preview.toLowerCase().includes(query.toLowerCase())
        );
    }
    
    const savedNews = currentUser ? (currentUser.savedNews || []) : [];
    
    container.innerHTML = news.map(item => {
        const isSaved = savedNews.includes(item.id);
        const iconClass = isSaved ? 'bi-bookmark-fill saved' : 'bi-bookmark';
        return `
            <div class="col-md-6">
                <div class="news-card" onclick="openNewsModal(${item.id})" style="cursor: pointer;">
                    <div class="card-body">
                        <h5 class="card-title">${item.title}</h5>
                        <p class="card-text">${item.preview}</p>
                        <div class="d-flex justify-content-between align-items-center">
                            <small class="text-muted">${item.date}</small>
                            <i class="bi ${iconClass} btn-bookmark" 
                               data-news-id="${item.id}" 
                               onclick="toggleBookmark(event, this)"></i>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function openNewsModal(newsId) {
    const news = getNewsById(newsId);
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
            <i class="bi bi-bookmark btn-bookmark" data-news-id="${news.id}" onclick="toggleBookmark(event, this)"></i>
        </div>
    `;
    
    const savedNews = currentUser ? (currentUser.savedNews || []) : [];
    const bookmarkIcon = modal.querySelector('.btn-bookmark');
    if (savedNews.includes(newsId)) {
        bookmarkIcon.classList.add('saved', 'bi-bookmark-fill');
        bookmarkIcon.classList.remove('bi-bookmark');
    }
    
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
}

function loadContactsPageContent() {
    const container = document.getElementById('contactsContainer');
    if (!container) return;
    
    const centers = getCentersList();
    
    container.innerHTML = centers.map(center => `
        <div class="col-md-6">
            <div class="contact-card">
                <div class="d-flex align-items-center mb-3">
                    <i class="bi bi-building fs-3 me-3" style="color: var(--accent);"></i>
                    <h4 class="mb-0">${center.name}</h4>
                </div>
                <p><i class="bi bi-telephone-fill"></i> <strong>${center.phone}</strong></p>
                <p><i class="bi bi-globe"></i> <a href="${center.website}" target="_blank">${center.website.replace('https://', '')}</a></p>
                <p><i class="bi bi-clock"></i> ${center.hours}</p>
                <p class="mt-2">${center.description}</p>
                <div class="mt-3">
                    <a href="${center.website}" target="_blank" class="btn btn-outline-primary btn-sm">
                        <i class="bi bi-box-arrow-up-right"></i> Перейти на сайт
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

function loadProfilePage() {
    const savedNewsIds = currentUser?.savedNews || [];
    const savedNewsList = getNewsList().filter(news => savedNewsIds.includes(news.id));
    
    const savedArticles = document.getElementById('savedArticles');
    const noSavedArticles = document.getElementById('noSavedArticles');
    
    if (savedArticles && noSavedArticles) {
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
    }
}

function loadChecklistPage() {
    const savedState = JSON.parse(localStorage.getItem('checklistState')) || {};
    
    function renderGroup(containerId, items) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = items.map(item => {
            const isChecked = savedState[item.id] || false;
            return `
                <div class="checklist-item">
                    <div class="form-check">
                        <input class="form-check-input checklist-checkbox" type="checkbox" 
                               id="${item.id}" ${isChecked ? 'checked' : ''}>
                        <label class="form-check-label" for="${item.id}">${item.name}</label>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    renderGroup('documentsList', checklistTemplate.documents);
    renderGroup('moneyList', checklistTemplate.money);
    renderGroup('itemsList', checklistTemplate.items);
    renderGroup('childrenList', checklistTemplate.children);
    
    document.querySelectorAll('.checklist-checkbox').forEach(cb => {
        cb.addEventListener('change', function() {
            saveChecklistState();
            updateChecklistProgress();
        });
    });
    
    updateChecklistProgress();
}

function saveChecklistState() {
    const state = {};
    document.querySelectorAll('.checklist-checkbox').forEach(cb => {
        state[cb.id] = cb.checked;
    });
    localStorage.setItem('checklistState', JSON.stringify(state));
}

function updateChecklistProgress() {
    const checkboxes = document.querySelectorAll('.checklist-checkbox');
    const total = checkboxes.length;
    if (total === 0) return;
    
    const checked = Array.from(checkboxes).filter(cb => cb.checked).length;
    const percentage = Math.round((checked / total) * 100);
    
    const progressBar = document.getElementById('checklistProgress');
    const progressText = document.getElementById('progressText');
    
    if (progressBar && progressText) {
        progressBar.style.width = percentage + '%';
        progressText.textContent = percentage + '% собрано';
    }
}

function markAllCollected() {
    document.querySelectorAll('.checklist-checkbox').forEach(cb => cb.checked = true);
    saveChecklistState();
    updateChecklistProgress();
}

function resetChecklist() {
    if (confirm('Сбросить все отметки?')) {
        document.querySelectorAll('.checklist-checkbox').forEach(cb => cb.checked = false);
        saveChecklistState();
        updateChecklistProgress();
    }
}

function printChecklist() {
    window.print();
}

function loadMoodJournal() {
    const container = document.getElementById('moodJournalEntries');
    if (!container || !currentUser) return;
    
    const entries = currentUser.moodJournal || [];
    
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
    if (!currentUser) return;
    
    const text = document.getElementById('journalText')?.value.trim();
    const mood = document.getElementById('journalMood')?.value;
    
    if (!text) {
        alert('Введите текст записи');
        return;
    }
    
    if (!currentUser.moodJournal) currentUser.moodJournal = [];
    
    const entry = {
        id: Date.now(),
        date: new Date().toLocaleString('ru-RU'),
        text: text,
        mood: mood || '😐'
    };
    
    currentUser.moodJournal.push(entry);
    
    if (usersDB[currentUser.email]) {
        usersDB[currentUser.email].moodJournal = currentUser.moodJournal;
        saveAllData();
    }
    
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    document.getElementById('journalText').value = '';
    loadMoodJournal();
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('journalModal'));
    if (modal) modal.hide();
}

function deleteJournalEntry(id) {
    if (!currentUser) return;
    if (!confirm('Удалить эту запись?')) return;
    
    currentUser.moodJournal = currentUser.moodJournal.filter(e => e.id !== id);
    
    if (usersDB[currentUser.email]) {
        usersDB[currentUser.email].moodJournal = currentUser.moodJournal;
        saveAllData();
    }
    
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    loadMoodJournal();
}

function exportJournal() {
    if (!currentUser) return;
    
    const entries = currentUser.moodJournal || [];
    let text = 'ЖУРНАЛ НАСТРОЕНИЯ (ТыПрава)\n';
    text += '='.repeat(40) + '\n\n';
    
    entries.reverse().forEach(entry => {
        text += `[${entry.date}] ${entry.mood}\n`;
        text += `${entry.text}\n`;
        text += '-'.repeat(30) + '\n';
    });
    
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mood_journal_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

// ========================================
// ЗАГРУЗКА СОБЫТИЙ
// ========================================
function loadEvents() {
    const container = document.getElementById('eventsFilters');
    if (container) {
        container.innerHTML = `
            <button class="btn btn-outline-primary filter-btn active" data-filter="all">Все</button>
            <button class="btn btn-outline-primary filter-btn" data-filter="online">
                <i class="bi bi-camera-video"></i> Онлайн
            </button>
            <button class="btn btn-outline-primary filter-btn" data-filter="offline">
                <i class="bi bi-people"></i> Очные
            </button>
        `;
        
        container.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                renderEventsGrid(this.dataset.filter);
            });
        });
    }
    
    renderEventsGrid('all');
}

function renderEventsGrid(filter) {
    const container = document.getElementById('eventsGrid');
    if (!container) return;
    
    let events = getEventsList();
    
    if (filter === 'online') {
        events = events.filter(e => e.type === 'online');
    } else if (filter === 'offline') {
        events = events.filter(e => e.type === 'offline');
    }
    
    events.sort((a, b) => {
        const dateA = parseDate(a.date);
        const dateB = parseDate(b.date);
        return dateA - dateB;
    });
    
    if (events.length === 0) {
        container.innerHTML = `
            <div class="col-12">
                <div class="text-center py-5">
                    <i class="bi bi-calendar-x" style="font-size: 48px; color: var(--text-secondary);"></i>
                    <p class="mt-3 text-muted">Нет предстоящих событий</p>
                </div>
            </div>
        `;
        return;
    }
    
    const isRegistered = (eventId) => {
        if (!currentUser) return false;
        return currentUser.registeredEvents && currentUser.registeredEvents.includes(eventId);
    };
    
    container.innerHTML = events.map(event => {
        const registered = isRegistered(event.id);
        const available = event.currentParticipants < event.maxParticipants;
        const spotsLeft = event.maxParticipants - event.currentParticipants;
        
        return `
            <div class="col-md-6 col-lg-4">
                <div class="event-card" onclick="openEventModal(${event.id})">
                    <div class="event-type-badge ${event.type}">
                        ${event.type === 'online' ? '<i class="bi bi-camera-video"></i> Онлайн' : '<i class="bi bi-people"></i> Очно'}
                    </div>
                    <h5 class="event-title">${event.title}</h5>
                    <div class="event-meta">
                        <p><i class="bi bi-calendar"></i> ${event.date} в ${event.time}</p>
                        <p><i class="bi bi-person"></i> ${event.specialistName}</p>
                        <p><i class="bi bi-people-fill"></i> ${event.currentParticipants} / ${event.maxParticipants} участников</p>
                    </div>
                    <div class="event-progress mb-3">
                        <div class="progress" style="height: 6px;">
                            <div class="progress-bar ${available ? 'bg-success' : 'bg-danger'}" 
                                 style="width: ${(event.currentParticipants / event.maxParticipants) * 100}%"></div>
                        </div>
                        <small class="text-muted">${available ? `Осталось ${spotsLeft} мест` : 'Мест нет'}</small>
                    </div>
                    <div class="d-flex justify-content-between align-items-center">
                        <span class="event-status ${available ? 'available' : 'full'}">
                            ${available ? 'Идёт набор' : 'Группа заполнена'}
                        </span>
                        ${registered ? 
                            '<span class="badge bg-success"><i class="bi bi-check-circle"></i> Вы записаны</span>' : 
                            `<button class="btn btn-sm ${available ? 'btn-primary' : 'btn-secondary'}" 
                                     ${!available ? 'disabled' : ''} 
                                     onclick="event.stopPropagation(); registerForEvent(${event.id})">
                                <i class="bi bi-pencil"></i> Записаться
                            </button>`
                        }
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function parseDate(dateStr) {
    const parts = dateStr.split('.');
    return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
}

function openEventModal(eventId) {
    const event = getEventById(eventId);
    if (!event) return;
    
    let modal = document.getElementById('eventModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.id = 'eventModal';
        modal.tabIndex = -1;
        modal.innerHTML = `
            <div class="modal-dialog modal-lg modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title" id="eventModalTitle"></h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body" id="eventModalBody"></div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Закрыть</button>
                        <button type="button" class="btn btn-primary" id="eventRegisterBtn">Записаться</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    const available = event.currentParticipants < event.maxParticipants;
    const registered = currentUser && currentUser.registeredEvents && currentUser.registeredEvents.includes(eventId);
    const spotsLeft = event.maxParticipants - event.currentParticipants;
    
    document.getElementById('eventModalTitle').textContent = event.title;
    document.getElementById('eventModalBody').innerHTML = `
        <div class="row">
            <div class="col-md-8">
                <p><i class="bi bi-calendar"></i> <strong>Дата и время:</strong> ${event.date} в ${event.time}</p>
                <p><i class="bi bi-person"></i> <strong>Ведущий:</strong> ${event.specialistName}</p>
                <p><i class="bi bi-${event.type === 'online' ? 'camera-video' : 'geo-alt'}"></i> 
                   <strong>Формат:</strong> ${event.type === 'online' ? 'Онлайн' : 'Очно'}</p>
                ${event.type === 'online' ? 
                    `<p><i class="bi bi-link"></i> <strong>Платформа:</strong> ${event.platform}</p>` : 
                    `<p><i class="bi bi-building"></i> <strong>Адрес:</strong> ${event.location}</p>`
                }
                <hr>
                <h6>Описание</h6>
                <p>${event.description}</p>
            </div>
            <div class="col-md-4">
                <div class="event-stats-card">
                    <h6>Участники</h6>
                    <div class="display-4 mb-2">${event.currentParticipants}/${event.maxParticipants}</div>
                    <div class="progress mb-3" style="height: 10px;">
                        <div class="progress-bar ${available ? 'bg-success' : 'bg-danger'}" 
                             style="width: ${(event.currentParticipants / event.maxParticipants) * 100}%"></div>
                    </div>
                    ${available ? 
                        `<p class="text-success"><i class="bi bi-check-circle"></i> Осталось ${spotsLeft} мест</p>` : 
                        '<p class="text-danger"><i class="bi bi-x-circle"></i> Мест нет</p>'
                    }
                </div>
            </div>
        </div>
    `;
    
    const registerBtn = document.getElementById('eventRegisterBtn');
    if (registered) {
        registerBtn.textContent = 'Вы записаны';
        registerBtn.disabled = true;
        registerBtn.className = 'btn btn-success';
    } else if (!available) {
        registerBtn.textContent = 'Мест нет';
        registerBtn.disabled = true;
        registerBtn.className = 'btn btn-secondary';
    } else {
        registerBtn.textContent = 'Записаться';
        registerBtn.disabled = false;
        registerBtn.className = 'btn btn-primary';
        registerBtn.onclick = () => {
            registerForEvent(eventId);
            const bsModal = bootstrap.Modal.getInstance(modal);
            bsModal.hide();
        };
    }
    
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
}

function registerForEvent(eventId) {
    if (!currentUser) {
        alert('Для записи на событие необходимо войти');
        new bootstrap.Modal(document.getElementById('loginModal')).show();
        return;
    }
    
    const event = getEventById(eventId);
    if (!event) return;
    
    if (event.currentParticipants >= event.maxParticipants) {
        alert('К сожалению, мест больше нет');
        return;
    }
    
    if (currentUser.registeredEvents && currentUser.registeredEvents.includes(eventId)) {
        alert('Вы уже записаны на это событие');
        return;
    }
    
    if (!currentUser.registeredEvents) {
        currentUser.registeredEvents = [];
    }
    currentUser.registeredEvents.push(eventId);
    
    event.currentParticipants++;
    
    if (usersDB[currentUser.email]) {
        usersDB[currentUser.email].registeredEvents = currentUser.registeredEvents;
    }
    eventsData[eventId] = event;
    
    saveAllData();
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    renderEventsGrid(document.querySelector('#eventsFilters .filter-btn.active')?.dataset.filter || 'all');
    
    alert(`Вы успешно записаны на "${event.title}"!`);
}

// Добавь в экспорт


// ========================================
// ЭКСПОРТ
// ========================================
window.navigateTo = navigateTo;
window.showSpecialistModal = showSpecialistModal;
window.openNewsModal = openNewsModal;
window.markAllCollected = markAllCollected;
window.resetChecklist = resetChecklist;
window.printChecklist = printChecklist;
window.addJournalEntry = addJournalEntry;
window.deleteJournalEntry = deleteJournalEntry;
window.exportJournal = exportJournal;
window.updateAuthUI = updateAuthUI;
window.openEventModal = openEventModal;
window.registerForEvent = registerForEvent;