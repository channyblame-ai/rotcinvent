/* Modals.js - Action Modals */
import { db } from '../db.js';
import { logTransaction, getCurrentUser } from '../store.js';

export function openModal(contentHtml) {
    const container = document.getElementById('modal-container');
    container.innerHTML = `
        <div class="modal-backdrop">
            <div class="glass-panel modal-content">
                ${contentHtml}
                <button class="modal-close"><i data-lucide="x"></i></button>
            </div>
        </div>
    `;

    // Fade in
    setTimeout(() => container.querySelector('.modal-backdrop').classList.add('visible'), 10);

    // Close Logic
    const close = () => {
        container.querySelector('.modal-backdrop').classList.remove('visible');
        setTimeout(() => container.innerHTML = '', 300);
    };

    container.querySelector('.modal-close').addEventListener('click', close);
    container.querySelector('.modal-backdrop').addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-backdrop')) close();
    });

    lucide.createIcons();
    AddStyle();
}

export function renderAddItemModal(onSuccess) {
    const html = `
        <h2>ADD NEW ITEM</h2>
        <form id="add-item-form" style="margin-top: 20px;">
            <div class="form-group">
                <label>ITEM NAME</label>
                <input type="text" name="name" required class="glass-input">
            </div>
            <div class="form-group halves">
                <div>
                    <label>CATEGORY</label>
                    <select name="category" class="glass-input">
                        <option value="UNIFORM">UNIFORM</option>
                        <option value="EQUIPMENT">EQUIPMENT</option>
                        <option value="WEAPONRY">WEAPONRY</option>
                        <option value="SUPPLIES">SUPPLIES</option>
                    </select>
                </div>
                <div>
                    <label>TYPE</label>
                    <select name="type" class="glass-input">
                        <option value="RETURNABLE">RETURNABLE</option>
                        <option value="CONSUMABLE">CONSUMABLE</option>
                        <option value="PERMANENT">PERMANENT</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label>INITIAL STOCK</label>
                <input type="number" name="stock" value="0" min="0" required class="glass-input">
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 20px;">CREATE ITEM</button>
        </form>
    `;

    // Defer binding slightly so existing modal logic can insert HTML first
    setTimeout(() => {
        const form = document.getElementById('add-item-form');
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = new FormData(form);

            try {
                await db.items.add({
                    name: data.get('name'),
                    category: data.get('category'),
                    type: data.get('type'),
                    stock: parseInt(data.get('stock')),
                    image: null // Future: Image upload
                });
                // Log Creation
                await logTransaction(
                    getCurrentUser().id,
                    (await db.items.toCollection().last()).id, // Get ID of just added
                    'IN',
                    parseInt(data.get('stock')),
                    'Initial Stock'
                );

                document.querySelector('.modal-close').click();
                onSuccess();
            } catch (err) {
                alert('Error adding item: ' + err.message);
            }
        });
    }, 50);

    return html;
}

export function renderCheckInOutModal(item, action, onSuccess) {
    const isOut = action === 'OUT';
    const html = `
        <h2 style="color: var(--${isOut ? 'primary' : 'success'})">${isOut ? 'ISSUE ITEM' : 'RETURN ITEM'}</h2>
        <div class="item-summary flex-center" style="justify-content: flex-start; margin: 20px 0; gap: 15px;">
            <div class="icon-box"><i data-lucide="box"></i></div>
            <div>
                <h4>${item.name}</h4>
                <p class="mono text-muted">CURRENT STOCK: ${item.stock}</p>
            </div>
        </div>
        
        <form id="trans-form">
            <div class="form-group">
                <label>QUANTITY TO ${action}</label>
                <input type="number" name="qty" value="1" min="1" max="${isOut ? item.stock : 9999}" required class="glass-input big-input">
            </div>
            <div class="form-group">
                <label>NOTES / RECIPIENT</label>
                <input type="text" name="desc" placeholder="${isOut ? 'Cadet Name / Purpose' : 'Condition / Reason'}" required class="glass-input">
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 20px;">CONFIRM ${action}</button>
        </form>
    `;

    setTimeout(() => {
        const form = document.getElementById('trans-form');
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = new FormData(form);
            const qty = parseInt(data.get('qty'));
            const desc = data.get('desc');

            try {
                await logTransaction(
                    getCurrentUser().id,
                    item.id,
                    action,
                    qty,
                    desc
                );
                document.querySelector('.modal-close').click();
                onSuccess();
            } catch (err) {
                alert(err.message);
            }
        });
    }, 50);

    return html;
}

