// Resolución a ciegas: se pide a un modelo que resuelva el ejercicio viendo
// solo el enunciado y las opciones (sin clave ni bloque xai) y se compara su
// respuesta con la clave. Es una comprobación externa: no prueba que el
// ejercicio sea correcto, pero detecta claves dudosas a bajo coste.

export const BLIND_CHECK_TYPES = ['multiple_choice', 'true_false', 'ordering', 'matching', 'grouping'];

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function isBlindCheckable(exercise) {
    return BLIND_CHECK_TYPES.includes(String(exercise?.type || ''));
}

function clean(value) {
    return String(value ?? '').trim();
}

function norm(value) {
    return clean(value).toLowerCase().replace(/\s+/g, ' ');
}

function hashString(text) {
    let hash = 2166136261;
    const source = String(text || '');
    for (let index = 0; index < source.length; index += 1) {
        hash ^= source.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16);
}

// Huella del enunciado y la interacción: si cambian, la comprobación caduca.
export function blindSignature(exercise) {
    return hashString(`${clean(exercise?.content?.prompt_text)}::${JSON.stringify(exercise?.interaction || {})}`);
}

function seededShuffle(items, seedText) {
    const result = items.slice();
    let seed = parseInt(hashString(seedText), 16) || 1;
    const random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
    };
    for (let index = result.length - 1; index > 0; index -= 1) {
        const swap = Math.floor(random() * (index + 1));
        [result[index], result[swap]] = [result[swap], result[index]];
    }
    return result;
}

// Evita que el orden mostrado coincida con la clave (ordenación, emparejar).
function shuffleAvoidingIdentity(items, seedText) {
    if (items.length < 2) {
        return items.slice();
    }
    const shuffled = seededShuffle(items, seedText);
    const identical = shuffled.every((item, index) => item === items[index]);
    return identical ? [...shuffled.slice(1), shuffled[0]] : shuffled;
}

// Construye lo que ve el modelo (sin clave) y la clave para comparar.
export function buildBlindSpec(exercise) {
    const type = String(exercise?.type || '');
    const id = clean(exercise?.id) || 'ex';
    const interaction = exercise?.interaction || {};
    const statement = clean(exercise?.content?.prompt_text);
    const seed = `${id}::${statement}`;

    if (type === 'multiple_choice' || type === 'true_false') {
        const options = (Array.isArray(interaction.options) ? interaction.options : [])
            .map((option) => ({ text: clean(option?.text), correct: option?.is_correct === true }))
            .filter((option) => option.text);
        if (options.length < 2 || !options.some((option) => option.correct)) {
            return null;
        }
        const shown = type === 'true_false' ? options : seededShuffle(options, seed);
        const labelled = shown.map((option, index) => ({ ...option, label: LETTERS[index] }));
        return {
            id,
            type,
            statement,
            view: { options: labelled.map(({ label, text }) => ({ label, text })) },
            key: labelled.filter((option) => option.correct).map((option) => option.label),
            labelText: Object.fromEntries(labelled.map((option) => [option.label, option.text]))
        };
    }

    if (type === 'ordering') {
        const sequence = (Array.isArray(interaction.sequence) ? interaction.sequence : [])
            .slice()
            .sort((a, b) => Number(a?.order || 0) - Number(b?.order || 0))
            .map((step) => clean(step?.text))
            .filter(Boolean);
        if (sequence.length < 2) {
            return null;
        }
        const shown = shuffleAvoidingIdentity(sequence, seed).map((text, index) => ({ label: LETTERS[index], text }));
        const byText = new Map(shown.map((entry) => [entry.text, entry.label]));
        return {
            id,
            type,
            statement,
            view: { steps: shown },
            key: sequence.map((text) => byText.get(text)),
            labelText: Object.fromEntries(shown.map((entry) => [entry.label, entry.text]))
        };
    }

    if (type === 'matching') {
        const pairs = (Array.isArray(interaction.pairs) ? interaction.pairs : [])
            .map((pair) => ({ left: clean(pair?.left), right: clean(pair?.right) }))
            .filter((pair) => pair.left && pair.right);
        if (pairs.length < 2) {
            return null;
        }
        const lefts = pairs.map((pair, index) => ({ label: String(index + 1), text: pair.left }));
        const rights = shuffleAvoidingIdentity(pairs.map((pair) => pair.right), seed)
            .map((text, index) => ({ label: LETTERS[index], text }));
        const rightLabel = new Map(rights.map((entry) => [entry.text, entry.label]));
        return {
            id,
            type,
            statement,
            view: { left: lefts, right: rights },
            key: Object.fromEntries(pairs.map((pair, index) => [String(index + 1), rightLabel.get(pair.right)])),
            labelText: {
                ...Object.fromEntries(lefts.map((entry) => [entry.label, entry.text])),
                ...Object.fromEntries(rights.map((entry) => [entry.label, entry.text]))
            }
        };
    }

    if (type === 'grouping') {
        const categories = (Array.isArray(interaction.categories) ? interaction.categories : []).map(clean).filter(Boolean);
        const items = (Array.isArray(interaction.items) ? interaction.items : [])
            .map((item) => ({ text: clean(item?.text), category: clean(item?.category) }))
            .filter((item) => item.text && item.category);
        if (categories.length < 2 || items.length < 2) {
            return null;
        }
        const shown = seededShuffle(items, seed).map((item, index) => ({ ...item, label: String(index + 1) }));
        return {
            id,
            type,
            statement,
            view: { categories, items: shown.map(({ label, text }) => ({ label, text })) },
            key: Object.fromEntries(shown.map((item) => [item.label, item.category])),
            labelText: Object.fromEntries(shown.map((item) => [item.label, item.text]))
        };
    }

    return null;
}

