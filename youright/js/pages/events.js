// ========================================
// СТРАНИЦА СОБЫТИЙ «ТыПрава»
// ========================================

// ========================================
// 1. ЗАГРУЗКА СОБЫТИЙ
// ========================================
function loadEvents() {
    renderEventsFilters();
    renderEventsGrid();
}

function renderEventsFilters() {
    const container = document.getElementById('eventsFilters');
    if (!container) return;
    
    container.innerHTML = `
        <button class="btn btn-outline-primary filter-btn active" data-filter="all">Все</button>
        <button class="btn btn-outline-primary filter-btn" data-filter="online">
            <i class="bi bi-camera-video"></i> Онлайн
        </button>
        <button class="btn btn-outline-primary filter-btn" data-filter="offline">
            <i class="bi bi-people"></i> Очные
        </button>
        <button class="btn btn-outline-success filter-btn" data-filter="available">
            <i class="bi bi-check-circle"></i> Есть места
        </button>
    `;
    
    // Привязываем обработчики
    container.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            renderEventsGrid(this.dataset.filter);
        });
    });
}

function renderEventsGrid(filter = 'all') {
    const container = document.getElementById('eventsGrid');
    if (!container) return;
    
    let events = getEventsList();
    
    // Применяем фильтр
    if (filter === 'online') {
        events = events.filter(e => e.type === 'online');
    } else if (filter === 'offline') {
        events = events.filter(e => e.type === 'offline');
    } else if (filter === 'available') {
        events = events.filter(e => e.currentParticipants < e.maxParticipants);
    }
    
    // Сортируем по дате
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

// ========================================
// 2. МОДАЛЬНОЕ ОКНО СОБЫТИЯ
// ========================================
function openEventModal(eventId) {
    const event = getEventById(eventId);
    if (!event) return;
    
    // Создаём модальное окно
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

// ========================================
// 3. ЗАПИСЬ НА СОБЫТИЕ
// ========================================
function registerForEvent(eventId) {
    if (!currentUser) {
        alert('Для записи на событие необходимо войти');
        const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
        loginModal.show();
        return;
    }
    
    const event = getEventById(eventId);
    if (!event) return;
    
    if (event.currentParticipants >= event.maxParticipants) {
        alert('К сожалению, мест больше нет');
        return;
    }
    
    // Проверяем, не записан ли уже
    if (currentUser.registeredEvents && currentUser.registeredEvents.includes(eventId)) {
        alert('Вы уже записаны на это событие');
        return;
    }
    
    // Добавляем запись
    if (!currentUser.registeredEvents) {
        currentUser.registeredEvents = [];
    }
    currentUser.registeredEvents.push(eventId);
    
    // Увеличиваем счётчик участников
    event.currentParticipants++;
    
    // Сохраняем в базе
    if (usersDB[currentUser.email]) {
        usersDB[currentUser.email].registeredEvents = currentUser.registeredEvents;
    }
    eventsData[eventId] = event;
    
    saveAllData();
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Отслеживаем для метрик
    trackEventRegistration(eventId);
    
    // Обновляем страницу
    renderEventsGrid();
    
    alert(`Вы успешно записаны на "${event.title}"!`);
    
    // Если онлайн — показываем ссылку
    if (event.type === 'online' && event.link) {
        setTimeout(() => {
            if (confirm('Открыть ссылку на Zoom?')) {
                window.open(event.link, '_blank');
            }
        }, 500);
    }
}

// ========================================
// 4. МОИ СОБЫТИЯ (для профиля)
// ========================================
function renderMyEvents() {
    const container = document.getElementById('myEventsList');
    if (!container) return;
    
    if (!currentUser || !currentUser.registeredEvents || currentUser.registeredEvents.length === 0) {
        container.innerHTML = '<p class="text-muted">Вы пока не записаны ни на одно событие</p>';
        return;
    }
    
    const myEvents = currentUser.registeredEvents
        .map(id => getEventById(id))
        .filter(e => e)
        .sort((a, b) => parseDate(a.date) - parseDate(b.date));
    
    container.innerHTML = myEvents.map(event => `
        <div class="my-event-item mb-3 p-3 border rounded">
            <div class="d-flex justify-content-between align-items-start">
                <div>
                    <h6>${event.title}</h6>
                    <p class="mb-1"><i class="bi bi-calendar"></i> ${event.date} в ${event.time}</p>
                    <p class="mb-1"><i class="bi bi-person"></i> ${event.specialistName}</p>
                    <span class="badge ${event.type === 'online' ? 'bg-info' : 'bg-secondary'}">
                        ${event.type === 'online' ? 'Онлайн' : 'Очно'}
                    </span>
                </div>
                ${event.type === 'online' ? 
                    `<a href="${event.link}" target="_blank" class="btn btn-sm btn-outline-primary">
                        <i class="bi bi-link"></i> Подключиться
                    </a>` : ''
                }
            </div>
        </div>
    `).join('');
}

// ========================================
// 5. ЭКСПОРТ
// ========================================
window.loadEvents = loadEvents;
window.openEventModal = openEventModal;
window.registerForEvent = registerForEvent;
window.renderMyEvents = renderMyEvents;