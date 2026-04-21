// ========================================
// КАБИНЕТ СПЕЦИАЛИСТА «ТыПрава»
// ========================================

// ========================================
// 1. ЗАГРУЗКА КАБИНЕТА
// ========================================
function loadSpecialistDashboardContent() {
    if (!currentUser || currentUser.role !== 'specialist') {
        location.hash = 'home';
        return;
    }
    
    renderSpecialistChats();
    renderSpecialistNotes();
    renderSpecialistSessions();
    renderSpecialistMyEvents();
}

// ========================================
// 2. ЧАТЫ С ПОЛЬЗОВАТЕЛЯМИ
// ========================================
function renderSpecialistChats() {
    const container = document.getElementById('specialistChats');
    if (!container) return;
    
    const userData = usersDB[currentUser.email];
    const chats = userData.chats || [];
    
    container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h4><i class="bi bi-chat-dots"></i> Активные чаты</h4>
            <span class="badge bg-primary">${chats.length}</span>
        </div>
        ${chats.length === 0 ? 
            '<p class="text-muted">Нет активных чатов</p>' :
            `<div class="chats-list">
                ${chats.map(chat => `
                    <div class="chat-item p-3 border rounded mb-2" onclick="openChatWithUser('${chat.userId}')" style="cursor: pointer;">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <strong>${chat.userName}</strong>
                                ${chat.unread > 0 ? `<span class="badge bg-danger ms-2">${chat.unread}</span>` : ''}
                            </div>
                            <small class="text-muted">${chat.lastActive || ''}</small>
                        </div>
                        <p class="mb-0 text-muted small">${chat.lastMessage || 'Нет сообщений'}</p>
                    </div>
                `).join('')}
            </div>`
        }
    `;
}

function openChatWithUser(userId) {
    // Устанавливаем чат с конкретным пользователем
    currentChatUserId = userId;
    
    const chatOffcanvas = new bootstrap.Offcanvas(document.getElementById('chatOffcanvas'));
    
    // Обновляем заголовок чата
    const user = usersDB[userId];
    if (user) {
        document.getElementById('chatOffcanvasTitle').innerHTML = `
            <i class="bi bi-chat-dots"></i> Чат с ${user.name}
        `;
    }
    
    // Загружаем историю чата
    loadChatHistory(userId);
    
    chatOffcanvas.show();
}

function loadChatHistory(userId) {
    const messages = document.getElementById('chatMessages');
    if (!messages) return;
    
    // Здесь можно загрузить сохранённую историю из localStorage
    const chatKey = `chat_${currentUser.email}_${userId}`;
    const history = JSON.parse(localStorage.getItem(chatKey)) || [];
    
    if (history.length === 0) {
        messages.innerHTML = `
            <div class="message operator">
                <div class="message-content">
                    <i class="bi bi-chat-heart"></i> Начните диалог с пользователем
                </div>
                <small>Вы</small>
            </div>
        `;
    } else {
        messages.innerHTML = history.map(msg => `
            <div class="message ${msg.sender === currentUser.email ? 'user' : 'operator'}">
                <div class="message-content">${msg.text}</div>
                <small>${msg.sender === currentUser.email ? 'Вы' : msg.senderName}</small>
            </div>
        `).join('');
    }
}

// ========================================
// 3. ЗАМЕТКИ
// ========================================
function renderSpecialistNotes() {
    const container = document.getElementById('specialistNotes');
    if (!container) return;
    
    const userData = usersDB[currentUser.email];
    const notes = userData.notes || [];
    
    container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h4><i class="bi bi-journal-text"></i> Заметки</h4>
            <button class="btn btn-sm btn-outline-primary" onclick="addSpecialistNote()">
                <i class="bi bi-plus"></i> Добавить
            </button>
        </div>
        <div class="notes-list">
            ${notes.length === 0 ? 
                '<p class="text-muted">Нет заметок</p>' :
                notes.sort((a, b) => (b.done ? -1 : 1) || new Date(b.date) - new Date(a.date))
                    .map(note => `
                        <div class="note-item p-3 border rounded mb-2 ${note.done ? 'bg-light' : ''}">
                            <div class="d-flex align-items-start">
                                <div class="form-check me-2">
                                    <input class="form-check-input" type="checkbox" ${note.done ? 'checked' : ''} 
                                           onchange="toggleNoteDone(${note.id})">
                                </div>
                                <div class="flex-grow-1">
                                    <p class="mb-1 ${note.done ? 'text-decoration-line-through text-muted' : ''}">${note.text}</p>
                                    <small class="text-muted">${note.date}</small>
                                </div>
                                <button class="btn btn-sm btn-outline-danger" onclick="deleteSpecialistNote(${note.id})">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')
            }
        </div>
    `;
}

function addSpecialistNote() {
    const text = prompt('Введите текст заметки:');
    if (!text) return;
    
    const userData = usersDB[currentUser.email];
    if (!userData.notes) userData.notes = [];
    
    const newNote = {
        id: Date.now(),
        text: text,
        done: false,
        date: new Date().toLocaleDateString('ru-RU')
    };
    
    userData.notes.push(newNote);
    currentUser.notes = userData.notes;
    
    saveAllData();
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    renderSpecialistNotes();
}

function toggleNoteDone(noteId) {
    const userData = usersDB[currentUser.email];
    const note = userData.notes.find(n => n.id === noteId);
    if (note) {
        note.done = !note.done;
        currentUser.notes = userData.notes;
        saveAllData();
        sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
        renderSpecialistNotes();
    }
}

function deleteSpecialistNote(noteId) {
    if (!confirm('Удалить заметку?')) return;
    
    const userData = usersDB[currentUser.email];
    userData.notes = userData.notes.filter(n => n.id !== noteId);
    currentUser.notes = userData.notes;
    
    saveAllData();
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    renderSpecialistNotes();
}

// ========================================
// 4. ПРЕДСТОЯЩИЕ СЕССИИ
// ========================================
function renderSpecialistSessions() {
    const container = document.getElementById('specialistSessions');
    if (!container) return;
    
    const userData = usersDB[currentUser.email];
    const sessions = userData.sessions || [];
    
    // Сортируем по дате
    const sortedSessions = [...sessions].sort((a, b) => {
        return parseDate(a.date) - parseDate(b.date);
    });
    
    container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h4><i class="bi bi-calendar-check"></i> Предстоящие сессии</h4>
            <button class="btn btn-sm btn-outline-primary" onclick="addSpecialistSession()">
                <i class="bi bi-plus"></i> Добавить
            </button>
        </div>
        ${sortedSessions.length === 0 ? 
            '<p class="text-muted">Нет запланированных сессий</p>' :
            `<div class="sessions-list">
                ${sortedSessions.map(session => `
                    <div class="session-item p-3 border rounded mb-2">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <strong>${session.client}</strong>
                                <p class="mb-1"><i class="bi bi-calendar"></i> ${session.date} в ${session.time}</p>
                                <span class="badge ${session.type === 'online' ? 'bg-info' : 'bg-secondary'}">
                                    ${session.type === 'online' ? 'Онлайн' : 'Очно'}
                                </span>
                                <span class="badge ${session.status === 'confirmed' ? 'bg-success' : 'bg-warning'} ms-2">
                                    ${session.status === 'confirmed' ? 'Подтверждена' : 'Ожидает'}
                                </span>
                            </div>
                            <button class="btn btn-sm btn-outline-danger" onclick="deleteSpecialistSession(${session.id})">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>`
        }
    `;
}

function addSpecialistSession() {
    const client = prompt('Имя клиента:');
    if (!client) return;
    
    const date = prompt('Дата (ДД.ММ.ГГГГ):', new Date().toLocaleDateString('ru-RU'));
    if (!date) return;
    
    const time = prompt('Время (ЧЧ:ММ):', '14:00');
    if (!time) return;
    
    const type = confirm('Онлайн? (ОК - онлайн, Отмена - очно)') ? 'online' : 'offline';
    
    const userData = usersDB[currentUser.email];
    if (!userData.sessions) userData.sessions = [];
    
    const newSession = {
        id: Date.now(),
        client: client,
        date: date,
        time: time,
        type: type,
        status: 'pending'
    };
    
    userData.sessions.push(newSession);
    currentUser.sessions = userData.sessions;
    
    saveAllData();
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    renderSpecialistSessions();
}

function deleteSpecialistSession(sessionId) {
    if (!confirm('Удалить сессию?')) return;
    
    const userData = usersDB[currentUser.email];
    userData.sessions = userData.sessions.filter(s => s.id !== sessionId);
    currentUser.sessions = userData.sessions;
    
    saveAllData();
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    renderSpecialistSessions();
}

// ========================================
// 5. МОИ СОБЫТИЯ (КОТОРЫЕ ВЕДЁТ СПЕЦИАЛИСТ)
// ========================================
function renderSpecialistMyEvents() {
    const container = document.getElementById('specialistEvents');
    if (!container) return;
    
    const userData = usersDB[currentUser.email];
    const myEventIds = userData.myEvents || [];
    
    const myEvents = myEventIds
        .map(id => getEventById(id))
        .filter(e => e);
    
    container.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h4><i class="bi bi-calendar-event"></i> Мои события</h4>
        </div>
        ${myEvents.length === 0 ? 
            '<p class="text-muted">Вы пока не ведёте события</p>' :
            `<div class="events-list">
                ${myEvents.map(event => `
                    <div class="event-item p-3 border rounded mb-2">
                        <h6>${event.title}</h6>
                        <p class="mb-1"><i class="bi bi-calendar"></i> ${event.date} в ${event.time}</p>
                        <p class="mb-1"><i class="bi bi-people"></i> ${event.currentParticipants} / ${event.maxParticipants} участников</p>
                        <div class="progress mt-2" style="height: 6px;">
                            <div class="progress-bar bg-success" style="width: ${(event.currentParticipants / event.maxParticipants) * 100}%"></div>
                        </div>
                    </div>
                `).join('')}
            </div>`
        }
    `;
}

// ========================================
// 6. ЭКСПОРТ
// ========================================
window.loadSpecialistDashboardContent = loadSpecialistDashboardContent;
window.addSpecialistNote = addSpecialistNote;
window.toggleNoteDone = toggleNoteDone;
window.deleteSpecialistNote = deleteSpecialistNote;
window.addSpecialistSession = addSpecialistSession;
window.deleteSpecialistSession = deleteSpecialistSession;
window.openChatWithUser = openChatWithUser;