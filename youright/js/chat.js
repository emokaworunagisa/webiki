// ========================================
// ЧАТ «ТыПрава»
// ========================================

let currentSpecialistChatId = null;

function initChat() {
    const chatButton = document.getElementById('chatWidgetButton');
    const sendBtn = document.getElementById('sendMessageBtn');
    const chatInput = document.getElementById('chatInput');
    
    if (chatButton) {
        chatButton.addEventListener('click', function() {
            openChat();
        });
    }
    
    if (sendBtn && chatInput) {
        sendBtn.addEventListener('click', sendChatMessage);
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') sendChatMessage();
        });
        
        document.querySelectorAll('.quick-reply').forEach(btn => {
            btn.addEventListener('click', function() {
                chatInput.value = this.dataset.message;
                sendChatMessage();
            });
        });
    }
}

function openChat() {
    currentSpecialistChatId = null;
    updateChatHeader(null);
    
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        chatMessages.innerHTML = `
            <div class="message operator">
                <div class="message-content">
                    Здравствуйте. Вы в безопасном пространстве. Я здесь, чтобы выслушать и помочь.
                </div>
                <small>Оператор</small>
            </div>
        `;
    }
    
    const chatOffcanvas = new bootstrap.Offcanvas(document.getElementById('chatOffcanvas'));
    chatOffcanvas.show();
}

function openChatWithSpecialist(specialistId) {
    currentSpecialistChatId = specialistId;
    updateChatHeader(specialistId);
    
    const messages = document.getElementById('chatMessages');
    const specialist = getSpecialistById(specialistId);
    
    if (messages && specialist) {
        const responses = specialistResponses[specialistId] || operatorResponses;
        const greeting = responses[0];
        
        messages.innerHTML = `
            <div class="message operator">
                <div class="message-content">
                    ${greeting}
                </div>
                <small>${specialist.name} · ${specialist.specializationName}</small>
            </div>
        `;
    }
    
    const chatOffcanvas = new bootstrap.Offcanvas(document.getElementById('chatOffcanvas'));
    chatOffcanvas.show();
}

function updateChatHeader(specialistId) {
    const chatTitle = document.getElementById('chatOffcanvasTitle');
    if (!chatTitle) return;
    
    if (specialistId) {
        const specialist = getSpecialistById(specialistId);
        if (specialist) {
            chatTitle.innerHTML = `
                <i class="bi bi-shield-check"></i> 
                Чат с ${specialist.name} 
                <span class="badge ${specialist.online ? 'bg-success' : 'bg-secondary'} ms-2">
                    ${specialist.online ? 'Онлайн' : 'Офлайн'}
                </span>
            `;
        }
    } else {
        chatTitle.innerHTML = `<i class="bi bi-shield-check"></i> Анонимный чат`;
    }
}

function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const messages = document.getElementById('chatMessages');
    const message = input.value.trim();
    
    if (!message) return;
    
    messages.innerHTML += `
        <div class="message user">
            <div class="message-content">${escapeHtml(message)}</div>
            <small>${currentUser ? currentUser.name : 'Вы'}</small>
        </div>
    `;
    
    input.value = '';
    messages.scrollTop = messages.scrollHeight;
    
    setTimeout(() => {
        let responseText;
        let senderName = 'Оператор';
        let senderTitle = '';
        
        if (currentSpecialistChatId) {
            const specialist = getSpecialistById(currentSpecialistChatId);
            if (specialist) {
                const responses = specialistResponses[currentSpecialistChatId] || operatorResponses;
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
                <div class="message-content">${responseText}</div>
                <small>${senderName}${senderTitle ? ' · ' + senderTitle : ''}</small>
            </div>
        `;
        messages.scrollTop = messages.scrollHeight;
    }, 1000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

window.initChat = initChat;
window.openChat = openChat;
window.openChatWithSpecialist = openChatWithSpecialist;