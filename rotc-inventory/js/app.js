
// Main Application Entry Point
import { initDB } from './db.js';
import { initStore } from './store.js';
import { renderLogin } from './components/Login.js';
import { renderDashboard } from './components/Dashboard.js';

// App Initializer
async function initApp() {
    console.log('Initializing ROTC Inventory System...');

    try {
        // 1. Initialize Database
        await initDB();

        // 2. Initialize Store (Auth check)
        const user = await initStore();

        // 3. Render appropriate screen
        const app = document.getElementById('app');
        if (user) {
            renderDashboard(app);
        } else {
            renderLogin(app);
        }

        // Register Service Worker for PWA
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('./sw.js')
                .then(reg => console.log('SW Registered'))
                .catch(err => console.log('SW Fail', err));
        }

    } catch (e) {
        console.error("System Initialization Failed:", e);
        document.getElementById('app').innerHTML = `
            <div class="flex-center" style="height: 100vh; flex-direction: column; color: var(--danger);">
                <i data-lucide="alert-triangle" style="width: 48px; height: 48px; margin-bottom: 16px;"></i>
                <h2>SYSTEM ERROR</h2>
                <p>Failed to load inventory database.</p>
                <p class="mono" style="font-size: 0.8rem; margin-top: 8px;">${e.message}</p>
            </div>
        `;
        lucide.createIcons();
    }
}

// Start App
document.addEventListener('DOMContentLoaded', initApp);
