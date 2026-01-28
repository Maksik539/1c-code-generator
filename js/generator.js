// Движок генерации кода из шаблонов
class CodeGenerator {
    constructor() {
        this.keywords = [
            'Процедура', 'КонецПроцедуры', 'Функция', 'КонецФункции',
            'Если', 'Тогда', 'Иначе', 'ИначеЕсли', 'КонецЕсли',
            'Для', 'Каждого', 'Из', 'Цикл', 'КонецЦикла', 'Пока', 'По',
            'Попытка', 'Исключение', 'КонецПопытки',
            'Возврат', 'Прервать', 'Продолжить',
            'Новый', 'Истина', 'Ложь', 'Неопределено', 'NULL',
            'НЕ', 'И', 'ИЛИ',
            'Запрос', 'ВЫБРАТЬ', 'ИЗ', 'ГДЕ', 'КАК', 'СГРУППИРОВАТЬ',
            'ЛЕВОЕ', 'СОЕДИНЕНИЕ', 'ПО', 'КОЛИЧЕСТВО', 'СУММА'
        ];
    }

    /**
     * Генерирует код на основе шаблона и параметров
     * @param {string} template - Шаблон кода
     * @param {Object} params - Объект с параметрами
     * @returns {string} - Сгенерированный код
     */
    generate(template, params) {
        if (!template) return '';
        
        let code = template;

        // Замена простых плейсхолдеров {{paramName}}
        code = this.replaceSimplePlaceholders(code, params);

        // Обработка условий {{#if param}}...{{/if}}
        code = this.processConditionals(code, params);

        // Обработка циклов {{#each array}}...{{/each}}
        code = this.processLoops(code, params);

        return code;
    }

    /**
     * Заменяет простые плейсхолдеры на значения
     */
    replaceSimplePlaceholders(code, params) {
        return code.replace(/\{\{(\w+)\}\}/g, (match, paramName) => {
            if (params.hasOwnProperty(paramName)) {
                return params[paramName] || '';
            }
            return match;
        });
    }

    /**
     * Обрабатывает условные конструкции {{#if param}}...{{/if}}
     */
    processConditionals(code, params) {
        const conditionalRegex = /\{\{#if\s+(\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g;
        
        return code.replace(conditionalRegex, (match, paramName, content) => {
            const value = params[paramName];
            
            // Проверяем, является ли значение истинным
            if (value && value !== 'false' && value !== '0') {
                return content;
            }
            return '';
        });
    }

    /**
     * Обрабатывает циклы {{#each array}}...{{/each}}
     */
    processLoops(code, params) {
        const loopRegex = /\{\{#each\s+(\w+)\}\}([\s\S]*?)\{\{\/each\}\}/g;
        
        return code.replace(loopRegex, (match, paramName, content) => {
            const array = params[paramName];
            
            if (!Array.isArray(array) || array.length === 0) {
                return '';
            }

            // Генерируем код для каждого элемента массива
            return array.map((item, index) => {
                let itemCode = content;
                
                // Заменяем {{this}} на текущий элемент
                itemCode = itemCode.replace(/\{\{this\}\}/g, item);
                
                // Заменяем {{@index}} на индекс
                itemCode = itemCode.replace(/\{\{@index\}\}/g, index);
                
                return itemCode;
            }).join('');
        });
    }

    /**
     * Применяет подсветку синтаксиса для кода 1С
     * @param {string} code - Код для подсветки
     * @returns {string} - HTML с подсветкой
     */
    highlightSyntax(code) {
        if (!code) return '';

        let highlighted = code;

        // Экранируем HTML
        highlighted = highlighted
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        // Подсветка комментариев (должна быть первой)
        highlighted = highlighted.replace(/\/\/.*/g, (match) => {
            return `<span class="comment">${match}</span>`;
        });

        // Подсветка строк
        highlighted = highlighted.replace(/"([^"]*)"/g, (match) => {
            return `<span class="string">${match}</span>`;
        });

        // Подсветка ключевых слов
        this.keywords.forEach(keyword => {
            const regex = new RegExp(`\\b(${keyword})\\b`, 'g');
            highlighted = highlighted.replace(regex, (match) => {
                // Проверяем, не находится ли уже внутри тега
                if (match.includes('<span')) return match;
                return `<span class="keyword">${match}</span>`;
            });
        });

        // Подсветка чисел
        highlighted = highlighted.replace(/\b(\d+)\b/g, (match) => {
            if (match.includes('<span')) return match;
            return `<span class="number">${match}</span>`;
        });

        return highlighted;
    }

    /**
     * Форматирует код (добавляет отступы)
     * @param {string} code - Код для форматирования
     * @returns {string} - Отформатированный код
     */
    formatCode(code) {
        // Базовое форматирование уже должно быть в шаблонах
        // Здесь можно добавить дополнительную логику при необходимости
        return code;
    }

    /**
     * Валидирует параметры шаблона
     * @param {Array} parametersDef - Определения параметров из шаблона
     * @param {Object} params - Значения параметров
     * @returns {Object} - {valid: boolean, errors: Array}
     */
    validateParameters(parametersDef, params) {
        const errors = [];

        parametersDef.forEach(paramDef => {
            if (paramDef.required) {
                const value = params[paramDef.id];
                if (!value || (typeof value === 'string' && value.trim() === '')) {
                    errors.push(`Параметр "${paramDef.label}" обязателен для заполнения`);
                }
            }
        });

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }
}

// Создаем глобальный экземпляр генератора
const generator = new CodeGenerator();
