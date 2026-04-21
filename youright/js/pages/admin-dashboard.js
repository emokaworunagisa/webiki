// ========================================
// АДМИН-ПАНЕЛЬ «ТыПрава»
// ========================================

// ========================================
// 1. ЗАГРУЗКА АДМИН-ПАНЕЛИ
// ========================================
function loadAdminDashboardContent() {
    if (!currentUser || currentUser.role !== 'admin') {
        location.hash = 'home';
        return;
    }
    
    renderAdminStats();
    renderPopularArticles();
    renderPopularSpecialists();
    renderPopularEvents();
    renderPageViews();
    renderDailyVisitors();
}

// ========================================
// 2. СТАТИСТИКА (ВЕРХНИЕ КАРТОЧКИ)
// ========================================
function renderAdminStats() {
    const container = document.getElementById('adminStats');
    if (!container) return;
    
    const totalUsers = adminMetrics.usersCount.total;
    const totalSpecialists = adminMetrics.usersCount.specialists;
    const totalArticles = Object.keys(newsData).length;
    const totalEvents = Object.keys(eventsData).length;
    const totalConsultations = adminMetrics.popularSpecialists.reduce((sum, s) => sum + s.consultations, 0);
    
    container.innerHTML = `
        <div class="col-md-3 col-6 mb-3">
            <div class="stat-card">
                <i class="bi bi-people"></i>
                <h3>${totalUsers}</h3>
                <p>Пользователей</p>
                <small>${adminMetrics.usersCount.users} обычных, ${totalSpecialists} специалистов</small>
            </div>
        </div>
        <div class="col-md-3 col-6 mb-3">
            <div class="stat-card">
                <i class="bi bi-chat-dots"></i>
                <h3>${totalConsultations}</h3>
                <p>Консультаций</p>
                <small>Всего обращений к специалистам</small>
            </div>
        </div>
        <div class="col-md-3 col-6 mb-3">
            <div class="stat-card">
                <i class="bi bi-newspaper"></i>
                <h3>${totalArticles}</h3>
                <p>Статей</p>
                <small>${getTotalArticleViews()} просмотров</small>
            </div>
        </div>
        <div class="col-md-3 col-6 mb-3">
            <div class="stat-card">
                <i class="bi bi-calendar-event"></i>
                <h3>${totalEvents}</h3>
                <p>Событий</p>
                <small>${getTotalEventParticipants()} участников</small>
            </div>
        </div>
    `;
}

function getTotalArticleViews() {
    return Object.values(newsData).reduce((sum, news) => sum + (news.views || 0), 0);
}

function getTotalEventParticipants() {
    return Object.values(eventsData).reduce((sum, event) => sum + event.currentParticipants, 0);
}

