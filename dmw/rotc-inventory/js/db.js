/* db.js - Dexie Database Schema */

// Initialize Dexie
export const db = new Dexie('ROTCInventoryDB');

// Define Schema
db.version(1).stores({
    officers: '++id, name, &pin, role', // pin must be unique
    items: '++id, name, category, stock, type',
    logs: '++id, timestamp, officerId, itemId, action'
});

// Seed Database with Initial Data if empty
export async function initDB() {
    try {
        const officerCount = await db.officers.count();
        if (officerCount === 0) {
            console.log('Seeding initial admin...');
            await db.officers.add({
                name: 'Commander',
                pin: '1234', // Default PIN
                role: 'ADMIN'
            });
            console.log('Database seeded.');
        }
    } catch (err) {
        console.error('Database initialization error:', err);
        throw err;
    }
}
