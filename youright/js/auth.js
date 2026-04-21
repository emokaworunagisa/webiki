// ========================================
// АВТОРИЗАЦИЯ «ТыПрава» (УПРОЩЁННАЯ)
// ========================================

function initAuth() {
    const loginSubmitBtn = document.getElementById('loginSubmitBtn');
    if (loginSubmitBtn) {
        loginSubmitBtn.addEventListener('click', handleLogin);
    }
    
    const registerSubmitBtn = document.getElementById('registerSubmitBtn');
    if (registerSubmitBtn) {
        registerSubmitBtn.addEventListener('click', handleRegister);
    }
    
    const showRegisterLink = document.getElementById('showRegisterLink');
    if (showRegisterLink) {
        showRegisterLink.addEventListener('click', function(e) {
            e.preventDefault();
            const loginModal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
            loginModal.hide();
            const registerModal = new bootstrap.Modal(document.getElementById('registerModal'));
            registerModal.show();
        });
    }
}

function handleLogin() {
    const email = document.getElementById('loginEmail')?.value.trim().toLowerCase();
    const password = document.getElementById('loginPassword')?.value;
    const remember = document.getElementById('rememberMe')?.checked || false;
    
    if (!email || !password) {
        alert('Введите email и пароль');
        return;
    }
    
    const user = usersDB[email];
    
    if (!user || user.password !== password) {
        alert('Неверный email или пароль');
        return;
    }
    
    currentUser = { ...user };
    delete currentUser.password;
    
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    if (remember) {
        localStorage.setItem('rememberedEmail', email);
    }
    
    updateAuthUI();
    
    const loginModal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
    loginModal.hide();
    
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
    
    alert(`Добро пожаловать, ${user.name}!`);
}

function handleRegister() {
    const name = document.getElementById('registerName')?.value.trim();
    const email = document.getElementById('registerEmail')?.value.trim().toLowerCase();
    const password = document.getElementById('registerPassword')?.value;
    
    if (!name || !email || !password) {
        alert('Заполните все поля');
        return;
    }
    
    if (usersDB[email]) {
        alert('Пользователь с таким email уже существует');
        return;
    }
    
    const newUser = {
        email: email,
        password: password,
        role: 'user',
        name: name,
        avatar: null,
        registered: new Date().toLocaleDateString('ru-RU'),
        savedNews: [],
        moodJournal: []
    };
    
    usersDB[email] = newUser;
    saveAllData();
    
    adminMetrics.usersCount.total++;
    adminMetrics.usersCount.users++;
    localStorage.setItem('adminMetrics', JSON.stringify(adminMetrics));
    
    const registerModal = bootstrap.Modal.getInstance(document.getElementById('registerModal'));
    registerModal.hide();
    
    document.getElementById('registerName').value = '';
    document.getElementById('registerEmail').value = '';
    document.getElementById('registerPassword').value = '';
    
    alert('Регистрация успешна! Теперь вы можете войти.');
}

function logout() {
    currentUser = null;
    sessionStorage.removeItem('currentUser');
    updateAuthUI();
    location.hash = 'home';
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
        
        document.getElementById('loginButton').addEventListener('click', function() {
            new bootstrap.Modal(document.getElementById('loginModal')).show();
        });
    }
}

window.initAuth = initAuth;
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.logout = logout;
window.updateAuthUI = updateAuthUI;