// ========================================
// 3. ПОПУЛЯРНЫЕ СТАТЬИ
// ========================================
function renderPopularArticles() {
    const container = document.getElementById('adminPopularArticles');
    if (!container) return;
    
    const articles = [...adminMetrics.popularArticles]
        .sort((a, b) => b.views - a.views)
        .slice(0, 5);
    
    container.innerHTML = `
        <h4><i class="bi bi-newspaper"></i> Популярные статьи</h4>
        <div class="popular-list">
            ${articles.map((article, index) => `
                <div class="popular-item d-flex align-items-center mb-3">
                    <div class="popular-rank">#${index + 1}</div>
                    <div class="flex-grow-1 ms-3">
                        <div class="d-flex justify-content-between">
                            <span>${article.title}</span>
                            <strong>${article.views}</strong>
                        </div>
                        <div class="progress" style="height: 4px;">
                            <div class="progress-bar" style="width: ${(article.views / articles[0].views) * 100}%"></div>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// ========================================
// 4. ПОПУЛЯРНЫЕ СПЕЦИАЛИСТЫ
// ========================================
function renderPopularSpecialists() {
    const container = document.getElementById('adminPopularSpecialists');
    if (!container) return;
    
    const specialists = [...adminMetrics.popularSpecialists]
        .sort((a, b) => b.consultations - a.consultations)
        .slice(0, 5);
    
    container.innerHTML = `
        <h4><i class="bi bi-person-badge"></i> Популярные специалисты</h4>
        <div class="popular-list">
            ${specialists.map((s, index) => `
                <div class="popular-item d-flex align-items-center mb-3">
                    <div class="popular-rank">#${index + 1}</div>
                    <div class="flex-grow-1 ms-3">
                        <div class="d-flex justify-content-between">
                            <div>
                                <strong>${s.name}</strong>
                                <span class="badge bg-secondary ms-2">${s.specialization}</span>
                            </div>
                            <strong>${s.consultations}</strong>
                        </div>
                        <div class="progress" style="height: 4px;">
                            <div class="progress-bar bg-success" style="width: ${(s.consultations / specialists[0].consultations) * 100}%"></div>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// ========================================
// 5. ПОПУЛЯРНЫЕ СОБЫТИЯ
// ========================================
function renderPopularEvents() {
    const container = document.getElementById('adminPopularEvents');
    if (!container) return;
    
    const events = [...adminMetrics.popularEvents]
        .sort((a, b) => b.participants - a.participants)
        .slice(0, 5);
    
    container.innerHTML = `
        <h4><i class="bi bi-calendar-event"></i> Популярные события</h4>
        <div class="popular-list">
            ${events.map((e, index) => `
                <div class="popular-item d-flex align-items-center mb-3">
                    <div class="popular-rank">#${index + 1}</div>
                    <div class="flex-grow-1 ms-3">
                        <div class="d-flex justify-content-between">
                            <span>${e.title}</span>
                            <strong>${e.participants}</strong>
                        </div>
                        <div class="progress" style="height: 4px;">
                            <div class="progress-bar bg-warning" style="width: ${(e.participants / events[0].participants) * 100}%"></div>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// ========================================
// 6. ПРОСМОТРЫ СТРАНИЦ
// ========================================
function renderPageViews() {
    const container = document.getElementById('adminPageViews');
    if (!container) return;
    
    const pages = Object.entries(adminMetrics.pageViews)
        .sort((a, b) => b[1] - a[1]);
    
    const maxViews = pages[0] ? pages[0][1] : 1;
    
    const pageNames = {
        home: 'Главная',
        specialists: 'Специалисты',
        news: 'Новости',
        events: 'События',
        contacts: 'Контакты',
        checklist: 'Чек-лист',
        profile: 'Профиль'
    };
    
    container.innerHTML = `
        <h4><i class="bi bi-eye"></i> Просмотры страниц</h4>
        <div class="popular-list">
            ${pages.map(([page, views]) => `
                <div class="popular-item d-flex align-items-center mb-3">
                    <div class="flex-grow-1">
                        <div class="d-flex justify-content-between">
                            <span>${pageNames[page] || page}</span>
                            <strong>${views}</strong>
                        </div>
                        <div class="progress" style="height: 4px;">
                            <div class="progress-bar bg-info" style="width: ${(views / maxViews) * 100}%"></div>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// ========================================
// 7. ЕЖЕДНЕВНЫЕ ПОСЕТИТЕЛИ (ГРАФИК)
// ========================================
function renderDailyVisitors() {
    // Находим контейнер для графика (можно добавить в adminStats)
    const container = document.getElementById('adminStats');
    if (!container) return;
    
    const dates = Object.keys(adminMetrics.dailyVisitors).slice(-7);
    const values = dates.map(d => adminMetrics.dailyVisitors[d]);
    const maxValue = Math.max(...values, 1);
    
    // Добавляем график после карточек статистики
    const chartContainer = document.createElement('div');
    chartContainer.className = 'col-12 mt-4';
    chartContainer.id = 'dailyVisitorsChart';
    chartContainer.innerHTML = `
        <div class="profile-section">
            <h4><i class="bi bi-graph-up"></i> Посетители за последние 7 дней</h4>
            <div class="chart-container" style="padding: 20px 0;">
                <div class="chart-bars d-flex align-items-end" style="height: 150px; gap: 10px;">
                    ${dates.map((date, i) => `
                        <div class="chart-bar-container text-center flex-grow-1">
                            <div class="chart-bar bg-primary" 
                                 style="height: ${(values[i] / maxValue) * 100}%; 
                                        min-height: 4px;
                                        border-radius: 4px 4px 0 0;
                                        transition: height 0.3s;">
                            </div>
                            <div class="chart-value mt-2">${values[i]}</div>
                            <div class="chart-label text-muted small">${date.slice(0, 5)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    // Проверяем, нет ли уже графика
    const existingChart = document.getElementById('dailyVisitorsChart');
    if (existingChart) {
        existingChart.remove();
    }
    container.parentNode.appendChild(chartContainer);
}

// ========================================
// 8. ЭКСПОРТ ДАННЫХ
// ========================================
function exportAdminData() {
    const data = {
        metrics: adminMetrics,
        users: Object.keys(usersDB).length,
        specialists: Object.keys(specialistsData).length,
        news: Object.keys(newsData).length,
        events: Object.keys(eventsData).length,
        exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `typrava_metrics_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// ========================================
// 9. СБРОС МЕТРИК (ТОЛЬКО ДЛЯ АДМИНА)
// ========================================
function resetMetrics() {
    if (!confirm('Вы уверены? Все метрики будут сброшены.')) return;
    
    adminMetrics = {
        dailyVisitors: {},
        pageViews: {
            home: 0, specialists: 0, news: 0, events: 0, contacts: 0, checklist: 0, profile: 0
        },
        popularArticles: adminMetrics.popularArticles.map(a => ({ ...a, views: 0 })),
        popularSpecialists: adminMetrics.popularSpecialists.map(s => ({ ...s, consultations: 0 })),
        popularEvents: adminMetrics.popularEvents.map(e => ({ ...e, participants: 0 })),
        usersCount: adminMetrics.usersCount
    };
    
    localStorage.setItem('adminMetrics', JSON.stringify(adminMetrics));
    loadAdminDashboardContent();
    alert('Метрики сброшены');
}

// ========================================
// 10. ЭКСПОРТ
// ========================================
window.loadAdminDashboardContent = loadAdminDashboardContent;
window.exportAdminData = exportAdminData;
window.resetMetrics = resetMetrics;