function AddStyle() {
    if (document.getElementById('modal-style')) return;
    const style = document.createElement('style');
    style.id = 'modal-style';
    style.textContent = `
        .modal-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.8);
            backdrop-filter: blur(4px);
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0;
            transition: 0.3s;
            z-index: 1000;
        }
        .modal-backdrop.visible { opacity: 1; }
        
        .modal-content {
            padding: 30px;
            border-radius: var(--radius-lg);
            width: 100%;
            max-width: 500px;
            position: relative;
            transform: scale(0.95);
            transition: 0.3s;
        }
        .modal-backdrop.visible .modal-content { transform: scale(1); }

        .modal-close {
            position: absolute;
            top: 20px;
            right: 20px;
            background: none;
            border: none;
            color: var(--text-muted);
            cursor: pointer;
        }
        
        .form-group { margin-bottom: 15px; text-align: left; }
        .form-group label { display: block; font-size: 0.75rem; margin-bottom: 5px; color: var(--text-muted); font-weight: 700; }
        .form-group.halves { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
        
        .glass-input {
            width: 100%;
            background: rgba(0,0,0,0.3);
            border: 1px solid var(--glass-border);
            padding: 12px;
            color: white;
            border-radius: var(--radius-sm);
            font-family: var(--font-ui);
        }
        .big-input { font-size: 1.5rem; font-family: var(--font-mono); text-align: center; }
        
        .icon-box {
            width: 48px; height: 48px;
            background: rgba(255,255,255,0.05);
            display: flex; align-items: center; justify-content: center;
            border-radius: var(--radius-md);
        }
    `;
    document.head.appendChild(style);
}

export function renderScannerModal(onScanSuccess) {
    const html = `
        <h2>SCAN ITEM QR</h2>
        <div id="reader" style="width: 100%; border-radius: var(--radius-md); overflow: hidden; margin-top: 20px;"></div>
        <p class="text-muted text-center" style="margin-top: 15px;">Point camera at item code</p>
    `;

    setTimeout(() => {
        const scanner = new Html5Qrcode("reader");
        const config = { fps: 10, qrbox: { width: 250, height: 250 } };

        scanner.start({ facingMode: "environment" }, config, async (decodedText) => {
            // Stop scanning
            await scanner.stop();
            document.querySelector('.modal-close').click();

            // Try to find item
            // Assume QR text is Item ID for now
            const id = parseInt(decodedText);
            if (!isNaN(id)) {
                // Determine action? Or just show item?
                // Let's pass the ID back
                onScanSuccess(id);
            } else {
                alert('Invalid QR Code Format');
            }
        }, (errorMessage) => {
            // ignore errors
        }).catch(err => {
            console.error(err);
            document.getElementById('reader').innerHTML = `<p class="text-danger">Camera invalid or permission denied.</p>`;
        });

        // Cleanup on close
        const closeBtn = document.querySelector('.modal-close');
        const oldClick = closeBtn.onclick; // We are adding listener, not replacing, but we need to hook into the close event we made in openModal
        // Actually openModal handles DOM removal. We need to stop scanner if modal is closed manually.

        // We can observer the modal content for removal? 
        // Or just simpler: let the scanner instance throw error on removal, or try to stop it if the element is gone.
        // For robustness, let's attach a cleanup to the close button specifically for this modal instance
        closeBtn.addEventListener('click', () => {
            if (scanner.isScanning) scanner.stop().catch(console.error);
        });
    }, 100);

    return html;
}

