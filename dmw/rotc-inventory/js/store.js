/* store.js - State Management */
import { db } from './db.js';

// Simple State Object
const state = {
    currentUser: null,
    listeners: []
};

// Subscribe to state changes
export function subscribe(listener) {
    state.listeners.push(listener);
}

// Notify all listeners
function notify() {
    state.listeners.forEach(fn => fn(state));
}

// === AUTH ACTIONS ===

export async function initStore() {
    // Check if session exists (simple localStorage persistence for session)
    const storedId = localStorage.getItem('rotc_session_user');
    if (storedId) {
        const user = await db.officers.get(parseInt(storedId));
        if (user) {
            state.currentUser = user;
        }
    }
    return state.currentUser;
}

export async function login(pin) {
    const user = await db.officers.where('pin').equals(pin).first();
    if (user) {
        state.currentUser = user;
        localStorage.setItem('rotc_session_user', user.id);
        notify();
        return { success: true, user };
    } else {
        return { success: false, message: 'Invalid PIN' };
    }
}

export function logout() {
    state.currentUser = null;
    localStorage.removeItem('rotc_session_user');
    notify();
}

export async function registerOfficer(name, pin) {
    // Check if PIN exists
    const existing = await db.officers.where('pin').equals(pin).first();
    if (existing) {
        throw new Error('PIN already in use.');
    }

    await db.officers.add({
        name,
        pin,
        role: 'OFFICER'
    });
}

// === INVENTORY ACTIONS ===
// We will primarily use Dexie liveQuery in components, 
// but we can put shared actions here.

export async function logTransaction(officerId, itemId, action, quantity, description = '') {
    await db.transaction('rw', db.items, db.logs, async () => {
        const item = await db.items.get(itemId);
        if (!item) throw new Error('Item not found');

        // Update Stock
        let newStock = item.stock;
        if (action === 'OUT') {
            if (item.type !== 'PERMANENT' && item.stock < quantity) {
                throw new Error('Insufficient stock');
            }
            newStock -= quantity;
        } else if (action === 'IN') {
            newStock += quantity;
        }

        // Only update stock if it changed (consumables/returnables)
        // For 'PERMANENT' items (like static equipment that is just checked out indefinitely maybe?)
        // The prompt says "if they take a item out... if they return it it will go in stock again... items that dont go back like consumed"
        // So we just rely on the 'type' check.

        await db.items.update(itemId, { stock: newStock });

        // Add Log
        await db.logs.add({
            timestamp: new Date().toISOString(),
            officerId,
            itemId,
            action,
            quantity,
            description
        });
    });
}

export function getCurrentUser() {
    return state.currentUser;
}
