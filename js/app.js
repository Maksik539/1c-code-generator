// Основная логика приложения
class App {
    constructor() {
        this.currentTemplate = null;
        this.currentTab = 'all';
        this.favorites = this.loadFavorites();
        this.history = this.loadHistory();
        this.searchQuery = '';
        
        this.init();
    }

    init() {
        this.renderTemplates();
        this.attachEventListeners();
        this.updatePreview();
    }

    attachEventListeners() {
        // Поиск
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.renderTemplates();
        });

        // Табы
        const tabs = document.querySelectorAll('.tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Кнопка копирования
        const copyBtn = document.getElementById('copyBtn');
        copyBtn.addEventListener('click', () => {
            this.copyToClipboard();
        });

        // Кнопка избранного
        const favoriteBtn = document.getElementById('favoriteBtn');
        favoriteBtn.addEventListener('click', () => {
            this.toggleFavorite();
        });
    }

    switchTab(tab) {
        this.currentTab = tab;
        
        // Обновляем активный таб
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        
        this.renderTemplates();
    }

    renderTemplates() {
        const container = document.getElementById('templatesList');
        container.innerHTML = '';

        if (this.currentTab === 'all') {
            this.renderAllTemplates(container);
        } else if (this.currentTab === 'favorites') {
            this.renderFavoriteTemplates(container);
        } else if (this.currentTab === 'history') {
            this.renderHistoryTemplates(container);
        }
    }

    renderAllTemplates(container) {
        const categories = Object.values(CATEGORIES);
        
        categories.forEach(category => {
            const templates = TEMPLATES.filter(t => {
                const matchesCategory = t.category === category.id;
                const matchesSearch = !this.searchQuery || 
                    t.name.toLowerCase().includes(this.searchQuery) ||
                    t.description.toLowerCase().includes(this.searchQuery);
                return matchesCategory && matchesSearch;
            });

            if (templates.length === 0) return;

            const categoryEl = document.createElement('div');
            categoryEl.className = 'category';
            
            const headerEl = document.createElement('div');
            headerEl.className = 'category-header';
            headerEl.innerHTML = `
                <span class="icon">${category.icon}</span>
                <span>${category.name}</span>
                <span class="count">${templates.length}</span>
            `;
            
            const templatesEl = document.createElement('div');
            templatesEl.className = 'category-templates';
            
            templates.forEach(template => {
                const templateEl = document.createElement('div');
                templateEl.className = 'template-item';
                if (this.currentTemplate && this.currentTemplate.id === template.id) {
                    templateEl.classList.add('active');
                }
                templateEl.textContent = template.name;
                templateEl.addEventListener('click', () => {
                    this.selectTemplate(template);
                });
                templatesEl.appendChild(templateEl);
            });

            categoryEl.appendChild(headerEl);
            categoryEl.appendChild(templatesEl);
            container.appendChild(categoryEl);
        });

        if (container.children.length === 0) {
            container.innerHTML = '<div class="empty-state">Шаблоны не найдены</div>';
        }
    }

    renderFavoriteTemplates(container) {
        if (this.favorites.length === 0) {
            container.innerHTML = '<div class="empty-state">Нет избранных шаблонов</div>';
            return;
        }

        this.favorites.forEach(templateId => {
            const template = TEMPLATES.find(t => t.id === templateId);
            if (!template) return;

            const templateEl = document.createElement('div');
            templateEl.className = 'template-item';
            if (this.currentTemplate && this.currentTemplate.id === template.id) {
                templateEl.classList.add('active');
            }
            templateEl.textContent = template.name;
            templateEl.addEventListener('click', () => {
                this.selectTemplate(template);
            });
            container.appendChild(templateEl);
        });
    }

    renderHistoryTemplates(container) {
        if (this.history.length === 0) {
            container.innerHTML = '<div class="empty-state">История пуста</div>';
            return;
        }

        this.history.forEach(item => {
            const template = TEMPLATES.find(t => t.id === item.templateId);
            if (!template) return;

            const historyEl = document.createElement('div');
            historyEl.className = 'history-item';
            historyEl.innerHTML = `
                <div class="history-template-name">${template.name}</div>
                <div class="history-date">${this.formatDate(item.date)}</div>
            `;
            historyEl.addEventListener('click', () => {
                this.selectTemplate(template, item.params);
            });
            container.appendChild(historyEl);
        });
    }

    selectTemplate(template, savedParams = null) {
        this.currentTemplate = template;
        
        // Обновляем активный элемент в списке
        document.querySelectorAll('.template-item').forEach(el => {
            el.classList.remove('active');
            if (el.textContent === template.name) {
                el.classList.add('active');
            }
        });

        // Отображаем информацию о шаблоне
        document.getElementById('templateTitle').textContent = template.name;
        document.getElementById('templateDescription').textContent = template.description;

        // Обновляем кнопку избранного
        const favoriteBtn = document.getElementById('favoriteBtn');
        if (this.favorites.includes(template.id)) {
            favoriteBtn.textContent = '★';
            favoriteBtn.classList.add('active');
        } else {
            favoriteBtn.textContent = '☆';
            favoriteBtn.classList.remove('active');
        }

        // Рендерим форму параметров
        this.renderParametersForm(template, savedParams);

        // Генерируем код
        this.updatePreview();
    }

    renderParametersForm(template, savedParams = null) {
        const formContainer = document.getElementById('parametersForm');
        formContainer.innerHTML = '';

        if (!template.parameters || template.parameters.length === 0) {
            formContainer.innerHTML = '<p class="placeholder-text">Этот шаблон не требует параметров</p>';
            return;
        }

        template.parameters.forEach(param => {
            const formGroup = document.createElement('div');
            formGroup.className = 'form-group';

            const label = document.createElement('label');
            label.textContent = param.label + (param.required ? ' *' : '');
            label.setAttribute('for', param.id);
            formGroup.appendChild(label);

            let input;
            const savedValue = savedParams ? savedParams[param.id] : null;

            if (param.type === 'select') {
                input = document.createElement('select');
                input.id = param.id;
                input.name = param.id;
                
                param.options.forEach(option => {
                    const optEl = document.createElement('option');
                    optEl.value = option;
                    optEl.textContent = option;
                    input.appendChild(optEl);
                });

                if (savedValue) {
                    input.value = savedValue;
                } else if (param.default) {
                    input.value = param.default;
                }
            } else if (param.type === 'checkbox') {
                input = document.createElement('input');
                input.type = 'checkbox';
                input.id = param.id;
                input.name = param.id;
                input.checked = savedValue !== null ? savedValue : (param.default === 'true' || param.default === true);
            } else if (param.type === 'array') {
                const arrayContainer = document.createElement('div');
                arrayContainer.className = 'array-input';
                arrayContainer.id = param.id;

                const addBtn = document.createElement('button');
                addBtn.textContent = '+ Добавить';
                addBtn.className = 'add-array-btn';
                addBtn.type = 'button';
                addBtn.addEventListener('click', () => {
                    this.addArrayItem(arrayContainer, param.id);
                });

                formGroup.appendChild(arrayContainer);
                formGroup.appendChild(addBtn);

                // Добавляем сохраненные значения или одно пустое поле
                if (savedValue && Array.isArray(savedValue)) {
                    savedValue.forEach(value => {
                        this.addArrayItem(arrayContainer, param.id, value);
                    });
                } else {
                    this.addArrayItem(arrayContainer, param.id);
                }
            } else {
                // text или textarea
                if (param.type === 'textarea') {
                    input = document.createElement('textarea');
                } else {
                    input = document.createElement('input');
                    input.type = 'text';
                }
                input.id = param.id;
                input.name = param.id;
                input.value = savedValue !== null ? savedValue : (param.default || '');
            }

            if (input) {
                input.addEventListener('input', () => {
                    this.updatePreview();
                });
                formGroup.appendChild(input);
            }

            formContainer.appendChild(formGroup);
        });
    }

    addArrayItem(container, paramId, value = '') {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'array-item';

        const input = document.createElement('input');
        input.type = 'text';
        input.value = value;
        input.addEventListener('input', () => {
            this.updatePreview();
        });

        const removeBtn = document.createElement('button');
        removeBtn.textContent = '−';
        removeBtn.addEventListener('click', () => {
            itemDiv.remove();
            this.updatePreview();
        });

        itemDiv.appendChild(input);
        itemDiv.appendChild(removeBtn);
        container.appendChild(itemDiv);
    }

    getFormParameters() {
        const params = {};

        if (!this.currentTemplate || !this.currentTemplate.parameters) {
            return params;
        }

        this.currentTemplate.parameters.forEach(param => {
            if (param.type === 'checkbox') {
                const input = document.getElementById(param.id);
                params[param.id] = input ? input.checked : false;
            } else if (param.type === 'array') {
                const container = document.getElementById(param.id);
                const inputs = container ? container.querySelectorAll('input') : [];
                params[param.id] = Array.from(inputs).map(input => input.value).filter(v => v);
            } else {
                const input = document.getElementById(param.id);
                params[param.id] = input ? input.value : '';
            }
        });

        return params;
    }

    updatePreview() {
        const previewEl = document.getElementById('codePreview');

        if (!this.currentTemplate) {
            previewEl.innerHTML = '<code>// Код появится здесь после выбора шаблона</code>';
            return;
        }

        const params = this.getFormParameters();
        const code = generator.generate(this.currentTemplate.template, params);
        const highlightedCode = generator.highlightSyntax(code);

        previewEl.innerHTML = `<code>${highlightedCode}</code>`;
    }

    async copyToClipboard() {
        const params = this.getFormParameters();
        const code = generator.generate(this.currentTemplate.template, params);

        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(code);
            } else {
                // Fallback для старых браузеров
                const textarea = document.createElement('textarea');
                textarea.value = code;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
            }
            
            // Визуальная обратная связь
            const copyBtn = document.getElementById('copyBtn');
            const originalText = copyBtn.textContent;
            copyBtn.textContent = '✓ Скопировано!';
            copyBtn.classList.add('copied');

            setTimeout(() => {
                copyBtn.textContent = originalText;
                copyBtn.classList.remove('copied');
            }, 2000);

            // Добавляем в историю
            this.addToHistory(this.currentTemplate.id, params);
        } catch (err) {
            alert('Не удалось скопировать в буфер обмена');
        }
    }

    toggleFavorite() {
        if (!this.currentTemplate) return;

        const templateId = this.currentTemplate.id;
        const index = this.favorites.indexOf(templateId);

        if (index > -1) {
            this.favorites.splice(index, 1);
        } else {
            this.favorites.push(templateId);
        }

        this.saveFavorites();

        // Обновляем кнопку
        const favoriteBtn = document.getElementById('favoriteBtn');
        if (this.favorites.includes(templateId)) {
            favoriteBtn.textContent = '★';
            favoriteBtn.classList.add('active');
        } else {
            favoriteBtn.textContent = '☆';
            favoriteBtn.classList.remove('active');
        }

        // Обновляем список, если мы на вкладке избранного
        if (this.currentTab === 'favorites') {
            this.renderTemplates();
        }
    }

    addToHistory(templateId, params) {
        const historyItem = {
            templateId: templateId,
            params: params,
            date: new Date().toISOString()
        };

        // Добавляем в начало
        this.history.unshift(historyItem);

        // Ограничиваем до 10 элементов
        if (this.history.length > 10) {
            this.history.splice(10);
        }

        this.saveHistory();
    }

    loadFavorites() {
        try {
            const saved = localStorage.getItem('1c-generator-favorites');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            return [];
        }
    }

    saveFavorites() {
        try {
            localStorage.setItem('1c-generator-favorites', JSON.stringify(this.favorites));
        } catch (e) {
            console.error('Не удалось сохранить избранное');
        }
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem('1c-generator-history');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            return [];
        }
    }

    saveHistory() {
        try {
            localStorage.setItem('1c-generator-history', JSON.stringify(this.history));
        } catch (e) {
            console.error('Не удалось сохранить историю');
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Только что';
        if (diffMins < 60) return `${diffMins} мин. назад`;
        if (diffHours < 24) return `${diffHours} ч. назад`;
        if (diffDays < 7) return `${diffDays} дн. назад`;

        return date.toLocaleDateString('ru-RU');
    }
}

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
