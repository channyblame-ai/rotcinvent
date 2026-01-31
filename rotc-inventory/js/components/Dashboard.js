/* Dashboard.js - Main App Layout */
import { logout, getCurrentUser } from '../store.js';
import { renderInventory } from './InventoryView.js';
import { renderLogs } from './LogsView.js';
import { openModal, renderScannerModal, renderCheckInOutModal } from './Modals.js';
import { db } from '../db.js';

export function renderDashboard(container) {
    const user = getCurrentUser();

    container.innerHTML = `
        <div class="dashboard-layout">
            <!-- Sidebar -->
            <aside class="sidebar glass-panel">
                <div class="sidebar-header">
                    <i data-lucide="shield" class="logo-sm"></i>
                    <div class="user-info">
                        <span class="user-name">${user.name}</span>
                        <span class="user-role mono">${user.role}</span>
                    </div>
                </div>
                
                <nav class="nav-links">
                    <button class="nav-item active" data-view="inventory">
                        <i data-lucide="box"></i> INVENTORY
                    </button>
                    <button class="nav-item" data-view="logs">
                        <i data-lucide="file-text"></i> LOGS
                    </button>
                    <!-- Future: Officers Management -->
                </nav>

                <div class="sidebar-footer">
                    <button id="logout-btn" class="nav-item danger">
                        <i data-lucide="log-out"></i> LGT
                    </button>
                </div>
            </aside>

            <!-- Main Content -->
            <main class="main-content">
                <header class="top-bar">
                    <h2 id="page-title">INVENTORY STATUS</h2>
                    <div class="actions" id="header-actions">
                        <button class="btn btn-primary" id="scan-btn">
                            <i data-lucide="scan"></i> SCAN
                        </button>
                    </div>
                </header>
                
                <div id="view-container" class="view-container">
                    <!-- Views render here -->
                </div>
            </main>
        </div>
        
        <style>
           .dashboard-layout {
                display: grid;
                grid-template-columns: 260px 1fr;
                height: 100vh;
            }

            @media (max-width: 768px) {
                .dashboard-layout {
                    grid-template-columns: 1fr;
                    grid-template-rows: 60px 1fr;
                }
                .sidebar {
                    display: none; /* Mobile nav checks later */
                }
            }

            .sidebar {
                display: flex;
                flex-direction: column;
                border-right: 1px solid var(--glass-border);
                padding: 20px;
                background: rgba(13, 19, 33, 0.4); 
            }

            .sidebar-header {
                display: flex;
                align-items: center;
                gap: 12px;
                padding-bottom: 20px;
                border-bottom: 1px solid var(--glass-border);
                margin-bottom: 20px;
            }

            .user-info {
                display: flex;
                flex-direction: column;
            }

            .user-name { font-weight: 700; font-size: 0.9rem; color: var(--text-main); }
            .user-role { font-size: 0.7rem; color: var(--primary); }

            .nav-links {
                display: flex;
                flex-direction: column;
                gap: 8px;
                flex: 1;
            }

            .nav-item {
                display: flex;
                align-items: center;
                gap: 12px;
                background: transparent;
                border: none;
                color: var(--text-muted);
                padding: 12px;
                border-radius: var(--radius-sm);
                cursor: pointer;
                transition: 0.2s;
                font-family: var(--font-ui);
                font-weight: 600;
                width: 100%;
                text-align: left;
            }

            .nav-item:hover, .nav-item.active {
                background: rgba(0, 240, 255, 0.1);
                color: var(--primary);
            }

            .nav-item.danger:hover {
                background: rgba(255, 42, 42, 0.1);
                color: var(--danger);
            }

            .main-content {
                display: flex;
                flex-direction: column;
                overflow: hidden;
                position: relative;
            }

            .top-bar {
                height: 70px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 0 30px;
                border-bottom: 1px solid var(--glass-border);
                background: rgba(13, 19, 33, 0.2);
            }
            
            .view-container {
                flex: 1;
                overflow-y: auto;
                padding: 30px;
                position: relative;
            }
        </style>
    `;

    lucide.createIcons();

    // Elements
    const viewContainer = container.querySelector('#view-container');
    const pageTitle = container.querySelector('#page-title');
    const navItems = container.querySelectorAll('.nav-item[data-view]');

    // Router
    function navigate(view) {
        // Update Nav
        navItems.forEach(btn => {
            if (btn.dataset.view === view) btn.classList.add('active');
            else btn.classList.remove('active');
        });

        // Update Title
        pageTitle.textContent = view.toUpperCase();

        // Render View
        viewContainer.innerHTML = '';
        if (view === 'inventory') {
            renderInventory(viewContainer);
        } else if (view === 'logs') {
            renderLogs(viewContainer);
        }
    }

    // Bind Events
    navItems.forEach(btn => {
        btn.addEventListener('click', () => navigate(btn.dataset.view));
    });

    container.querySelector('#logout-btn').addEventListener('click', () => {
        logout();
        window.location.reload();
    });

    // Scan Button
    const scanBtn = container.querySelector('#scan-btn');
    if (scanBtn) {
        scanBtn.addEventListener('click', () => {
            openModal(renderScannerModal(async (itemId) => {
                const item = await db.items.get(itemId);
                if (item) {
                    // Open Check OUT modal
                    openModal(renderCheckInOutModal(item, 'OUT', async () => {
                        // Refresh current view if it is inventory
                        const currentView = container.querySelector('.nav-item.active').dataset.view;
                        if (currentView === 'inventory') renderInventory(container.querySelector('#view-container'));
                    }));
                } else {
                    alert('Item not found in database.');
                }
            }));
        });
    }

    // Initial Load
    navigate('inventory');
}
