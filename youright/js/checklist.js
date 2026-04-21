// ============ ДАННЫЕ ЧЕК-ЛИСТА ============
const checklistData = {
    documents: [
        { id: 'passport', name: 'Паспорт', checked: false },
        { id: 'birthCert', name: 'Свидетельство о рождении детей', checked: false },
        { id: 'marriageCert', name: 'Свидетельство о браке/разводе', checked: false },
        { id: 'propertyDocs', name: 'Документы на недвижимость/автомобиль', checked: false },
        { id: 'medicalDocs', name: 'Медицинские документы, полисы ОМС', checked: false },
        { id: 'educationDocs', name: 'Дипломы, аттестаты', checked: false },
        { id: 'workDocs', name: 'Трудовая книжка, ИНН, СНИЛС', checked: false }
    ],
    money: [
        { id: 'cash', name: 'Наличные деньги (мелкими купюрами)', checked: false },
        { id: 'bankCards', name: 'Банковские карты', checked: false },
        { id: 'jewelry', name: 'Ценные украшения', checked: false },
        { id: 'spareSim', name: 'Запасная сим-карта', checked: false }
    ],
    items: [
        { id: 'clothes', name: 'Сменная одежда и бельё (на 2-3 дня)', checked: false },
        { id: 'medicines', name: 'Лекарства (минимум на неделю)', checked: false },
        { id: 'hygiene', name: 'Средства гигиены (зубная щётка, паста, прокладки)', checked: false },
        { id: 'phone', name: 'Телефон и зарядное устройство', checked: false },
        { id: 'powerbank', name: 'Powerbank (внешний аккумулятор)', checked: false },
        { id: 'keys', name: 'Запасные ключи от дома/машины', checked: false },
        { id: 'water', name: 'Бутылка воды', checked: false },
        { id: 'snacks', name: 'Перекус (орехи, батончики)', checked: false }
    ],
    children: [
        { id: 'childClothes', name: 'Одежда для детей', checked: false },
        { id: 'childDocs', name: 'Документы детей (свидетельства, медкарты)', checked: false },
        { id: 'childFood', name: 'Детское питание, смеси', checked: false },
        { id: 'diapers', name: 'Подгузники', checked: false },
        { id: 'toys', name: 'Любимая игрушка', checked: false }
    ]
};

// ============ ЗАГРУЗКА ЧЕК-ЛИСТА ============
function loadChecklist() {
    // Загружаем сохранённое состояние из localStorage
    const savedState = JSON.parse(localStorage.getItem('checklistState')) || {};
    
    // Функция рендеринга группы
    function renderGroup(containerId, items, groupName) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = items.map(item => {
            const isChecked = savedState[item.id] !== undefined ? savedState[item.id] : item.checked;
            return `
                <div class="checklist-item">
                    <div class="form-check">
                        <input class="form-check-input checklist-checkbox" type="checkbox" 
                               id="${item.id}" data-group="${groupName}" ${isChecked ? 'checked' : ''}>
                        <label class="form-check-label" for="${item.id}">
                            ${item.name}
                        </label>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    renderGroup('documentsList', checklistData.documents, 'documents');
    renderGroup('moneyList', checklistData.money, 'money');
    renderGroup('itemsList', checklistData.items, 'items');
    renderGroup('childrenList', checklistData.children, 'children');
    
    // Привязываем обработчики к чекбоксам
    attachCheckboxListeners();
    
    // Обновляем прогресс-бар
    updateProgress();
}

// ============ ОБРАБОТЧИКИ ЧЕКБОКСОВ ============
function attachCheckboxListeners() {
    document.querySelectorAll('.checklist-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            saveChecklistState();
            updateProgress();
        });
    });
}

// ============ СОХРАНЕНИЕ СОСТОЯНИЯ ============
function saveChecklistState() {
    const state = {};
    document.querySelectorAll('.checklist-checkbox').forEach(checkbox => {
        state[checkbox.id] = checkbox.checked;
    });
    localStorage.setItem('checklistState', JSON.stringify(state));
}

// ============ ОБНОВЛЕНИЕ ПРОГРЕСС-БАРА ============
function updateProgress() {
    const checkboxes = document.querySelectorAll('.checklist-checkbox');
    const total = checkboxes.length;
    
    if (total === 0) return;
    
    const checked = Array.from(checkboxes).filter(cb => cb.checked).length;
    const percentage = Math.round((checked / total) * 100);
    
    const progressBar = document.getElementById('checklistProgress');
    const progressText = document.getElementById('progressText');
    
    if (progressBar && progressText) {
        progressBar.style.width = percentage + '%';
        progressBar.setAttribute('aria-valuenow', percentage);
        progressText.textContent = percentage + '% собрано';
        
        // Меняем цвет в зависимости от прогресса
        if (percentage < 30) {
            progressBar.className = 'progress-bar bg-danger';
        } else if (percentage < 70) {
            progressBar.className = 'progress-bar bg-warning';
        } else {
            progressBar.className = 'progress-bar bg-success';
        }
    }
}

// ============ ОТМЕТИТЬ ВСЁ ============
function markAllCollected() {
    document.querySelectorAll('.checklist-checkbox').forEach(checkbox => {
        checkbox.checked = true;
    });
    saveChecklistState();
    updateProgress();
}

// ============ СБРОСИТЬ ============
function resetChecklist() {
    if (confirm('Вы уверены? Все отметки будут сброшены.')) {
        document.querySelectorAll('.checklist-checkbox').forEach(checkbox => {
            checkbox.checked = false;
        });
        saveChecklistState();
        updateProgress();
    }
}

// ============ ПЕЧАТЬ ============
function printChecklist() {
    window.print();
}

// ============ ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ ============
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('documentsList')) {
        loadChecklist();
    }
});

// Экспорт функций
window.markAllCollected = markAllCollected;
window.resetChecklist = resetChecklist;
window.printChecklist = printChecklist;