const COPY = {
    es: {
        intro: 'Resuelve los ejercicios siguientes como lo haría un estudiante experto. No se te da la solución: razona tú la respuesta.',
        rules: 'Responde SOLO con un objeto JSON, sin texto adicional, con esta forma:',
        exercise: 'Ejercicio',
        statement: 'Enunciado',
        options: 'Opciones',
        steps: 'Pasos desordenados (ordénalos)',
        left: 'Columna izquierda',
        right: 'Columna derecha',
        categories: 'Categorías',
        items: 'Elementos a clasificar',
        formatChoice: '"<letra de la opción correcta>"',
        formatOrdering: '["<letra del primer paso>", "<letra del segundo>", "..."]',
        formatMatching: '{"1": "<letra>", "2": "<letra>", "...": "..."}',
        formatGrouping: '{"1": "<nombre exacto de la categoría>", "2": "...", "...": "..."}'
    },
    en: {
        intro: 'Solve the following exercises as an expert student would. You are not given the solution: work out the answer yourself.',
        rules: 'Reply ONLY with a JSON object, no extra text, in this shape:',
        exercise: 'Exercise',
        statement: 'Statement',
        options: 'Options',
        steps: 'Shuffled steps (put them in order)',
        left: 'Left column',
        right: 'Right column',
        categories: 'Categories',
        items: 'Items to classify',
        formatChoice: '"<letter of the correct option>"',
        formatOrdering: '["<letter of first step>", "<letter of second>", "..."]',
        formatMatching: '{"1": "<letter>", "2": "<letter>", "...": "..."}',
        formatGrouping: '{"1": "<exact category name>", "2": "...", "...": "..."}'
    }
};

function formatFor(type, copy) {
    if (type === 'ordering') return copy.formatOrdering;
    if (type === 'matching') return copy.formatMatching;
    if (type === 'grouping') return copy.formatGrouping;
    return copy.formatChoice;
}

export function buildBlindPrompt(specs, locale = 'es') {
    const copy = COPY[locale] || COPY.es;
    const list = (Array.isArray(specs) ? specs : [specs]).filter(Boolean);
    const blocks = list.map((spec, index) => {
        const lines = [`### ${copy.exercise} ${index + 1} (id: ${spec.id})`, `${copy.statement}:`, spec.statement || '-'];
        if (spec.view.options) {
            lines.push('', `${copy.options}:`, ...spec.view.options.map((option) => `${option.label}) ${option.text}`));
        }
        if (spec.view.steps) {
            lines.push('', `${copy.steps}:`, ...spec.view.steps.map((step) => `${step.label}) ${step.text}`));
        }
        if (spec.view.left) {
            lines.push('', `${copy.left}:`, ...spec.view.left.map((entry) => `${entry.label}. ${entry.text}`));
            lines.push('', `${copy.right}:`, ...spec.view.right.map((entry) => `${entry.label}) ${entry.text}`));
        }
        if (spec.view.categories) {
            lines.push('', `${copy.categories}: ${spec.view.categories.join(' | ')}`);
            lines.push('', `${copy.items}:`, ...spec.view.items.map((item) => `${item.label}. ${item.text}`));
        }
        return lines.join('\n');
    });
    const shape = `{"answers": {${list.map((spec) => `"${spec.id}": ${formatFor(spec.type, copy)}`).join(', ')}}}`;
    return `${copy.intro}\n\n${blocks.join('\n\n')}\n\n${copy.rules}\n${shape}`;
}

function letterOf(value) {
    const text = clean(value).toUpperCase();
    const match = text.match(/^\(?([A-Z])[).:]?(\s|$)/);
    return match ? match[1] : text;
}

