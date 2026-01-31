/* LogsView.js - Transaction History */
import { db } from '../db.js';
import { formatDate } from '../utils.js';

export async function renderLogs(container) {
    // Fetch all logs joined with officer and item names
    // Dexie doesn't allow join easily, so we fetch all and map
    const logs = await db.logs.orderBy('timestamp').reverse().limit(100).toArray();

    // Optimisation: Fetch needed officers and items in bulk if list is huge,
    // but for < 1000 items, getting all is fine.
    const officers = await db.officers.toArray();
    const items = await db.items.toArray(); // Warning: if items are huge, this is slow.
    // Better: keys mapping.

    const officerMap = new Map(officers.map(o => [o.id, o]));
    const itemMap = new Map(items.map(i => [i.id, i]));

    const tableRows = logs.map(log => {
        const officer = officerMap.get(log.officerId) || { name: 'Unknown' };
        const item = itemMap.get(log.itemId) || { name: 'Deleted Item' };

        const isOut = log.action === 'OUT';

        return `
            <tr>
                <td class="mono is-date">${formatDate(log.timestamp)}</td>
                <td>
                    <span class="badge ${isOut ? 'badge-out' : 'badge-in'}">${log.action}</span>
                </td>
                <td class="primary-text">${item.name}</td>
                <td class="mono text-center">${log.quantity}</td>
                <td>${log.description || '-'}</td>
                <td class="text-muted text-sm">${officer.name}</td>
            </tr>
        `;
    }).join('');

    container.innerHTML = `
        <div class="logs-header">
            <h3>TRANSACTION HISTORY</h3>
            <button class="btn" id="export-csv">
                <i data-lucide="download"></i> EXPORT CSV
            </button>
        </div>

        <div class="glass-panel table-wrapper">
            <table class="logs-table">
                <thead>
                    <tr>
                        <th>DATE</th>
                        <th>ACTION</th>
                        <th>ITEM</th>
                        <th>QTY</th>
                        <th>NOTES</th>
                        <th>OFFICER</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>
        </div>

        <style>
            .logs-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 20px;
            }

            .table-wrapper {
                overflow-x: auto;
                border-radius: var(--radius-md);
            }

            .logs-table {
                width: 100%;
                border-collapse: collapse;
                font-size: 0.9rem;
            }

            .logs-table th {
                text-align: left;
                padding: 15px;
                background: rgba(255,255,255,0.02);
                color: var(--text-muted);
                font-size: 0.75rem;
                text-transform: uppercase;
                border-bottom: 1px solid var(--glass-border);
            }

            .logs-table td {
                padding: 15px;
                border-bottom: 1px solid var(--glass-border);
                vertical-align: middle;
            }

            .badge {
                padding: 4px 8px;
                border-radius: 4px;
                font-size: 0.7rem;
                font-weight: 700;
            }
            .badge-in { background: rgba(0, 255, 157, 0.1); color: var(--success); }
            .badge-out { background: rgba(0, 240, 255, 0.1); color: var(--primary); }

            .primary-text { font-weight: 600; color: white; }
            .text-center { text-align: center; }
            .text-sm { font-size: 0.8rem; }
            .is-date { color: var(--text-muted); font-size: 0.8rem; }
        </style>
    `;
    lucide.createIcons();

    // Export Logic
    container.querySelector('#export-csv').addEventListener('click', () => {
        const headers = ['Timestamp', 'Action', 'Item', 'Quantity', 'Notes', 'Officer'];
        const csvContent = [
            headers.join(','),
            ...logs.map(log => {
                const o = officerMap.get(log.officerId) || { name: 'Unknown' };
                const i = itemMap.get(log.itemId) || { name: 'Deleted Item' };
                return [
                    log.timestamp,
                    log.action,
                    `"${i.name}"`, // Quote to handle commas
                    log.quantity,
                    `"${log.description}"`,
                    `"${o.name}"`
                ].join(',');
            })
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rotc_logs_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
    });
}
