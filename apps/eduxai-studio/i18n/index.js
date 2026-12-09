import es from './locales/es.js';
import en from './locales/en.js';

const dictionaries = { es, en };

let currentLocale = 'es';

function getNestedValue(obj, keyPath) {
    return keyPath.split('.').reduce((acc, key) => (acc && key in acc ? acc[key] : null), obj);
}

export function setLocale(locale) {
    currentLocale = dictionaries[locale] ? locale : 'es';
    return currentLocale;
}

export function getLocale() {
    return currentLocale;
}

export function t(key, params = {}) {
    const dict = dictionaries[currentLocale] || dictionaries.es;
    const fallback = getNestedValue(dictionaries.es, key) ?? key;
    const template = getNestedValue(dict, key) ?? fallback;

    return String(template).replace(/\{(\w+)\}/g, (_, token) => {
        return token in params ? String(params[token]) : `{${token}}`;
    });
}

function findKeyByValue(obj, value, prefix = '') {
    for (const [key, entry] of Object.entries(obj || {})) {
        const path = prefix ? `${prefix}.${key}` : key;
        if (typeof entry === 'string' && entry === value) {
            return path;
        }
        if (entry && typeof entry === 'object') {
            const found = findKeyByValue(entry, value, path);
            if (found) {
                return found;
            }
        }
    }
    return null;
}

// Traduce un texto ya mostrado (sin parámetros) al idioma actual, si se reconoce.
export function retranslateText(text, fromLocale) {
    const value = String(text || '');
    if (!value || !dictionaries[fromLocale] || fromLocale === currentLocale) {
        return value;
    }
    const key = findKeyByValue(dictionaries[fromLocale], value);
    return key ? t(key) : value;
}
