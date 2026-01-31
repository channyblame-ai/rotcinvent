/* InventoryView.js */
import { db } from '../db.js';
import { openModal, renderCheckInOutModal, renderAddItemModal } from './Modals.js';

export async function renderInventory(container) {
    // 1. Fetch Items
    const items = await db.items.toArray();

    // 2. Render
    container.innerHTML = `
        <div class="inventory-controls">
            <div class="search-bar glass-panel">
                <i data-lucide="search"></i>
                <input type="text" placeholder="SEARCH INVENTORY..." id="search-input">
            </div>
            <button class="btn btn-primary" id="add-item-btn">
                <i data-lucide="plus"></i> NEW ITEM
            </button>
        </div>

        <div class="inventory-grid" id="inventory-grid">
            ${items.length === 0 ? renderEmptyState() : items.map(renderItemCard).join('')}
        </div>

        <style>
            .inventory-controls {
                display: flex;
                gap: 20px;
                margin-bottom: 30px;
            }

            .search-bar {
                flex: 1;
                display: flex;
                align-items: center;
                padding: 0 15px;
                height: 48px;
                border-radius: var(--radius-md);
                border: 1px solid var(--glass-border);
            }

            .search-bar input {
                background: transparent;
                border: none;
                color: white;
                margin-left: 10px;
                width: 100%;
                font-family: var(--font-ui);
                font-size: 1rem;
                outline: none;
            }

            .inventory-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
                gap: 20px;
                padding-bottom: 80px;
            }

            .item-card {
                position: relative;
                overflow: hidden;
                border-radius: var(--radius-md);
                transition: 0.2s;
            }

            .item-card:hover {
                transform: translateY(-5px);
                box-shadow: 0 10px 40px rgba(0,0,0,0.5);
                border-color: var(--primary);
            }

            .card-image {
                height: 140px;
                background: linear-gradient(45deg, #1a233a, #0d1321);
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .card-content {
                padding: 15px;
            }

            .item-name {
                font-weight: 700;
                margin-bottom: 5px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .item-meta {
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 0.8rem;
                color: var(--text-muted);
            }

            .stock-badge {
                padding: 4px 8px;
                border-radius: 4px;
                background: rgba(255,255,255,0.1);
                color: white;
                font-family: var(--font-mono);
            }
            
            .stock-low { color: var(--warning); border: 1px solid var(--warning); }
            .stock-out { color: var(--danger); border: 1px solid var(--danger); }

            .category-tag {
                font-size: 0.7rem;
                text-transform: uppercase;
                letter-spacing: 1px;
                opacity: 0.7;
            }

            .card-actions {
                display: flex;
                border-top: 1px solid var(--glass-border);
            }

            .action-btn {
                flex: 1;
                background: transparent;
                border: none;
                color: var(--text-muted);
                padding: 12px;
                cursor: pointer;
                transition: 0.2s;
                font-weight: 600;
                font-size: 0.8rem;
            }

            .action-btn:hover {
                background: rgba(255,255,255,0.05);
                color: white;
            }

            .action-btn.primary:hover {
                color: var(--primary);
            }
        </style>
    `;
    lucide.createIcons();

    // Event Delegations
    const grid = container.querySelector('#inventory-grid');

    // Search
    container.querySelector('#search-input').addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const cards = grid.querySelectorAll('.item-card');
        cards.forEach(card => {
            const name = card.dataset.name.toLowerCase();
            const cat = card.dataset.category.toLowerCase();
            if (name.includes(term) || cat.includes(term)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });

    // Modal Triggers
    container.querySelector('#add-item-btn').addEventListener('click', () => {
        openModal(renderAddItemModal(async () => {
            // Refresh
            await renderInventory(container);
        }));
    });

    grid.addEventListener('click', (e) => {
        const btn = e.target.closest('.action-btn');
        if (!btn) return;

        const card = btn.closest('.item-card');
        const id = parseInt(card.dataset.id);
        const action = btn.dataset.action; // 'IN' or 'OUT'

        // Find item data
        const item = items.find(i => i.id === id);

        openModal(renderCheckInOutModal(item, action, async () => {
            await renderInventory(container);
        }));
    });
}

function renderItemCard(item) {
    const isLow = item.stock < 10;
    const isOut = item.stock === 0;
    const stockClass = isOut ? 'stock-out' : (isLow ? 'stock-low' : '');

    return `
        <div class="glass-panel item-card" data-id="${item.id}" data-name="${item.name}" data-category="${item.category}">
            <div class="card-image">
                ${item.image ? `<img src="${item.image}" style="width:100%;height:100%;object-fit:cover;">` : `<i data-lucide="box" size="48" style="opacity:0.2;"></i>`}
            </div>
            <div class="card-content">
                <div class="category-tag">${item.category}</div>
                <div class="item-name" title="${item.name}">${item.name}</div>
                <div class="item-meta">
                    <span>${item.type}</span>
                    <span class="stock-badge ${stockClass}">QTY: ${item.stock}</span>
                </div>
            </div>
            <div class="card-actions">
                <button class="action-btn" data-action="IN">RETURN (IN)</button>
                <button class="action-btn primary" data-action="OUT">ISSUE (OUT)</button>
            </div>
        </div>
    `;
}

function renderEmptyState() {
    return `
        <div class="flex-center" style="grid-column: 1/-1; padding: 50px; flex-direction: column; opacity: 0.5;">
            <i data-lucide="package-open" style="width: 64px; height: 64px; margin-bottom: 20px;"></i>
            <h3>INVENTORY EMPTY</h3>
            <p>Add items to start tracking.</p>
        </div>
    `;
}