// Devuelve { status: 'match' | 'mismatch' | 'error', answer } para un ejercicio.
export function evaluateBlindAnswer(spec, rawAnswer) {
    if (!spec) {
        return { status: 'error', answer: '' };
    }
    if (rawAnswer === undefined || rawAnswer === null || rawAnswer === '') {
        return { status: 'error', answer: '' };
    }

    if (spec.type === 'multiple_choice' || spec.type === 'true_false') {
        const raw = Array.isArray(rawAnswer) ? rawAnswer[0] : rawAnswer;
        let label = letterOf(raw);
        if (!spec.labelText[label]) {
            const byText = Object.entries(spec.labelText).find(([, text]) => norm(text) === norm(raw));
            label = byText ? byText[0] : label;
        }
        if (!spec.labelText[label]) {
            return { status: 'error', answer: clean(raw) };
        }
        return {
            status: spec.key.includes(label) ? 'match' : 'mismatch',
            answer: spec.labelText[label]
        };
    }

    if (spec.type === 'ordering') {
        const list = Array.isArray(rawAnswer) ? rawAnswer.map(letterOf) : String(rawAnswer).split(/[\s,;>-]+/).map(letterOf).filter(Boolean);
        if (list.length === 0) {
            return { status: 'error', answer: '' };
        }
        const readable = list.map((label) => spec.labelText[label] || label).join(' → ');
        const same = list.length === spec.key.length && list.every((label, index) => label === spec.key[index]);
        return { status: same ? 'match' : 'mismatch', answer: readable };
    }

    if (spec.type === 'matching' || spec.type === 'grouping') {
        if (typeof rawAnswer !== 'object' || Array.isArray(rawAnswer)) {
            return { status: 'error', answer: clean(rawAnswer) };
        }
        const entries = Object.entries(spec.key);
        let ok = true;
        const readable = entries.map(([itemLabel, expected]) => {
            const given = rawAnswer[itemLabel] ?? rawAnswer[Number(itemLabel)];
            const value = spec.type === 'matching' ? letterOf(given) : clean(given);
            const correct = spec.type === 'matching' ? value === expected : norm(value) === norm(expected);
            if (!correct) ok = false;
            const shown = spec.type === 'matching' ? (spec.labelText[value] || value || '?') : (value || '?');
            return `${spec.labelText[itemLabel] || itemLabel} → ${shown}`;
        });
        return { status: ok ? 'match' : 'mismatch', answer: readable.join('; ') };
    }

    return { status: 'error', answer: '' };
}

// Extrae la respuesta de un ejercicio del JSON devuelto ({answers: {id: ...}}).
export function pickAnswer(parsed, spec, onlyOne = false) {
    const root = parsed && typeof parsed === 'object' ? parsed : {};
    const answers = root.answers && typeof root.answers === 'object' ? root.answers : root;
    if (spec && Object.prototype.hasOwnProperty.call(answers, spec.id)) {
        return answers[spec.id];
    }
    if (onlyOne) {
        if (Object.prototype.hasOwnProperty.call(root, 'answer')) {
            return root.answer;
        }
        const values = Object.values(answers);
        if (values.length === 1) {
            return values[0];
        }
    }
    return undefined;
}

export function buildBlindResult(exercise, spec, rawAnswer, model) {
    const evaluated = evaluateBlindAnswer(spec, rawAnswer);
    return {
        status: evaluated.status,
        model: clean(model) || 'manual',
        answer: evaluated.answer,
        checked_at: new Date().toISOString(),
        signature: blindSignature(exercise)
    };
}

// Clave actual en forma legible, para compararla con la respuesta del modelo.
export function readableKey(exercise) {
    const spec = buildBlindSpec(exercise);
    if (!spec) {
        return '';
    }
    if (spec.type === 'multiple_choice' || spec.type === 'true_false') {
        return spec.key.map((label) => spec.labelText[label]).join(' | ');
    }
    if (spec.type === 'ordering') {
        return spec.key.map((label) => spec.labelText[label]).join(' → ');
    }
    return Object.entries(spec.key)
        .map(([item, value]) => `${spec.labelText[item] || item} → ${spec.type === 'matching' ? (spec.labelText[value] || value) : value}`)
        .join('; ');
}

// Estado visible: 'match' | 'mismatch' | 'error' | 'stale' | 'unchecked' | 'not_applicable'.
export function blindStatusOf(exercise) {
    if (!isBlindCheckable(exercise)) {
        return 'not_applicable';
    }
    const check = exercise?.checks?.blind_solve;
    if (!check || !check.status) {
        return 'unchecked';
    }
    if (check.signature && check.signature !== blindSignature(exercise)) {
        return 'stale';
    }
    return ['match', 'mismatch', 'error'].includes(check.status) ? check.status : 'unchecked';
}
