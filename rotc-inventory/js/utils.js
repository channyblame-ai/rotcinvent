/* utils.js - Helpers */

export function formatDate(isoString) {
    if (!isoString) return '-';
    return new Intl.DateTimeFormat('en-US', {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    }).format(new Date(isoString));
}

export function classNames(...classes) {
    return classes.filter(Boolean).join(' ');
}

export function generateId() {
    return Math.random().toString(36).substr(2, 9);
}
