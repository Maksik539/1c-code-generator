// Генератор кода 1С - главный скрипт приложения

let currentCategory = null;
let currentTemplate = null;

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    renderCategories();
    setupModal();
    setupSearch();
});

// Отрисовка категорий
function renderCategories() {
    const categoriesContainer = document.getElementById('categories');
    categoriesContainer.innerHTML = '';

    for (const [key, category] of Object.entries(templates)) {
        const categoryDiv = document.createElement('div');
        categoryDiv.className = 'category-item';
        categoryDiv.innerHTML = `
            <span class="category-icon">${category.icon}</span>
            <span class="category-name">${category.name}</span>
            <span class="category-count">${category.templates.length}</span>
        `;
        categoryDiv.onclick = (e) => selectCategory(key, e);
        categoriesContainer.appendChild(categoryDiv);
    }

    // Выбираем первую категорию по умолчанию
    if (Object.keys(templates).length > 0) {
        selectCategory(Object.keys(templates)[0]);
    }
}

// Выбор категории
function selectCategory(categoryKey, clickEvent) {
    currentCategory = categoryKey;
    
    // Обновляем активную категорию в UI
    const categoryItems = document.querySelectorAll('.category-item');
    categoryItems.forEach(item => item.classList.remove('active'));
    
    // Если функция вызвана из клика, подсветим элемент
    if (clickEvent && clickEvent.currentTarget) {
        clickEvent.currentTarget.classList.add('active');
    } else {
        // Если вызвано программно, найдём элемент по индексу
        const categories = Object.keys(templates);
        const index = categories.indexOf(categoryKey);
        if (index !== -1 && categoryItems[index]) {
            categoryItems[index].classList.add('active');
        }
    }

    renderTemplates(categoryKey);
}

// Отрисовка шаблонов категории
function renderTemplates(categoryKey) {
    const category = templates[categoryKey];
    const templatesContainer = document.getElementById('templates-list');
    templatesContainer.innerHTML = '';

    category.templates.forEach(template => {
        const templateCard = document.createElement('div');
        templateCard.className = 'template-card';
        templateCard.innerHTML = `
            <h3>${template.name}</h3>
            <p>${template.description}</p>
            <button class="btn btn-primary" onclick="openTemplate('${categoryKey}', '${template.id}')">
                Использовать шаблон
            </button>
        `;
        templatesContainer.appendChild(templateCard);
    });
}

// Открытие шаблона в модальном окне
function openTemplate(categoryKey, templateId) {
    const category = templates[categoryKey];
    const template = category.templates.find(t => t.id === templateId);
    
    if (!template) return;
    
    currentTemplate = template;

    // Заполняем модальное окно
    document.getElementById('modal-title').textContent = template.name;
    document.getElementById('modal-description').textContent = template.description;

    // Создаем поля для параметров
    const paramsContainer = document.getElementById('modal-params');
    paramsContainer.innerHTML = '';

    if (template.params && template.params.length > 0) {
        const paramsTitle = document.createElement('h3');
        paramsTitle.textContent = 'Параметры шаблона';
        paramsContainer.appendChild(paramsTitle);

        template.params.forEach(param => {
            const paramDiv = document.createElement('div');
            paramDiv.className = 'param-group';
            paramDiv.innerHTML = `
                <label for="param-${param.name}">${param.label}:</label>
                <input type="text" 
                       id="param-${param.name}" 
                       class="param-input" 
                       data-param="${param.name}"
                       value="${param.default || ''}"
                       placeholder="${param.label}">
            `;
            paramsContainer.appendChild(paramDiv);
        });
    }

    // Показываем модальное окно
    document.getElementById('modal').style.display = 'block';

    // Генерируем код с параметрами по умолчанию
    generateCode();
}

// Генерация кода
function generateCode() {
    if (!currentTemplate) return;

    let code = currentTemplate.code;

    // Получаем значения всех параметров
    const paramInputs = document.querySelectorAll('.param-input');
    paramInputs.forEach(input => {
        const paramName = input.dataset.param;
        const paramValue = input.value;
        const regex = new RegExp(`\\{\\{${paramName}\\}\\}`, 'g');
        code = code.replace(regex, paramValue);
    });

    // Отображаем сгенерированный код
    document.getElementById('generatedCode').textContent = code;
}

// Копирование кода в буфер обмена
function copyCode() {
    const code = document.getElementById('generatedCode').textContent;
    navigator.clipboard.writeText(code).then(() => {
        const copyBtn = document.getElementById('copyBtn');
        const originalText = copyBtn.textContent;
        copyBtn.textContent = '✓ Скопировано!';
        setTimeout(() => {
            copyBtn.textContent = originalText;
        }, 2000);
    });
}

// Настройка модального окна
function setupModal() {
    const modal = document.getElementById('modal');
    const closeBtn = document.querySelector('.close');
    const generateBtn = document.getElementById('generateBtn');
    const copyBtn = document.getElementById('copyBtn');

    // Закрытие модального окна
    closeBtn.onclick = function() {
        modal.style.display = 'none';
    };

    // Закрытие при клике вне модального окна
    window.onclick = function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };

    // Генерация кода
    generateBtn.onclick = generateCode;

    // Копирование кода
    copyBtn.onclick = copyCode;

    // Обновление кода при изменении параметров
    document.addEventListener('input', function(e) {
        if (e.target.classList.contains('param-input')) {
            generateCode();
        }
    });
}

// Настройка поиска
function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    
    searchInput.addEventListener('input', function(e) {
        const searchTerm = e.target.value.toLowerCase();
        
        if (searchTerm === '') {
            // Показываем все шаблоны текущей категории
            if (currentCategory) {
                renderTemplates(currentCategory);
            }
            return;
        }

        // Поиск по всем категориям
        const templatesContainer = document.getElementById('templates-list');
        templatesContainer.innerHTML = '';

        let foundCount = 0;

        for (const [categoryKey, category] of Object.entries(templates)) {
            category.templates.forEach(template => {
                const searchableText = `${template.name} ${template.description}`.toLowerCase();
                
                if (searchableText.includes(searchTerm)) {
                    const templateCard = document.createElement('div');
                    templateCard.className = 'template-card';
                    templateCard.innerHTML = `
                        <div class="template-category-badge">${category.icon} ${category.name}</div>
                        <h3>${highlightSearch(template.name, searchTerm)}</h3>
                        <p>${highlightSearch(template.description, searchTerm)}</p>
                        <button class="btn btn-primary" onclick="openTemplate('${categoryKey}', '${template.id}')">
                            Использовать шаблон
                        </button>
                    `;
                    templatesContainer.appendChild(templateCard);
                    foundCount++;
                }
            });
        }

        if (foundCount === 0) {
            templatesContainer.innerHTML = '<p class="no-results">Шаблоны не найдены</p>';
        }
    });
}

// Подсветка результатов поиска
function highlightSearch(text, searchTerm) {
    if (!searchTerm) return text;
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
}
